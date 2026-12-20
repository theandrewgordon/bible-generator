"""A real controller with a TV and private seats, plus single-device handoffs."""

import os
import threading
import pytest
from test_act_it_out import app
from test_family_finale import single
from test_game_show import setup_game
from werkzeug.serving import make_server
from faithsparks.views import act_it_out as game
from faithsparks.services import family_live as live

pytestmark = pytest.mark.skipif(
    not os.environ.get("GAME_BROWSER"), reason="opt-in Playwright"
)


@pytest.mark.parametrize("size", [4, 5, 6])
@pytest.mark.parametrize("shared", [False, True])
def test_show(monkeypatch, tmp_path, size, shared):
    from playwright.sync_api import sync_playwright

    monkeypatch.delenv("OPENAI_API_KEY", raising=False)
    games = (
        ["meld", "quote", "five", "quest", "spy", "mystery"]
        if shared
        else ["five", "meld", "spy", "quest", "portrait", "telephone"]
    )
    original = live.direct
    monkeypatch.setattr(
        live,
        "direct",
        lambda z, forced: (
            original(z, forced)
            if forced
            else (games[len(z["history"])], "New challenge")
        ),
    )
    if shared:
        code, clients = setup_game(
            monkeypatch,
            quick_start="1",
            edition="stage",
            playlist="rivals",
            device="each",
            family_size=str(size),
            laps="1",
            advance="manual",
            trail="ark",
        )
    else:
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

            def open_page(path, client=None, width=375, height=812):
                page = browser.new_page(viewport=dict(width=width, height=height))
                page.set_default_timeout(9000)
                page.on("pageerror", lambda e: errors.append(str(e)))
                if client:
                    page.context.add_cookies(
                        [
                            dict(name=c.key, value=c.value, url=url)
                            for c in client._cookies.values()
                        ]
                    )
                page.goto(url + path)
                return page

            if shared:
                pad = open_page(
                    "/group-games/act-it-out/play/" + code, clients["couch"]
                )
                tv = open_page(
                    "/group-games/act-it-out/display/" + code,
                    clients["owner"],
                    1280,
                    720,
                )
                pads = [
                    open_page(
                        "/family-game-night/pad/" + code + "#" + token, None, 360, 640
                    )
                    for token in game._get_room(code)["passes"]
                ]
            else:
                pad = open_page("/family-game-night/play", host)
                pad.click("[data-show-mode=quicklive]")
                pad.select_option("#circle-form [name=device]", "single")
                pad.check(f"#circle-form [name=family_size][value='{size}']")
                pad.click("#circle-form > details:not(.club-profile) > summary")
                pad.select_option("#circle-form [name=advance]", "manual")
                pad.screenshot(path=tmp_path / "setup.png", full_page=True)
                pad.click("#circle-form button[type=submit]")
                pads = []

            def click(text):
                pad.get_by_role("button", name=text, exact=True).first.click()

            def draw(page):
                c = page.locator(".live-paper").first
                c.scroll_into_view_if_needed()
                rect = c.bounding_box()
                x, y = rect["x"] + 15, rect["y"] + 18
                page.mouse.move(x, y)
                page.mouse.down()
                for a, b in [(70, 60), (130, 0), (75, 100), (0, 0)]:
                    page.mouse.move(x + a, y + b, steps=8)
                page.mouse.up()

            pad.wait_for_selector("#start-game")
            pad.screenshot(path=tmp_path / "show-lobby.png")
            pad.click("#start-game")
            click("Let’s go →")
            for i, kind in enumerate(games[:size]):
                click("Play now")
                pad.wait_for_function("latestState.live.phase==='play'")
                if shared:
                    tv.wait_for_function(
                        f"latestState.live?.round==={i} && latestState.live.phase==='play'"
                    )
                    assert not tv.evaluate("latestState.live.secret")
                    tv.wait_for_timeout(380)
                    tv.screenshot(path=tmp_path / f"{kind}-tv.png")
                    assert tv.evaluate(
                        "document.documentElement.scrollWidth<=innerWidth"
                    )
                pad.wait_for_timeout(380)
                pad.screenshot(path=tmp_path / f"{kind}.png")
                assert pad.evaluate("document.documentElement.scrollWidth<=innerWidth")
                if kind == "spy":
                    click("Clues given · open voting")
                if kind in ("spy", "quote", "mystery", "meld"):
                    for j in range(size):
                        seat = pads[j] if shared else pad
                        if shared:
                            seat.wait_for_selector(".live-card button")
                        else:
                            pad.click(".live-gate button")
                        if kind == "meld":
                            seat.fill(".live-card input", "Pizza" if j % 2 else "Tacos")
                            seat.click("button:has-text('Lock answer')")
                        elif kind == "mystery":
                            draw(seat)
                            seat.click("button:has-text('Lock drawing')")
                        else:
                            seat.locator(".live-card button").first.click()
                        pad.wait_for_function(f"latestState.live.cast.length==={j+1}")
                    click("Reveal answers")
                else:
                    if kind in live.DRAW:
                        draw(pad)
                        if shared:
                            tv.wait_for_function("latestState.live.art.length>0")
                    if kind == "telephone":
                        click("Pass for a guess")
                        pad.fill(".live-card input", "Flying otter")
                        click("Pass for redraw")
                        pad.wait_for_function("latestState.live.guess==='Flying otter'")
                        click("New artist · reveal guess")
                        draw(pad)
                    click("Got it!")
                if i == 0:
                    click("Undo")
                    click("Pause")
                    click("Resume")
                    click("Reveal answers" if shared else "Got it!")
                click("Next round →")
            pad.locator(".live-door").first.click()
            click("Play now")
            click("Got it!")
            click("Awards")
            pad.wait_for_selector(".live-reel")
            pad.screenshot(path=tmp_path / "awards.png", full_page=True)
            pad.click("summary:has-text('Keep this night')")
            click("Save on this device")
            pad.wait_for_selector("text=Saved here. Find it in your Clubhouse.")
            with pad.expect_download() as saved:
                click("Save family poster")
            assert saved.value.suggested_filename.endswith(".png")
            click("Play again · reshuffle")
            pad.wait_for_selector(".live-secret")
            assert not errors
            browser.close()
    finally:
        server.shutdown()
