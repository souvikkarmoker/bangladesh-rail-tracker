# OSM railway discrepancy register — 2026-12-12

## Purpose and status
This register records source-to-source differences between the repository's GISGeeks v1.0.0 mapped railway overlay (Geofabrik OSM extract 2026-11-03T21:24:23Z) and the HOTOSM Bangladesh Railways ODbL snapshot dated 2026-12-01. Both are OpenStreetMap-derived community datasets, not independent official railway inventories. Presence in either dataset does not prove a line is open, operational, passenger-carrying, or used by a particular train.

Status: **metadata and geometry comparison completed; field/imagery review and official operational verification pending.** No geometry was corrected or promoted.

## Reproducible source checks
- HOTOSM archive URL: https://production-raw-data-api.s3.amazonaws.com/ISO3/BGD/railways/hotosm_bgd_railways_osm_gpkg.zip
- HOTOSM archive SHA-256: `2031c0df3fde4957cd6b6def11c0c160ada68f8b358d36025b5356aaa9f29b08`
- GISGeeks archive SHA-256 recorded in repository manifest: `a0cbf69ec18b2af415ee9bb97cd67a29fd25624e83ace4dcdd281ccf2980af10`
- GISGeeks overlay: 2,875 unique OSM IDs.
- HOTOSM `railway=rail`: 2,699 source rows; 10 repeated IDs; 2,689 unique IDs. After geometry-type filtering and duplicate handling: 2,688 unique LineStrings and one Polygon.
- Shared OSM IDs: 2,684 total, of which 2,683 are shared LineStrings and one is a shared Polygon (`1120513924`).
- GISGeeks-only IDs: 191.
- HOTOSM-only IDs: 5.
- Jaccard similarity across all unique railway=rail IDs: 0.9319.

### Correction to the earlier cross-source note
The earlier note's 2,693 shared-line comparison, 2,665 exact coordinate matches, and 2,690 endpoint matches were based on an incorrect comparison count. Re-running the comparison with numeric OSM IDs normalized against HOTOSM's `way/<id>` strings, duplicate IDs removed, and the shared polygon excluded gives:
- 2,683 shared unique LineString IDs.
- 2,655 coordinate sequences identical after rounding to six decimal places.
- 2,680 shared lines have the endpoint-pair distance sum at or below 20 m (allowing forward or reversed direction).
- Three lines exceed 20 m; details below.
The overall unique-ID counts and Jaccard score above remain unchanged.

## A. Three geometry discrepancies — manual review required

Endpoint metric: minimum of (GIS start ↔ HOT start + GIS end ↔ HOT end) and (GIS start ↔ HOT end + GIS end ↔ HOT start), using Haversine distance. This is an endpoint-pair sum, not a full line Hausdorff distance.

| OSM way | Endpoint-pair sum | GISGeeks geometry | HOTOSM geometry | Initial observation |
|---|---:|---:|---:|---|
| `way/1268641422` | 762.4 m | 2 vertices; length_km 0.40134 | 9 vertices | One endpoint is virtually identical; the other differs by ~762 m. Candidate truncation/extension or segmentation mismatch. |
| `way/825391774` | 176.5 m | 31 vertices; length_km 2.84097 | 31 vertices | One endpoint is virtually identical; the other differs by ~176 m. Could be an endpoint edit or line segmentation change. |
| `way/429426178` | 96.9 m | 6 vertices; length_km 0.56089 | 8 vertices | One endpoint is virtually identical; the other differs by ~97 m. Could be an endpoint edit or line segmentation change. |

For all three, neither snapshot is assumed correct. Review against dated official engineering/route records and suitable imagery before any edit. Do not auto-snap, merge, or replace coordinates.

## B. GISGeeks-only IDs — 191

These ways are in the GISGeeks overlay but not among HOTOSM's unique `railway=rail` IDs in the 2026-12-01 snapshot. Absence in HOTOSM is not evidence of closure. Existing GISGeeks tags show a mix of yards, sidings, crossovers, main/branch lines, metro features, and unnamed records; therefore these are not all presumed mainline passenger railway.

### Tag-based triage (counts sum to 191)
| Existing GISGeeks tags | Count | Review priority |
|---|---:|---|
| `service=yard`, usage unset, unnamed | 61 | Separate yard/yard-track class; do not treat as passenger corridor. |
| usage/service unset, unnamed | 55 | Unknown; inspect geometry and source history. |
| `usage=main`, unnamed | 24 | Higher-priority candidate for route/imagery verification, not auto-approved. |
| `service=siding`, usage unset, unnamed | 12 | Siding; not a passenger route by default. |
| named Dhaka Metro Line 6, usage/service unset | 10 | Keep metro distinct from Bangladesh Railway intercity/commuter rail. |
| `service=crossover`, usage unset, unnamed | 5 | Track-connection infrastructure, not passenger corridor by default. |
| `usage=industrial, service=spur` | 4 | Industrial spur; exclude from passenger route assumptions. |
| `usage=branch`, service unset, unnamed | 3 | Candidate branch; verify official route usage. |
| `service=spur`, usage unset, unnamed | 3 | Spur; verify purpose. |
| `usage=industrial, service=yard` | 3 | Industrial yard; not passenger corridor by default. |
| `usage=main`, named Mass Rapid Transit Line 6 | 3 | Keep metro distinct from Bangladesh Railway. |
| `usage=main`, named Dhaka Metro Line 6 | 2 | Keep metro distinct from Bangladesh Railway. |
| `usage=main`, named Shaistaganj - Sreemangal Railway | 2 | Candidate mainline; verify current route source. |
| Other named/typed singletons | 4 | Includes Bridge, branch+siding, Dhaka-Chittagong Railway, MRT Line 6; individually inspect tags and geometry. |

### Complete GISGeeks-only OSM way ID list
`1071235616, 1071235617, 1071235618, 1073315381, 1073315388, 1073315389, 1073315390, 1073315391, 1073315398, 1073315403, 1073315407, 1073315410, 1073315412, 1073315413, 1073315415, 1073315417, 1073315421, 1073315423, 1073315425, 1073315427, 1073315429, 1073315430, 1073315431, 1073315433, 1073315435, 1073315437, 1073315438, 1073315440, 1073818712, 1074035018, 1074327483, 1074958646, 1075293801, 1075293802, 1075326340, 1075326351, 1075326352, 1075326355, 1075377977, 1075377978, 1075556732, 1075556733, 1075556735, 1075556737, 1075556741, 1075556742, 1075556743, 1075556806, 1075556809, 1075556810, 1075607034, 1075607133, 1077245523, 1078435340, 1107472225, 1107472226, 1108149982, 1108149983, 1108149985, 1108149986, 1108149987, 1108149988, 1108149993, 1108149994, 1108160370, 1108160371, 1125510090, 1125510091, 1125510092, 1125634729, 1125634730, 1125634731, 1125634732, 1125634733, 1125709174, 1125709175, 1125879515, 1125879516, 1133852030, 1136172946, 1136196431, 1136196432, 1148650060, 1184216723, 1184216724, 1184226791, 1184226792, 1222449654, 1222449655, 1278134138, 1328260999, 1328261000, 1328261001, 1328261002, 1328261003, 1328261004, 1328261005, 1350901586, 1352907631, 1415902353, 1415902354, 1415902362, 1415902363, 1415902364, 1415902365, 1415902366, 1415902367, 1415902368, 1415902369, 1415902370, 1415902371, 1415902372, 1415902373, 1415902374, 1415902375, 1415902376, 1415902377, 1415902378, 1415902379, 1415902380, 1415902381, 1415902382, 1415902383, 1415902384, 1415902385, 1415902386, 1415902387, 1415902388, 1415902389, 1415902390, 1415902391, 1415902392, 1415902393, 1415902394, 1415902395, 1415902396, 1415902397, 1415902398, 1415902399, 1415902400, 1422433428, 1478611918, 1478611922, 1501681070, 1501681071, 1501761529, 182867780, 207929903, 207929904, 231495916, 280833549, 341763573, 528302524, 545236186, 611027054, 612562211, 612603065, 662140700, 671984898, 821148711, 821906283, 821910053, 821910056, 821910057, 821910063, 821910064, 821910065, 821910066, 821910067, 821933562, 821933563, 821945491, 821945492, 821946018, 821952413, 821952419, 821952420, 821983002, 821983003, 821983004, 821983005, 821983008, 821983009, 821983010, 821983013, 891755933, 891755936, 891755937, 891755939, 998122296, 998122297`

## C. HOTOSM-only IDs — five
All five are LineStrings tagged `railway=rail` in HOTOSM, and are in Khulna Division / Jessore District. The inspected rows had no name, name_en, name_bn, name_latin, or source populated.

- `way/1587557329`
- `way/1587557330`
- `way/1587557331`
- `way/1587557332`
- `way/1587557333`

Their absence from the older GISGeeks v1.0.0 overlay may reflect source date, classification/filtering, mapping edits, or segmentation. Inspect their geometry and OSM history before deciding whether they should be represented.

## D. Shared polygon (not a line)
- OSM ID: `way/1120513924`
- Present in both ID sets as `railway=rail`, but HOTOSM geometry is Polygon, not LineString.
- Do not pass it into a LineString-only corridor validator or train matching layer. This explains why total shared IDs (2,684) are one higher than shared LineStrings (2,683).

## Decision and next review order
1. Keep the production overlay unchanged.
2. Review the three geometry outliers first, using official dated route/engineering material and imagery; log evidence and reviewer decision for each.
3. Review the 24 unnamed `usage=main` GISGeeks-only features and two Shaistaganj–Sreemangal named features next, while explicitly excluding metro from conventional rail routes.
4. Keep yard, siding, crossover, industrial spur, and metro records in separate infrastructure classes; never infer passenger service from `railway=rail` alone.
5. Review the five Jessore HOTOSM-only ways and inspect OSM history for all 191 GISGeeks-only IDs.
6. Only after authoritative verification, update a separate route/corridor dataset with provenance, source date, reviewer, confidence, and status. Keep the ODbL attribution/share-alike obligations for derived OSM databases.

## Production safety
No production map overlay, GPS matching, Worker, D1 database, or live website was changed. This document is research/QA only. Community GPS matching remains disabled until a verified train-specific corridor and route catalog are available.
