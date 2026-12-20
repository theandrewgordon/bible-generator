# Family Game Show

Use the signed-in setup at /family-game-night/play. Choose Family game show, Quick & silly, Drawing party, Bible adventure or Parents vs kids. The dropdown also keeps the earlier playlists. Select one device for pass-and-play. For TV play, open the display from the host browser and pair a controller. The individual phone option adds private player QR codes in the controller lobby. Keep those codes off the TV.

## How a game works

Each lap gives everyone one lead. The director checks recent results, avoids recent games, offers group help after misses and changes pace after fast or slow rounds. The team with a deficit over 100 gets a double opportunity on its lead. An extra five seconds from a player phone can be used once per timed round. The clock cues the family and the controller makes the final ruling. Physical actions and secret missions work on the honor system.

For the impostor game, pass the controller for private roles or check each phone. Give one clue aloud per person before opening the vote. For drawing telephone, pass the picture for a guess and the guess to another artist. The original returns at the reveal. The controller can reveal artists one by one in Mystery Artist. Each finale door hides a different activity worth triple points. Rematch keeps the roster, rotates the opener and resets powers and scores.

## Weekly content and cost

The first eligible room of the UTC ISO week tries to create one Firestore document under family_show_packs. A successful creator alone may request 18 new combinations from gpt-4.1-mini. The input contains the ISO week, a fixed instruction and curated word banks. There is no player input, account identifier, artwork or game result in the request. Output is capped at 650 tokens and is accepted only as 18 validated sets of integer indices. Gameplay uses the local phrase banks. There is no API call per turn or player.

The server uses OPENAI_API_KEY. Set FAMILY_SHOW_AI=off to disable it. Missing credentials, unavailable storage, failed generation or invalid indices leave a built-in pack available. A reserved document prevents further attempts that week. The intro identifies the pack as Weekly mix or AI remix. Check the document's state field for ready or reserved. Browser voice and music use device capabilities.

## Privacy and verification

Game data lives in the existing expiring room. The controller receives private prompts and handles scoring. TV display requests exclude secret missions until awards, and individual phones receive their own mission. Local Clubhouse saves are optional and sketches require an additional selection. A separate account copy uses the existing Clubhouse controls.

Run the following in the repository with dependencies installed.

```sh
python -m pytest tests/test_family_live.py -q
GAME_BROWSER=chromium python -m pytest tests/test_family_live_browser.py -q
GAME_BROWSER=webkit python -m pytest tests/test_family_live_browser.py -q
```

The browser suite scripts game selection for coverage. It runs four, five and six seats in each layout. The service suite exercises the real director across rematches. For a living-room test, let a child lead without coaching. Note long pauses, accidental spoilers, who gets left out, the moment that gets a laugh and whether anyone requests a rematch.
