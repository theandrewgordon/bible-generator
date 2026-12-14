# Geo Detectives — Image Audit
Date: 2026-12-14
Scope: FaithSparks Learning, `frontend/learning-labs/geo`

## Verified inventory

| Illustrated content | Count | Verification |
| --- | ---: | --- |
| Vocabulary mysteries | 125 | All renderable artwork styles resolve to image assets |
| Comparison prompts | 55 | Both referenced illustration styles resolve |
| Place-specific watercolor scenes | 90 | One image per `g####` place-question ID, no missing or orphaned files |
| Named replacement watercolor assets in `art-replacements/` | 28 | All referenced images exist |
| Additional location/capital map questions | Dynamic maps | Covered by the Geo location/capital data tests, not counted as part of the 90 static place scenes |

The 125 mystery paintings and all 90 place scenes were screened as contact sheets. Asset paths, actual file data, and content hashes were checked. No unreferenced place scenes, missing image files, zero-byte files, or duplicated image contents were found among the referenced mystery and place images. The 55 comparison prompts reuse the same existing artwork bank; they do not require 110 new images.

## Correction made

**Prevent geographic evidence from being cropped.** Place artwork varies between roughly 1.47:1 and 2.27:1 while the standard picture frame is 1.5:1 on desktop and 1.8:1 on phones. The previous `background-size: cover` could remove coastlines, islands, river context, and landmarks. The dedicated `.place-landscape` rule now uses `contain` on a parchment-colored mat so the entire source image stays visible. The particularly wide `branch` watercolor uses the same rule.

This is an artwork-display correction, **not** a replacement of approved watercolor originals. No questions, answers, scoring, mastheads, or illustrations were removed.

## Visual educational review

The imagery broadly depicts its assigned terrain or subject without printing the answer word on the mystery painting. Distinct source assets are used for distinct answers. Related natural features can legitimately look similar, so learners should still rely on the carefully distinguished clues.

Items to monitor in subsequent art refinement (not missing or broken images):

- **Altitude / elevation:** The plane picture shows altitude above ground, one valid reference, while the clue mentions altitude above sea level. The distinction between ground-reference and sea-level reference should remain explicit in teaching. **Corrected and active:** an original watercolor composite now shows the aircraft above an ocean sea-level reference, with the vertical measurement clearly indicated.
- **Upstream / downstream:** Both river paintings now include distinct directional arrows. The watercolors remain separate, and the arrowheads show travel toward the headwaters (upstream) versus along the flow (downstream).
- **Plateau / mesa:** These are related landforms; current separate paintings help, but the visual difference is not absolute. Preserve the wording that explains the overlap rather than presenting a false strict boundary.
- **Bayou, marsh, swamp, wetland:** Each has original and contextually appropriate watercolor, but overlap is expected in actual landscapes. No blanket reuse of a single image is present.

All other illustrated terms passed the first-pass visual relevance check; this is **not** a claim that every depicted geographical landmark or map boundary has been independently geodetically verified. Tiny island pin visibility and coordinate-to-landform accuracy remain governed by separate map tests and manual map review.

## Automated regression gate

`frontend/learning-labs/tests/geo-image-audit.test.js` checks:

1. All 125 vocabulary cases and all 55 comparisons point to CSS classes and real assets.
2. All 90 static place questions match one and only one properly named watercolor file.
3. Referenced image files have valid signatures, plausible sizes, and unique content hashes.
4. The image display override comes after the default style sheet and preserves wide images without crop.

Run:

```bash
node --test frontend/learning-labs/tests/geo.test.js frontend/learning-labs/tests/geo-image-audit.test.js
```

For final release review, additionally capture and inspect a phone-sized Geo Detectives page and its expanded field lens. Automated checks can ensure source images exist and are not cropped by CSS rules, but cannot independently prove every artistic geographic detail is correct.


## Final geography verification and interactive regression

A new executable regression suite, `frontend/learning-labs/tests/geo-map-accuracy.test.js`, checked the actual map SVG shapes rather than trusting coordinate labels:

- 216 mainland or large-island country/state pins fall inside the correct corresponding map outlines.
- 29 tiny or microstate locations require an inset, close-up, or omission from the introductory playable deck; they are not falsely marked as visible mainland pins.
- All 210 playable `Find it on the Map` and island-chain questions have three numbered pins on visible corresponding landforms and internally consistent correct answers.
- The regional maps are based on simplified U.S. Census state boundaries and Natural Earth country outlines; this verifies point-on-polygon integrity, not survey-level border precision.

Original artwork revisions are committed as `altitude-accurate.webp`, `upstream-direction.webp`, and `downstream-direction.webp`. The original watercolor images remain in the repository for comparison. Oxbow Lake, Plateau, Mesa, Country, Continent, Sea, Channel, Bayou, and other closely related terms were visually reviewed and retained when their artwork was already semantically appropriate.

The desktop and phone Playwright suite `frontend/browser/geo.spec.js` exercises the published-size game shell, a complete mystery and field lens, Around the World → Europe → Find it on the Map, numbered map responses, and absence of runtime errors or horizontal overflow.

For future content changes, run:

```bash
npm test --prefix frontend/learning-labs
npm run build --prefix frontend/learning-labs
npm run test:browser --prefix frontend
```

Visual review and valid outline geometry cannot by themselves certify every exact real-world landmark shown in the 90 painted place scenes. Those paintings are educational interpretations, not literal survey maps.
