# FaithSparks Labs Chess Coach

Open FaithSparks, aim a phone at a wooden chessboard, and play. The phone follows the board, speaks the other player's moves when needed, and gives a clue when asked. Players who already know the rules can practice spotting tactics and understanding their decisions.

Working title **Chess Coach**. Proposed route `/labs/chess-coach`. Start with a family playtest, then list it in Labs under the existing catalog and availability controls.

## First Labs prototype

The local build at `/labs/chess-coach` has same-screen and physical-board play against Stockfish or a person nearby. The physical setup learns the look of each square from the user's own pieces in their regular starting positions. It matches subsequent square changes to legal moves and asks the player to confirm before committing. A regular layout can use themed or unusual pieces. Starting a game from an arbitrary arrangement would need a separate position-entry flow.

The prototype uses a buildless browser module served by Flask. It requests OpenAI Realtime narration for confirmed computer moves, checks the returned transcript against the expected phrase, and caches approved audio in the configured private bucket. Device speech and move text back up unavailable audio. The current Hint button uses Stockfish. Generated explanations, automatic scanning, and invite rooms are subsequent milestones.

Run `node --test tests/chess_coach_vision.test.mjs` from the repository root to check the move reader against synthetic board samples. Test the real camera and OpenAI audio on the intended devices before relying on either during a family game.

## Playtest build

Camera games show the digital board on demand or for confirmation and recovery. Optional hands-free reads require two settled observations and source and destination occupancy checks. Captures and special moves still ask for confirmation. Undo and Resume retain local game history.

Hints begin with a tactical clue. Why uses verified lines for a local explanation and can request OpenAI coaching, with spoken output. Postgame review compares the last 20 half-moves and shows up to two replayable alternatives.

A signed-in Labs host can create a private room. Guests claim the second seat through a one-time link and can choose screen or camera play. The private Firestore collection is `chess_coach_rooms`. The app rejects expired rooms after seven days of inactivity. Firestore TTL on `expiresAt` can physically remove expired documents.

## Three ways to play

| Mode | What happens | Coaching default |
| --- | --- | --- |
| **Play the Computer** | Pick a side and difficulty. The phone reads your move, speaks Stockfish's reply, and shows an arrow on the digital board. You move the computer's piece. The app waits until you finish placing it before reading your next move. | Tap **Hint** for a clue, **Show Move** for the answer, or **Why?** for an explanation. |
| **Play Here** | Two people share a board and phone. The app keeps score and can review the game afterward. | Review after the game. Both players can agree to guided practice before starting. In that mode either player can request a spoken hint everyone hears. |
| **Play Far Away** | Send Grandma a private link. She chooses **Play on Screen** or **Use My Board**. Each side with a physical board hears the incoming move and mirrors it locally. A guest can join from a phone or computer without installing an app or creating an account. | Spoken move calls during play. Review when the game finishes. |

If Grandma plays `...Nf6` on screen, the child's phone says, “Black knight, G eight to F six.” The child moves that knight. The camera confirms the placement, then the child plays White's reply. If Grandma has a real board, her phone also calls out White's reply. Mirroring updates only that device's physical-board status. The shared game records each player's move once.

## Camera and game rules

- Offer **Use My Board** and **Play on Screen** up front. Start the camera only after a tap. Use an overhead arm, show the four board corners, and check orientation against the standard starting position. Keep frames in the browser.
- Start with one board and lighting setup. Compare image samples across settled frames and classify squares as empty, light piece, or dark piece. Match the result against the changes expected from legal moves. Color matters on a capture because the destination stays occupied. Ask which piece to promote to when the camera cannot distinguish the choices.
- Start with **Read Move** while testing. Add automatic reading when hands, shadows, and partially completed moves stop producing false accepts. If the phone shifts, pause and help the player realign. If a read is ambiguous, offer **Scan Again** and **Enter Move**. The digital board, last move, and **Repeat** stay visible.
- Keep one move history. Let `chess.js` validate moves and game results. Run a lightweight Stockfish WASM build in a web worker for opponent moves, analysis, and candidate hints. Include the applicable source and license materials for the chosen engine build. Use [chessmon](https://github.com/DagHaugen/chessmon) to study square detection and recovery. Review its AGPL terms before copying code.

## OpenAI voice and coaching

- **Move calls and setup prompts.** Build the spoken phrase from the confirmed move in code. Use [OpenAI Realtime with `gpt-realtime-2.1-mini`](https://developers.openai.com/api/docs/models/gpt-realtime-2.1-mini) to generate an approved set of move-call and setup clips. Test chess coordinates, color, castling, captures, and promotions on phone speakers. Cache or prebundle validated clips and compose routine announcements from them. Turn voice on from the user's **Start** tap, and offer **Repeat**, **Mute**, and on-screen move text. Label the voice as AI-generated.
- **Hints and explanations.** Derive candidate moves, tactics where the code can identify them, and example replies from the position and engine. Use the [Responses API with structured outputs](https://developers.openai.com/api/docs/guides/structured-outputs) to turn those facts into a clue, a short explanation, or a two-position review. Validate any cited move against that position and fall back to an engine-backed prompt when the output fails verification. Use Realtime to speak the approved coaching text. Keep move acceptance and room updates independent of model or audio latency.
- **Integration.** Reuse the session, request limits, and cache patterns in `faithsparks/services/lab_voice.py` and `static/js/labs-voice.js`. Give chess a Realtime audio adapter. The existing Labs speech adapter uses `gpt-4o-mini-tts`, which OpenAI [schedules to shut down January 6, 2027](https://developers.openai.com/api/docs/guides/text-to-speech). Keep credentials server-side. Start with tap controls and send only the game position and verified chess facts to the coaching service. Keep names, room identifiers, camera frames, and microphone audio out of model requests. Offer taps for **Hint**, **Why?**, and **Repeat** before evaluating optional push-to-talk against [OpenAI's under-18 guidance](https://developers.openai.com/api/docs/guides/safety-checks/under-18-api-guidance).

## FaithSparks implementation and rollout

Use a React and TypeScript entry built to static Labs assets and served by the existing Flask app. Put chess game and vision logic in the browser. For remote play, follow the [Speeddie room design](speeddie-multiplayer-plan.md) for private invitations, durable Firestore state, and reconnects. Use a chess-specific move endpoint with seat credentials, turn and legality checks, a room revision, and a unique move request ID. Start with polling. Resume from the authoritative move list after a reload and suppress duplicate audio on retries. Expire private rooms and keep the initial interface to joins, moves, and rematches.

| Milestone | Build | Exit check |
| --- | --- | --- |
| **1. One board, one phone** | Computer opponent, overhead setup, tap-to-read, spoken replies, and manual correction. | Complete a real game on iPhone Safari and Android Chrome. Exercise captures, castling, promotion, shadows, a bumped phone, and an audio outage. Every false or uncertain read must be recoverable without restarting. |
| **2. Family coaching** | Automatic detection, same-board two-player mode, hints, and a short postgame review. | Run three family games with zero silently accepted wrong moves. Proposed targets are setup in under a minute and typical reads within two seconds after hands clear. Verify a player who knows the rules can use a clue without seeing the answer. |
| **3. Play with Grandma** | Private invite, screen-only guest, then a second physical board. | Finish a cross-device game in each configuration. Reload either device, retry a submitted move after a lost response, and confirm that moving the opponent's piece locally never submits an extra turn. |

The first release should feel like three buttons: **Play the Computer**, **Play Here**, and **Play Far Away**. The first family playtest should answer one question: can someone play a whole game without having to manage the camera?
