"""Opt in with GAME_BROWSER=chromium or webkit."""

import os
import threading

import pytest
from test_act_it_out import app
from test_family_finale import single
from werkzeug.serving import make_server

from faithsparks.views import act_it_out as game


@pytest.mark.skipif(not os.environ.get("GAME_BROWSER"), reason="requires Playwright")
@pytest.mark.parametrize("size", [4, 5, 6])
def test_pass_and_play(monkeypatch, tmp_path, size):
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
            pad.select_option("#circle-form [name=trail]", "david")
            pad.check(f"#circle-form [name=family_size][value='{size}']")
            pad.click("#circle-form summary")
            pad.fill("[name=seat1]", "Sam")
            pad.click(".pick-pal >> nth=0")
            pad.select_option("[name=level1]", "little")
            pad.check("#remember-family")
            pad.screenshot(path=tmp_path / "setup.png")
            pad.click("#circle-form button[type=submit]")
            pad.wait_for_selector("#start-game:enabled")
            assert not pad.locator(".controller-invites").count()
            assert pad.locator(".lobby-stage h1").inner_text() == "Pass & play"
            pad.screenshot(path=tmp_path / "lobby.png")
            pad.click("#start-game")
            for i in range(2 * size + 1):
                pad.wait_for_selector(".circle-handoff")
                assert not pad.locator(".secret-prompt-card").count()
                mode = pad.evaluate("latestState.round.mode")
                if mode == "draw":
                    assert pad.locator(".twist-pick option[value=blind]").count() == 0
                    pad.select_option(".twist-pick select", "classic")
                    pad.wait_for_function("!latestState.party.special")
                if mode != "guess":
                    pad.click("[data-show=uncover]")
                    pad.wait_for_selector(".secret-prompt-card")
                pad.click("#ready-round")
                if mode == "guess":
                    pad.wait_for_selector(".picture-board")
                    pad.click("#reveal-clue")
                    pad.wait_for_function(
                        "document.querySelectorAll('.picture-board .open').length===5"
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
                pad.click("#correct-round")
                pad.wait_for_selector("#next-round")
                if mode == "draw":
                    pad.wait_for_timeout(500)
                pad.click("#next-round")
            pad.wait_for_selector(".memory-stats")
            assert pad.locator(".certificates article").count() == size
            assert pad.evaluate("document.documentElement.scrollWidth<=innerWidth")
            for n in range(size):
                pad.click(f'[data-seat="{n}"] button:first-child')
            pad.wait_for_selector("h2:has-text('Family favorites')")
            pad.evaluate("window.scrollTo(0,0)")
            pad.screenshot(path=tmp_path / "results.png")
            pad.click(".night-buttons [data-show=page]")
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
            pad.click(".night-buttons [data-show=page]")
            pad.click(".encore button")
            pad.wait_for_selector(".encore", state="detached")
            pad.click("#make-card")
            pad.wait_for_selector(".postcard .primary:enabled")
            assert not pad.is_checked("#include-names")
            assert pad.input_value(".postcard select") == ""
            with pad.expect_download() as download:
                pad.click(".postcard .primary")
            download.value.save_as(tmp_path / "memory.png")
            assert (tmp_path / "memory.png").read_bytes().startswith(b"\x89PNG")
            pad.click(".postcard .text-button")
            pad.click("#play-again")
            pad.wait_for_selector("#start-game:enabled")
            assert not pad.locator(".ink-gallery").count()
            pad.goto(url + "/family-game-night/play")
            assert pad.input_value("[name=seat1]") == "Sam"
            assert pad.input_value("[name=level1]") == "little"
            assert pad.input_value("[name=avatar1]") == "owl"
            assert pad.input_value("#circle-form [name=device]") == "single"
            pad.click("#forget-family")
            pad.reload()
            assert not pad.input_value("[name=seat1]")
            assert not errors
            browser.close()
    finally:
        server.shutdown()
