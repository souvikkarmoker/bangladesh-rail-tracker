# OSM railway cross-source comparison — 2026-12-12 (corrected)

## Scope
Compared the repository's GISGeeks v1.0.0 Bangladesh OSM railway overlay (Geofabrik extract 2026-11-03T21:24:23Z) with the HOTOSM Bangladesh Railways GeoPackage snapshot dated 2026-12-01. This is source-consistency QA, not an official operational railway audit.

Sources:
- GISGeeks dataset: https://gisgeeks.com/datasets/bangladesh-osm-railways
- HOTOSM dataset: https://data.humdata.org/dataset/hotosm_bgd_railways
- HOTOSM archive: https://production-raw-data-api.s3.amazonaws.com/ISO3/BGD/railways/hotosm_bgd_railways_osm_gpkg.zip

Both datasets derive from OpenStreetMap and are licensed ODbL-1.0. They are not independent official government inventories.

## Unique OSM ID comparison
- GISGeeks overlay: 2,875 unique OSM IDs.
- HOTOSM `railway=rail`: 2,699 source rows, 10 repeated IDs, 2,689 unique IDs.
- HOTOSM unique geometry after duplicate handling: 2,688 LineStrings and one Polygon.
- Shared unique IDs: 2,684, comprising 2,683 LineStrings and one Polygon (`1120513924`).
- GISGeeks-only IDs: 191.
- HOTOSM-only IDs: 5.
- Jaccard similarity across all unique IDs: 0.9319.

## Corrected shared LineString geometry comparison
Compared 2,683 unique shared LineString features by normalized numeric OSM way ID:
- 2,655 coordinate sequences are identical after rounding both datasets to six decimal places.
- 2,680 have an endpoint-pair distance sum at or below 20 metres, allowing either forward or reversed line direction.
- Three exceed 20 metres:
  - `way/1268641422`: 762.4 m
  - `way/825391774`: 176.5 m
  - `way/429426178`: 96.9 m

Endpoint-pair distance is the minimum of the two possible start/end pairings, summing the two Haversine distances. It is not a full line-shape distance metric. The three discrepancies require manual review; neither source is presumed correct.

## Why the earlier figures changed
The prior note's 2,693 shared-line count, 2,665 exact matches, and 2,690 endpoint matches were incorrect. Recalculation normalized GISGeeks numeric `osm_id` values against HOTOSM's `way/<id>` values, removed repeated HOTOSM IDs, and excluded the shared polygon from LineString comparisons. The corrected shared-line count is 2,683; exact matches are 2,655; endpoint-pair sums <=20 m are 2,680. Overall ID-set counts and Jaccard similarity remain the same.

## Recommendation
1. Keep the existing mapped-infrastructure overlay unchanged pending review.
2. Treat HOTOSM as a newer OSM snapshot for QA only, not as an independent operational railway source.
3. Use the discrepancy register for the three geometry outliers, 191 GISGeeks-only IDs, and five HOTOSM-only IDs.
4. Keep official passenger routes and ordered timetable stops separate. Never infer passenger service, train identity, direction, or live train position from OSM geometry alone.
5. Preserve ODbL attribution and share-alike obligations for any derived database.

## Safety decision
No production map overlay, GPS matching, Worker, D1 data, or live website was changed. Train-specific corridor matching remains disabled pending manual review against authoritative current route evidence.
