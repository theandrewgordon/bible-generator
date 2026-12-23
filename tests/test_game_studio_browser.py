"""Opt-in integration test. Run with GAME_BROWSER=chromium or webkit and Playwright installed."""

import os
import threading
import time

import pytest
from test_act_it_out import CSRF, _create_family_room, _post, _prime, app
from werkzeug.serving import make_server

from faithsparks.views import act_it_out as game


@pytest.mark.skipif(
    not os.getenv("GAME_BROWSER"), reason="requires Playwright browsers"
)
def test_phone_and_tv(monkeypatch, tmp_path):
    from playwright.sync_api import sync_playwright

    monkeypatch.setattr(
        game, "get_user_doc", lambda _: {"purchases": {"family_game_night": True}}
    )
    monkeypatch.setattr(game, "db", lambda: None)
    host, phone = app.test_client(), app.test_client()
    _prime(host, "studio@example.test")
    _prime(phone)
    _, code = _create_family_room(host, control_mode="couch", game_mode="draw")
    with host.session_transaction() as sess:
        token = sess["family_game_pairing_tokens"][code]["couch"]
    assert (
        _post(
            phone,
            f"/family-game-night/controller/{code}",
            data={"csrf_token": CSRF, "pairing_token": token},
        ).status_code
        == 302
    )
    api = f"/api/group-games/act-it-out/rooms/{code}"
    assert _post(phone, api + "/start", json={}).status_code == 200
    server = make_server("127.0.0.1", 0, app, threaded=True)
    threading.Thread(target=server.serve_forever, daemon=True).start()
    url = f"http://127.0.0.1:{server.server_port}"
    errors = []
    try:
        with sync_playwright() as p:
            engine = getattr(p, os.environ["GAME_BROWSER"])
            browser = engine.launch(executable_path=os.getenv("GAME_BROWSER_PATH"))
            tv = browser.new_page(viewport={"width": 1280, "height": 720})
            pad = browser.new_page(
                viewport={"width": 390, "height": 844}, has_touch=True
            )
            for page in (tv, pad):
                page.set_default_timeout(7500)
                page.on("pageerror", lambda e: errors.append(str(e)))
            pad.context.add_cookies(
                [
                    {"name": c.key, "value": c.value, "url": url}
                    for c in phone._cookies.values()
                ]
            )
            tv.goto(url + f"/group-games/act-it-out/display/{code}")
            pad.goto(url + f"/group-games/act-it-out/play/{code}")
            assert tv.locator(".secret-prompt-card").count() == 0
            pad.click("#ready-round")
            pad.wait_for_selector("#draw-canvas")
            tv.wait_for_selector(".draw-display-panel")
            tv.wait_for_selector(".stage-count")
            tv.wait_for_selector(".stage-count", state="detached")
            pad.wait_for_selector(".stage-count", state="detached")
            pad.wait_for_function(
                "document.querySelector('#draw-status')?.textContent==='Ready to draw'"
            )
            pad.click('[data-color="6"]')
            pad.click('[data-size="2"]')
            canvas = pad.locator("#draw-canvas")
            # Center the drawing surface before measuring it. Selecting a brush
            # can scroll the controls into view while the canvas is offscreen.
            canvas.evaluate(
                "el=>el.scrollIntoView({block:'center',behavior:'instant'})"
            )
            canvas.hover()
            rect = canvas.bounding_box()
            pixel = "(c)=>c.getContext('2d').getImageData(320,210,1,1).data[0]"
            start = time.monotonic()
            pad.mouse.down()
            assert canvas.evaluate(pixel) == 223, "Phone missed the first stroke"
            tv.wait_for_function(
                "document.querySelector('.draw-display-panel canvas')"
                "?.getContext('2d').getImageData(320,210,1,1).data[0]===223"
            )
            print("first ink ms", round((time.monotonic() - start) * 1000))
            pad.mouse.move(
                rect["x"] + rect["width"] * 0.8,
                rect["y"] + rect["height"] * 0.7,
                steps=12,
            )
            pad.mouse.up()
            assert canvas.evaluate(pixel) == 223
            pad.click('[data-tool="undo"]')
            assert canvas.evaluate(pixel) == 255
            pad.click('[data-tool="redo"]')
            assert canvas.evaluate(pixel) == 223
            pad.once("dialog", lambda d: d.dismiss())
            pad.click("#clear-drawing")
            assert canvas.evaluate(pixel) == 223
            pad.click('[data-color="8"]')
            canvas.tap()
            assert canvas.evaluate(pixel) == 255
            pad.click('[data-tool="undo"]')
            assert canvas.evaluate(pixel) == 223
            pad.once("dialog", lambda d: d.accept())
            pad.click("#clear-drawing")
            assert canvas.evaluate(pixel) == 255
            # A multicolour drawing through actual pointer events.
            draw_boat(pad)
            pad.wait_for_timeout(1100)
            tv.screenshot(path=tmp_path / "round.png")
            pad.screenshot(path=tmp_path / "pad.png")
            print(tmp_path, errors)
            assert tv.evaluate("document.documentElement.scrollHeight") <= 721
            # Verify that a blocked live channel falls back to the PNG
            # checkpoint and the editable stroke history returns on reload.
            tv.route("**/ink?*", lambda route: route.abort())
            tv.reload()
            tv.wait_for_selector(".draw-display-panel img")
            tv.unroute("**/ink?*")
            tv.wait_for_selector(".draw-display-panel canvas")
            pad.reload()
            pad.wait_for_function(
                "document.querySelector('#draw-status')?.textContent==='Ready to draw'"
            )
            assert (
                canvas.evaluate(
                    "(c)=>c.getContext('2d').getImageData(305,170,1,1).data[0]"
                )
                == 20
            )
            pad.set_viewport_size({"width": 844, "height": 390})
            pad.click('[data-tool="expand"]')
            pad.wait_for_timeout(350)
            pad.screenshot(path=tmp_path / "wide.png")
            pad.click('[data-tool="expand"]')
            for name in ["Effects", "Music", "Reduce motion"]:
                button = tv.get_by_role("button", name=name)
                button.click()
                assert button.get_attribute("aria-pressed") == "true"
                button.click()
            pad.click("#correct-round")
            tv.wait_for_selector(".act-display-reveal")
            tv.wait_for_timeout(2400)
            assert (
                tv.locator(".draw-display-panel canvas").evaluate(
                    "(c)=>c.getContext('2d').getImageData(305,170,1,1).data[0]"
                )
                == 20
            )
            tv.screenshot(path=tmp_path / "reveal.png")
            assert _post(host, api + "/end", json={}).status_code == 200
            tv.wait_for_selector(".tv-podium")
            tv.click(".ink-gallery summary")
            tv.wait_for_selector(".ink-gallery img")
            tv.wait_for_timeout(650)
            tv.screenshot(path=tmp_path / "gallery.png")
            check_themes(tv, url, host, monkeypatch, tmp_path)
            assert not errors
            browser.close()
    finally:
        server.shutdown()


def check_themes(tv, url, host, monkeypatch, tmp_path):
    from faithsparks.services import bible_bee_content

    for mode in ("act", "clue", "guess"):
        _, code = _create_family_room(host, control_mode="couch", game_mode=mode)
        phone = app.test_client()
        _prime(phone)
        with host.session_transaction() as sess:
            token = sess["family_game_pairing_tokens"][code]["couch"]
        _post(
            phone,
            f"/family-game-night/controller/{code}",
            data={"csrf_token": CSRF, "pairing_token": token},
        )
        api = f"/api/group-games/act-it-out/rooms/{code}"
        assert _post(phone, api + "/start", json={}).status_code == 200
        if mode != "guess":
            assert _post(phone, api + "/ready", json={}).status_code == 200
        else:
            for _ in range(3):
                _post(phone, api + "/clue", json={})
        tv.goto(url + f"/group-games/act-it-out/display/{code}")
        tv.wait_for_selector(f'body[data-theme="{mode}"] .act-display-round')
        tv.wait_for_selector(".stage-count", state="detached")
        tv.screenshot(path=tmp_path / f"{mode}.png")
        assert tv.evaluate("document.documentElement.scrollHeight") <= 721
    monkeypatch.setenv("ESV_API_KEY", "test-esv-key")
    monkeypatch.setattr(
        bible_bee_content,
        "fetch_verse_text",
        lambda *_: (
            "A family can learn this example sentence by reading the words aloud and practicing together."
        ),
    )
    created = _post(
        host,
        "/family-bible-bee/create",
        data={
            "csrf_token": CSRF,
            "control_mode": "hosted",
            "version": "esv",
            "round_count": "5",
            "difficulty": "little_sparks",
            "deck_id": "family-favorites",
            "game_style": "younger_kids",
            "choice_count": "2",
        },
    )
    code = created.headers["Location"].split("/")[-1]
    player = app.test_client()
    _prime(player)
    _post(
        player,
        f"/family-bible-bee/join/{code}",
        data={"csrf_token": CSRF, "player_name": "Ada"},
    )
    api = f"/api/family-bible-bee/rooms/{code}"
    assert _post(host, api + "/start", json={}).status_code == 200
    tv.goto(url + f"/family-bible-bee/display/{code}")
    tv.wait_for_selector('body[data-theme="bee"] .display-question')
    tv.wait_for_timeout(550)
    tv.screenshot(path=tmp_path / "bee.png")
    assert _post(host, api + "/reveal", json={}).status_code == 200
    tv.wait_for_selector(".display-reveal")
    tv.screenshot(path=tmp_path / "bee-reveal.png")


@pytest.mark.skipif(
    not os.getenv("GAME_BROWSER"), reason="requires Playwright browsers"
)
def test_ceremony_remote_and_duel(monkeypatch, tmp_path):
    from playwright.sync_api import sync_playwright
    from test_game_show import play, setup_game

    code, clients = setup_game(monkeypatch, game_mode="draw")
    phone = clients["couch"]
    server = make_server("127.0.0.1", 0, app, threaded=True)
    threading.Thread(target=server.serve_forever, daemon=True).start()
    url = f"http://127.0.0.1:{server.server_port}"
    errors = []
    print("Ceremony", tmp_path)
    try:
        with sync_playwright() as p:
            engine = getattr(p, os.environ["GAME_BROWSER"])
            browser = engine.launch(executable_path=os.getenv("GAME_BROWSER_PATH"))
            tv = browser.new_page(viewport={"width": 1280, "height": 720})
            pad = browser.new_page(
                viewport={"width": 390, "height": 844}, has_touch=True
            )
            for page in (tv, pad):
                page.set_default_timeout(7000)
                page.on("pageerror", lambda e: errors.append(str(e)))
            pad.context.add_cookies(
                [
                    {"name": c.key, "value": c.value, "url": url}
                    for c in phone._cookies.values()
                ]
            )
            tv.goto(url + f"/group-games/act-it-out/display/{code}")
            pad.goto(url + f"/group-games/act-it-out/play/{code}")
            pad.click(".club-editor summary")
            pad.fill("[name=gold]", "Fox Squad")
            pad.fill("[name=gold-motto]", "Stronger together!")
            for key, value in {
                "mascot": "Fox",
                "color": "Mint",
                "entrance": "Rise",
                "sound": "Harp",
            }.items():
                pad.select_option(f"[name=gold-{key}]", value)
            pad.screenshot(path=tmp_path / "teams.png")
            pad.click("#team-name-form button")
            tv.wait_for_selector(".club:has-text('Fox Squad')")
            tv.wait_for_timeout(750)
            tv.screenshot(path=tmp_path / "lobby.png")
            pad.click("#start-game")
            pad.click("#ready-round")
            pad.wait_for_selector("#draw-canvas")
            pad.wait_for_timeout(3200)
            draw_boat(pad)
            tv.wait_for_function(
                "document.querySelector('.draw-display-panel canvas')?.getContext('2d').getImageData(305,170,1,1).data[0]===20"
            )
            pad.wait_for_timeout(1300)

            def remote(button):
                if not pad.locator(".night-remote").evaluate("el=>el.open"):
                    pad.click(".night-remote summary")
                pad.locator(".night-remote").get_by_role(
                    "button", name=button, exact=True
                ).click()

            remote("Pause game")
            tv.wait_for_selector("body[data-phase=paused]")
            remote("Resume game")
            pad.wait_for_selector("#draw-canvas")
            remote("Reduce motion")
            tv.wait_for_selector("body.still")
            remote("Reduce motion")
            tv.wait_for_selector("body:not(.still)")
            pad.click(".night-remote summary")
            pad.click("#correct-round")
            pad.fill(".spoken input", "Space potato")
            pad.click(".spoken button")
            pad.click(".ballot button")
            tv.wait_for_selector(".guess-wall strong")
            remote("Replay drawing")
            pad.click(".night-remote summary")
            tv.wait_for_timeout(3200)
            tv.screenshot(path=tmp_path / "vote.png")
            pad.click("#next-round")
            pad.wait_for_selector("#ready-round")
            for _ in range(13):
                play(code, phone, "ready")
                play(code, phone, "pass")
                play(code, phone, "next")
            tv.wait_for_selector(".duel-label")
            pad.fill(".lock-answer input", "5")
            pad.click(".lock-answer button")
            pad.wait_for_selector(".lock-answer[data-team=blue]")
            tv.wait_for_selector("text=✓ Locked")
            tv.wait_for_timeout(500)
            tv.screenshot(path=tmp_path / "duel.png")
            assert not tv.locator(".answer-number").count()
            pad.fill(".lock-answer input", "999")
            pad.click(".lock-answer button")
            tv.wait_for_selector(".answer-number")
            tv.wait_for_timeout(600)
            tv.screenshot(path=tmp_path / "solved.png")
            pad.click("[data-show=duel-next]")
            tv.wait_for_selector(".tv-podium")
            pad.click("[data-category=art] button")
            pad.wait_for_selector("[data-category=art] button[aria-pressed=true]")
            pad.click("[data-category=spirit] button:first-child")
            pad.wait_for_selector(".certificates article:has-text('Team Spirit')")
            remote("Open gallery")
            tv.wait_for_selector(".ink-gallery[open] img")
            with tv.expect_download() as dl:
                tv.click(".ink-gallery button")
            assert dl.value.suggested_filename == "family-game-night.png"
            remote("Replay masterpiece")
            tv.wait_for_selector(".masterpiece canvas")
            remote("Awards · start")
            tv.wait_for_selector(".prize")
            tv.wait_for_timeout(650)
            tv.screenshot(path=tmp_path / "prize.png")
            remote("Next award")
            tv.wait_for_selector(".prize small:has-text('2 of')")
            remote("Podium")
            tv.wait_for_selector(".tv-podium")
            pad.click(".night-remote summary")
            pad.emulate_media(media="print")
            assert pad.locator(".certificates article").first.is_visible()
            pad.emulate_media(media="screen")
            pad.click("#play-again")
            tv.wait_for_selector(".display-lobby")
            assert not errors
            browser.close()
    finally:
        server.shutdown()


def draw_boat(pad):
    canvas = pad.locator("#draw-canvas")
    canvas.evaluate("el=>el.scrollIntoView({block:'center',behavior:'instant'})")
    for color, points in [
        (0, [(100, 230), (490, 230), (422, 310), (180, 310), (100, 230)]),
        (5, [(142, 248), (451, 248), (414, 291), (190, 291), (142, 248)]),
        (0, [(305, 230), (305, 60), (169, 205), (305, 205)]),
        (6, [(321, 86), (426, 199), (321, 199), (321, 86)]),
        (4, [(485, 66), (520, 92), (493, 126), (456, 98), (485, 66)]),
        (
            1,
            [
                (70, 336),
                (122, 318),
                (170, 341),
                (210, 325),
                (260, 344),
                (310, 323),
                (350, 347),
                (395, 325),
                (455, 344),
                (510, 321),
                (560, 337),
            ],
        ),
    ]:
        pad.click(f'[data-color="{color}"]')
        canvas.scroll_into_view_if_needed()
        rect = canvas.bounding_box()
        for i, (x, y) in enumerate(points):
            pad.mouse.move(
                rect["x"] + rect["width"] * x / 640,
                rect["y"] + rect["height"] * y / 420,
            )
            if not i:
                pad.mouse.down()
        pad.mouse.up()
    assert (
        canvas.evaluate("el=>el.getContext('2d').getImageData(305,170,1,1).data[0]")
        == 20
    )


@pytest.mark.skipif(
    not os.getenv("GAME_BROWSER"), reason="requires Playwright browsers"
)
def test_family_circle(monkeypatch, tmp_path):
    from playwright.sync_api import sync_playwright
    from test_game_show import setup_game

    code, clients = setup_game(
        monkeypatch,
        quick_start="1",
        family_size="5",
        laps="2",
        trail="christmas",
        level1="little",
        seat1="Sam",
        seat5="Jo",
    )
    server = make_server("127.0.0.1", 0, app, threaded=True)
    threading.Thread(target=server.serve_forever, daemon=True).start()
    url = f"http://127.0.0.1:{server.server_port}"
    errors = []
    try:
        with sync_playwright() as p:
            engine = getattr(p, os.environ["GAME_BROWSER"])
            browser = engine.launch(executable_path=os.getenv("GAME_BROWSER_PATH"))
            tv = browser.new_page(viewport={"width": 1280, "height": 720})
            pad = browser.new_page(
                viewport={"width": 375, "height": 812}, has_touch=True
            )
            for page, client in [(tv, clients["owner"]), (pad, clients["couch"])]:
                page.set_default_timeout(8000)
                page.on("pageerror", lambda e: errors.append(str(e)))
                page.context.add_cookies(
                    [
                        {"name": c.key, "value": c.value, "url": url}
                        for c in client._cookies.values()
                    ]
                )
            tv.goto(url + "/family-game-night/play")
            tv.click("#circle-form > details > summary")
            tv.click("#circle-form [value='5']")
            assert tv.locator(".circle-seats input:visible").count() == 5
            tv.click(".pick-pal >> nth=0")
            assert tv.locator("[name=avatar1]").input_value() == "owl"
            assert tv.locator("[name=avatar2]").input_value() == "lion"
            tv.select_option("#circle-form [name=ages]", "little")
            assert "mystery finale" in tv.locator("#party-preview").inner_text()
            # Medal targets belong to the classic playlist, not the live show.
            tv.select_option("#circle-form [name=playlist]", "mix")
            assert "Silver at 725" in tv.locator("#party-preview").inner_text()
            tv.screenshot(path=tmp_path / "setup.png", full_page=True)
            tv.set_viewport_size({"width": 375, "height": 812})
            assert tv.evaluate("document.documentElement.scrollWidth <= innerWidth")
            tv.set_viewport_size({"width": 1280, "height": 720})
            tv.goto(url + f"/group-games/act-it-out/display/{code}")
            pad.goto(url + f"/group-games/act-it-out/play/{code}")
            pad.click("#practice-turn")
            pad.click("dialog[open] .primary")
            pad.click("dialog[open] .text-button")
            pad.click("#start-game")
            for i, card in enumerate(game._get_room(code)["rounds"]):
                pad.wait_for_selector(".circle-handoff")
                if i == 0:
                    tv.wait_for_selector("h1:has-text('Pass to Sam')")
                    assert tv.locator(".party-trail img").count() == 5
                    assert tv.locator(".checkpoint").count() == 3
                    assert pad.locator(".expedition").evaluate(
                        "el=>el.scrollWidth <= el.clientWidth+1"
                    )
                    tv.screenshot(path=tmp_path / "handoff.png")
                    pad.screenshot(path=tmp_path / "phone.png")
                assert pad.locator(".secret-prompt-card").count() == 0
                if card["mode"] != "guess":
                    pad.click("[data-show=buddy]" if i == 0 else "[data-show=uncover]")
                    pad.wait_for_selector(".secret-prompt-card")
                    assert tv.locator(".secret-prompt-card").count() == 0
                pad.click("#ready-round")
                if card["mode"] == "guess":
                    tv.wait_for_selector(".picture-board")
                    assert tv.locator(".picture-board .open").count() == 2
                    pad.click("#show-judge-answer")
                score_button = pad.locator("#correct-round")
                score_button.wait_for()
                rect = score_button.bounding_box()
                assert rect["y"] + rect["height"] <= 812
                assert pad.locator("#pass-round").evaluate(
                    "el=>el.getBoundingClientRect().right <= innerWidth"
                )
                pad.click("#correct-round")
                pad.wait_for_selector("#next-round")
                if i == 0:
                    tv.wait_for_selector(".circle-story")
                    pad.click('[data-show="hold"]')
                    pad.wait_for_selector("[data-advance]", state="detached")
                    tv.screenshot(path=tmp_path / "reveal.png")
                pad.click("#next-round")
            pad.wait_for_selector("#play-again")
            assert pad.locator(".certificates article").count() == 5
            tv.wait_for_selector(".display-final h1:has-text('Gold')")
            tv.screenshot(path=tmp_path / "gold.png")
            pad.click("#play-again")
            pad.wait_for_selector("#start-game:enabled")
            assert not errors
            browser.close()
    finally:
        server.shutdown()
