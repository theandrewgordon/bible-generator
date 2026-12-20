from types import SimpleNamespace
from unittest.mock import MagicMock

from flask import Flask, session
from faithsparks.services import lab_voice as voice


def test_adventure_host_reuses_one_clip_and_rejects_unknown_lines(monkeypatch):
    app = Flask(__name__)
    app.secret_key = "test-only"
    clips = {}
    fake = MagicMock()
    speech = fake.return_value.__enter__.return_value.audio.speech.create
    speech.return_value.read.return_value = b"sample"
    monkeypatch.setenv("OPENAI_API_KEY", "test-only")
    monkeypatch.delenv("LAB_VOICE_DISABLED", raising=False)
    monkeypatch.setattr(voice, "OpenAI", fake)
    monkeypatch.setattr(voice, "_get_bucket", lambda: True)
    monkeypatch.setattr(voice, "get_client_ip", lambda: "test")
    monkeypatch.setattr(voice, "ai_budget_ok", lambda *_: True)
    monkeypatch.setattr(voice, "check_rate_limit", lambda *a, **kw: SimpleNamespace(allowed=True))
    monkeypatch.setattr(voice, "download_storage_bytes", clips.get)
    monkeypatch.setattr(voice, "upload_storage_bytes", lambda audio, path, **kw: clips.setdefault(path, audio))

    def send(text):
        with app.test_request_context("/", method="POST", headers={"X-CSRF-Token": "test"},
                                      json={"game": "bodybeat", "text": text}):
            session["_csrf_token"] = "test"
            return voice.speak()

    assert send("Not a permitted line").status_code == 400
    assert send("Dig for gold!").headers["X-TTS-Cache"] == "MISS"
    assert send("Dig for gold!").headers["X-TTS-Cache"] == "HIT"
    assert speech.call_count == 1
    assert speech.call_args.kwargs["instructions"] == voice.HOST_STYLE
