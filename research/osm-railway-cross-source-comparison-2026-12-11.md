# OSM railway cross-source comparison — 2026-12-11

## Scope
Compared the repository's existing GISGeeks v1.0.0 Bangladesh OSM railway-line snapshot (source extract 2026-11-03T21:24:23Z) with the HOTOSM Bangladesh Railways GeoPackage snapshot dated 2026-12-01. This is a source-consistency check, not an official operational railway audit.

Sources:
- GISGeeks dataset: https://gisgeeks.com/datasets/bangladesh-osm-railways
- HOTOSM dataset: https://data.humdata.org/dataset/hotosm_bgd_railways
- HOTOSM archive: https://production-raw-data-api.s3.amazonaws.com/ISO3/BGD/railways/hotosm_bgd_railways_osm_gpkg.zip

Both datasets derive from OpenStreetMap and are licensed ODbL-1.0. They are not independent official government inventories.

## OSM ID comparison
- Existing GISGeeks repository overlay: 2,875 features, all classified by that dataset as `railway_group=operating`.
- HOTOSM snapshot: 2,698 LineStrings tagged `railway=rail`; one additional polygonal `railway=rail` feature is not line geometry.
- Unique OSM way IDs: 2,875 GISGeeks; 2,689 HOTOSM railway-tagged records.
- Shared OSM way IDs: 2,684.
- GISGeeks-only IDs: 191.
- HOTOSM-only IDs: 5.
- ID-set Jaccard similarity: 0.9319.

The 10 repeated OSM way IDs in the HOTOSM source are handled by the extraction script by keeping the first occurrence and skipping subsequent duplicates.

## Geometry comparison for shared line features
Compared 2,693 shared LineString records by OSM way ID:
- 2,665 have coordinate sequences identical after rounding both datasets to six decimal places.
- 2,690 have matching endpoint pairs within 10 metres, allowing either forward or reversed line direction.
- Three shared IDs exceed the 10-metre endpoint tolerance:
  - `way/1268641422`: 762.4 m
  - `way/825391774`: 176.5 m
  - `way/429426178`: 96.9 m

These discrepancies are candidates for manual inspection, not proof that either source is wrong. Coordinate simplification, edits between snapshot dates, segmentation, or source-processing differences may explain them. Do not auto-correct geometry based on this comparison.

## Recommendation
1. Keep the existing GISGeeks operating-classified overlay as the current mapped-infrastructure layer; do not replace it with HOTOSM solely because HOTOSM is newer.
2. Treat HOTOSM as a newer OSM snapshot for QA and discrepancy review. It does not independently certify operational status because both sources are OSM-derived.
3. Manually inspect the three endpoint discrepancy IDs and the 191 GISGeeks-only / five HOTOSM-only IDs before any linework changes.
4. Keep official passenger routes and ordered timetable stops in the separate verified route catalog. Do not infer passenger service, train identity, direction, or live train position from OSM geometry.
5. Preserve ODbL attribution and share-alike obligations for any derived database.

## Safety decision
No production map overlay, GPS matching, Worker, or D1 data was changed. Train-specific corridor matching remains disabled pending manual corridor review against authoritative current route evidence.
