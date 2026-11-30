import base64
import io
import json
import wave
from types import SimpleNamespace

from flask import session

import app as website
from faithsparks.services import chess_coach_voice as voice


MOVE = {"color": "b", "piece": "n", "from": "g8", "to": "f6", "promotion": "", "castle": ""}


def _signed_in_client(monkeypatch):
    monkeypatch.setattr(website, "google", SimpleNamespace(authorized=True))
    monkeypatch.setattr(website, "is_admin_email", lambda _: False)
    monkeypatch.setattr(website, "get_user_doc", lambda _: {"plan": "family"})
    monkeypatch.setattr(website, "has_active_plus", lambda _: True)

    def login():
        session["user_email"] = "chess@example.test"

    monkeypatch.setitem(website.app.before_request_funcs, None, [login, website.require_labs_access])
    return website.app.test_client()


def test_chess_is_in_other_experiments_and_keeps_labs_access(monkeypatch):
    assert website.app.test_client().get("/labs/chess-coach").status_code == 302
    client = _signed_in_client(monkeypatch)
    catalogue = client.get("/labs").get_data(as_text=True)
    assert "/labs/chess-coach" in catalogue.split('aria-label="Experiments"', 1)[1].split("</section>", 1)[0]
    page = client.get("/labs/chess-coach")
    assert page.status_code == 200
    assert b"Scan starting setup" in page.data
    assert page.headers["Permissions-Policy"] == "camera=(self), microphone=()"
    assert "no-store" in page.headers["Cache-Control"]
    assert "javascript" in client.head("/static/labs/chess-coach/main.mjs").mimetype
    engine = "/static/labs/chess-coach/vendor/stockfish-17.1-lite-single-03e3232.wasm"
    assert client.head(engine).mimetype == "application/wasm"

    monkeypatch.setattr(website, "has_active_plus", lambda _: False)
    assert client.get("/labs/chess-coach").status_code == 403
    assert client.get(engine).status_code == 403


class RealtimeSocket:
    def __init__(self, transcript):
        self.events = iter([
            {"type": "session.created"},
            {"type": "response.output_audio.delta", "delta": base64.b64encode(bytes(480)).decode()},
            {"type": "response.output_audio_transcript.done", "transcript": transcript},
            {"type": "response.done", "response": {"status": "completed"}},
        ])
        self.closed = False

    def send(self, raw):
        response = json.loads(raw)["response"]
        assert response["output_modalities"] == ["audio"]
        assert response["input"][0]["content"][0]["text"] == "Black knight, G eight to F six."

    def recv(self):
        return json.dumps(next(self.events))

    def close(self, **kwargs):
        self.closed = True


def test_voice_rejects_unverified_audio_and_only_caches_valid_moves(monkeypatch):
    client = _signed_in_client(monkeypatch)
    endpoint = "/labs/chess-coach/voice"
    csrf = client.get("/labs/voice/session").json["csrf"]
    headers = {"X-CSRF-Token": csrf}
    assert client.post(endpoint, json=MOVE).status_code == 403
    assert client.post(endpoint, json={**MOVE, "to": "free text"}, headers=headers).status_code == 400
    assert client.post(endpoint, json=MOVE, headers={**headers, "Sec-Fetch-Site": "cross-site"}).status_code == 403
    monkeypatch.delenv("LAB_VOICE_DISABLED", raising=False)
    monkeypatch.setenv("OPENAI_API_KEY", "test-key")
    monkeypatch.setattr(voice, "download_storage_bytes", lambda _: None)
    monkeypatch.setattr(voice, "check_rate_limit", lambda *args, **kwargs: SimpleNamespace(allowed=True))
    monkeypatch.setattr(voice, "ai_budget_ok", lambda *args: True)
    uploads = []
    monkeypatch.setattr(voice, "upload_storage_bytes", lambda audio, path, **kwargs: uploads.append((audio, path)))
    wrong = RealtimeSocket("Black knight, G8 to F5.")
    right = RealtimeSocket("Black knight, G8 to F6.")
    sockets = iter([wrong, right])

    def connect(url, **kwargs):
        assert url.endswith("model=" + voice.MODEL)
        return next(sockets)

    monkeypatch.setattr("websocket.create_connection", connect)
    assert client.post(endpoint, json=MOVE, headers=headers).status_code == 503
    assert wrong.closed and not uploads
    response = client.post(endpoint, json=MOVE, headers=headers)
    assert response.status_code == 200 and response.headers["X-AI-Voice"] == "OpenAI"
    assert right.closed and len(uploads) == 1
    with wave.open(io.BytesIO(response.data)) as audio:
        assert audio.getframerate() == 24000 and audio.getnframes() == 240

    monkeypatch.setattr(voice, "download_storage_bytes", lambda path: uploads[0][0] if path == uploads[0][1] else None)
    assert client.post(endpoint, json=MOVE, headers=headers).data == response.data


def test_private_room_move_validation_and_retry(monkeypatch, tmp_path):
    import secrets
    from faithsparks.services import chess_coach_rooms as rooms

    _signed_in_client(monkeypatch)
    monkeypatch.setitem(website.app.config, "TESTING", True)
    monkeypatch.setitem(website.app.config, "CHESS_ROOMS_SQLITE", tmp_path / "chess.sqlite")
    monkeypatch.setattr(rooms, "_gate", lambda *args: None)
    with website.app.test_request_context():
        host = rooms.create("w")
        code = host["state"]["code"]
        guest = secrets.token_urlsafe(32)
        assert rooms.join(host["invite"], guest)["side"] == "b"
        assert rooms.join(host["invite"], guest)["ready"]
        first = rooms.room_state(code, host["token"], {"move": "e2e4", "ply": 0})
        assert rooms.room_state(code, host["token"], {"move": "e2e4", "ply": 0}) == first
        assert rooms.room_state(code, guest, {"move": "e7e5", "ply": 1})["moves"] == ["e4", "e5"]


def test_account_archive_invite_rotation_code_and_guest_rejoin(monkeypatch, tmp_path):
    import secrets
    import pytest
    from faithsparks.services import chess_coach_rooms as rooms

    _signed_in_client(monkeypatch)
    monkeypatch.setitem(website.app.config, "TESTING", True)
    monkeypatch.setitem(website.app.config, "CHESS_ROOMS_SQLITE", tmp_path / "chess.sqlite")
    monkeypatch.setattr(rooms, "_gate", lambda *args: None)
    with website.app.test_request_context():
        with pytest.raises(rooms.RoomError, match="Sign in"):
            rooms.account()
        host = rooms.create("w", "owner")
        code = host["state"]["code"]
        other = secrets.token_urlsafe(32)
        with pytest.raises(rooms.RoomError, match="Game not found"):
            rooms.account_room("other account", code)
        replacement = rooms.account_room("owner", code, "replace")
        with pytest.raises(rooms.RoomError):
            rooms.join(host["invite"], other)
        with pytest.raises(rooms.RoomError):
            rooms.join(None, other, host["joinCode"])
        old_guest = secrets.token_urlsafe(32)
        formatted = replacement["joinCode"][:4].lower() + "-" + replacement["joinCode"][4:].lower()
        assert rooms.join(None, old_guest, formatted)["side"] == "b"
        assert rooms.join(None, old_guest, formatted)["ready"]
        with pytest.raises(rooms.RoomError, match="already been used"):
            rooms.join(None, other, formatted)
        rooms.room_state(code, host["token"], {"move": "e2e4", "ply": 0})
        assert rooms.account_room("owner", code)["state"]["moves"] == ["e4"]
        recovery = rooms.account_room("owner", code, "rejoin")
        assert rooms.room_state(code, old_guest)["moves"] == ["e4"]
        assert rooms.join(recovery["invite"], other)["moves"] == ["e4"]
        with pytest.raises(rooms.RoomError, match="does not have a seat"):
            rooms.room_state(code, old_guest)

        saved_id = secrets.token_hex(12)
        payload = {"mode": "local", "player": "w", "level": 1, "physical": False,
                   "moves": ["f3", "e5", "g4", "Qh4#"], "revision": 0}
        saved = rooms.saved_game("owner", saved_id, payload)
        assert saved["result"] == "Black wins"
        assert rooms.saved_game("owner", saved_id, payload) == saved
        assert {record["id"] for record in rooms.game_list("owner")} == {code, saved_id}
        assert rooms.game_list("other account") == []
        with pytest.raises(rooms.RoomError, match="Game not found"):
            rooms.saved_game("other account", saved_id)
        with pytest.raises(rooms.RoomError, match="newer version"):
            rooms.saved_game("owner", saved_id, {**payload, "moves": ["d4"]})
        second_id = secrets.token_hex(12)
        assert rooms.saved_game("owner", second_id, {**payload, "moves": ["d4"]})["moves"] == ["d4"]
        assert rooms.saved_game("owner", saved_id)["moves"] == payload["moves"]


def test_chess_names_takeback_revisions_and_swapped_rematch(monkeypatch, tmp_path):
    import secrets
    import pytest
    from faithsparks.services import chess_coach_rooms as rooms

    client = _signed_in_client(monkeypatch)
    assert client.get("/chess-invite/assets/turn-alert-sw.js").status_code == 200
    monkeypatch.setitem(website.app.config, "TESTING", True)
    monkeypatch.setitem(website.app.config, "CHESS_ROOMS_SQLITE", tmp_path / "chess.sqlite")
    monkeypatch.setattr(rooms, "_gate", lambda *args: None)
    with website.app.test_request_context():
        host = rooms.create("w", "owner", "Sunday with Grandma")
        code = host["state"]["code"]
        white, black = host["token"], secrets.token_urlsafe(32)
        assert rooms.join(host["invite"], black)["title"] == "Sunday with Grandma"
        assert rooms.game_list("owner")[0]["turn"] == "w"
        renamed = rooms.account_room("owner", code, "rename", title="Grandma")
        assert renamed["state"]["title"] == "Grandma"
        first = rooms.room_state(code, white, {"move": "f2f3", "ply": 0, "revision": renamed["state"]["revision"]})
        offer = rooms.room_state(code, white, {"action": "offer", "revision": first["revision"]})
        assert rooms.room_state(code, black)["moves"] == ["f3"]
        with pytest.raises(rooms.RoomError):
            rooms.room_state(code, white, {"action": "accept", "revision": offer["revision"]})
        declined = rooms.room_state(code, black, {"action": "decline", "revision": offer["revision"]})
        assert declined["moves"] == ["f3"]
        pending = rooms.room_state(code, white, {"action": "offer", "revision": declined["revision"]})
        accepted = rooms.room_state(code, black, {"action": "accept", "revision": pending["revision"]})
        assert accepted["moves"] == []
        with pytest.raises(rooms.RoomError):
            rooms.room_state(code, white, {"move": "e2e4", "ply": 0, "revision": renamed["state"]["revision"]})
        with pytest.raises(rooms.RoomError):
            rooms.account_room("owner", code, "rematch")
        position = accepted
        for ply, (token, move) in enumerate([(white, "f2f3"), (black, "e7e5"), (white, "g2g4"), (black, "d8h4")]):
            position = rooms.room_state(code, token, {"move": move, "ply": ply, "revision": position["revision"]})
        rematch = rooms.account_room("owner", code, "rematch")
        assert rooms.account_room("owner", code, "rematch") == rematch
        new_code = rematch["state"]["code"]
        assert rematch["state"]["moves"] == [] and rematch["state"]["side"] == "b"
        assert rooms.room_state(new_code, black)["side"] == "w"
        assert rooms.room_state(code, black)["rematch"] == new_code
        assert rooms.room_state(code, white)["moves"] == ["f3", "e5", "g4", "Qh4#"]
