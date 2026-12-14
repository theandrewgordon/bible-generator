# Geo Detectives — Intellectual Property, Originality and Commercial-Use Review
**Reviewed:** December 14, 2026  
**Scope:** Geo Detectives only, including playable illustrations, maps, text, font, associated code and narration.  
**Verdict:** Known third-party licenses are suitable for commercial use and the identified missing map notice and AI-voice disclosure have been corrected. **Unqualified copyright originality / trademark clearance cannot be certified.**

## 1. Artwork inventory and the limits of originality verification

| Directory | Artwork | Files |
|---|---|---:|
| `frontend/learning-labs/geo/art/` | Main watercolor scenes, masthead art, and hand-authored SVG diagrams | 150 (133 WebP, 17 SVG) |
| `frontend/learning-labs/geo/art-replacements/` | Approved and corrected watercolor scenes | 31 WebP |
| `frontend/learning-labs/geo/place-art/` | Individual place/landmark watercolor scenes | 90 WebP |
| `frontend/learning-labs/geo/region-maps/` | Regional watercolor imagery | 3 WebP |
| **Total** | | **274 (257 WebP + 17 SVG)** |

The repository contains **274 distinct SHA-256 byte hashes** for these 274 source artwork files. Automated checks confirm the files are present, valid, and self-contained; no exact duplicate files, embedded remote-image URLs, or executable SVG elements were found. This means images are stored locally; it does **not** prove each is original in a copyright-law sense.

**Creation evidence:** GitHub changes are dated and purpose-built for this educational game, with commits including:
- [Illustrate Europe and U.S. questions](https://github.com/theandrewgordon/bible-generator/commit/b6b286833)
- [North America artwork](https://github.com/theandrewgordon/bible-generator/commit/0ab0b1321)
- [South America artwork](https://github.com/theandrewgordon/bible-generator/commit/1bf48ba46)
- [Asia artwork](https://github.com/theandrewgordon/bible-generator/commit/557eb1290)
- [Africa artwork](https://github.com/theandrewgordon/bible-generator/commit/35cda5d25)
- [Australia artwork](https://github.com/theandrewgordon/bible-generator/commit/2fc508ffb)
- [Antarctica artwork](https://github.com/theandrewgordon/bible-generator/commit/dad42812b)
- [Watercolor refinements](https://github.com/theandrewgordon/bible-generator/commit/904a96e5b)
- [Correct altitude and water-flow images](https://github.com/theandrewgordon/bible-generator/commit/db500cba1)

The development brief explicitly requested **original, commercially shareable** watercolor work; the repository change history supports a bespoke creation workflow, not a licensed stock-art compilation. However, commits are **not** conclusive proof of whether any individual original generation used a copyrighted visual reference, whether an image resembles another work, or whether all rights were assigned by a third-party contributor.

**Before asserting "every picture is 100% original":** keep the original image-generation prompts and inputs, document any external references and their licenses, perform targeted reverse-image/similarity reviews of the mascot, masthead, 90 place scenes and all other artwork (particularly distinctive compositions), and obtain an explicit rights confirmation from any contributor outside the FaithSparks project. No comprehensive reverse-image search or trademark registry clearance was performed in this audit.

## 2. Geography and cartographic map rights

- **Natural Earth:** Explicitly public-domain vector and raster data, available for commercial use. [License](https://www.naturalearthdata.com/about/terms-of-use/).
- **U.S. Census:** Federal government-created cartographic/state boundary data are generally public-domain. Derived geometry is attributed to Census sources.
- **TopoJSON us-atlas:** Copyright © 2013–2019 Michael Bostock, **ISC** license; commercially reusable, conditional on reproducing the copyright and permission notice. [Source](https://github.com/topojson/us-atlas/blob/master/LICENSE).
- **Action completed:** Added `frontend/learning-labs/geo/licenses/us-atlas-LICENSE.txt` containing the complete ISC notice and linked it, along with Natural Earth, from the game’s *About these adventures & sharing* section.
- Maps are diagrammatic and simplified; factual place names and geographic coordinates are not exclusive artistic property. This does not imply ownership of the underlying public-domain boundary data.

## 3. Fonts and application source

- **Alegreya:** OFL 1.1, commercial use and font embedding permitted. The full original `fonts/Alegreya-OFL.txt` remains packaged and linked; the font itself stays under its original license.
- **Code:** Geo-specific React game logic, artwork styling, and question data are tracked in the user's repo. Reuse of standard programming concepts and third-party frameworks does not automatically constitute infringement. React, Vite and other npm dependencies have their **own** licenses. If distributing source/build bundles to others, retain any required dependency copyright notices. This review did not independently inventory every transitive dependency license or verify the origin of every copied code snippet in shared platform code.

## 4. Educational content and sources

- 125 vocabulary prompts, 55 Compare & Contrast prompts, 90 illustrated place prompts, 246 capitals and 210 map questions were reviewed in the [curriculum accuracy audit](geo-detectives-curriculum-accuracy-2026-12-14.md).
- Text files identify their wording as **FaithSparks independently authored**, with ordinary factual geographical information.
- Generic geological definitions, location facts, and scientific concepts are not owned exclusively by a particular textbook publisher. Specific expressive explanations, question layouts, illustrations, and other original authored material **can** be protected.
- No substantial verbatim excerpts from a commercial curriculum provider were identified in the reviewed gameplay wording. This is a source-level qualitative review, **not** an exhaustive plagiarism comparison against every published curriculum.
- Source links such as USGS and NOAA are used for factual verification, not to imply endorsement or copy protected illustrations.

## 5. Voice narration (commercial-disclosure requirement)

The game's narration is dynamically generated by `faithsparks/services/lab_voice.py` using **OpenAI API `gpt-4o-mini-tts`**. It does not bundle commercial audiobook recordings or licensed songs. The game uses an API-generated, branded model voice rather than a recording of a human narrator.

OpenAI's current API text-to-speech guide requires visible disclosure to users that they are hearing AI-generated speech. [Policy documentation](https://developers.openai.com/api/docs/guides/text-to-speech).

**Action completed:** The game now displays **“Audio narration uses an AI-generated voice.”** adjacent to all three narration controls. Automated and browser tests verify presence. This is the API speech endpoint: it should **not** be confused with the separate restrictions on redistributing ChatGPT live voice recordings.

## 6. Name, mascots and trademark clearance

**Important unresolved issue:** The name **“Geo Detectives”** appears in existing educational offerings, including:
- [Games for Crowds — Geo Detectives](https://gamesforcrowds.com/games/geo-detectives).
- [Geo Detectives geography/science children’s book series](https://www.thriftbooks.com/w/geo-detectives---water-cycle_chris-oxlade_paulina-morgan/20172143/item/).
- Other educational programs described as Geo-Detectives.

Titles and short phrases are generally not protected by copyright by themselves, but a name may be protected as a **trademark** where its use may lead buyers to confuse the source. The presence of similar titles is **not** proof of infringement; likewise, our research is **not** federal/state/common-law trademark clearance. Before a paid standalone release, consider counsel-assisted clearance for “Geo Detectives,” “Geo-Detectives,” and similar variants in educational games and curricula. Do not infer exclusivity from a web search.

FaithSparks' watercolor field-guide fox and nature/exploration concepts are generic artistic ideas; the specific rendered character must still be checked against actual third-party character designs. No evidence of deliberately using licensed cartoon characters, trademark logos or another game's art was found in the local asset filenames, code references, or metadata. There is no complete visual-similarity assessment.

## 7. AI-generated visual ownership is not necessarily exclusive copyright

OpenAI's terms generally provide that, **as between the user and OpenAI**, the user owns the output to the extent permitted by law; the terms explicitly caution that outputs may not be unique. [OpenAI Terms](https://openai.com/policies/terms-of-use/).

The U.S. Copyright Office has said wholly AI-determined expression without sufficient human authorship may not be copyrightable. Human-authored text, original code, selected arrangement and meaningful human edits can potentially qualify even when AI is used in the workflow. [Copyright Office explanation](https://copyright.gov/newsnet/2025/1060.html).

Thus "you may commercially use a properly sourced AI-generated illustration" and "you own an exclusive enforceable copyright in the image" are **different assertions**. Both must be assessed separately.

## 8. Final clearance decision / recommended release gate

| Area | Assessment | Next needed |
|---|---|---|
| Natural Earth / Census map data | **Low risk; lawful source supported** | Preserve data identification. |
| us-atlas map geometry | **Low risk after notice fix** | Keep ISC copyright & permission text with distribution. |
| Alegreya font | **Low risk; OFL license present** | Keep original font license included. |
| Geo-specific educational wording | **No obvious copying found** | Preserve source drafts; optional plagiarism spot-check of distinctive prose. |
| Artwork visual originality | **Creation documented in Git, but exclusive source rights unverified** | Save original generation references and complete reverse-image checks for distinctive art. |
| AI voice narration | **API-generated; disclosure added** | Retain disclosure and applicable API access. |
| “Geo Detectives” commercial name | **Potential trademark/name collision** | Formal clearance or distinct branding before a standalone paid product launch. |
| Shared source code / npm dependencies | **Not fully independently license-scanned** | Retain package notices in redistribution and perform SBOM/license review if packaging binaries. |

**Conclusion:** FaithSparks can point to a bespoke original-development history and permissive/reusable sources for its maps and font. There are **no confirmed acts of copyright infringement** in the materials inspected. However, that is not a zero-risk certification. The two significant unresolved issues for commercial launch are **independently documenting original-image provenance** and **clearing the already-used “Geo Detectives” name**. This report is an informational project audit, not a legal opinion or warranty of non-infringement.
