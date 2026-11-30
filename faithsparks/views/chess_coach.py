"""Chess Coach room and guest routes."""
from pathlib import Path

from flask import abort, current_app, jsonify, make_response, request, send_from_directory

from faithsparks.products import product_is_available
from faithsparks.services import chess_coach_rooms as rooms
from faithsparks.services.lab_voice import voice_session
from faithsparks.services.speeddie_rooms import RoomError

ASSETS = frozenset({
    "chess.css", "main.mjs", "analysis.mjs", "vision.mjs", "engine.mjs", "camera.mjs",
    "voice.mjs", "room.mjs", "saves.mjs", "turn-alert-sw.js", "credits.html", "vendor/chess-1.4.0.mjs", "vendor/chess-LICENSE.txt",
    "vendor/stockfish-17.1-lite-single-03e3232.js", "vendor/stockfish-17.1-lite-single-03e3232.wasm",
    "vendor/stockfish-AUTHORS.txt", "vendor/stockfish-Copying.txt",
})


def _directory():
    return Path(current_app.static_folder) / "labs" / "chess-coach"


def _private(response):
    response.headers.update({"Cache-Control": "private, no-store", "Referrer-Policy": "no-referrer",
                             "X-Robots-Tag": "noindex, nofollow"})
    return response


def _available():
    if not product_is_available("chess-coach"):
        abort(404)


def _payload(limit=1024):
    if request.headers.get("Sec-Fetch-Site") == "cross-site":
        raise RoomError("Open the invitation on FaithSparks.", 403)
    if request.content_length is None or request.content_length > limit:
        raise RoomError("Invalid chess request.", 400)
    data = request.get_json(silent=True)
    if not isinstance(data, dict):
        raise RoomError("Invalid chess request.", 400)
    return data


def _result(action):
    _available()
    try:
        return _private(jsonify(action()))
    except RoomError as error:
        response = jsonify(error=str(error))
        response.status_code = error.status
        return _private(response)


def add_routes(bp):
    @bp.get("/chess-invite")
    def chess_invite():
        _available()
        content = (_directory() / "index.html").read_text().replace(
            "/static/labs/chess-coach/", "/chess-invite/assets/")
        response = make_response(content)
        response.headers["Permissions-Policy"] = "camera=(self), microphone=()"
        return _private(response)

    @bp.get("/chess-invite/assets/<path:asset>")
    def chess_invite_asset(asset):
        _available()
        if asset not in ASSETS:
            abort(404)
        return send_from_directory(_directory(), asset, max_age=604800 if asset.startswith("vendor/") else 0)

    @bp.get("/chess-invite/session")
    def chess_invite_session():
        _available()
        return _private(voice_session())

    @bp.post("/labs/chess-coach/rooms")
    def chess_room_create():
        def create():
            owner = rooms.account()
            data = _payload()
            return rooms.create(data.get("side"), owner, data.get("title"))
        return _result(create)

    @bp.route("/labs/chess-coach/rooms/<code>", methods=["GET", "POST"])
    def chess_room_manage(code):
        def manage():
            owner = rooms.account()
            if request.method == "GET":
                return rooms.account_room(owner, code)
            data = _payload()
            action = data.get("action")
            if action not in ("replace", "rejoin", "adopt", "rename", "rematch"):
                raise RoomError("Unknown invitation action.", 400)
            return rooms.account_room(owner, code, action, data.get("token"), data.get("title"))
        return _result(manage)

    @bp.get("/labs/chess-coach/games")
    def chess_game_list():
        return _result(lambda: rooms.game_list(rooms.account()))

    @bp.route("/labs/chess-coach/games/<code>", methods=["GET", "POST"])
    def chess_game_save(code):
        return _result(lambda: rooms.saved_game(
            rooms.account(), code, _payload(14000) if request.method == "POST" else None
        ))

    @bp.post("/chess-invite/join")
    def chess_room_join():
        def claim():
            data = _payload()
            return rooms.join(data.get("invite"), data.get("token"), data.get("code"))
        return _result(claim)

    @bp.route("/chess-invite/rooms/<code>", methods=["GET", "POST"])
    def chess_room_state(code):
        def state():
            token = request.headers.get("Authorization", "").removeprefix("Bearer ")
            return rooms.room_state(code, token, _payload() if request.method == "POST" else None)
        return _result(state)

    @bp.post("/labs/chess-coach/explain")
    def chess_coach_explain():
        from faithsparks.services.chess_coach_explain import explain_move
        return _result(lambda: explain_move(_payload(14000)))
