# Railway corridor source update — 2026-12-11

## New candidate discovered: HOTOSM Bangladesh railways

Report:
https://production-raw-data-api.s3.amazonaws.com/ISO3/BGD/railways/hotosm_bgd_railways_report.html

Download/catalog links surfaced by the report:
- GeoPackage ZIP: https://production-raw-data-api.s3.amazonaws.com/ISO3/BGD/railways/hotosm_bgd_railways_osm_gpkg.zip
- GeoParquet: https://production-raw-data-api.s3.amazonaws.com/ISO3/BGD/_layers/osm/railways.parquet
- PMTiles: https://production-raw-data-api.s3.amazonaws.com/ISO3/BGD/railways/hotosm_bgd_railways_osm.pmtiles
- HDX dataset: https://data.humdata.org/dataset/hotosm_bgd_railways

The report was fetched live on 2026-12-11. It describes an OpenStreetMap snapshot dated 2026-12-01, built 2026-12-02T23:03:59Z, under ODbL. Reported contents:
- 3,215 total features
- 2,698 LineStrings (83.92%)
- 439 Points (13.65%)
- 77 Polygons (2.40%)
- 1 MultiPolygon (0.03%)
- 2,699 features tagged railway=rail and 516 tagged railway=station
- Only 26.35% have a source tag; 73.65% have no source tag.
- Name fields are incomplete: name_latin 38.48%, name 38.23%, name_en 21.80%, name_bn 7.00%.
- ODbL share-alike applies.

Important interpretation:
- This is a newer and useful candidate snapshot than the previously documented GISGeeks 2026-11-03/04 extract, but it remains community-mapped OSM data.
- The report mixes line, point, polygon and multipolygon features. Do not pass the entire mixed layer to the LineString/MultiLineString-only corridor validator without extracting and preserving the line features separately.
- A railway=rail tag does not prove a line is currently operational, passenger-serving, or connected to a specific timetable route.
- Sparse source and name attributes mean geometry and operational status require separate review.
- ODbL attribution and share-alike obligations must be preserved for any adapted database.

## Secondary candidate: BIWTA_Topo ArcGIS

Layer:
https://services.arcgis.com/zmBQLV64TsFvEpV0/ArcGIS/rest/services/BIWTA_Topo/FeatureServer/5

Live layer metadata fetched 2026-12-11:
- Polyline geometry, Web Mercator (WKID 102100 / latest WKID 3857).
- Fields include OBJECTID, LENGTH, RAIL_ID, LEN_KM, EDITSRC, Name, Shape_Leng.
- Layer says it depicts Bangladesh railroads.
- maxRecordCount 1000; GeoJSON query supported.
- Crucially, copyrightText is blank and editingInfo.lastEditDate is null; source lineage, snapshot date, licence and operational status are not established.

Decision: reference only; do not merge this ArcGIS layer into the product until provenance and licence are established.

## Acquisition status

The report and its download links were inspected. Attempts to download the GISGeeks GeoJSON ZIP and the HOTOSM GeoPackage ZIP into the working environment failed. No actual corridor file has been acquired, checksum-verified, or run through `scripts/validate-rail-corridors.mjs` yet.

## Next safe steps

1. Acquire the HOTOSM GeoPackage ZIP or an equivalent permitted export in a way that yields the actual file bytes.
2. Verify the publisher-provided checksum if one is available; otherwise record a locally computed SHA-256 and source snapshot.
3. Extract only LineString/MultiLineString railway line features into a separate candidate GeoJSON, retaining OSM identifiers, railway tags, names, usage, gauge and source fields.
4. Run the existing validator; then add tests for mixed geometry extraction and ODbL attribution metadata.
5. Manually review a small corridor against authoritative operational railway material before any train-specific matching.
6. Keep production Worker and D1 unchanged during this research and validation phase.

## Attribution

Preserve the source's OpenStreetMap / HOTOSM credit and ODbL-1.0 terms exactly as supplied in the dataset README/metadata. Do not infer missing attribution text or claim endorsement by Bangladesh Railway.
