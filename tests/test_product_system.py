from pathlib import Path

from app import _is_latency_critical_path, app
from faithsparks.products import PRIMARY_NAVIGATION, PRODUCTS


ROOT = Path(__file__).resolve().parents[1]


def test_product_registry_has_task_first_navigation_and_formal_labs():
    assert [item["label"] for item in PRIMARY_NAVIGATION] == [
        "Prepare", "Worship", "Play", "My Library", "Labs"
    ]
    labs = [product for product in PRODUCTS if product["area"] == "labs"]
    assert {product["maturity"] for product in labs} <= {"beta", "experiment", "sandbox"}
    assert {product["id"] for product in labs} == {
        "weekflow", "coloring-studio", "games-lab", "same-brain", "reading-quest",
        "latin-quest", "math-fact-rally", "geo-detectives", "grammar-grove",
        "learning-adventure", "bodybeat", "scroll-quest", "chess-coach",
    }
    assert next(product for product in PRODUCTS if product["id"] == "same-brain")["path"] == "/same-brain"
    assert all(product["path"] != "/speeddie" for product in PRODUCTS)



def test_bodybeat_is_listed_and_serves_the_scoped_bundle(plus_visitor, monkeypatch, tmp_path):
    monkeypatch.setattr(app, "static_folder", str(tmp_path))
    with app.test_client() as client:
        assert b'href="/labs/bodybeat"' in client.get("/labs").data
        assert client.get("/labs/bodybeat").status_code == 503

        bundle = tmp_path / "labs" / "bodybeat"
        bundle.mkdir(parents=True)
        (bundle / "index.html").write_text("<title>BodyBeat</title>", encoding="utf-8")
        response = client.get("/labs/bodybeat")
    assert response.status_code == 200
    assert b"<title>BodyBeat</title>" in response.data
    assert response.headers["Referrer-Policy"] == "strict-origin-when-cross-origin"
    assert response.headers["Cache-Control"] == "private, no-store"
    assert "noindex" in response.headers["X-Robots-Tag"]


def test_geo_detectives_is_an_illustrated_guess_first_root_lab(plus_visitor, monkeypatch):
    from faithsparks.products import products_for

    from types import SimpleNamespace
    monkeypatch.setattr("faithsparks.views.public.google", SimpleNamespace(authorized=True))
    monkeypatch.setenv("ADMIN_EMAILS", "member@example.test")
    item = next(product for product in products_for("labs") if product["id"] == "geo-detectives")
    assert item["path"] == "/labs/learningadventure/geo"

    app.config.update(TESTING=True)
    with app.test_client() as client:
        labs = client.get("/labs/learningadventure")
        game = client.get("/labs/geo-detectives")
    assert labs.status_code == 200
    assert b"Geo You Know" in labs.data
    assert b'href="/labs/learningadventure/geo"' in labs.data
    assert game.status_code == 200
    assert game.mimetype == "text/html"
    assert game.headers["Cache-Control"] == "private, no-store"
    assert "noindex" in game.headers["X-Robots-Tag"]
    assert b'/static/labs/learning/geo/main-' in game.data
    import json
    data = json.loads((ROOT / 'frontend/learning-labs/geo/data.json').read_text())
    assert len(data['quest']) == 125
    assert len(data['compare']) == 55
    assert all(q['answer'] in q['choices'] for q in data['quest'])
    assert all(q['arts'][0] != q['arts'][1] for q in data['compare'])

def test_math_fact_rally_is_a_standalone_root_lab(plus_visitor):
    from faithsparks.products import products_for

    item = next(product for product in products_for("labs") if product["id"] == "math-fact-rally")
    assert item["path"] == "/labs/learningadventure/math"

    app.config.update(TESTING=True)
    with app.test_client() as client:
        labs = client.get("/labs/learningadventure")
        game = client.get("/labs/math-fact-adventure")
    assert labs.status_code == 200
    assert b"Math Fact Adventure" in labs.data
    assert b'href="/labs/learningadventure/math"' in labs.data
    assert game.status_code == 200
    assert b"Math Fact Adventure" in game.data
    assert game.mimetype == "text/html"
    assert game.headers["Cache-Control"] == "private, no-store"
    assert "noindex" in game.headers["X-Robots-Tag"]


def test_math_adventure_preserves_simple_journal_play_and_saved_progress():
    html = (ROOT / "static" / "labs" / "math-fact-rally.html").read_text(encoding="utf-8")
    assert 'id="math-quick"' in html
    assert 'id="homeOptions" class="home-options"' in html
    assert 'class="journal-page"' in html
    assert 'id="math-summary"' in html
    code = (ROOT / 'frontend/learning-labs/math/engine.js').read_text()
    assert "function nextDiscovery(p)" in code
    assert "learningPatterns(data)" in code
    assert "mathFactRally.v2" in code
    assert "restoreSession()" in code
    assert 'id="exportProgress"' in html


def test_reading_quest_is_paused_and_unreachable(monkeypatch, plus_visitor):
    from faithsparks.products import products_for
    from faithsparks.services import ai_budget
    from unittest.mock import Mock
    budget = Mock()
    provider = Mock()
    monkeypatch.setattr(ai_budget, 'ai_budget_ok', budget)
    monkeypatch.setattr('openai.OpenAI', provider)
    assert not any(p['id'] == 'reading-quest' for p in products_for('labs'))
    assert next(p for p in PRODUCTS if p['id'] == 'reading-quest')['hidden'] is True
    app.config.update(TESTING=True)
    with app.test_client() as client:
        for path in ('/labs', '/', '/prepare', '/families', '/churches', '/start-here'):
            response = client.get(path)
            assert response.status_code == 200
            assert b'Reading Quest' not in response.data
            assert b'/labs/reading-quest' not in response.data
        assert client.get('/labs/reading-quest').status_code == 404
        with client.session_transaction() as session:
            token = session['_csrf_token']
        assert client.post('/labs/reading-quest/tts', json={'cue': 'welcome'}, headers={'X-CSRF-Token': token}).status_code == 404
        assert client.get('/reading-quest').status_code == 404
        assert b'reading-quest' not in client.get('/sitemap.xml').data
    budget.assert_not_called()
    provider.assert_not_called()


def test_task_landing_pages_and_parent_brand_render(plus_visitor):
    app.config.update(TESTING=True)
    with app.test_client() as client:
        for path, expected in (
            ("/prepare", b"Gathering Builder"),
            ("/labs", b"Learning Adventure"),
            ("/families", b"Families &amp; Homeschool"),
            ("/churches", b"Churches &amp; Small Groups"),
        ):
            response = client.get(path)
            assert response.status_code == 200
            assert expected in response.data
            assert b"Faith Sparks" in response.data
            assert response.headers["Server-Timing"].startswith("app;dur=")
        assert b"Bring Scripture into the week you already have" in client.get("/families").data
        assert b"Prepare the gathering. Lead it from the room" in client.get("/churches").data


def test_labs_are_noindex_and_sitemap_only_lists_public_core_routes(plus_visitor):
    app.config.update(TESTING=True)
    with app.test_client() as client:
        labs = client.get("/labs")
        assert b'content="noindex,nofollow"' in labs.data

        sitemap = client.get("/sitemap.xml")
        assert sitemap.status_code == 200
        assert sitemap.mimetype == "application/xml"
        assert b"/prepare</loc>" in sitemap.data
        learning = client.get("/sitemap.xml", base_url="https://faithsparkslearning.com")
        assert b"/play</loc>" not in learning.data
        assert b"/family-game-night</loc>" in learning.data
        assert b"/labs" not in learning.data
        assert b"/families</loc>" in sitemap.data
        assert b"/churches</loc>" in sitemap.data
        assert b"/labs" not in sitemap.data
        assert b"/worship/live" not in sitemap.data


def test_speed_die_is_direct_url_only_and_not_faith_sparks_branded():
    app.config.update(TESTING=True)
    with app.test_client() as client:
        labs = client.get("/labs")
        speed_die = client.get("/speeddie")
    assert b"Speed Die" not in labs.data
    assert speed_die.status_code == 200
    assert b"Speed Die Helper" in speed_die.data
    assert b"Faith Sparks" not in speed_die.data
    assert speed_die.headers["X-Robots-Tag"] == "noindex, nofollow"


def test_homepage_uses_single_optimized_hero_and_task_language():
    app.config.update(TESTING=True)
    with app.test_client() as client:
        response = client.get("/")
    assert response.status_code == 200
    assert b"Bring Scripture into your homeschool day" in response.data
    assert "Make today’s worksheet".encode() in response.data
    assert b"Prepare worship" in response.data
    assert b"faith-sparks-home-hero.jpg" in response.data
    assert b"CopyworkStock/Copywork" not in response.data
    assert b"data-hero-images" not in response.data
    assert (ROOT / "static" / "faith-sparks-home-hero.jpg").stat().st_size < 300_000


def test_start_here_routes_by_audience_before_task():
    app.config.update(TESTING=True)
    with app.test_client() as client:
        response = client.get("/start-here")
    assert response.status_code == 200
    assert b"Start with your setting" in response.data
    assert b"Families &amp; Homeschool" in response.data
    assert b"Churches &amp; Small Groups" in response.data
    assert b'href="/families"' in response.data
    assert b'href="/churches"' in response.data


def test_production_server_keeps_live_capacity_available():
    dockerfile = (ROOT / "Dockerfile").read_text()
    conf = (ROOT / "gunicorn.conf.py").read_text()
    dockerignore = (ROOT / ".dockerignore").read_text().splitlines()
    assert '"-c", "gunicorn.conf.py"' in dockerfile
    assert 'worker_class = "gthread"' in conf
    assert 'os.getenv("GUNICORN_THREADS", "16")' in conf
    assert ".git" in dockerignore
    assert "raw_images" in dockerignore
    assert "node_modules" in dockerignore


def test_live_actions_and_weekflow_today_use_the_latency_critical_lane():
    assert _is_latency_critical_path("/worship/live/state/session")
    assert _is_latency_critical_path("/labs/weekflow/today/state")
    assert _is_latency_critical_path("/labs/weekflow/homeschool")
    assert _is_latency_critical_path("/labs/weekflow/household/state")
    assert _is_latency_critical_path("/labs/weekflow/meals/state")
    assert _is_latency_critical_path("/labs/weekflow/medical/state")
    assert _is_latency_critical_path("/labs/weekflow/travel/state")
    assert _is_latency_critical_path("/labs/weekflow/kids")
    assert _is_latency_critical_path("/labs/weekflow/schedule/state")
    assert _is_latency_critical_path("/api/family-bible-bee/rooms/ABCD")
    assert _is_latency_critical_path("/api/family-game-night/rooms/ABCD/heartbeat")
    assert not _is_latency_critical_path("/lesson-pack")
    assert not _is_latency_critical_path("/family-game-night")


def test_weekflow_today_is_private_and_not_cacheable():
    app.config.update(TESTING=True)
    with app.test_client() as client:
        response = client.get("/labs/weekflow/today")

    assert response.status_code == 302
    assert response.headers["Cache-Control"] == "private, no-store"
    assert response.headers["Referrer-Policy"] == "no-referrer"
    assert "noindex" in response.headers["X-Robots-Tag"]


def test_weekflow_learning_dashboards_are_private_and_not_cacheable():
    app.config.update(TESTING=True)
    with app.test_client() as client:
        responses = [
            client.get("/labs/weekflow/homeschool"),
            client.get("/labs/weekflow/kids"),
        ]

    assert all(response.status_code == 302 for response in responses)
    assert all(
        response.headers["Cache-Control"] == "private, no-store"
        for response in responses
    )
    assert all(response.headers["Referrer-Policy"] == "no-referrer" for response in responses)


def test_weekflow_schedule_is_private_and_not_cacheable():
    app.config.update(TESTING=True)
    with app.test_client() as client:
        response = client.get("/labs/weekflow/schedule")

    assert response.status_code == 302
    assert response.headers["Cache-Control"] == "private, no-store"
    assert response.headers["Referrer-Policy"] == "no-referrer"
    assert "noindex" in response.headers["X-Robots-Tag"]


def test_weekflow_household_is_private_and_not_cacheable():
    app.config.update(TESTING=True)
    with app.test_client() as client:
        response = client.get("/labs/weekflow/household")

    assert response.status_code == 302
    assert response.headers["Cache-Control"] == "private, no-store"
    assert response.headers["Referrer-Policy"] == "no-referrer"
    assert "noindex" in response.headers["X-Robots-Tag"]


def test_weekflow_meals_is_private_and_not_cacheable():
    app.config.update(TESTING=True)
    with app.test_client() as client:
        response = client.get("/labs/weekflow/meals")

    assert response.status_code == 302
    assert response.headers["Cache-Control"] == "private, no-store"
    assert response.headers["Referrer-Policy"] == "no-referrer"
    assert "noindex" in response.headers["X-Robots-Tag"]


def test_weekflow_travel_is_private_and_not_cacheable():
    app.config.update(TESTING=True)
    with app.test_client() as client:
        response = client.get("/labs/weekflow/travel")

    assert response.status_code == 302
    assert response.headers["Cache-Control"] == "private, no-store"
    assert response.headers["Referrer-Policy"] == "no-referrer"
    assert "noindex" in response.headers["X-Robots-Tag"]


def test_weekflow_medical_is_private_and_not_cacheable():
    app.config.update(TESTING=True)
    with app.test_client() as client:
        response = client.get("/labs/weekflow/medical")

    assert response.status_code == 302
    assert response.headers["Cache-Control"] == "private, no-store"
    assert response.headers["Referrer-Policy"] == "no-referrer"
    assert "noindex" in response.headers["X-Robots-Tag"]


def test_member_cannot_open_preview_files(plus_visitor, monkeypatch):
    monkeypatch.setenv("ADMIN_EMAILS", "other@example.test")
    with app.test_client() as client:
        for path in ("/static/labs/grammar-grove.html", "/static/labs/grammar-grove.js",
                     "/static/labs/geo-detectives.html", "/labs/admin?preview=quill"):
            assert client.get(path).status_code == 404


def test_learning_navigation_and_retired_play_page():
    origin = "https://faithsparkslearning.com"
    with app.test_client() as client:
        home = client.get("/", base_url=origin)
        assert home.status_code == 200
        assert b'nav-link--play' not in home.data
        assert b'nav-link--library' not in home.data
        assert b'nav-link--printables' not in home.data
        assert b'href="https://faithsparksprintables.com"' not in home.data
        assert b'id="bible-games"' in home.data
        for path in ("/family-game-night", "/family-bible-bee", "/labs/scroll-quest"):
            assert f'href="{path}"'.encode() in home.data
        for path in ("/play", "/play/"):
            old = client.get(path, base_url=origin)
            assert old.status_code == 301
            assert old.location.endswith("/#bible-games")
        for path in ("/prints", "/history", "/library"):
            assert client.get(path, base_url=origin).status_code == 404


def test_learning_library_requires_authenticated_admin(monkeypatch):
    from types import SimpleNamespace
    from flask import g, session
    from app import _can_access_library
    monkeypatch.setenv("ADMIN_EMAILS", "admin@example.org")
    auth = SimpleNamespace(authorized=True)
    monkeypatch.setattr("app.google", auth)
    with app.test_request_context("/prints"):
        g.site_kind = "learning"
        session["user_email"] = "member@example.org"
        assert not _can_access_library()
        session["user_email"] = "admin@example.org"
        assert _can_access_library()
        auth.authorized = False
        assert not _can_access_library()
        g.site_kind = "printables"
        assert _can_access_library()
