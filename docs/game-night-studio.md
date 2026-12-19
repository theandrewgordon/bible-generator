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

Quick gives each seat one turn, Classic two, and Big Night three. Big Night requires Complete. All three add one shared Guess It finale. The finale does not count as an extra turn on the first player's certificate. Free rooms draw from the Bible sampler and the first three entries in each ten-card picture group. Older rooms without a lap count retain their ten-card rules.

Choose Little Sparks for concrete words, Kids for easier Bible cards, Whole Family for a mix, or Bible Experts for a preference for difficult stories. Levels are seat preferences, not ages. The dealer chooses a different mode for each successive turn and reserves a replacement in that mode. Swapping covers the new card. Each seat gets one swap per game.

The setup defaults to Mixed Ages and two turns per person. Young Kids uses Little Sparks and Older Family prefers harder cards. A seat can override its group level. Tapping a portrait cycles animals and swaps with its current owner. Seat choices stay in the room.

## Family adventure

New cooperative rooms have a marks array. The three milestones use regular turn count times 45, 75 and 95 plus 0, 75 and 150 respectively. Gentle scales these by 0.85 and Stretch by 1.1 before rounding to 25. Silver is the shared target. Gold also requires a solved 200-point finale. Solves three and up earn 10 extra points, a marked bonus card earns 25 extra and kindness can be awarded once for 25. Misses reset the streak. Guess It clues normally cost 25 down to a minimum of 25, and finale clues are free.

Power buttons spend one team charge each game. Double down halves the timer and doubles earned base and streak points. Extra time adds 20 seconds. The free clue waives one clue penalty. A helper sees the answer only on the paired phone. A second chance uses a seat’s spare and its swap. The original card stays revealed until replaced. Correcting a result reverses its score and streak during the reveal only, for up to 12 seconds. The controller requests the next card after five seconds unless a parent holds the reveal or chooses manual transitions. A backgrounded controller waits until visible. The server rejects early and stale transitions.

The activity schedule prioritizes distinct turns per seat and varied surprises. Orchestra and sculpture use one guesser, the drawing relay rotates artists every eight seconds, and story building goes around the group. Silent line-up assigns Bible events to sort before starting Guess It. Memory shows three player portraits for six seconds on the TV. Players judge their own spoken and physical challenges.

The Parent & TV menu can change a seat’s level for remaining turns, switch the current activity, pause, adjust timing and audio, correct results and end early. The signed-in host can also issue a replacement phone invite. Portraits and stage illustrations live in static/adventure. Run tests/test_family_adventure.py for the deal, medals, powers, correction, privacy and controller tests.

The cooperative dealer combines the published Bible records with 170 compact entries in faithsparks/content/family_picture_cards.txt. Each row supplies the word, action, sketch, last clue and forbidden words. Keep ten entries per group. Run tests/test_family_party.py when editing this deck. The tests check mode depth, answer leaks, seat rotation, bonuses, free access and rematches.
A player can invite the previous seat to help act, draw or describe a card. Guess It uses the whole group and the current player checks the answer.

All four modes wait for a handoff before starting the clock. The server withholds private cards until the paired phone requests one. A display request strips private cards and pairing tokens even when it shares cookies with the phone or host. Phone read-aloud skips private prompts in this mode.

Run the rotation and privacy checks in tests/test_game_show.py. The browser suite in tests/test_game_studio_browser.py exercises a five-seat game through the rematch lobby, including the narrow setup layout.

## Story routes and picture play

In Play as one family, choose mixed play or one of seven three-part stories. The dealer reserves illustrated guesses first and favors chapter props within the eligible deck. Hidden cards, the free sampler and swaps can introduce other prompts. A chapter ends with a Scripture connection even when a prop changes. Each clue uncovers more of a 12-tile board. The words and illustrations are playable clues, and judging is still a family decision.

The paired phone offers a practice turn before starting. Read privately uses device speech after an explicit headphone check. The browser cannot verify the audio output. Choose a drawing challenge before opening the card or taking double points. In landscape, tap Full screen. After the game, each seat gets one vote in order on the same phone. Ties share the award.

With adaptive time on, two misses add 15 seconds to the next regular turn. Two solves under ten seconds shorten eligible older players’ turns by five seconds. The shared finale keeps its normal clock. During timed play the phone checks in every four seconds. A polling TV pauses after 12 seconds without a check-in if time remains. Resume from Parent & TV. Same-tab reloads can restore completed strokes for the current turn from session storage. Replacement phones rely on the server copy.

Run tests/test_family_trails.py for the deal, permission, pacing and recovery rules. Set GAME_BROWSER to chromium or webkit to include tests/test_game_studio_browser.py.

## Pass & play and the victory lap

Select **Just this device** to create and claim the family controller together. The server uses the same controller generation and room-scoped credentials as a paired game. No second device or invitation is required. An internet connection is still required. Players should peek privately before turning the screen toward the group. Invisible ink needs a separate display, so it is excluded in this mode.

**Remember our family** is off by default. The browser stores only the selected seats, nicknames, portraits, levels and setup choices under `faithsparks.crew.v1` on submit. Anyone using that browser profile can see them. Use **Forget family** to clear that preference and reset the form. This does not delete an active game.

Finish, vote, then choose **Start victory lap**. The phone and TV follow a common start time with five seconds per spotlight, a chance to act out a highlight, any winning drawings and a final cheer. Back to results exits early. The recap is computed from final scored turns. The keepsake is rendered locally as a 1200 × 1200 PNG. It omits nicknames and drawings unless explicitly selected. Gallery pictures live in the tab that saw the reveals. Save before a rematch or reload. Share opens the device share sheet when file sharing is supported.

Run tests/test_family_finale.py for pairing, permissions and scoring. Run tests/test_family_finale_browser.py with GAME_BROWSER=chromium or webkit for setup, saved preferences, a complete 4–6 seat game, gallery voting, victory lap, export and rematch.

## Everybody Plays (4A and 4B)

New family games opt in with the together edition. In-progress rooms use the rules they started with. Choose a story or a mix, one device or shared TV, and mixed activities or Drawing studio. Relaxed games have no round deadline or clue deduction. The studio keeps drawing turns and the shared final puzzle.

The dealer remembers up to five deals within a room. It favors story props and actions, then freshness. Short decks can repeat cards. In mixed games the initial deal includes a cooperative activity in each three-turn window. Manual activity and twist changes can override this. After two misses the next regular solve earns an extra 50 points. Timed games can earn 25 effort points for using help, reaching the third clue or tackling a recovery turn.

The family reenacts an earlier answer, draws another in the air, orders three revealed answers and solves a final picture. The first two activities use the family's own verdict. Each preliminary stage earns 25 points or can be skipped. Only the final picture has a countdown, 45 seconds in timed games.

At the finish, tap a drawing for each voter. Larger galleries paginate on the phone and rotate on TV. The gallery uses session storage in the current tab, with a fresh album on rematch. Storage limits, a new tab or a replacement device may leave some pictures unavailable. Download the collage or keepsake before starting again. A surprise story switches back to mixed activities.

Run tests/test_everybody.py for rematches and scoring. The opt-in tests in tests/test_family_finale_browser.py exercise four through six seats, touch drawing, voting, PNG export and a separate TV and controller with a gallery reload.

## Family journeys (5A and 5B)

The family setup form starts the journey edition. Existing together rooms retain their original finale and scoring. Competition and hosted games use their previous controls.

- The third regular card and every third card after it include a family activity after the reveal. Everyone can join the first drawing with paper or by tracing in the air. The other activities cover finding a nearby object, posing, choosing sides, sound effects and storytelling.
- Pending activities suspend auto-advance. Tap to pass a sentence or sound to the next named player, check a sequence, acknowledge an offline activity or skip. Move on leaves the card. In medal games, completing the last activity adds 25 points once per card. A final result within 50 points of the next medal can unlock one more ordering puzzle. Gold still requires a correct final picture.
- Just for fun removes points and medal targets. The game clock is a separate choice. Before opening a private card, use the help drawer to simplify that turn. Younger players get more time and earlier picture details. A simpler card drops its twist, limits forbidden words and offers help without clue deductions.
- A family mission starts with a shared picture search and a story question, then chapter reconstruction, recall of three earlier answers and the final mystery picture. Each family member has a named role. The three stars are optional. The untimed steps are self-paced. The server validates collections and answer order, while performances and paper activities use the family's judgment.
- Drawing Studio includes picture telephone, back-to-back drawing, mirror drawing, silly combinations, drawing detective and paper drawing. Keep paper and pencils handy. For each vote, choose an award and tap a sketch. The gallery shows the lead artists and awards after everyone votes. Replay uses locally available strokes.
- Remember our family saves characters and preferences separately from saved nights. Again offers an opt-in clubhouse on the current browser. The newest 12 saved nights are retained, with optional sketches and a short note. Anyone using the browser can view these. The setup page allows deleting an entry or clearing the clubhouse. Sketches and notes stay out of the setup request. Up to five nights of answer text go to the dealer to reduce repeats. Download a keepsake before clearing browser data. A TV controller on a separate phone has its own browser storage.

Run tests/test_family_journey.py for rules and permissions. Set GAME_BROWSER to chromium or webkit for tests/test_family_finale_browser.py. The browser tests cover the three family sizes, a small phone without points, a separate controller and display, save and deletion, gallery recovery, a rematch and PNG export.
