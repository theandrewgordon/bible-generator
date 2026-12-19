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

## Competition and awards

In Family Game Night competitive team rooms, adjacent turns are arranged to minimize differences in difficulty, familiarity and mode counts without creating runs of three identical modes. Each rematch switches the starting side. A 15-round match uses seven regular turns per side and a shared number question, even with a single mode selected. The 10- and 20-round matches use all regular turns. Ties after regulation lead to a number challenge, repeated until one side leads. Individual games and cooperative goals retain the original format.

During a shared challenge the Gold and Blue phones submit independently. With a shared controller, pass it after locking in the first number. A private host can enter both numbers. The public screen shows lock status until both numbers arrive. The nearest guess earns 100 points. Equidistant guesses earn no points.

In competitive Hosted Play drawings, the first correct player on each team earns 100 at reveal. If anyone guessed correctly and the drawing team has no correct guesser, the artist earns the team's 100 instead. This limits scoring to 100 per team per card. Individual and cooperative Hosted Play retain per-player scoring and the original artist bonus.

## Using the remote

The creator, paired host, shared Couch phone or first team controller (Gold pairing slot, even after renaming) can manage the show. Teams can choose a name, motto, color, mascot, sound and entrance in the lobby. Team names and appearance persist across rematches. Private controller QR codes stay on the creator's device. The remote only toggles the public Hosted Play join QR.

Open **TV remote** to check connections, pause a running turn, resume, replay a reveal, or change sound and motion. The screen status reflects a display poll within the previous eight seconds. The remote controls the public presentation only. A browser may require a tap on the TV for audio. The system reduced-motion setting takes priority.

At a drawing reveal, phone guesses appear without names. For spoken play, enter a short guess manually before voting. Avoid names and personal information. Each joined player or controller has one editable vote per category. In Couch Play the family shares one ballot on the passed phone. Votes and entered guesses stay in room state and clear on rematch. No audio is recorded.

After play, choose a favorite drawing and vote for Team Spirit. The remote can show the podium, cycle through awards, open the gallery and replay the winning drawing. Tied favorites share recognition. Download the collage from the TV tab or print certificates from the results on a phone or host browser. Drawings remain local to the display gallery for this game. Keep the tab open through the ceremony.

## Play as one family

On the setup screen, select four, five or six seats and pair one Couch Play phone. The shared display needs no player account. Optional nicknames are visible to room viewers and appear on certificates. Use aliases or the default numbered seats.

Each game has ten mixed cards and a target of 600 points. Free rooms use the sampler. The seating order continues across rematches so the extra turns rotate. The dealer prefers a different activity for each seat on its next turn. A player can invite the previous seat to help act, draw or describe a card. Guess It uses the whole group and the current player checks the answer.

All four modes wait for a handoff before starting the clock. The server withholds private cards until the paired phone requests one. A display request strips private cards and pairing tokens even when it shares cookies with the phone or host. Phone read-aloud skips private prompts in this mode.

Run the rotation and privacy checks in tests/test_game_show.py. The browser suite in tests/test_game_studio_browser.py exercises a five-seat game through the rematch lobby, including the narrow setup layout.
