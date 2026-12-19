# Draw It and shared displays

Open the public display on the TV. Effects and music start muted. Each button enables its own audio channel after a tap. Reduce motion suppresses replay and celebrations. The display also follows the operating system's reduced motion setting.

The drawing phone can enter Full screen and rotate to landscape. On browsers without fullscreen or rotation lock, turn the device manually. Tap Done to access the scoring controls. Clear asks for confirmation and discards the undo history. A reveal replays the final strokes in order. Tonight’s drawings is an optional gallery in the current TV tab. Reloading that tab clears its gallery.

## Runtime

The application uses the single threaded-worker process configured in gunicorn.conf.py. Only the shared display polls for live ink, every 75 ms plus network time during drawing. The controller sends the latest vector frame, with one upload in flight. A version check avoids downloading unchanged frames. There is no Firestore write per pointer event.

The relay keeps one frame per room, up to 128 rooms. Frames are inaccessible after five minutes without a write and are evicted on subsequent writes. Round identifiers prevent late writes from the current client crossing turns. The existing PNG endpoint still accepts legacy clients. The controller saves PNG checkpoints while drawing. A reload can restore the editable strokes from the relay or use the last saved PNG as a flat background. After a worker restart, earlier strokes in that PNG cannot be individually undone or replayed. Multiple independent workers would need a shared relay or sticky routing.

## Browser verification

Install the project's test dependencies and Playwright in a development environment. Install browsers with `python -m playwright install chromium webkit`. Run the following from the repository root.

```sh
python -m pytest -q tests/test_act_it_out.py tests/test_bible_bee.py
GAME_BROWSER=chromium python -m pytest -s tests/test_game_studio_browser.py
GAME_BROWSER=webkit python -m pytest -s tests/test_game_studio_browser.py
```

GAME_BROWSER_PATH can point to an existing compatible browser executable. The opt-in browser test uses a loopback server and separate controller and TV sessions. It saves screenshots under pytest's temporary directory and prints the elapsed time from pointer down to the first visible drawing canvas.

Before releasing, check rotation and touch targets on actual iOS and Android phones, listen to the music and cues, and measure casting delay over household Wi-Fi. Test a full game at the expected number of simultaneous rooms before increasing worker count.
