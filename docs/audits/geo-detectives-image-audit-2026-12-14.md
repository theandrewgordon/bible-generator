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

- **Altitude / elevation:** The plane picture shows altitude above ground, one valid reference, while the clue mentions altitude above sea level. The distinction between ground-reference and sea-level reference should remain explicit in teaching. A future refinement could explicitly illustrate the sea-level reference; retain the approved watercolor until a matching-quality replacement is ready.
- **Upstream / downstream:** A still river photograph does not, by itself, always identify the flow direction; the prompts supply the defining direction. Consider adding small, consistent direction cues in a future artwork pass.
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
