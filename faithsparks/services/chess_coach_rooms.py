"""Private two-seat chess rooms."""
import hmac
import json
import re
import secrets
import shutil
import subprocess
import time
from pathlib import Path

from flask import current_app

from faithsparks.services.rate_limit import check_rate_limit
from faithsparks.services.speeddie_rooms import FirestoreRooms, SQLiteRooms, RoomError, live, token_hash
from faithsparks.util.request_utils import get_client_ip

RUNNER = Path(__file__).resolve().parents[2] / "tools" / "chess-coach" / "validate.mjs"
CAPABILITY = re.compile(r"[A-Za-z0-9_-]{43}")
CODE = re.compile(r"[a-f0-9]{24}")
UCI = re.compile(r"[a-h][1-8][a-h][1-8][qrbn]?")
SAN = re.compile(r"(?:O-O(?:-O)?|[KQRBN]?[a-h]?[1-8]?x?[a-h][1-8](?:=[QRBN])?)[+#]?")
MAX_PLIES = 1200
LIFETIME = 7 * 86400


class ChessRooms(FirestoreRooms):
    collection = "chess_coach_rooms"


def storage():
    sqlite = current_app.config.get("CHESS_ROOMS_SQLITE")
    return SQLiteRooms(sqlite) if sqlite and current_app.testing else ChessRooms()


def validate(moves, line, side=None):
    if (
        not isinstance(moves, list) or len(moves) > MAX_PLIES
        or any(not isinstance(move, str) or not SAN.fullmatch(move) for move in moves)
        or not isinstance(line, list) or not 1 <= len(line) <= 3
        or any(not isinstance(move, str) or not UCI.fullmatch(move) for move in line)
    ):
        raise RoomError("Invalid chess position or move.", 400)
    node = shutil.which("node")
    if not node:
        raise RoomError("Chess validation is unavailable.", 503)
    try:
        run = subprocess.run([node, str(RUNNER)], input=json.dumps(dict(moves=moves, line=line, side=side)),
                             text=True, capture_output=True, timeout=5, check=True)
        response = json.loads(run.stdout)
    except (ValueError, subprocess.SubprocessError, OSError) as error:
        raise RoomError("Chess validation is unavailable.", 503) from error
    if response.get("error"):
        raise RoomError(response["error"], 409)
    return response


def _gate(category, limit):
    ip = hmac.digest(str(current_app.secret_key).encode(), get_client_ip().encode(), "sha256").hex()
    if not check_rate_limit(category, ip, limit=limit, window_seconds=60, fail_closed=True).allowed:
        raise RoomError("Too many requests. Try again in a minute.", 429)


def _token(value):
    if not isinstance(value, str) or not CAPABILITY.fullmatch(value):
        raise RoomError("The invitation or device key is invalid.", 403)
    return value


def _seat(room, digest):
    for side, key in room["seats"].items():
        if hmac.compare_digest(key, digest):
            return side
    raise RoomError("This device does not have a seat in this room.", 403)


def _public(room, digest):
    return {"code": room["code"], "moves": room["moves"], "revision": room["revision"],
            "side": _seat(room, digest), "ready": len(room["seats"]) == 2}


def create(side):
    if side not in ("w", "b"):
        raise RoomError("Choose White or Black.", 400)
    _gate("chess_room_create", 8)
    invite, host_token = secrets.token_urlsafe(32), secrets.token_urlsafe(32)
    digest = token_hash(invite)
    code = digest[:24]
    host_digest = token_hash(host_token)
    room = {"code": code, "invite": digest, "seats": {side: host_digest}, "moves": [],
            "host": side, "revision": 0, "expires": int(time.time()) + LIFETIME}

    def insert(previous):
        if previous is not None:
            raise RoomError("Could not create the room. Try again.", 409)
        return room

    storage().change(code, insert)
    return {"state": _public(room, host_digest), "invite": invite, "token": host_token}


def join(invite, token):
    _gate("chess_room_join", 15)
    digest = token_hash(_token(invite))
    guest_digest = token_hash(_token(token))

    def claim(previous):
        room = live(previous)
        if not hmac.compare_digest(room["invite"], digest):
            raise RoomError("That invitation is invalid.", 403)
        side = "b" if room["host"] == "w" else "w"
        if room["seats"].get(side) == guest_digest:
            return room
        if side in room["seats"] or guest_digest in room["seats"].values():
            raise RoomError("That invitation has already been used.", 409)
        room["seats"][side] = guest_digest
        room["revision"] += 1
        return room

    return _public(storage().change(digest[:24], claim), guest_digest)


def room_state(code, token, payload=None):
    if not CODE.fullmatch(code):
        raise RoomError("Room not found.", 404)
    digest = token_hash(_token(token))
    rooms = storage()
    if payload is None:
        return _public(live(rooms.get(code)), digest)
    _gate("chess_room_move", 90)
    ply, move = payload.get("ply"), payload.get("move")
    if type(ply) is not int or not 0 <= ply < MAX_PLIES or not isinstance(move, str) or not UCI.fullmatch(move):
        raise RoomError("Invalid move.", 400)

    def apply(previous):
        room = live(previous)
        side = _seat(room, digest)
        if len(room["seats"]) != 2:
            raise RoomError("Wait for the other player to join.", 409)
        if len(room["moves"]) > ply and room.get("last") == [ply, move, side]:
            return room
        if ply != len(room["moves"]):
            raise RoomError("The room has a newer position. Check the board and try again.", 409)
        legal = validate(room["moves"], [move], side)
        room["moves"].append(legal["steps"][0]["san"])
        room["last"] = [ply, move, side]
        room["revision"] += 1
        room["expires"] = int(time.time()) + LIFETIME
        return room

    return _public(rooms.change(code, apply), digest)
