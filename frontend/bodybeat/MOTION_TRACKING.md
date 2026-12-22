# BodyBeat lightweight webcam tracking
## Developer implementation brief

Build one instrumented practice round before changing production scoring. A child steps into view, sees two wrist and two foot markers, reaches through four targets, then jogs for ten seconds. When a step fails, the developer must be able to tell whether capture, pose detection, player assignment, framing or the movement rule rejected it. The child should see one useful cue and stay in the round.

This is an implementation plan for the existing web app. Numerical thresholds below are starting values and proposed acceptance criteria. Record a baseline on the actual MacBook before tuning.

## 1. Establish the baseline

Start in frontend/bodybeat. Keep the existing camera, model, worker and game loop. Put the practice view behind a developer flag. Make each change independently reversible. Use the current local Pet Run build as the comparison, recording the commit and any working-tree changes.

| Existing module under src/engine | Responsibility and first change |
| --- | --- |
| useVolcanoEngine.js | Own camera lifecycle and game state. Add the practice round and a switch for solo inference. |
| motionFeed.js | Keep one frame in flight and one latest completed packet. Count skipped captures separately from rejected poses. |
| pose.worker.js, motionQuality.js | Run inference and measure cost. Benchmark optional pixel readback separately. |
| AdaptivePlayerTracker.js | Assign the player before updating any filters, calibration or scoring state. |
| tracking.js, colorAssist.js | Maintain per-joint quality and position. Keep wristband assistance optional. |
| petRun.js | Consume fresh leg observations, expose accepted steps and rejection reasons. |
| motionMenu.js | Use stable hand positions and dwell progress for hands-free selection. |
| trackingReport.js, replay.js | Aggregate timing and outcomes. Retain the existing opt-in replay boundary. |

For each processed frame retain a monotonically increasing sequence number, stream generation, main-thread frame callback time, inference duration, result arrival time, decision time and first render time. Use one main-thread monotonic clock for all timestamps except elapsed worker durations. Keep the camera media timestamp separate. Reject old generations, duplicate sequences and out-of-order results.

Measure median and p95 callback-to-decision and callback-to-render. These exclude some camera and display latency. For a physical measurement, film the hand and display together at high frame rate with consent, count frames between crossing and visible feedback, and delete the recording after measurement.

## 2. Keep the hot path small

- Request a user-facing camera at ideal 1280 × 720 and 30 fps, audio disabled. Read actual settings. Accept lower resolution and rate. Handle permission denial, camera-in-use errors and stream replacement.
- Keep the pinned MediaPipe Pose Landmarker Lite model, VIDEO mode, GPU first and CPU fallback. Leave masks off. Start pose detection, presence and tracking thresholds at 0.5. Verify options against the installed TypeScript declarations. The installed web package exposes IMAGE and VIDEO.
- Current configuration requests two poses. Keep two for automatic joining, player selection and co-op. Benchmark one for locked solo rounds only. Change at round boundaries. Preserve the existing two-pose path if an onlooker can steal the solo track or switching causes a visible stall.
- Schedule capture with requestVideoFrameCallback when available. Otherwise process only changed video frames. While busy, skip the incoming frame. Never enqueue work. Close transferred frames even on exceptions. Keep drawing at display cadence with requestAnimationFrame.
- Start at the current 960-pixel long edge, preserve aspect ratio and never upscale. Compare 640, 960 and 1280 on the same scenes. Keep the existing 45-sample adaptation window initially. Lower resolution only if throughput improves without losing feet or the smaller player.
- The worker currently reads a 320-pixel-wide image each frame. Test sampling brightness at 2 Hz during setup and skipping readback during normal play when cuff assistance is off. Keep same-frame pixels for active cuffs. Measure savings before changing defaults.
- Avoid React state updates per joint. Reuse buffers, draw overlays on canvas and publish summary changes at most four times per second. Stop tracks, callbacks and workers on exit. Clear pending results and gesture state on resume or camera change.

## 3. Separate evidence from animation

Keep each joint's observed position, filtered position, confidence, last reliable time and validity. Keep state per player and per joint. Use normalized camera coordinates for recognition. Mirror exactly once for the player-facing view and apply the same crop, scale and letterbox offsets to markers and targets. Test both hands at all four corners.

1. Reject nonfinite or out-of-frame observations. Prefer visibility above 0.55 to acquire, retain above 0.40 while continuously observed. Check presence when the runtime supplies a meaningful score. Verify the distribution on the target devices first.
2. A missing joint may fade visually for 120 ms. It cannot initiate a hit, sustain a dwell or create velocity. Clear velocity and contact history after a gap. Never sweep across an occlusion.
3. Keep the current speed-sensitive filter as control. Compare a One Euro filter on the same traces. Start with minimum cutoff 1.5 Hz, derivative cutoff 1 Hz and beta 0.3 using shoulder widths per second. Use elapsed seconds. For each cutoff f, use alpha = 2πfΔt / (1 + 2πfΔt). Filter velocity first, then use minimum cutoff plus beta times absolute filtered speed. Reset on reacquisition.
4. Compare stationary p95 jitter, time to cross a target, misses and duplicate hits at 10, 15 and 30 fps. Adopt a replacement only if jitter drops without adding more than 15 ms median crossing delay or increasing misses. Score quick motions from reliable samples before cosmetic interpolation.

## 4. Make setup explain itself

Show a mirrored outline with wrist rings and two footprint pads. Fill each pad when that foot is usable. Pulse the matching pad once per accepted step. Give visual shape changes as well as color. Keep cues legible from across a room and honor reduced motion.

- Collect a rolling median shoulder width, shoulder-to-hip distance, floor level and head-to-floor height during about one second of stable posture. Reuse existing ready poses. Do not add a mandatory five-second delay. Adapt slowly during neutral standing and freeze baselines during jumps and leans.
- Full-body games require the head, torso, knees and both feet in frame. Accept a confident ankle or anatomically plausible heel when a toe is obscured. Preserve the visible-cropping checks. Hidden wrists after setup must not stop running. Keep upper-body play available only in modes designed for it.
- Compare torso-region luminance with the outer image bands during setup. If the torso is dark and the edges exceed it by 60 levels on a 0–255 scale for one second, suggest facing a light. Test dark clothing, bright walls and windows. Never block play on brightness alone.
- Prioritize one persistent cue. Missing feet get “Step back so I can see your feet.” Visible legs without alternating movement get “Try lifting one knee, then the other.” Reacquire automatically without leaving the course.
- Lock two-player identities to the original lanes. On overlap, withhold uncertain scoring, retain each score and show return spots. Clear history before resuming across an identity change. Include equal-height siblings and a parent walking behind in tests.

## 5. Recognize movement by game

### Reach and hold

Place targets relative to calibrated reach and clamp them within each lane. Start with a contact allowance of 0.15 shoulder widths beyond the visible target radius. For consecutive valid samples at most 100 ms apart, use shortest distance from target center to the hand's motion segment. Require the requested limb. For moving targets use relative hand-minus-target positions at both timestamps.

Enter on contact, release outside 1.25 times the entry radius, and consume each target ID once. Require exit before another hit on a repeated target in the same location. For holds count only observed time inside the release radius. For menus start at 1.2 seconds of dwell with a progress ring, cancel on departure and require release after selection. Never apply menu dwell to rhythm hits.

### Pet Run and jumps

Preserve the local alternating knee and foot detector, including its 145 ms same-side matching window, three-step start and short cadence memory. Test the following separately behind a flag.

- For low-lift jogging, measure vertical hip motion relative to the standing baseline in units of body height. Require alternating left and right leg evidence. Allow repeated hip bounce synchronized with those steps to corroborate a weak lift. Reject arm pumping, bilateral bouncing, camera shake and a held knee. Hip motion alone must never advance the road.
- Stop progress immediately on missing required evidence. Preserve recent cadence through a brief dropout. Never add elapsed time for a camera stall or pause. Expose step side, accepted time, cadence and rejection reason from the same decision used for progress.
- Require both feet and the torso to rise together for a jump. Use the head and hips to reject knee tucks and crouch recovery. Trigger once, then require landing before rearming. A jump from rest may animate without advancing the trail.
- Keep apple throws independent of stepping. A visible raised hand or high knee may launch once per encounter after neutral rearming.

## 6. Verify before rollout

Run from frontend/bodybeat with the project and browser-test dependencies installed.

```sh
npm run build
node --test tests/*.test.mjs
node tests/living-room.cjs
```

Add deterministic tests to the existing tracking, motion, menu and Pet Run suites. Replay identical inputs against both versions. Inject duplicate packets, reordered results, 6–60 fps sampling, 100–500 ms gaps, wrist swaps, missing toes, delayed knees, direction changes and bystanders. Synthetic tests verify logic. Test the production build with the actual camera to measure detection.

| Proposed release gate | Protocol |
| --- | --- |
| Responsive solo play | After warm-up, sustain at least 20 fresh poses/s on the target 30 fps MacBook camera with p95 callback-to-decision at most 80 ms. Record render rate separately. |
| Reliable jogging | Ten 10-second trials each of low, ordinary and fast jogging per tester. At least 9 of 10 trials per style earn 8.5 seconds or more, including start-up. |
| No free movement | Zero progress from rest during 30 seconds each of standing, arm pumping, crouching and feet cropped. Measure stopping delay separately, targeting at most 500 ms after the final step. |
| Reach accuracy | At least 38 of 40 deliberate reaches per player, zero duplicate awards and zero awards on 20 deliberate near misses outside the allowance. |
| Jump accuracy | At least 19 of 20 jumps, no double jumps and zero launches on 20 single-knee lifts or crouch recoveries. |
| Player continuity | Ten crossings and ten walk-behinds with zero score transfers. Verify automatic recovery after both return to their spots. |
| Stability | Run 15 minutes on battery and repeat plugged in. Compare first and last minute, inspect dropped frames, memory growth, camera release and fallback behavior. |

Record device, browser, camera settings, lighting, player count, model, delegate, input size, frame counts, p50/p95 timings, false positives, misses and recovery time. Summarize failures by reason. Keep camera frames local, avoid names and disable replay by default. Never upload a diagnostic trace automatically.

Ship in order of measurement, setup feedback, running recovery, reach behavior, then performance tuning. Keep a switch back to the prior detector until the camera gates pass. If a gate fails, retain the baseline for that feature and attach a repeatable failure case.

## Implementation references

- [MediaPipe Pose Landmarker](https://ai.google.dev/edge/mediapipe/solutions/vision/pose_landmarker/web_js)
- [Video frame callback timing and metadata](https://developer.mozilla.org/en-US/docs/Web/API/HTMLVideoElement/requestVideoFrameCallback)
- [One Euro filter reference implementation and tuning](https://gery.casiez.net/1euro/)

## Running the local implementation

Open Parents → Check my tracking. Stand where the camera sees hands and feet. Touch four rings with the prompted hands, then jog for ten seconds. The summary reports accepted time, step count, pose rate, gaps over 210 ms and the most common repeated blocking reason, if any. Try again resets the check. Camera off returns to the lobby. The check does not award stars or update scores.

Parents → Wristband help enables same-frame color analysis. Leave it off when playing without bands. The existing round report under Motion tracking includes capture settings when available and separates worker delivery, pixel analysis, pose decisions and canvas submission. Submission time excludes display refresh and TV latency.

### Experiment controls

Use query parameters on the game page and reload before starting a round. Remove them to restore defaults.

| Parameter | Behavior |
| --- | --- |
| `motion=baseline` | Compare the earlier confidence thresholds, contact rule and step detector with continuous color assistance. The new instrumentation and menu remain available. |
| `motion=off` | Hide the tracking check entry. |
| `filter=euro` | Run the One Euro smoothing candidate. The adaptive filter remains the default. |
| `solo=1` | Request one pose in the worker during a single-player round. Setup, menus and co-op retain two. |
| `poseSize=640`, `960` or `1280` | Lock the worker long-edge limit for a comparison. Without this option the limit adapts. |

Run `node tests/filter-benchmark.mjs` for repeatable stationary and moving traces. The initial 30 fps comparison measured 4.35 versus 3.25 pixels of p95 stationary deviation and 25 versus 65 ms median crossing delay for adaptive versus One Euro. These are synthetic traces. The candidate exceeded the 15 ms delay allowance.

Use `node tests/worker-check.cjs` for simulated GPU failure, pixel sampling, resolution, pose count switching and frame disposal. Use `node tests/living-room.cjs tracking` to exercise just the practice round. Both scripts use the same frontend development dependencies as the living-room suite. Run the physical camera protocol above before changing the model or making the experimental filter or pose count the default.
