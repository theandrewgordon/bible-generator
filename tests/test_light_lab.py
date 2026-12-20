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
    assert b"Know the Word" in response.data
    assert b"Choose learner or team" in response.data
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
def test_private_learning_cards_and_artwork(client, monkeypatch, email, authorized, visible):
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
        assert "Soar Through History" not in head
        assert ('href="/labs/soar-through-history"' in body) == visible
        assert ('src="/labs/soar-through-history/everett.webp"' in body) == (visible and path == "/")
        assert "Light Lab" not in head
        assert ('href="/labs/light-lab"' in body) == visible
        assert ('src="/labs/light-lab/opening.webp"' in body) == (visible and path == "/")

    for path in ("/labs/soar-through-history", "/labs/learningadventure/history",
                 "/labs/soar-through-history/everett.webp"):
        with client.get(path) as response:
            assert response.status_code == (200 if visible else 404)
            if visible:
                assert response.cache_control.private and response.cache_control.no_store
                assert "noindex" in response.headers["X-Robots-Tag"]
                if path.endswith(".webp"):
                    assert response.mimetype == "image/webp"
                else:
                    assert b"Everett the Eagle" in response.data
                    assert b"Indigenous North America" in response.data
                    assert b"Contemporary America" in response.data
                    assert b"Perseverance" in response.data
            else:
                assert b"Perseverance" not in response.data

    for scene in ("opening", "welcome", "guides", "complete",
                  "thea", "mateo", "everett", "bonnie", "rowdy", "millie", "workshop",
                  "gospel-eden", "gospel-fall", "gospel-cup", "gospel-cross",
                  "gospel-risen", "gospel-gift", "gospel-embrace"):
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
    assert len(catalog["references"]) == 80
    assert set(catalog["passages"]) == set(catalog["references"])
    assert catalog["passages"]["John 8:12"].endswith("the light that leads to life.”")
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


@pytest.mark.skipif(os.getenv("RUN_LIGHT_LAB_BROWSER_TESTS") != "1", reason="Opt-in Chromium check")
def test_guided_practice_and_optional_songs(client):
    from urllib.parse import urlsplit
    from playwright.sync_api import sync_playwright

    as_user(client, "admin@example.test")
    path = "/labs/light-lab"
    external = []
    spoken = []

    def serve(route):
        req = route.request
        url = urlsplit(req.url)
        if url.hostname != "lab.test":
            external.append(req.url)
            return route.abort()
        if url.path == "/static/js/labs-voice.js":
            return route.fulfill(path=Path(__file__).resolve().parents[1] / "static/js/labs-voice.js",
                                 content_type="application/javascript")
        if url.path == "/labs/voice/session":
            return route.fulfill(json={"csrf": "test", "profile": "coral"})
        if url.path == "/labs/voice/tts":
            assert req.post_data_json["game"] == "light-lab"
            spoken.append(req.post_data_json["text"])
            return route.fulfill(body=spoken[-1], content_type="audio/mpeg")
        if url.path not in (path, path + "/state"):
            return route.fulfill(status=204)
        response = client.open(url.path, method=req.method, data=req.post_data,
                               content_type="application/json",
                               headers={"X-CSRF-Token": req.headers.get("x-csrf-token", "")})
        route.fulfill(status=response.status_code, body=response.data, content_type=response.content_type)

    with sync_playwright() as pw:
        browser = pw.chromium.launch(executable_path=shutil.which("chromium"))
        page = browser.new_page(viewport={"width": 390, "height": 844})
        page.add_init_script("""
            window.readings = [];
            window.Audio = class {
                constructor(src) { this.src = src; }
                async play() {
                    this.text = await (await fetch(this.src)).text();
                    if (this.onended) readings.push(this);
                }
                pause() {}
            };
        """)
        page.route("**/*", serve)
        page.set_default_timeout(4000)
        page.goto("https://lab.test" + path)

        def click(action):
            page.locator(f'[data-action="{action}"]').first.click()

        initial_state = client.get(path + "/state").json["state"]
        assert [label.strip() for label in page.locator(".launch button").all_inner_texts()] == ["Know the Gospel", "Know the Word", "Family Focus"]
        page.click(".launch [data-view=family]")
        assert "Psalm 119:105" in page.inner_text("#family-reading")
        page.select_option("#family-ref", "Galatians 6:9")
        assert "Galatians 6:9" in page.inner_text("#family-reading")
        assert page.locator("#family-reading li").count() >= 2
        page.click(".focus [data-view=home]")
        page.click(".launch [data-view=gospel]")
        assert "Genesis 1:31" in page.text_content(".gospel cite")
        page.click(".gospel [data-view=home]")
        page.click(".launch [data-view=family]")
        page.click("header [data-view=gospel]")
        click("gospel-next")
        click("gospel-back")
        for index, ref in enumerate(("Genesis 1:31", "Romans 5:12", "Romans 3:23", "Romans 5:8",
                                     "1 Corinthians 15:4", "Ephesians 2:8", "Mark 1:15")):
            if index:
                click("gospel-next")
            assert page.locator(".gospel .steps button").count() == 7
            assert page.locator(".gospel [aria-current=step]").get_attribute("data-value") == str(index)
            assert page.inner_text(".gospel cite").casefold() == (ref + " · NLT").casefold()
            assert page.evaluate("document.documentElement.scrollWidth <= innerWidth")
            page.evaluate("readings.length = 0")
            click("gospel-listen")
            page.wait_for_function("readings.length > 0")
            assert page.inner_text(".gospel blockquote") in page.evaluate("readings.at(-1).text")
            assert "Computer-generated" in page.inner_text("#gospel-status")
            click("gospel-family")
            assert page.inner_text("[data-action=gospel-listen]") == "Listen"
            assert page.locator("dialog[open]").is_visible()
            assert page.inner_text("#gospel-title") == page.inner_text("dialog h3")
            assert "/gospel-" in page.locator(".gospel img").get_attribute("src")
            assert page.locator("dialog input, dialog textarea").count() == 0
            page.click("dialog button")
            assert not page.locator("dialog").is_visible()
        assert "trusted grown-up" in page.inner_text(".gospel-family")
        page.locator(".steps button").nth(2).click()
        assert "My brother did it!" in page.inner_text(".gospel article")
        page.locator(".steps button").last.click()
        assert "I broke it. I’m sorry I blamed my brother." in page.inner_text(".gospel article")
        page.get_by_role("button", name="Read again").click()
        assert "Genesis 1:31" in page.text_content(".gospel cite")
        page.click(".gospel [data-view=home]")
        assert client.get(path + "/state").json["state"] == initial_state

        click("begin")
        assert page.locator(".partners .card").count() == 6
        assert page.locator(".partners button").count() == 18
        page.get_by_role("button", name="Perseverance & Endurance with Rowdy").click()
        assert "Galatians 6:9" in page.inner_text(".topic-verses")
        assert "Psalm 119:105" not in page.inner_text(".topic-verses")
        page.get_by_role("button", name="Change topic").click()
        page.get_by_role("button", name="Wisdom with Thea").click()
        click("nlt")
        page.click(".family-song summary")
        song = page.locator(".family-song a")
        assert "724152399" in song.get_attribute("href")
        assert "noreferrer" in song.get_attribute("rel")
        assert not page.locator("iframe, audio, video").count()
        verse = "Your word is a lamp to guide my feet and a light for my path."
        page.evaluate("""() => {
            window.readings = [];
        }""")
        click("start-practice")
        assert not page.locator("#sing, #advance").count()
        assert "Computer-generated voice" in page.inner_text("#screen")
        assert "computer-generated voice" in page.inner_text("footer")
        assert page.is_disabled("#repeat")
        page.wait_for_function("readings.length > 0")
        page.evaluate("readings.pop().onerror()")
        assert page.is_enabled("#repeat")
        page.click("#listen")
        click("sound")
        assert page.is_enabled("#repeat") and "Sound is off" in page.inner_text("#warm-feedback")
        page.evaluate("readings.length = 0")
        click("sound")
        for i in range(3):
            page.wait_for_function("readings.length > 0")
            assert page.evaluate("readings.at(-1).text") == verse
            assert page.is_disabled("#repeat")
            page.evaluate("readings.pop().onended()")
            assert "Your turn" in page.inner_text("#warm-feedback")
            if i == 0:
                page.click("#listen")
                assert page.is_disabled("#repeat")
                page.wait_for_function("readings.length > 0")
                assert spoken.count(verse) == 1
                page.evaluate("readings.pop().onended()")
                assert "0 of 5" in page.inner_text(".warm-stars")
            page.click("#repeat")
        with page.expect_response(lambda r: r.request.method == "POST" and '"step":1' in r.request.post_data):
            page.click("#advance")
        page.reload()
        page.wait_for_selector(".resume")
        page.click(".launch [data-view=family]")
        assert verse in page.inner_text("#family-reading")
        page.click(".focus [data-view=home]")
        for width, height in [(1280, 720), (390, 844)]:
            page.set_viewport_size({"width": width, "height": height})
            assert page.locator(".launch button, .resume").evaluate_all(
                "buttons => buttons.every(b => b.getBoundingClientRect().bottom <= innerHeight && b.getBoundingClientRect().right <= innerWidth)"
            )
        click("resume")
        click("start-practice")
        words = verse.split()
        for step in range(1, 5):
            if step == 4:
                pieces = [" ".join(words[i:i+2]) for i in range(0, len(words), 2)]
            else:
                parts = page.locator("#restore").inner_text().split()
                pieces = [words[i] for i, part in enumerate(parts) if part == "___"]
                assert len(pieces) == step
            for piece in pieces:
                page.locator("#bank").get_by_text(piece, exact=True).and_(page.locator("button:enabled")).first.click()
            page.click("#advance")
        page.click("#hint")
        page.fill("#write-verse", "An incomplete answer")
        page.click("#check")
        assert verse in page.inner_text("#warm-feedback")
        page.fill("#write-verse", verse.lower().rstrip("."))
        with page.expect_response(lambda r: r.request.method == "POST" and '"warmup":null' in r.request.post_data):
            page.click("#check")
        state = client.get(path + "/state").json["state"]
        record = state["progress"]["p1"][state["verses"][0]["id"]]
        assert record["correct"] == 6 and not record["mastered"]
        assert record["activities"] == ["read", "multi", "puzzle", "recall"]
        assert "An incomplete answer" not in json.dumps(state)
        click("start-challenge")
        assert page.locator("#round-timer").is_visible()
        click("quit-round")
        page.get_by_role("button", name="Choose another verse").click()
        page.get_by_role("button", name="Change topic").click()
        page.get_by_role("button", name="Hope with Mateo").click()
        page.locator(".topic-verses button").filter(has_text="Romans 12:12").click()
        click("sound")
        click("start-practice")
        with page.expect_response(lambda r: r.request.method == "POST" and '"reps":1' in r.request.post_data):
            page.click("#repeat")
        click("return-briefing")
        page.get_by_role("button", name="Choose another verse").click()
        page.get_by_role("button", name="Change topic").click()
        page.get_by_role("button", name="Perseverance & Endurance with Rowdy").click()
        shared = page.locator(".topic-verses button").filter(has_text="Romans 12:12")
        assert "Continue practice" in shared.inner_text()
        with page.expect_response(lambda r: r.request.method == "POST" and '"topic":1' in r.request.post_data):
            shared.click()
        page.reload()
        click("resume")
        assert "Rowdy · Perseverance & Endurance" in page.inner_text("#partner")
        click("start-practice")
        assert "1 of 5" in page.inner_text(".warm-stars")
        click("return-briefing")
        page.get_by_role("button", name="Choose another verse").click()
        page.get_by_role("button", name="Change topic").click()
        for name in ["Honesty with Thea", "Joy with Mateo", "Trust with Everett",
                     "Self-Control with Bonnie", "Discipline & Hard Work with Rowdy",
                     "Obedience with Millie"]:
            page.get_by_role("button", name=name, exact=True).click()
            assert page.locator(".topic-verses button").count() == 6
            assert name.split(" with ")[0] in page.inner_text("#partner")
            assert page.evaluate("document.documentElement.scrollWidth <= innerWidth")
            page.get_by_role("button", name="Change topic").click()
        page.get_by_role("button", name="Honesty with Thea").click()
        with page.expect_response(lambda r: r.request.method == "POST" and "Proverbs 12:22" in r.request.post_data):
            page.locator(".topic-verses button").first.click()
        page.reload()
        click("resume")
        assert "Thea · Honesty" in page.inner_text("#partner")
        assert "Proverbs 12:22" in page.inner_text("#screen")
        assert not external
        browser.close()


def test_full_verses_in_puzzles_and_song_coverage(client):
    as_user(client, "admin@example.test")
    page = client.get("/labs/light-lab").get_data(as_text=True)
    catalog = page.split('id="nlt-catalog">')[1].split("</script>")[0]
    script = (Path(__file__).resolve().parents[1] / "templates/labs_light_lab_js.html").read_text()
    # Run the actual activity builders without a browser or network.
    setup = """
    const assert = require('node:assert/strict');
    const document = {
        querySelector: () => ({}),
        getElementById: () => ({textContent: process.argv[2]}),
        addEventListener() {}
    };
    const window = {addEventListener() {}};
    """
    checks = """
    const topics = guides.flatMap(g=>g.topics);
    assert.ok(guides.every(g=>g.topics.length===3));
    assert.equal(new Set(topics.map(t=>t[0])).size,18);
    for (const [topic,,refs] of topics) {
      assert.equal(refs.length,6,topic);
      assert.equal(new Set(refs).size,6,topic);
    }
    assert.deepEqual(new Set(topics.flatMap(t=>t[2])),new Set(catalog.references));
    for (const reference of catalog.references) {
      const text = catalog.passages[reference];
      const verse = {id:'test', reference:nltLabel(reference), text};
      state.verses = [verse];
      assert.match(familySong(verse), /https:\\/\\/(www.youtube.com|music.apple.com)\\//);
      assert.equal(warmPuzzle(wordsFor(verse), 4).pieces.join(' '), text);
      for (const activity of ['puzzle', 'order']) {
        const q = makeRound(verse.id, 'p1', 'practice', activity);
        assert.equal(q.pieces.sort((a,b)=>a.id-b.id).map(p=>p.text).join(' '), text);
        assert.equal(q.answer, text);
      }
      for (const activity of ['spot','phrase','next','match']) {
        const q = makeRound(verse.id, 'p1', 'practice', activity);
        assert.equal(q.words.join(' '), text);
        assert.equal(q.display, undefined);
      }
    }
    assert.equal(familySong({reference:'Unknown 1:1'}), '');
    """
    subprocess.run(["node", "-", catalog], input=setup + script.replace("  load();", checks),
                   text=True, check=True, timeout=15)


def test_two_learners_can_save_the_expanded_catalog(client):
    as_user(client, "admin@example.test")
    uri = "/labs/light-lab/state"
    verses = [{"id": f"nlt-{i}", "reference": f"{ref} (NLT)", "text": text}
              for i, (ref, text) in enumerate(public._LIGHT_LAB_NLT.items())]
    players = [{"id": "p1", "name": "One"}, {"id": "p2", "name": "Two"}]
    history = [{"activity": activity, "date": "2026-01-01", "correct": True,
                "kind": "practice" if i < 6 else "challenge", "seconds": 12}
               for i, activity in enumerate(["read", "multi", "multi", "multi", "puzzle",
                                             "recall", "type", "phrase"])]
    record = {"attempts": 8, "correct": 8, "mastered": True, "challengeWins": 2,
              "history": history, "activities": ["read", "multi", "puzzle", "recall", "type", "phrase"]}
    progress = {p["id"]: {v["id"]: record for v in verses} for p in players}
    state = {"goal": 12, "players": players, "verses": verses, "progress": progress}
    data = json.dumps({"state": state}, separators=(",", ":"), ensure_ascii=False).encode()
    response = client.post(uri, data=data, content_type="application/json",
                           headers={"X-CSRF-Token": "csrf-test"})
    assert response.status_code == 200, len(data)
    assert client.get(uri).json["state"] == state
    oversized = client.post(uri, data=b" " * 400_001, content_type="application/json",
                            headers={"X-CSRF-Token": "csrf-test"})
    assert oversized.status_code == 413
    assert client.get(uri).json["state"] == state


def test_nlt_lookup_and_saved_text_verification(client, monkeypatch):
    from faithsparks.services import scripture
    url = "/labs/light-lab/nlt/lookup"
    assert client.get(url, query_string={"ref": "John 3:16"}).status_code == 404
    as_user(client, "admin@example.test")
    calls = []

    def provider(ref, edition):
        calls.append((ref, edition))
        return "Verified test verse" if ref == "John 3:16" else None

    monkeypatch.setattr(scripture, "fetch_verse_text", provider)
    assert client.get(url, query_string={"ref": "John 3:16 (KJV)"}).status_code == 400
    starter = client.get(url, query_string={"ref": "psalm 119:105"}).json
    assert starter["text"] == public._LIGHT_LAB_NLT["Psalm 119:105"]
    assert not calls
    assert client.get(url, query_string={"ref": "John 3:17"}).status_code == 503
    custom = client.get(url, query_string={"ref": "John 3:16"}).json
    assert calls == [("John 3:17", "nlt"), ("John 3:16", "nlt")]
    state = {"goal": 12, "players": [{"id": "p1", "name": "Explorer"}], "progress": {},
             "verses": [dict(starter, id="one"), dict(custom, id="two"),
                        dict(starter, id="wrong", text="Thy word is a lamp"),
                        dict(custom, id="changed", text="Some different wording"),
                        dict(starter, id="older", reference="Psalm 119:105 (KJV)")]}
    uri = "/labs/light-lab/state"
    assert client.post(uri, json={"state": state}, headers={"X-CSRF-Token": "csrf-test"}).status_code == 200
    loaded = client.get(uri).json
    assert loaded["verified"] == ["one", "two"]
    assert loaded["state"] == state
