# Worship and motion-background review — December 6, 2026

Baseline: `main` at `d9c20c2`. Reviewed the December 6 worship changes, current routes/templates/frontend code, worship regression tests, and the earlier October audit. The referenced song-import conversation describes requested imports but explicitly does not verify completion. This review does not access or modify the production song library. The repository contains five demo song JSON files; those are not an inventory of church-owned songs in Firestore.

## Confirmed regressions repaired

| Area | Finding and repair |
|---|---|
| Audience motion playback | `render()` synchronized the background before changing the slide index. The incoming slide now selects its background immediately. Consecutive slides sharing a video retain the same video element/source and playback position. Leaving motion pauses and releases the video. |
| Motion loops | All 21 originals had a pronounced first/last-frame mismatch. Rebuilt them from existing repository artwork using continuous periodic subpixel deformation, with matching position and velocity at the seam. H.264, 1280×720, 30 fps, 20 seconds, no audio, fast-start MP4. Each is below 1.6 MB; all 21 total about 20 MB. These are gently animated existing illustrations, not newly sourced cinematic footage. |
| Background choices and previews | The song editor omitted most registered choices, which could silently reset a saved motion to Auto. Its preview script was outside the Jinja content block and never rendered. Both pickers now share registry-driven options; the editor preview runs inside the rendered page. |
| Slide downloads and review | PowerPoint's image loader received MP4 files, causing failed downloads. Review/mobile/remote previews also tried to use MP4 URLs as CSS images. All motions now have matching JPEG posters. PowerPoint uses those stills; the browser presenter retains motion. The planner explains this distinction. |
| Practice and set background | Both controls were permanently disabled/unwired. They now enable with a prepared set and submit the current order. Practice retains its flag through preflight and skips saving. Applying a background explicitly updates the selected library items; it is not a per-service-only override. |
| Background write permissions | The new endpoint lacked the editor check and stale-library protection used by other library writes, and swallowed storage failures. These are enforced; failed writes are reported. |
| Go live and saved services | Dirty loaded sets omitted their saved identity, while the backend preferred old saved content when identity was supplied. Identity and current order/notes are now separate. Explicit overwrite updates the requested named set. Saving occurs after slide/preflight validation, viewers cannot bypass save permissions, missing overwrite targets and storage failures are reported, and preflight confirmation retains the save choice. |
| Live update transport | The SSE generator used Flask request objects after the request context ended. Its shared replay buffer was read before authorization and mixed stage-private and public payloads. Long streams also occupied the deployment's fixed pool of 16 request threads. Current screens use the existing short adaptive state polls. The old stream URL returns one authenticated, role-filtered, uncached snapshot for compatibility, without a persistent generator or replay buffer. |
| Add/undo song during worship | Handlers were placed inside an external script tag, so browsers ignored them. Song lookup used the phone's login/default library rather than the live capability's church. Lookup and CCLI license now use the authorized live scope; prepared slides are passed into the state transition. Undo metadata persists through Firestore and ordinary navigation. Structural edits invalidate stale undo ranges and stop announcement loops with obsolete indices. Undo refreshes every display. |
| Stage Add remote | The handler was also inside an external script tag, and the panel was missing. Added the panel and working handlers. The existing intentional policy allowing a stage device to mint a controller QR is retained: treat stage links as trusted leader links. |
| Import Save and Add | The button existed, but its save action returned to the editor and never added the song. A successful confirmed import now returns to the planner, restores the tab's draft, adds the saved song once, and clears the URL flag. This does not perform or claim completion of any historical import batch. |
| Credits and cache freshness | Live lyric slides now receive the credit field their footer expects. Changed background/poster URLs include the deployment version, preventing week-long reuse of obsolete assets. The existing per-background overlay is honored instead of one hard-coded shade for every video. |

## Workflow coverage

- **Library/import and lyrics parsing:** existing provider-cleanup, fallback parsing, slide-fit, repeated-section, validation, approval, duplicate handling, and import review tests exercised. Save and Add now has server and browser regressions.
- **Service planning:** saved order, notes, overwrite/copy/skip behavior, draft restoration, church scope and read-only permissions exercised. Existing save-service frontend concurrency tests retained.
- **Go live/presentation:** presenter, control-only phone, stage, audience-only, follow-along, blank/clear, countdown/announcement loop, session expiry, hot-state storage and slide edits covered by the worship suite.
- **Downloads:** every registered motion produces a real reopenable PowerPoint with JPEG images; existing lyric PDF, service-media, imported-presentation, and formatting tests retained.
- **Motion:** inspected representative frames and browser playback. Decoded every original and rebuilt loop with FFmpeg. Raw comparison metrics are in `worship-motion-metrics-2026-12-06.json`; ratios are diagnostics, not perceptual quality scores. Rebuild tool: `scripts/rebuild_worship_motion.py` (Pillow + local FFmpeg, no new production dependency).
- **Church sharing:** live add resolves only the capability's authorized scope; a signed-in account is unnecessary on the paired phone. Tests cover stale-library rejection, editor permissions, stage privacy and Firestore undo persistence.

## Validation

Final checks completed December 7:

- Worship and slide-audit checks, including Chromium browser tests: **354 passed**, plus 15 subtests.
- Final new server/browser regression rerun: **35 passed**.
- Main frontend tests: **40 passed**; main frontend, Learning Labs and BodyBeat builds all succeeded. Unrelated generated build changes were reverted.
- Full Python suite: **1,463 passed, 5 failed, 4 skipped**, plus 17 subtests. All five failures reproduced against unchanged `d9c20c2`: public offer copy, legacy learning-route authentication, sitemap public-route expectations (two checks), and homepage task wording. None is caused by this worship change.
- Additional WebKit smoke attempt: presenter motion playback, remote add/undo + stage QR, and song-editor motion preservation passed. The planner test timed out waiting for its mocked background-apply response; Safari's full planner flow and native AirPlay are therefore not claimed verified.
- `git diff --check` passed. All 21 decoded MP4s are H.264/720p/30fps/20 seconds with no audio; aggregate size is 19,974,036 bytes, largest 1,569,216 bytes.

Commands: `RUN_WORSHIP_BROWSER_TESTS=1 pytest tests/test_worship* tests/test_audit_2026_10_fixes.py -q`; `pytest -q`; `npm test --prefix frontend`; `npm run build --prefix frontend/learning-labs`; `npm run build --prefix frontend/bodybeat`. Optional WebKit smoke: `WORSHIP_BROWSER=webkit RUN_WORSHIP_BROWSER_TESTS=1 pytest tests/test_worship_december_browser.py -q`.

## Further attention

- The production GSJCC/other church library and the requested historical 68/76-song imports were not inspected. Verify those against the live library and original source inventory in a separate import audit; do not infer completion from this repository.
- Native AirPlay/Chromecast output, TV decoding, touch controls on actual phones, and church Wi-Fi need a real-device rehearsal. Browser automation cannot prove native screen casting works.
- PowerPoint exports deliberately use still backgrounds. Embedded looping-video PowerPoint output is not implemented.
- The one-tap background action changes library items across services that reuse those songs. A future per-service override would need separate stored data and UI.
- The multi-photo import introduced in December can leave uploaded files or a partially saved batch when a later upload/save fails. It also truncates selections beyond 24 rather than explaining the limit. This remains a separate cleanup/transaction task.
- Source text fetching validates DNS and redirect destinations, but does not pin the validated address for the subsequent connection. DNS rebinding remains a hardening opportunity; provider allowlisting or an isolated fetcher would be preferable to weakening the existing checks.
- Saved-service writes remain read-then-write rather than transactional; simultaneous editors can overwrite one another. A full concurrency guarantee needs a separate storage change.
- Stage URLs intentionally can create controller QR codes. They must not be distributed as audience/follow-along links.
