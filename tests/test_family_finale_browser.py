"""Opt in with GAME_BROWSER=chromium or webkit."""

import os
import threading

import pytest
from test_act_it_out import app
from test_family_finale import single
from werkzeug.serving import make_server

from faithsparks.views import act_it_out as game


def finish_activity(pad):
    for _ in range(15):
        task = pad.evaluate("latestState.party.journey.activity")
        if not task:
            return
        key = pad.evaluate("latestState.show.key")
        kind = task["kind"]
        cast = pad.evaluate("latestState.party.journey.cast")
        if (
            kind in ("freeze", "find", "sketch")
            and pad.locator("[data-show=countdown]").count()
        ):
            pad.click("[data-show=countdown]")
            pad.wait_for_function("latestState.party.journey.until>0")
            key = pad.evaluate("latestState.show.key")
        if kind == "arcade":
            if pad.evaluate("latestState.party.journey.stage.board.closed"):
                pad.click(".quest-controls button:first-child")
            else:
                pad.click(".stage-choices button:first-child")
        elif kind == "choose":
            pad.click(f".quest-controls [data-value='{task['turn'] % 2}']")
        elif kind == "build":
            pad.fill(".quest-follow input", "We helped each other.")
            pad.click(".quest-controls button:first-child")
        elif kind in ("lineup", "memory", "encore"):
            if kind == "encore":
                pad.click(".quest-controls [data-value*=skip]")
            else:
                selected = pad.evaluate("latestState.party.journey.selected || []")
                for i in (
                    cast[:3]
                    if kind == "memory"
                    else [cast.index(j) for j in range(len(cast))]
                ):
                    pad.locator(".quest-follow .quest-options button").nth(i).click()
                    if pad.evaluate("latestState.party.journey.voyage"):
                        selected.append(i)
                        pad.wait_for_function(
                            "a=>JSON.stringify(latestState.party.journey.selected)===JSON.stringify(a)",
                            arg=selected,
                        )
                key = pad.evaluate("latestState.show.key")
                pad.click(".quest-follow .quest-check")
        else:
            pad.click(".quest-controls [data-value*=done]")
        pad.wait_for_function("k=>latestState.show.key!==k", arg=key)
    pytest.fail("Activity did not end")


def solve_mission(pad, tv=None):
    from faithsparks.services.family_journey import HUNTS, MISSIONS

    pad.wait_for_selector(".hunt")
    state = pad.evaluate("latestState.party")
    j = state["journey"]
    picked = set()
    for target in HUNTS[j["trail"]][1]:
        for i, tile in enumerate(j["hunt"]["tiles"]):
            if i in picked or tile != target:
                continue
            picked.add(i)
            key = pad.evaluate("latestState.show.key")
            pad.locator(".hunt button").nth(i).click()
            pad.wait_for_function("k=>latestState.show.key!==k", arg=key)
            break
    pad.locator(".quest-options button").nth(
        j["options"].index(MISSIONS[j["trail"]][2])
    ).click()
    pad.wait_for_function("latestState.party.challenge?.step===1")
    if tv:
        for i in range(3):
            pad.locator(".quest-options button").nth(i).click()
            tv.wait_for_function(f"latestState.party.journey.selected.length==={i + 1}")
        assert tv.locator(".slots span").count() == 3
        pad.click("#order-check")
        tv.wait_for_selector(".retry")
        pad.wait_for_selector(".retry")
    for n, name in enumerate(state["map"]):
        pad.locator(".quest-options button").nth(j["places"].index(name)).click()
        if j.get("voyage"):
            pad.wait_for_function(
                f"latestState.party.journey.selected.length==={n + 1}"
            )
    pad.click("#order-check")
    pad.wait_for_function("latestState.party.challenge?.step===2")
    puzzle = pad.evaluate("latestState.party.challenge")
    choices = puzzle["choices"].copy()
    for word in (puzzle["act"], puzzle["draw"]):
        choice = choices.index(word)
        choices[choice] = None
        pad.locator(".quest-options button").nth(choice).click()
    pad.locator(".quest-options button").nth(
        next(i for i, w in enumerate(choices) if w)
    ).click()
    pad.click("#order-check")
    pad.wait_for_selector("#ready-round")


@pytest.mark.skipif(not os.environ.get("GAME_BROWSER"), reason="requires Playwright")
@pytest.mark.parametrize(
    "size,studio",
    [pytest.param(n, False, id=str(n)) for n in (4, 5, 6)]
    + [pytest.param(4, True, id="studio")],
)
def test_pass_and_play(monkeypatch, tmp_path, size, studio):
    from playwright.sync_api import sync_playwright

    host, _ = single(monkeypatch, size)
    monkeypatch.setattr(game, "_host_email", lambda: "family@example.test")
    server = make_server("127.0.0.1", 0, app, threaded=True)
    threading.Thread(target=server.serve_forever, daemon=True).start()
    url = f"http://127.0.0.1:{server.server_port}"
    errors = []
    try:
        with sync_playwright() as p:
            browser = getattr(p, os.environ["GAME_BROWSER"]).launch(
                executable_path=os.getenv("GAME_BROWSER_PATH")
            )
            pad = browser.new_page(
                viewport={"width": 375, "height": 812}, has_touch=True
            )
            pad.set_default_timeout(9000)
            pad.on("pageerror", lambda e: errors.append(str(e)))
            pad.context.add_cookies(
                [
                    {"name": c.key, "value": c.value, "url": url}
                    for c in host._cookies.values()
                ]
            )
            pad.goto(url + "/family-game-night/play")
            pad.select_option("#circle-form [name=device]", "single")
            pad.select_option("#circle-form [name=playlist]", "mix")
            pad.select_option("#circle-form [name=trail]", "david")
            pad.check(f"#circle-form [name=family_size][value='{size}']")
            pad.click("#circle-form > details:not(.club-profile) > summary")
            if studio:
                pad.set_viewport_size({"width": 360, "height": 640})
                pad.select_option("#circle-form [name=scoring]", "fun")
                pad.select_option("#circle-form [name=playlist]", "studio")
                pad.select_option("#circle-form [name=clock]", "off")
            pad.fill("[name=seat1]", "Sam")
            pad.click(".pick-pal >> nth=0")
            pad.select_option("[name=level1]", "little")
            if not studio:
                pad.click(".party-seat >> nth=2 >> summary")
                pad.select_option("[name=interest3]", "guess")
                if size == 6:
                    pad.click(".party-seat >> nth=5 >> summary")
                    pad.select_option("[name=interest6]", "guess")
            pad.check("#remember-family")
            pad.screenshot(path=tmp_path / "setup.png")
            pad.click("#circle-form button[type=submit]")
            pad.wait_for_selector("#start-game:enabled")
            assert not pad.locator(".controller-invites").count()
            assert pad.locator(".lobby-stage h1").inner_text() == (
                "Drawing studio" if studio else "Pass & play"
            )
            pad.screenshot(path=tmp_path / "lobby.png")
            pad.click("#start-game")
            for i in range(2 * size + 1):
                pad.wait_for_selector(".circle-handoff")
                assert not pad.locator(".secret-prompt-card").count()
                mode = pad.evaluate("latestState.round.mode")
                if mode == "draw" and not studio:
                    assert pad.locator(".twist-pick option[value=blind]").count() == 0
                    pad.click(".help-drawer summary")
                    pad.select_option(".twist-pick select", "classic")
                    pad.wait_for_function("!latestState.party.special")
                if mode != "guess":
                    pad.click("[data-show=uncover]")
                    pad.wait_for_selector(".secret-prompt-card")
                if i == 2 * size:
                    solve_mission(pad)
                assert pad.locator("#ready-round").evaluate(
                    "el=>el.getBoundingClientRect().bottom<=innerHeight"
                )
                pad.click("#ready-round")
                pad.wait_for_function(
                    "latestState.phase==='round'&&!document.querySelector('#act-app').inert"
                )
                if mode == "guess":
                    pad.wait_for_selector(".picture-board")
                    pad.click("#reveal-clue")
                    pad.wait_for_function(
                        "document.querySelectorAll('.picture-board .open').length===(latestState.party.journey.level==='little'&&!latestState.party.finale?7:5)"
                    )
                    if i == size * 2:
                        pad.wait_for_timeout(3300)
                        assert pad.evaluate(
                            "document.documentElement.scrollWidth<=innerWidth"
                        )
                        pad.screenshot(path=tmp_path / "picture.png")
                    pad.click("#show-judge-answer")
                if mode == "draw":
                    pad.wait_for_selector("#draw-canvas")
                    if studio and i == 0:
                        pad.click("[data-stamp=box]")
                        pad.locator("#draw-canvas").click()
                    if not studio:
                        pad.wait_for_timeout(3200)
                    pen = pad.locator("#draw-canvas")
                    pen.scroll_into_view_if_needed()
                    b = pen.bounding_box()
                    pad.mouse.move(b["x"] + 30, b["y"] + 100)
                    pad.mouse.down()
                    for x, y in [
                        (90, 30),
                        (150, 100),
                        (30, 100),
                        (30, 140),
                        (150, 140),
                        (150, 100),
                    ]:
                        pad.mouse.move(b["x"] + x, b["y"] + y, steps=5)
                    pad.mouse.up()
                    pad.wait_for_selector("[data-tool=undo]:enabled")
                    pad.wait_for_timeout(950)
                if studio:
                    assert pad.locator("#correct-round").inner_text() == "Got it!"
                    assert pad.locator(".circle-progress:visible").count() == 0
                pad.click("#correct-round")
                pad.wait_for_selector("#next-round")
                finish_activity(pad)
                if mode == "draw":
                    pad.wait_for_timeout(500)
                assert pad.locator("#next-round").evaluate(
                    "el=>el.getBoundingClientRect().bottom<=innerHeight"
                )
                pad.click("#next-round")
            pad.wait_for_selector(".memory-stats")
            assert pad.locator(".certificates article").count() == size
            assert pad.evaluate("document.documentElement.scrollWidth<=innerWidth")
            pad.click(".step-forward")
            pad.select_option("#art-tag", "Funniest")
            if studio:
                pad.click("#browse-art")
                assert pad.locator(".pick-art").count() == 4
            for n in range(size):
                pad.click(f'[data-seat="{n}"] button:first-child')
            pad.wait_for_selector("h2:has-text('Family favorites')")
            assert "Funniest" in pad.locator(".art-grid").text_content()
            pad.evaluate("window.scrollTo(0,0)")
            pad.screenshot(path=tmp_path / "results.png")
            pad.click(".steps-panel nav button:nth-child(3)")
            if studio:
                pad.click(".mystery-artist summary")
                pad.click(".mystery-artist button:first-child")
                pad.wait_for_selector(
                    ".mystery-artist strong:has-text('led this picture')"
                )
                pad.click(".mystery-artist button")
                assert pad.locator(".mystery-artist button").count() == size
            pad.click(".steps-panel [data-show=page]")
            pad.wait_for_selector(".encore .hero-pal")
            pad.wait_for_timeout(600)
            pad.screenshot(path=tmp_path / "spotlight.png")
            # Advance the synchronized show without waiting through every slide.
            pad.evaluate(
                "window.realTime=Date.now; window.offset=0; Date.now=()=>realTime()+offset"
            )
            pad.evaluate("window.offset=5000")
            pad.wait_for_selector(".encore h2:has-text('Player 2')")
            pad.evaluate("window.offset=120000")
            pad.wait_for_selector(".encore", state="detached")
            pad.evaluate("Date.now=window.realTime")
            pad.click(".steps-panel nav button:nth-child(3)")
            pad.click(".steps-panel [data-show=page]")
            pad.click(".encore button")
            pad.wait_for_selector(".encore", state="detached")
            pad.click(".steps-panel nav button:last-child")
            pad.click(".club-save summary")
            pad.fill(".club-save input[maxlength]", "A funny moment")
            if studio:
                pad.check(".club-save input[type=checkbox]")
            pad.click(".club-save button")
            pad.wait_for_selector(".club-save small:has-text('Saved')")
            pad.click("#make-card")
            pad.wait_for_selector(".postcard .primary:enabled")
            assert not pad.is_checked("#include-names")
            assert pad.input_value(".postcard select") == ""
            with pad.expect_download() as download:
                pad.click(".postcard .primary")
            download.value.save_as(tmp_path / "memory.png")
            assert (tmp_path / "memory.png").read_bytes().startswith(b"\x89PNG")
            pad.click(".postcard .text-button")
            pad.click("#new-story" if studio else "#play-again")
            pad.wait_for_selector("#start-game:enabled")
            assert not pad.locator(".ink-gallery").count()
            pad.goto(url + "/family-game-night/play")
            assert pad.input_value("[name=seat1]") == "Sam"
            assert pad.input_value("[name=level1]") == "little"
            assert pad.input_value("[name=avatar1]") == "owl"
            assert pad.input_value("#circle-form [name=device]") == "single"
            assert pad.locator("#clubhouse img").count() == (8 if studio else 0)
            assert "A funny moment" in pad.locator("#clubhouse").text_content()
            pad.click("#clubhouse > details > summary")
            pad.once("dialog", lambda dialog: dialog.accept())
            pad.click("#clubhouse button:has-text('Clear clubhouse')")
            assert pad.input_value('[name="club_recent"]') == ""
            pad.click("#forget-family")
            pad.reload()
            assert not pad.input_value("[name=seat1]")
            assert not errors
            browser.close()
    finally:
        server.shutdown()


@pytest.mark.skipif(not os.environ.get("GAME_BROWSER"), reason="requires Playwright")
def test_shared_studio(monkeypatch, tmp_path):
    """Two laps of four drawings must reach both screens."""
    from playwright.sync_api import sync_playwright
    from test_game_show import setup_game

    code, clients = setup_game(
        monkeypatch,
        quick_start="1",
        edition="stage",
        family_size="4",
        laps="2",
        playlist="studio",
        clock="off",
        trail="ark",
    )
    server = make_server("127.0.0.1", 0, app, threaded=True)
    threading.Thread(target=server.serve_forever, daemon=True).start()
    url = f"http://127.0.0.1:{server.server_port}"
    errors = []
    try:
        with sync_playwright() as p:
            browser = getattr(p, os.environ["GAME_BROWSER"]).launch(
                executable_path=os.getenv("GAME_BROWSER_PATH")
            )
            tv = browser.new_page(viewport={"width": 1280, "height": 720})
            pad = browser.new_page(
                viewport={"width": 375, "height": 812}, has_touch=True
            )
            for page, role, path in [(tv, "owner", "display"), (pad, "couch", "play")]:
                page.set_default_timeout(13000)
                page.on("pageerror", lambda e: errors.append(str(e)))
                page.context.add_cookies(
                    [
                        {"name": c.key, "value": c.value, "url": url}
                        for c in clients[role]._cookies.values()
                    ]
                )
                page.goto(url + f"/group-games/act-it-out/{path}/{code}")
            pad.click("#start-game")
            for i in range(8):
                pad.click("[data-show=uncover]")
                pad.click("#ready-round")
                canvas = pad.locator("#draw-canvas")
                canvas.scroll_into_view_if_needed()
                rect = canvas.bounding_box()
                pad.mouse.move(rect["x"] + 20, rect["y"] + 30)
                pad.mouse.down()
                pad.mouse.move(rect["x"] + 90 + i * 10, rect["y"] + 110, steps=8)
                pad.mouse.up()
                pad.wait_for_selector("[data-tool=undo]:enabled")
                if i == 0:
                    director = pad.locator(".art-director button:last-child")
                    director.click()
                    pad.fill(".art-director input", "Boat")
                    director.click()
                    canvas.click()
                    director.click()
                    pad.fill(".art-director input", "Ark")
                    director.click()
                    assert director.is_disabled()
                if i == 1:
                    pad.click(".art-director button:has-text('Lock left')")
                    assert pad.locator("[data-tool=undo]").is_disabled()
                    canvas.click()
                    pad.wait_for_selector("[data-tool=undo]:enabled")
                if i == 4:
                    pad.click(".art-director button:has-text('Pass brush')")
                pad.wait_for_timeout(900)
                pad.click("#correct-round")
                pad.wait_for_selector("#next-round")
                finish_activity(pad)
                pad.click("#next-round")
            tv.wait_for_selector(".hunt")
            tv.screenshot(path=tmp_path / "hunt.png")
            assert tv.evaluate("document.documentElement.scrollHeight<=innerHeight")
            solve_mission(pad, tv)
            pad.click("#ready-round")
            pad.click("#show-judge-answer")
            pad.click("#correct-round")
            pad.click("#next-round")
            tv.wait_for_selector(".art-grid figure:nth-child(6)")
            tv.screenshot(path=tmp_path / "gallery.png")
            tv.wait_for_selector(".art-grid figcaption:has-text('#8 ')")
            pad.reload()
            pad.click(".step-forward")
            assert pad.locator(".pick-art img").count() == 4
            pad.click("#browse-art")
            assert pad.locator(".pick-art img").count() == 4
            pad.click('[data-seat="0"] button:last-child')
            for n in (1, 2, 3):
                pad.click(f'[data-seat="{n}"] button:last-child')
            tv.wait_for_selector(".trail-ribbon:has-text('Family favorites')")
            assert not errors
            browser.close()
    finally:
        server.shutdown()


@pytest.mark.skipif(not os.environ.get("GAME_BROWSER"), reason="requires Playwright")
def test_six_individual_phones(monkeypatch, tmp_path):
    from playwright.sync_api import sync_playwright
    from test_game_show import setup_game

    code, clients = setup_game(
        monkeypatch,
        quick_start="1",
        edition="stage",
        playlist="versus",
        interest1="draw",
        device="each",
        family_size="6",
        laps="1",
        trail="ark",
        arcade="missing",
        clock="off",
    )
    server = make_server("127.0.0.1", 0, app, threaded=True)
    threading.Thread(target=server.serve_forever, daemon=True).start()
    url = f"http://127.0.0.1:{server.server_port}"
    errors = []
    try:
        with sync_playwright() as p:
            browser = getattr(p, os.environ["GAME_BROWSER"]).launch(
                executable_path=os.getenv("GAME_BROWSER_PATH")
            )
            tv = browser.new_page(viewport={"width": 1280, "height": 720})
            pad = browser.new_page(viewport={"width": 390, "height": 844})
            for page, role, path in [(tv, "owner", "display"), (pad, "couch", "play")]:
                page.set_default_timeout(15000)
                page.on("pageerror", lambda e: errors.append(str(e)))
                page.context.add_cookies(
                    [
                        {"name": c.key, "value": c.value, "url": url}
                        for c in clients[role]._cookies.values()
                    ]
                )
                page.goto(url + f"/group-games/act-it-out/{path}/{code}")
            pad.click(".stage-invite summary")
            pad.wait_for_function(
                "document.querySelector('.stage-invite img').naturalWidth>100"
            )
            phones = []
            for token in game._get_room(code)["passes"]:
                seat = browser.new_page(viewport={"width": 360, "height": 640})
                seat.on("pageerror", lambda e: errors.append(str(e)))
                seat.set_default_timeout(15000)
                seat.goto(url + f"/family-game-night/pad/{code}#{token}")
                seat.wait_for_selector("header")
                phones.append(seat)
            pad.click("#start-game")
            for i in range(6):
                pad.wait_for_selector(".circle-handoff")
                if pad.evaluate("latestState.round.mode") == "draw":
                    pad.click(".help-drawer summary")
                    pad.select_option(".twist-pick select", "classic")
                    pad.wait_for_function("!latestState.party.special")
                pad.click("[data-show=uncover]")
                pad.click("#ready-round")
                pad.wait_for_selector("#correct-round")
                if pad.evaluate("latestState.round.mode") == "draw":
                    pad.wait_for_selector(".art-director")
                    tv.wait_for_selector(".draw-display-round .draw-display-panel")
                    assert tv.evaluate("""() => {
                      const art=document.querySelector('.draw-display-round .draw-display-panel').getBoundingClientRect();
                      const score=document.querySelector('.draw-display-round .circle-progress').getBoundingClientRect();
                      return art.right <= score.left && art.bottom<=innerHeight;
                    }""")
                    pad.click(".art-director button:has-text('Fill')")
                    pad.locator("#draw-canvas").click()
                    pad.wait_for_selector("[data-tool=undo]:enabled")
                    pad.click("[data-tool=undo]")
                pad.click("#correct-round")
                pad.wait_for_selector("#next-round")
                if i == 2:
                    tv.wait_for_selector(".stage-pics.missing img")
                    assert (
                        tv.locator(".stage-pics img").first.bounding_box()["width"]
                        >= 150
                    )
                    tv.screenshot(path=tmp_path / "memory-game.png")
                    for n, seat in enumerate(phones):
                        seat.wait_for_selector(".stage-choices button")
                        if not n:
                            seat.screenshot(path=tmp_path / "player.png")
                        seat.locator(".stage-choices button").nth(n % 3).click()
                    tv.wait_for_selector(".stage-choices .hit")
                    assert (
                        tv.evaluate("latestState.party.journey.stage.board.cast.length")
                        == 6
                    )
                    tv.screenshot(path=tmp_path / "arcade.png")
                    pad.wait_for_function(
                        "latestState.party.journey.stage.board.closed"
                    )
                finish_activity(pad)
                pad.click("#next-round")
            pad.click(".quest-stage button:has-text('Build the ark')")
            for i in (0, 1, 2):
                pad.locator(".scene-taps button").nth(i).click()
                for screen in (pad, tv):
                    screen.wait_for_function(
                        f"latestState.party.journey.stage.episode?.count==={i + 1}"
                    )
            tv.wait_for_timeout(750)
            tv.screenshot(path=tmp_path / "story.png")
            pad.click(".quest-stage button:has-text('Continue to the finale')")
            solve_mission(pad, tv)
            pad.click("#ready-round")
            pad.click("#show-judge-answer")
            pad.click("#correct-round")
            pad.click("#next-round")
            pad.wait_for_selector(".memory-stats")
            assert not errors
            browser.close()
    finally:
        server.shutdown()
