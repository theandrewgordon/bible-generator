"""OpenAI Realtime narration of bounded chess move phrases."""

import base64
import hashlib
import hmac
import io
import json
import os
import re
import time
import wave

from flask import Response, current_app, request, session

from faithsparks.services.ai_budget import ai_budget_ok
from faithsparks.services.rate_limit import check_rate_limit
from faithsparks.services.storage import download_storage_bytes, upload_storage_bytes
from faithsparks.util.request_utils import get_client_ip

MODEL = "gpt-realtime-2.1-mini"
VOICE = "marin"
SAMPLE_RATE = 24000
MAX_AUDIO = SAMPLE_RATE * 2 * 12
PIECES = dict(p="pawn", n="knight", b="bishop", r="rook", q="queen", k="king")
COLORS = dict(w="White", b="Black")
PROMOTION = frozenset({"q", "r", "b", "n"})
DIGITS = dict(zip("12345678", ("one", "two", "three", "four", "five", "six", "seven", "eight")))
FIELDS = {"color", "piece", "from", "to", "promotion", "castle"}


def _phrase(move):
    if not isinstance(move, dict) or set(move) != FIELDS or not all(isinstance(value, str) for value in move.values()):
        return None
    color, piece, origin, target, promotion, castle = (move[field] for field in (
        "color", "piece", "from", "to", "promotion", "castle"
    ))
    if color not in COLORS or piece not in PIECES or not all(re.fullmatch(r"[a-h][1-8]", square) for square in (origin, target)):
        return None
    if origin == target:
        return None
    if castle:
        rank = "1" if color == "w" else "8"
        destinations = {"k": "g", "q": "c"}
        if (
            castle not in destinations or piece != "k" or promotion
            or origin != "e" + rank or target != destinations[castle] + rank
        ):
            return None
        return f"{COLORS[color]} castles {'kingside' if castle == 'k' else 'queenside'}."
    if promotion and (
        promotion not in PROMOTION or piece != "p"
        or (origin[1], target[1]) != (("7", "8") if color == "w" else ("2", "1"))
    ):
        return None
    start = " ".join((origin[0].upper(), DIGITS[origin[1]]))
    end = " ".join((target[0].upper(), DIGITS[target[1]]))
    suffix = f", promotes to {PIECES[promotion]}" if promotion else ""
    return f"{COLORS[color]} {PIECES[piece]}, {start} to {end}{suffix}."


def _normalize(text):
    return re.sub(r"[^a-z0-9]", "", "".join(DIGITS.get(char, char) for char in text.lower()))


def _make_clip(phrase):
    from websocket import create_connection

    pcm = bytearray()
    transcript = ""
    connection = create_connection(
        f"wss://api.openai.com/v1/realtime?model={MODEL}",
        header={"Authorization": "Bearer " + os.environ["OPENAI_API_KEY"]},
        timeout=4,
    )
    try:
        connection.send(json.dumps({"type": "response.create", "response": {
            "conversation": "none",
            "output_modalities": ["audio"],
            "audio": {"output": {"voice": VOICE, "format": {"type": "audio/pcm", "rate": SAMPLE_RATE}}},
            "instructions": "Read the supplied chess announcement verbatim. Speak clearly and add no words.",
            "input": [{"type": "message", "role": "user", "content": [{"type": "input_text", "text": phrase}]}],
        }}))
        deadline = time.monotonic() + 8
        while time.monotonic() < deadline:
            event = json.loads(connection.recv())
            kind = event.get("type")
            if kind == "response.output_audio.delta":
                pcm.extend(base64.b64decode(event["delta"], validate=True))
                if len(pcm) > MAX_AUDIO:
                    return None
            elif kind == "response.output_audio_transcript.done":
                transcript = event.get("transcript", "")
            elif kind == "response.done":
                if event["response"]["status"] != "completed":
                    return None
                break
            elif kind == "error":
                return None
        else:
            return None
    finally:
        connection.close(timeout=0.5)
    if not pcm or len(pcm) % 2 or _normalize(transcript) != _normalize(phrase):
        return None
    output = io.BytesIO()
    with wave.open(output, "wb") as audio:
        audio.setparams((1, 2, SAMPLE_RATE, 0, "NONE", "not compressed"))
        audio.writeframes(pcm)
    return output.getvalue()


def speak_move():
    if not request.is_json or request.content_length is None or request.content_length > 512:
        return Response(status=400)
    token = request.headers.get("X-CSRF-Token", "")
    expected = session.get("_csrf_token", "")
    if request.headers.get("Sec-Fetch-Site") == "cross-site" or not token or not expected or not hmac.compare_digest(token, expected):
        return Response(status=403)
    phrase = _phrase(request.get_json(silent=True))
    if phrase is None:
        return Response(status=400)
    if os.getenv("LAB_VOICE_DISABLED", "").lower() in {"1", "true", "yes", "on"}:
        return Response(status=503)

    key = hashlib.sha256(f"v1\n{MODEL}\n{VOICE}\n{phrase}".encode()).hexdigest()
    path = f"learning_labs/audio/chess_coach/{key}.wav"
    try:
        audio = download_storage_bytes(path)
        if not audio:
            if not os.getenv("OPENAI_API_KEY"):
                return Response(status=503)
            ip = hmac.new(str(current_app.secret_key).encode(), get_client_ip().encode(), hashlib.sha256).hexdigest()
            limits = [
                ("chess_voice_clip", key, 1, 60),
                ("chess_voice_ip", ip, 20, 60),
                ("chess_voice_ip_day", ip, 100, 86400),
                ("chess_voice_global", "all", 500, 86400),
            ]
            for scope, value, limit, window in limits:
                if not check_rate_limit(scope, value, limit=limit, window_seconds=window, fail_closed=True).allowed:
                    return Response(status=429)
            if not ai_budget_ok("learning_labs_tts", 3):
                return Response(status=503)
            audio = _make_clip(phrase)
            if not audio:
                return Response(status=503)
            upload_storage_bytes(audio, path, content_type="audio/wav")
    except Exception:
        current_app.logger.warning("Chess Coach narration unavailable")
        return Response(status=503)
    return Response(audio, mimetype="audio/wav", headers={"Cache-Control": "private, max-age=86400", "X-AI-Voice": "OpenAI"})
