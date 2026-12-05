# OSM railway network import report — 2026-12-05

## Result

Imported the GISGeeks Bangladesh Railways OpenStreetMap v1.0.0 spatial snapshot into the repository after verifying the exact archive checksum and ZIP integrity.

- Source page: https://gisgeeks.com/datasets/bangladesh-osm-railways
- Source extract timestamp: 2026-11-03T21:24:23Z
- Dataset release: 2026-11-04
- Download archive: https://gisgeeks.com/download/bangladesh-osm-railways/1.0.0/bangladesh-osm-railways-geojson.zip
- SHA-256 verified: `a0cbf69ec18b2af415ee9bb97cd67a29fd25624e83ace4dcdd281ccf2980af10`
- Licence: Open Database License 1.0 (ODbL; share-alike)
- CRS: EPSG:4326
- Attribution: © OpenStreetMap contributors; processed by GISGeeks (gisgeeks.com)

## Imported files

- `data/osm-railway-stations-2026-11.geojson`: 444 station/halt point features.
- `data/osm-railway-lines/part-01.geojson` through `part-10.geojson`: 2,875 line features where GISGeeks classifies `railway_group=operating`.
- `data/osm-railway-network-manifest.json`: licence, checksum, counts, source metadata, file paths and limitations.

The original archive contains 3,176 railway-line features:
- 2,875 operating
- 193 inactive
- 108 other

Only the 2,875 operating-classified line features are included in the map overlay. Inactive/other records remain excluded. The line features are infrastructure geometry, not individual train paths, current service confirmation, or GPS.

## Validation

Automated checks performed after upload:
- Archive SHA-256 exactly matches the publisher's published checksum.
- ZIP integrity and both GeoJSON layers parsed successfully.
- Station feature count: 444.
- Station OSM IDs: 444 unique.
- Station name tags: 77 with `name_bn`, 309 with `name_en`.
- Station coordinates are valid WGS84 points within the Bangladesh dataset extent.
- Operating line feature count: 2,875 across 10 chunks (9 × 300 and 1 × 175).
- Every included line is a valid LineString with more than one coordinate and the expected operating classification.
- `app.js` and `live-3d.js` JavaScript syntax passed.
- Manifest counts match the uploaded files.

## Application integration

- The station directory and station selectors merge the existing 254-source-referenced directory with additional OSM-mapped station candidates, de-duplicating matching names.
- Station candidates added from OSM are explicitly labelled as map candidates, not official station-register entries.
- MapLibre and Leaflet fallback both render the 444 station markers and the operating OSM infrastructure lines.
- Selecting a station highlights its mapped point; selecting a train highlights only known stop locations.
- OSM infrastructure lines are never used as an invented train itinerary.
- Map attribution identifies OpenStreetMap and GISGeeks.
- New station data is precached by the service worker; railway line chunks are cached after first successful fetch.

## Limitations

- OSM station points are community-mapped reference locations; they are not surveyed platform/entrance coordinates and do not prove a station is currently operational.
- Only 77 station features have a Bangla name tag and 309 have an English name tag; missing labels are not fabricated.
- OSM rail line classification is not a Bangladesh Railway operational-status feed.
- The source page's feature counts are now independently confirmed against the downloaded archive, but the data still require railway-authority review before being represented as official.
- ODbL attribution and share-alike obligations apply to the adapted spatial database.

## Schedule API comparison

The app's existing worker schedule endpoint and the rail.bd public API returned the same 252 train records in a live check on 2026-12-05. The dataset is an independent secondary publication, not a direct Bangladesh Railway API. The snapshot has one record without a usable positive numeric train number, 77 records without class data, and 199 records without fare data. It contains origin/destination pairs, not full ordered intermediate-stop lists or live positions. Existing app integration is retained; no missing fields were invented.
