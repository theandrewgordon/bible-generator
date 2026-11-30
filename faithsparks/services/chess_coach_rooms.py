"""Private two-seat chess rooms."""
import hmac
import json
import re
import secrets
import shutil
import subprocess
import time
from pathlib import Path
from datetime import datetime, timezone

from flask import current_app, session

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
INVITE_CODE = re.compile(r"[23456789ABCDEFGHJKLMNPQRSTUVWXYZ]{8}")
CODE_ALPHABET = "23456789ABCDEFGHJKLMNPQRSTUVWXYZ"


class ChessRooms(FirestoreRooms):
    collection = "chess_coach_rooms"

    def metadata(self, value):
        result = {"owner": value.get("owner"), "joinCode": value.get("joinCode")}
        if value.get("expires"):
            result["expiresAt"] = datetime.fromtimestamp(value["expires"], timezone.utc)
        return result

    def matching(self, field, value):
        from google.cloud.firestore_v1.base_query import FieldFilter
        query = self.db.collection(self.collection).where(filter=FieldFilter(field, "==", value))
        return [json.loads(doc.to_dict()["payload"]) for doc in query.stream()]


class SQLiteChessRooms(SQLiteRooms):
    def matching(self, field, value):
        with self.connect() as db:
            rows = db.execute("SELECT payload FROM rooms WHERE json_extract(payload, ?) = ?", ("$." + field, value))
            return [json.loads(row[0]) for row in rows]


def storage():
    sqlite = current_app.config.get("CHESS_ROOMS_SQLITE")
    return SQLiteChessRooms(sqlite) if sqlite and current_app.testing else ChessRooms()


def account():
    email = session.get("user_email")
    if not isinstance(email, str) or not email.strip():
        raise RoomError("Sign in to start or manage a game.", 401)
    return token_hash("chess:" + email.strip().lower())


def _active(room):
    if room and room.get("owner"):
        return room
    return live(room)


def _owned(room, owner, mode=None):
    if not room or room.get("owner") != owner or (mode and room.get("mode") != mode):
        raise RoomError("Game not found.", 404)
    return room


def _new_invite():
    return secrets.token_urlsafe(32)


def _short_code():
    return "".join(secrets.choice(CODE_ALPHABET) for _ in range(8))


def _host_token(code, owner):
    import base64
    raw = hmac.digest(str(current_app.secret_key).encode(), f"chess-host:{owner}:{code}".encode(), "sha256")
    return base64.urlsafe_b64encode(raw).decode().rstrip("=")


def _host_invite(room):
    # Derive the share token from a stored random seed so it can be reproduced
    # for the signed-in host without storing the bearer link itself.
    import base64
    seed = room["inviteSeed"]
    raw = hmac.digest(str(current_app.secret_key).encode(), f"chess-invite:{seed}".encode(), "sha256")
    return base64.urlsafe_b64encode(raw).decode().rstrip("=")


def _invitation(room, rejoin=False):
    room.pop("legacyInvite", None)
    room["inviteSeed"] = _new_invite()
    room["invite"] = token_hash(_host_invite(room))
    room["rejoin"] = rejoin
    room["joinCode"] = None if rejoin else _short_code()


def _title(value):
    if value is None:
        return ""
    if not isinstance(value, str) or len(value) > 60 or any(ord(char) < 32 for char in value):
        raise RoomError("Use a game name of up to 60 characters.", 400)
    return value.strip()


def _turn(room):
    return "b" if len(room["moves"]) % 2 else "w"


def _host_response(room):
    token = _host_token(room["code"], room["owner"])
    response = {"state": _public(room, token_hash(token)), "token": token}
    if len(room["seats"]) == 1 or room.get("rejoin"):
        response.update(invite=room["code"] + "." + _host_invite(room), joinCode=room.get("joinCode"))
    return response


def validate(moves, line, side=None, *, snapshot=False):
    if (
        not isinstance(moves, list) or len(moves) > MAX_PLIES
        or any(not isinstance(move, str) or not SAN.fullmatch(move) for move in moves)
        or not isinstance(line, list) or not (0 if snapshot else 1) <= len(line) <= 3
        or any(not isinstance(move, str) or not UCI.fullmatch(move) for move in line)
    ):
        raise RoomError("Invalid chess position or move.", 400)
    node = shutil.which("node")
    if not node:
        raise RoomError("Chess validation is unavailable.", 503)
    try:
        run = subprocess.run([node, str(RUNNER)], input=json.dumps(dict(moves=moves, line=line, side=side, snapshot=snapshot)),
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
            "side": _seat(room, digest), "ready": len(room["seats"]) == 2,
            "rejoin": bool(room.get("rejoin")), "title": room.get("title", ""),
            "takeback": room.get("takeback"), "rematch": room.get("rematch")}


def create(side, owner=None, title=None):
    if side not in ("w", "b"):
        raise RoomError("Choose White or Black.", 400)
    _gate("chess_room_create", 8)
    if owner:
        code = secrets.token_hex(12)
        host_digest = token_hash(_host_token(code, owner))
        room = {"code": code, "owner": owner, "mode": "remote", "updated": int(time.time()),
                "seats": {side: host_digest}, "moves": [], "host": side, "revision": 0, "title": _title(title)}
        _invitation(room)
    else:
        invite, token = _new_invite(), _new_invite()
        digest = token_hash(invite)
        code = digest[:24]
        host_digest = token_hash(token)
        room = {"code": code, "invite": digest, "seats": {side: host_digest}, "moves": [],
                "host": side, "revision": 0, "expires": int(time.time()) + LIFETIME}

    def insert(previous):
        if previous is not None:
            raise RoomError("Could not create the room. Try again.", 409)
        return room

    storage().change(code, insert)
    if owner:
        return _host_response(room)
    return {"state": _public(room, host_digest), "invite": invite, "token": token}


def join(invite, token, short_code=None):
    _gate("chess_room_join", 15)
    rooms = storage()
    guest_digest = token_hash(_token(token))
    if short_code is not None:
        if not isinstance(short_code, str):
            raise RoomError("Enter the eight-character invite code.", 400)
        short_code = re.sub(r"[\s\-–—]", "", short_code.upper())
        if not INVITE_CODE.fullmatch(short_code):
            raise RoomError("Enter the eight-character invite code.", 400)
        matches = rooms.matching("joinCode", short_code)
        if len(matches) != 1:
            raise RoomError("That code is unavailable. Ask the host for a fresh link.", 404)
        code = matches[0]["code"]
        digest = None
    else:
        if not isinstance(invite, str):
            raise RoomError("The invitation is invalid.", 403)
        if "." in invite:
            code, secret = invite.split(".", 1)
            if not CODE.fullmatch(code):
                raise RoomError("The invitation is invalid.", 403)
            digest = token_hash(_token(secret))
        else:
            digest = token_hash(_token(invite))
            code = digest[:24]

    def claim(previous):
        room = _active(previous)
        if (short_code is not None and room.get("joinCode") != short_code) or (
            digest is not None and not any(hmac.compare_digest(value, digest) for value in
                                                (room["invite"], room.get("legacyInvite", "")))
        ):
            raise RoomError("That invitation is invalid. Ask the host for a fresh link.", 403)
        side = "b" if room["host"] == "w" else "w"
        if room["seats"].get(side) == guest_digest:
            return room
        if (side in room["seats"] and not room.get("rejoin")) or guest_digest == room["seats"][room["host"]]:
            raise RoomError("That invitation has already been used.", 409)
        room["seats"][side] = guest_digest
        room["rejoin"] = False
        room.pop("legacyInvite", None)
        room["revision"] += 1
        room["updated"] = int(time.time())
        return room

    return _public(rooms.change(code, claim), guest_digest)


def account_room(owner, code, action=None, legacy_token=None, title=None):
    if not CODE.fullmatch(code):
        raise RoomError("Game not found.", 404)
    rooms = storage()
    if action is None:
        return _host_response(_owned(rooms.get(code), owner, "remote"))
    _gate("chess_room_manage", 20)
    if action == "rematch":
        return _rematch(rooms, code, owner)

    def update(previous):
        if action == "adopt" and previous and not previous.get("owner"):
            room = _active(previous)
            if _seat(room, token_hash(_token(legacy_token))) != room["host"]:
                raise RoomError("Only the host can save this game to their account.", 403)
            room.update(owner=owner, mode="remote")
            if len(room["seats"]) == 1:
                legacy = room["invite"]
                _invitation(room)
                room["legacyInvite"] = legacy
            room["seats"][room["host"]] = token_hash(_host_token(code, owner))
            room.pop("expires", None)
        else:
            room = _owned(previous, owner, "remote")
            if action == "replace":
                if len(room["seats"]) != 1:
                    raise RoomError("A guest has joined. Use a rejoin link instead.", 409)
                _invitation(room)
            elif action == "rejoin":
                if room.get("rematchPending"):
                    raise RoomError("Finish setting up the rematch first.", 409)
                if len(room["seats"]) != 2:
                    raise RoomError("Share an invitation first.", 409)
                _invitation(room, rejoin=True)
            elif action == "rename":
                room["title"] = _title(title)
            elif action != "adopt":
                raise RoomError("Unknown invitation action.", 400)
        room["revision"] += 1
        room["updated"] = int(time.time())
        return room

    return _host_response(rooms.change(code, update))


def _rematch(rooms, code, owner):
    # A deterministic ID makes two rapid requests create the same game.
    original = _owned(rooms.get(code), owner, "remote")
    if not original.get("completed") or len(original["seats"]) != 2:
        raise RoomError("Finish this game before starting a rematch.", 409)
    child = token_hash("chess-rematch:" + code)[:24]

    def reserve(previous):
        room = _owned(previous, owner, "remote")
        if not room.get("completed"):
            raise RoomError("Finish this game before starting a rematch.", 409)
        if room.get("takeback") and not room.get("rematch"):
            raise RoomError("Resolve the takeback request before starting a rematch.", 409)
        # Freeze takebacks and seat replacement while the new room is created.
        if not room.get("rematch") and not room.get("rematchPending"):
            room["rematchPending"] = child
            room["revision"] += 1
        return room

    original = rooms.change(code, reserve)
    host = "b" if original["host"] == "w" else "w"
    guest = original["host"]
    guest_digest = original["seats"][host]

    def create_child(previous):
        if previous is not None:
            return _owned(previous, owner, "remote")
        room = {"code": child, "owner": owner, "mode": "remote", "updated": int(time.time()),
                "title": original.get("title", ""), "host": host, "moves": [], "revision": 0,
                "seats": {host: token_hash(_host_token(child, owner)), guest: guest_digest}}
        _invitation(room)
        return room

    next_room = rooms.change(child, create_child)

    def publish(previous):
        room = _owned(previous, owner, "remote")
        if room.get("rematch") != child:
            room["rematch"] = child
            room["revision"] += 1
        room.pop("rematchPending", None)
        return room

    rooms.change(code, publish)
    return _host_response(next_room)


def _takeback(room, side, action, revision):
    if type(revision) is not int or revision != room["revision"]:
        raise RoomError("The position changed. Try again on the updated board.", 409)
    if room.get("rematch") or room.get("rematchPending") or len(room["seats"]) != 2 or not room["moves"]:
        raise RoomError("A takeback is unavailable for this game.", 409)
    offer = room.get("takeback")
    if action == "offer":
        if offer:
            raise RoomError("A takeback is already pending.", 409)
        room["takeback"] = {"side": side, "ply": len(room["moves"])}
    elif action in ("accept", "decline"):
        if not offer or offer["ply"] != len(room["moves"]) or offer["side"] == side:
            raise RoomError("There is no takeback to answer.", 409)
        room.pop("takeback", None)
        if action == "accept":
            room["moves"].pop()
            room.pop("last", None)
            room["completed"], room["result"] = False, None
            room["requiresRevision"] = True
    elif action == "cancel":
        if not offer or offer["side"] != side:
            raise RoomError("There is no takeback to cancel.", 409)
        room.pop("takeback", None)
    else:
        raise RoomError("Unknown takeback action.", 400)
    room["revision"] += 1
    room["updated"] = int(time.time())
    return room


def game_list(owner):
    records = sorted(storage().matching("owner", owner), key=lambda item: item.get("updated", 0), reverse=True)
    return [{"id": item["code"], "mode": item["mode"], "updated": item["updated"],
             "completed": bool(item.get("completed")), "result": item.get("result"),
             "title": item.get("title", ""), "turn": _turn(item),
             "plies": len(item["moves"]), "side": item["host"] if item["mode"] == "remote" else item["player"],
             "ready": len(item.get("seats", {})) == 2}
            for item in records]


def saved_game(owner, code, payload=None):
    if not CODE.fullmatch(code):
        raise RoomError("Game not found.", 404)
    rooms = storage()
    if payload is None:
        record = _owned(rooms.get(code), owner)
        if record["mode"] not in ("computer", "local"):
            raise RoomError("Game not found.", 404)
        return _local_state(record)
    _gate("chess_save_game", 120)
    mode, player = payload.get("mode"), payload.get("player")
    level, physical = payload.get("level"), payload.get("physical")
    moves, revision = payload.get("moves"), payload.get("revision")
    if (mode not in ("computer", "local") or player not in ("w", "b")
        or type(level) is not int or level not in (1, 7, 15, 20)
        or type(physical) is not bool or type(revision) is not int or revision < 0):
        raise RoomError("Invalid saved game.", 400)
    valid = validate(moves, [], snapshot=True)
    draft = {"mode": mode, "player": player, "level": level, "physical": physical, "moves": moves,
             "title": _title(payload.get("title"))}

    def replace(previous):
        if previous:
            record = _owned(previous, owner, mode)
            if all(record.get(key) == value for key, value in draft.items()):
                return record
            if record["revision"] != revision:
                raise RoomError("A newer version was saved on another device.", 409)
        elif revision != 0:
            raise RoomError("Game not found.", 404)
        return {**draft, "code": code, "owner": owner, "updated": int(time.time()),
                "revision": revision + 1, "completed": valid["completed"], "result": valid["result"]}

    return _local_state(rooms.change(code, replace))


def _local_state(record):
    return {**{key: record[key] for key in ("code", "mode", "player", "level", "physical", "moves",
                                           "revision", "completed", "result")}, "title": record.get("title", "")}


def room_state(code, token, payload=None):
    if not CODE.fullmatch(code):
        raise RoomError("Room not found.", 404)
    digest = token_hash(_token(token))
    rooms = storage()
    if payload is None:
        return _public(_active(rooms.get(code)), digest)
    _gate("chess_room_move", 90)
    ply, move = payload.get("ply"), payload.get("move")
    action, revision = payload.get("action"), payload.get("revision")
    if action is None and (type(ply) is not int or not 0 <= ply < MAX_PLIES or not isinstance(move, str) or not UCI.fullmatch(move)):
        raise RoomError("Invalid move.", 400)

    def apply(previous):
        room = _active(previous)
        side = _seat(room, digest)
        if action is not None:
            return _takeback(room, side, action, revision)
        if len(room["seats"]) != 2:
            raise RoomError("Wait for the other player to join.", 409)
        if len(room["moves"]) > ply and room.get("last") == [ply, move, side]:
            return room
        if ply != len(room["moves"]) or ((revision is not None or room.get("requiresRevision")) and
                                         (type(revision) is not int or revision != room["revision"])):
            raise RoomError("The room has a newer position. Check the board and try again.", 409)
        legal = validate(room["moves"], [move], side)
        room["moves"].append(legal["steps"][0]["san"])
        room["last"] = [ply, move, side]
        room.pop("takeback", None)
        room["revision"] += 1
        room["updated"] = int(time.time())
        room["completed"], room["result"] = legal["completed"], legal["result"]
        if not room.get("owner"):
            room["expires"] = int(time.time()) + LIFETIME
        return room

    return _public(rooms.change(code, apply), digest)
