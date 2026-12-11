# HOTOSM Bangladesh railway line extraction — 2026-12-11

## Acquisition and source
- Dataset: HOTOSM Bangladesh Railways, OEX GeoPackage export.
- Source page: https://data.humdata.org/dataset/hotosm_bgd_railways
- Archive: https://production-raw-data-api.s3.amazonaws.com/ISO3/BGD/railways/hotosm_bgd_railways_osm_gpkg.zip
- Snapshot: 2026-12-01; generated 2026-12-02T23:03:59Z.
- License: Open Database License (ODbL) 1.0.
- Attribution: © OpenStreetMap contributors. HOTOSM Bangladesh Railways, snapshot 2026-12-01, ODbL 1.0.
- Archive SHA-256 observed during acquisition: `2031c0df3fde4957cd6b6def11c0c160ada68f8b358d36025b5356aaa9f29b08`.

## Actual archive inspection
The ZIP was downloaded and its `railways.gpkg` opened as SQLite. The GeoPackage contains one feature layer in EPSG:4326 with 3,215 rows. Geometry inspection found:
- 2,698 LineStrings
- 77 Polygons
- 439 Points
- 1 MultiPolygon

All 2,698 LineStrings have `railway=rail`. The `railway=station` tag occurs on 516 records (mixed Point/Polygon geometry); these are not included in the line export. One additional `railway=rail` record is polygonal and is excluded from the LineString export.

A geometry-level pass found 2,698 LineStrings (all tagged railway=rail). Ten records repeat an OSM way ID, so the reproducible export keeps the first occurrence of each ID and skips the later duplicates, yielding 2,688 unique LineString features. All source LineStrings have at least two distinct coordinates and pass the Bangladesh bounding-box check; the one polygonal railway=rail record is excluded. The extraction script reports duplicate IDs skipped and fails on invalid geometries.

## Reproducible extraction
Run:
```bash
python3 scripts/extract-hotosm-railway-lines.py
```
Or pass a previously downloaded ZIP:
```bash
python3 scripts/extract-hotosm-railway-lines.py --input /path/to/hotosm_bgd_railways_osm_gpkg.zip
```
The script writes `data/geo/hotosm-bgd-railway-lines-2026-12-01.geojson`, checks the archive checksum, extracts only `railway=rail` LineStrings, validates coordinate bounds/IDs, and embeds ODbL attribution and an explicit unverified-data warning. Use `--allow-new-checksum` only after reviewing a changed source archive.

## Safety and product constraints
This is community-mapped reference geometry. It does **not** establish that a segment is operational, open to passenger traffic, maintained, or used by a particular scheduled train. Do not infer train identity or passenger presence from simple proximity to a line. Route-to-corridor matching requires independent timetable/route verification and manual quality review. Preserve ODbL attribution and share-alike obligations for derived databases.
