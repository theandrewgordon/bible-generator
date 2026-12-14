# Geo Detectives — Scientific and Geographic Curriculum Accuracy Audit

**Audit date:** December 14, 2026  
**Scope:** Geo Detectives only (`frontend/learning-labs/geo`).  
**Status:** Entire released question inventory reviewed at the source level, known errors corrected, automated integrity and cartographic regression gates added. **Not a survey-level certification of the artistic scenes or a guarantee that every geopolitical fact will remain current indefinitely.**

## Complete question inventory

| Content family | Records examined | Review |
|---|---:|---|
| Original physical-geography vocabulary mysteries | 125 | All answers, three clues, choices, examples and explanatory notes examined. |
| Original Compare & Contrast cases | 55 | Each two-term comparison, explanation and example examined; 15 generic examples replaced. |
| Illustrated Europe geography | 30 | Answers and all 90 clues reviewed. |
| Illustrated United States geography | 30 | Answers and all 90 clues reviewed. |
| Illustrated other-continental geography | 30 | Five per North America, South America, Asia, Africa, Australia & Oceania and Antarctica; answers and clues reviewed. |
| Capital questions | 246 | 195 country/jurisdiction capitals, 50 U.S. state capitals, one Antarctica conceptual question. Compared 195 international entries to an additional country/capital dataset; the politically nuanced cases were checked separately. |
| Playable location and island-chain map questions | 210 | Entire published set mechanically checked for uniquely numbered choices, correct-answer location, nonmissing underlying landforms, and arrow-to-feature integrity. |
| **Total question records** | **726** | Unique IDs, consistent choices and answer slot validated by `geo-curriculum-accuracy.test.js`. |

The 90 place-specific questions use original watercolor scenes. Their scientific relevance was screened in the earlier [image audit](geo-detectives-image-audit-2026-12-14.md), but scenery paintings are educational interpretations, **not literal satellite views**. A generic painted scene need not be visually identifiable as a particular named city, island, or real-world mountain.

## Confirmed errors and refinements corrected in the game

### A. Twenty capital-star placement errors (corrected)

An additional capital-map audit located **20 stars outside their depicted country's watercolor SVG silhouette**, including an especially displaced Vatican City star. The original capital-marker generator's coastal/island positions and heavily stylized boundary polygons did not always agree.

- Added `capital-marker-fixes.js` with corrections for Bahrain, Cyprus, Israel, Lebanon, Cape Verde, Djibouti, Gambia, Guinea, Liberia, Libya, Monaco, Portugal, Vatican City, Uruguay, Bahamas, Barbados, Saint Vincent and the Grenadines, Kiribati, Marshall Islands and Tuvalu.
- `capitals.js` now applies these display-position corrections when rendering `CapitalMap`.
- A test independently checks that **all 245 starred country/state capital illustrations place their stars within the actual illustrated outline**; Antarctica appropriately has no capital-star marker.

**Precision distinction:** these coordinates live in an illustrative 600×380 SVG inset, **not** in latitude/longitude. Moving a star inside a simplified country's drawing improves visual accuracy; it does **not** claim geodetically precise real-city placement.

### B. Six physical-geography descriptions clarified

| Term | Teaching concern | Correction |
|---|---|---|
| Current | Implied the direction must stay steady | Clarifies that a current is directional flow, and tidal currents can reverse. |
| Island | Suggested walking to mainland must always require crossing water | Clarifies bridges, causeways, and tidal causeways or walkable low-tide routes. |
| Cave | Too permissive of openings that are not human-accessible caves | Describes a natural rock cavity/passage large enough to enter. |
| Aquifer | Risk of confusing any water-holding material with a water-supplying formation | Specifies permeable rock/sediment capable of supplying wells or springs. |
| Meander | Could imply only an unusually large bend qualifies | Defines a winding river/stream bend without an arbitrary size cutoff. |
| Reef | Suggested all reefs occur close to sea level | Notes that some lie in deeper water. |

Each change has `reviewed: "2026-12-14"` and an `auditSource` link in `data.json`.

### C. Fifteen compare-and-contrast examples made meaningful

Cases `c41`–`c55` previously used a generic placeholder of the form "Try explaining the relationship in your own words, then name an example." These were not actual geographic examples. All 15 now give concrete, fact-checkable comparisons, including latitude/longitude, erosion/weathering/deposition, springs/aquifers, meanders/oxbow lakes, glacier/moraine, wetlands/marshes, map keys/scales and equator/hemispheres.

### D. Existing scientifically justified overlap preserved

The reviewed answer bank correctly avoids treating near synonyms as wrong-answer distractors: lake/pond, river/stream/creek/brook, canyon/gorge/chasm, cliff/bluff, cape/headland, elevation/altitude, mesa/plateau, and bay/gulf/inlet. The USGS explicitly cautions that several common geographic feature names do not have universal technical cutoffs. We preserved these distinctions and did not manufacture rigid false boundaries.

## Capital-name validation and 2026 geopolitical exceptions

An independent comparison of **195 international question entries** against the `annexare/Countries` public capital CSV yielded:

- **192 direct normalized matches**.
- **Mongolia:** dataset has *Ulan Bator*, our game has *Ulaanbaatar*. This is a spelling/transliteration difference, and the game already accepts *Ulan Bator*.
- **Sri Lanka:** dataset uses *Colombo*, while our question explicitly asks for the *legislative* capital, **Sri Jayawardenepura Kotte**. Sri Lanka's own foreign ministry and local government confirm the latter as capital; Colombo remains a primary commercial/government city.
- **Equatorial Guinea:** dataset uses the former capital *Malabo*. **Ciudad de la Paz** was officially declared the national capital by decree on January 2, 2026. The game uses the post-decree answer, though ministries may relocate progressively.

Other nuanced entries reviewed:

- **Indonesia:** Jakarta remains the legal capital pending the presidential decree transferring the capital to Nusantara, according to the 2026 Constitutional Court decision.
- **South Africa:** the game asks specifically for the *executive* capital Pretoria rather than suggesting there is only one seat of government.
- **Bolivia:** asks for *constitutional* capital Sucre.
- **Netherlands:** asks for *constitutional* capital Amsterdam.
- **Sri Lanka:** asks for *legislative* capital.
- **Switzerland:** says *federal city and seat of government* Bern.
- **Nauru:** correctly states there is **no official capital** and asks for the seat of government in Yaren.
- **Yemen:** asks for *constitutional* capital Sana'a rather than treating current wartime administration as uncontested.
- **Palestinian Authority and Israel:** asks about Palestinian administrative center Ramallah and the location designated as capital by Israel's government, instead of treating disputed political status as uncontested geography.

**Regional convention:** The game uses a separate **Australia & Oceania** label and does not imply that every Pacific island belongs to the Australian continent. Continental classifications can vary; United Nations M49 provides a consistent independent geographic convention for Oceania.

## Independent sources consulted

The following were used for high-risk factual and conceptual checks; they are not a claim of independently geolocating every painted landscape:

- [USGS: generic geographic-feature distinctions](https://www.usgs.gov/faqs/what-difference-between-mountain-hill-and-peak-lake-and-pond-or-river-and-creek) — overlapping names.
- [USGS: Water Science Glossary](https://www.usgs.gov/water-science-school/science/water-science-glossary) and [Principal Aquifers](https://www.usgs.gov/mission-areas/water-resources/science/principal-aquifers-united-states) — hydrology and groundwater.
- [NOAA: Tidal Currents](https://oceanservice.noaa.gov/education/tutorial_currents/02tidal1.html) — reversing tidal flow.
- [National Geographic Education: Islands](https://education.nationalgeographic.org/resource/island/) — tidal island definition.
- [U.S. National Park Service: Meandering Streams](https://www.nps.gov/articles/meandering-stream.htm) — river meander and cut-off geometry.
- [Sri Lankan Ministry of Foreign Affairs: National Profile](https://www.mfa.gov.lk/national-profile-and-geography) — Sri Jayawardenepura Kotte.
- [Equatorial Guinea official decree 1/2026](https://www.guineaecuatorialpress.com/noticias/decreto_ley_por_el_que_se_declara_la_ciudad_de_la_paz_djibloho_capital_de_la_republica_de_guinea_ecuatorial) — Ciudad de la Paz capital change.
- [Indonesian Constitutional Court, May 2026](https://en.mkri.id/news/details/2026-05-12/Capital_Relocation_Depends_on_Issuance_of_Presidential_Decree) — status of Jakarta/Nusantara.
- [UN Statistics Division M49](https://unstats.un.org/unsd/methodology/m49/) — regional geography.
- [annexare/Countries country/capital CSV](https://github.com/annexare/Countries/blob/main/dist/countries.csv) — independent bulk cross-check; known dated special cases above were resolved with official current sources.

## How the audited answer bank is protected

`frontend/learning-labs/tests/geo-curriculum-accuracy.test.js` now validates:
1. 726 unique records, correct answer present, three distinct answer choices and three clues for non-comparisons, substantive contrast explanations and examples.
2. All 245 capital stars within their own watercolor country or state silhouettes.
3. Correct qualified phrasing for selected tricky capitals.
4. Regression checks for the six corrected science definitions.

The existing `geo-map-accuracy.test.js`, `geo-location-coverage.test.js` and `geo-image-audit.test.js` additionally validate 216 large-feature geographic pin placements, 29 tiny-feature close-up paths, the 210 playable map questions, distinct map answers, and available watercolor assets.

**Coverage limitations and maintenance:** The audit checked all source records, resolved the known errors, and independently researched ambiguous/high-consequence facts. It does not establish that the illustrative map SVGs are survey-grade boundary geometry, that every landmark appearance in the 90 artistic watercolor settings matches its exact real-world view, or that capital names cannot change after December 14, 2026. Recheck geopolitically volatile capital questions when authoritative sources change. This is a completed **educational source-level and rules audit**, not a promise of error-free textbook certification in perpetuity.
