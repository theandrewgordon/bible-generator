# BodyBeat

Camera-controlled rhythm game for one or two players in Faith Sparks Labs.

[Lightweight motion tracking developer brief](MOTION_TRACKING.md)

From the repository root:

```sh
npm ci --prefix frontend/bodybeat
npm run build --prefix frontend/bodybeat
npm run lint --prefix frontend/bodybeat
node --test frontend/bodybeat/tests/*.test.mjs
```

The production build generates `static/labs/bodybeat/` and Flask serves it at
`/labs/bodybeat`. Camera access requires HTTPS or localhost.

## Family play

Play now starts the selected built-in dance. Raise both hands for 0.8 seconds
to fit the targets. Two separated dancers can raise their hands together to
join automatically. Play together also offers explicit two-player setup.
For a seated dancer use Parents → Seated or choose Use lower reach during setup.
The camera stays active for hands-free replay until Home or a 90-second timeout.
Turn that feature off in Parents for immediate release at the end of a song.

Family names, stars, best scores, badges and reward selections use device storage.
Daily AI routines and after-round feedback are optional. The feedback endpoint
accepts only aggregate counts. Video and skeletons stay in the browser.
A built-in daily challenge works without AI. Built-in music supports all modes.
Uploaded or mapped music can follow the detected tempo. Unmapped music and
continuous playlists use free play. Freeze Party's musical stops use built-in tracks.

## Physical playtest checklist

Record the device, browser, camera position, lighting and pass or fail for each check.
Use the game scores and observations only. No video recording is needed.

- MacBook and Skylight tablet — allow and deny camera access, retry, then complete practice.
  Check the live feed stays mirrored and all four cues match their gestures.
- Projector — play a familiar track, adjust the delay while paused, then check
  whether a correctly timed reach lands on the shrinking ring.
- Small and tall dancers — fit separately and together. Check both sides, high
  reaches, duck lines and two-hand holds. Repeat while seated and in dim light.
- Tracking loss — cover the lens, leave a lane, cross paths, then return to the
  original sides. Check for a countdown, no swapped scores and no phantom hits.
- Family modes — take three relay turns, mirror both arms, fill the shared
  meter and replay using each hand. Check scores belong to the intended profiles.
- Audio — try a playlist transition, a blocked song, an uploaded track and
  offline AI fallback. Confirm Home releases the microphone and camera.
- Accessibility — mute voice, turn on calm visuals, gentle reach and no-fail.
  Check missed movements do not end a round and seated mode never requires feet.

The synthetic tests require Node 22.15+ with module.registerHooks.
The desktop and phone Playwright fixture in frontend/browser/bodybeat.spec.js
uses a generated camera stream and synthetic landmarks. It never opens a camera.

## Shared YouTube timing

Choose music → YouTube, files & playlists. Paste a link. The app reads a
versioned map per video, also on playlist transitions. For an unknown track,
play normally or choose Teach beat and tap eight times at normal speed.
For variable timing, supply a matching recording you may analyze. Decoding,
beat tracking and energy extraction happen on the device. The server receives
a video ID and numeric markers. Never supply video downloads or audio from
the YouTube player. Section names from energy are estimates.

The existing signed-in coach route stores maps in bodybeat_maps_v1. An
independent confirmation promotes a map. Conflicting timing needs a second
matching contribution before replacement. Two independent negative ratings
move the entry to basic timing. Corrections retain the existing AI phrase.
Saved movement phrases produce mode and difficulty variants locally.
A shared transaction reserves generation, with a five-minute retry cooldown
on failure. A monthly reservation cap of 150 is controlled by
BODYBEAT_MONTHLY_GENERATIONS (0 disables new generations). It counts
attempts, not dollars. The app-wide daily limit and AI kill switch still
apply. Existing maps work without OpenAI. If a process crashes after a
provider response and before the final write, a later retry can still cost
another call.

BODYBEAT_PUBLIC_SONGS is an optional JSON object of approved video IDs to
display names. Only these picks appear in public browsing. A map can also
be retrieved by anyone signed in with its exact ID. Local nicknames,
favorites and worship tags stay on the device. A play counts after 15
seconds of active playback, with per-account throttling.

## Remix Rush

Three 40-second rounds use one shared pack per UTC day. The first opening
of Remix Rush can reserve one generation from the same monthly cap as the
song library. No dancer inputs are sent to the model. Only allowlisted
movement tokens reach the game. Built-in patterns work immediately, including
when the daily pack is unavailable. A failed pack reservation is held through
the rest of the day. Four unique beat slots award the four finale stars.
Scores and crowns stay on the device. In two-player play the meter combines
slots hit by either player, and each individual crown requires all four.
