from pathlib import Path
from types import SimpleNamespace

from flask import Flask

from faithsparks.views import public


def test_quill_admin_preview(monkeypatch):
    app = Flask(__name__, template_folder=str(Path(__file__).resolve().parents[1] / "templates"))
    app.secret_key = "quill-test"
    app.register_blueprint(public.bp)
    google = SimpleNamespace(authorized=False)
    monkeypatch.setattr(public, "google", google)
    monkeypatch.setenv("ADMIN_EMAILS", " Admin@example.test ")
    client = app.test_client()
    url = "/labs/admin?preview=quill"
    for email, authorized in [("", False), ("family@example.test", True), ("admin@example.test", False),
                              ("admin@example.test", True)]:
        google.authorized = authorized
        with client.session_transaction() as sess:
            sess["user_email"] = email
        with client.get(url) as response:
            if not authorized or email != "admin@example.test":
                assert response.status_code == 404
                assert b"Sentence Showdown" not in response.data
                continue
            assert response.status_code == 200
            assert b"Sentence Showdown" in response.data
            assert b"Word Warm-Up" in response.data
            assert b"Read & Rhyme" in response.data
            assert b"Sing along" not in response.data
            assert b"<title>The World I Write</title>" in response.data
            assert b'alt="The World I Write"' in response.data
            assert b"crafting a love of writing" not in response.data
            assert response.data.count(b"data:image/webp;base64,") == 6
            assert response.data.count(b"data:image/avif;base64,") == 19
            assert b'content="noindex,nofollow,noarchive"' in response.data
