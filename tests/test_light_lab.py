"""Light Lab stays admin-only and preserves a private, CSRF-protected memory log."""
import json
import os
import shutil
import subprocess
from pathlib import Path
from types import SimpleNamespace

import pytest
from flask import Flask, g

from faithsparks.views import public


class FakeStateDoc:
    def __init__(self):
        self.value = None

    def get(self):
        return SimpleNamespace(exists=self.value is not None, to_dict=lambda: self.value)

    def set(self, data, merge=True):
        self.value = data


class FakeStore:
    def __init__(self):
        self.doc = FakeStateDoc()

    def collection(self, _name):
        return self

    def document(self, _name):
        return self

    def get(self):
        return self.doc.get()

    def set(self, data, merge=True):
        self.doc.set(data, merge=merge)


@pytest.fixture
def client(monkeypatch):
    root = Path(__file__).resolve().parents[1]
    app = Flask(__name__, template_folder=str(root / "templates"))
    app.secret_key = "light-lab-test"
    app.jinja_env.globals["csrf_token"] = lambda: "csrf-test"
    app.register_blueprint(public.bp)
    monkeypatch.setattr(public, "google", SimpleNamespace(authorized=True))
    monkeypatch.setenv("ADMIN_EMAILS", "admin@example.test")
    store = FakeStore()
    monkeypatch.setattr(public, "db", lambda: store)
    return app.test_client()


def as_user(client, email):
    with client.session_transaction() as s:
        s["user_email"] = email
        s["_csrf_token"] = "csrf-test"


def test_private_page_and_api_reject_unprivileged_users(client):
    assert client.get("/labs/light-lab").status_code == 404
    assert client.get("/labs/light-lab/state").status_code == 404
    as_user(client, "viewer@example.test")
    assert client.get("/labs/light-lab").status_code == 404
    assert client.get("/labs/light-lab/state").status_code == 404
    assert client.post("/labs/light-lab/state", json={"state": {}}, headers={"X-CSRF-Token": "csrf-test"}).status_code == 404


def test_admin_can_see_private_game_with_noindex_and_inline_assets(client):
    as_user(client, "admin@example.test")
    response = client.get("/labs/light-lab")
    assert response.status_code == 200
    assert b"Light Lab" in response.data
    assert b"Start adventure" in response.data
    assert b"Choose your lab partner" in response.data
    assert b"Fourteen" in response.data
    assert b"noindex" in response.data
    assert response.headers["Cache-Control"] == "private, no-store"
    assert "noindex" in response.headers["X-Robots-Tag"]


def test_csrf_required_and_account_log_roundtrips(client):
    as_user(client, "admin@example.test")
    state = {
        "goal": 12,
        "verses": [{"id": "v1", "reference": "Test 1:1", "text": "A parent enters this example verse."}],
        "players": [{"id": "p1", "name": "Explorer"}],
        "progress": {"p1": {"v1": {"attempts": 1, "correct": 1, "mastered": False, "history": []}}},
    }
    uri = "/labs/light-lab/state"
    assert client.post(uri, json={"state": state}).status_code == 403
    assert client.post(uri, json={"state": state}, headers={"X-CSRF-Token": "wrong"}).status_code == 403
    bad = {**state, "verses": [{"id": "v1", "reference": "X", "text": ""}]}
    assert client.post(uri, json={"state": bad}, headers={"X-CSRF-Token": "csrf-test"}).status_code == 400
    result = client.post(uri, json={"state": state}, headers={"X-CSRF-Token": "csrf-test"})
    assert result.status_code == 200
    assert result.json["ok"] is True
    loaded = client.get(uri)
    assert loaded.status_code == 200
    assert loaded.json["state"] == state


@pytest.mark.skipif(not shutil.which("node"), reason="Node is not installed")
def test_bundled_javascript_syntax():
    path = Path(__file__).resolve().parents[1] / "templates" / "labs_light_lab_js.html"
    check = subprocess.run(["node", "--check"], input=path.read_text(), capture_output=True, text=True, timeout=15)
    assert check.returncode == 0, check.stderr


@pytest.mark.parametrize("email,authorized,visible", [
    (None, False, False),
    ("viewer@example.test", True, False),
    ("admin@example.test", False, False),
    ("Admin@example.test", True, True),
])
def test_light_lab_cards_and_artwork(client, monkeypatch, email, authorized, visible):
    app = client.application
    app.testing = True
    app.jinja_env.globals.update(env=lambda key, default=None: default, theme={}, site_content={}, static_v="test")
    for endpoint in ("google.login", "pwa_manifest", "service_worker", "plus_pricing", "prints"):
        app.add_url_rule("/" + endpoint, endpoint, lambda: "")

    @app.before_request
    def learning_host():
        g.site_kind = "learning"

    monkeypatch.setattr(public.google, "authorized", authorized)
    monkeypatch.setattr(public, "_get_game_of_week", lambda: None)
    monkeypatch.setattr(public, "get_proverb_of_day", lambda: None)
    if email:
        as_user(client, email)

    for path in ("/", "/labs"):
        response = client.get(path)
        assert response.status_code == 200
        head, body = response.get_data(as_text=True).split("</head>", 1)
        assert "Light Lab" not in head
        assert ('href="/labs/light-lab"' in body) == visible
        assert ('src="/labs/light-lab/opening.webp"' in body) == (visible and path == "/")

    for scene in ("opening", "welcome", "guides", "complete",
                  "thea", "mateo", "everett", "bonnie", "rowdy", "millie", "workshop"):
        with client.get(f"/labs/light-lab/{scene}.webp") as image:
            assert image.status_code == (200 if visible else 404)
            if visible:
                assert image.mimetype == "image/webp"
                assert image.data[8:12] == b"WEBP"
                assert image.headers["Cache-Control"] == "private, no-store"


def test_artwork_allowlist_and_saved_adventure(client):
    as_user(client, "admin@example.test")
    assert client.get("/labs/light-lab/unknown.webp").status_code == 404
    state = {
        "goal": 12,
        "players": [{"id": "p1", "name": "Explorer", "guide": 0}],
        "verses": [{"id": "kjv-0", "reference": "Psalm 119:105 (KJV)",
                    "text": "Thy word is a lamp unto my feet, and a light unto my path."}],
        "progress": {"p1": {"kjv-0": {"mastered": True, "challengeWins": 2}}},
        "adventure": {"pid": "p1", "vid": "kjv-0", "mode": "solo"},
    }
    uri = "/labs/light-lab/state"
    result = client.post(uri, json={"state": state}, headers={"X-CSRF-Token": "csrf-test"})
    assert result.status_code == 200
    assert client.get(uri).get_json()["state"] == state


def test_nlt_is_private_and_never_substitutes_another_translation(client, monkeypatch):
    from faithsparks.services import scripture
    calls = []

    def provider(reference, version):
        calls.append((reference, version))
        return "Test passage from provider" if reference == "Genesis 1:3" else None

    monkeypatch.setattr(scripture, "fetch_verse_text", provider)
    url = "/labs/light-lab/nlt/"
    assert client.get(url + "1").status_code == 404
    as_user(client, "viewer@example.test")
    assert client.get(url + "1").status_code == 404
    as_user(client, "admin@example.test")
    assert client.get(url + str(len(public._LIGHT_LAB_REFERENCES))).status_code == 404
    assert not calls
    response = client.get(url + "1")
    assert response.json["text"] == "Test passage from provider"
    assert response.headers["Cache-Control"] == "private, no-store"
    assert client.get(url + "2").status_code == 503
    assert calls == [("Genesis 1:3", "nlt"), ("Psalm 119:130", "nlt")]
    page = client.get("/labs/light-lab").data
    assert b"Your word is a lamp to guide my feet" in page
    assert b"Thy word is a lamp" not in page


def test_notices_stay_outside_the_dynamic_game_screen(client):
    as_user(client, "admin@example.test")
    page = client.get("/labs/light-lab").get_data(as_text=True)
    main, after_main = page.split("</main>", 1)
    assert 'id="screen"' in main
    assert page.count("<footer") == 1
    footer = after_main.split("</footer>", 1)[0]
    for notice in ("Tyndale House Foundation", "New Living Translation", "AI disclosure",
                   "Admin-only preview", "Learner names and progress"):
        assert notice in footer
    for path in ("scripture-attribution", "privacy", "terms", "copyright"):
        assert f'href="/{path}"' in footer
    assert "used by permission" not in footer.lower()
    assert "nlt-credit" not in page


def test_each_starter_has_family_discussion(client):
    as_user(client, "admin@example.test")
    page = client.get("/labs/light-lab").get_data(as_text=True)
    catalog = json.loads(page.split('id="nlt-catalog">')[1].split("</script>")[0])
    assert len(catalog["references"]) == 16
    for reference in catalog["references"]:
        questions = catalog["discussion"][reference]
        assert len(set(questions)) >= 2
        assert all(question.endswith("?") for question in questions)


def test_mastery_lights_the_room_without_a_counter(client):
    as_user(client, "admin@example.test")
    page = client.get("/labs/light-lab").get_data(as_text=True)
    assert "--lab-light" in page
    for fragment in ('role="progressbar"', "meter-label", "verses mastered",
                     "mastered by", "unique verses lighting the lab"):
        assert fragment not in page.lower()
