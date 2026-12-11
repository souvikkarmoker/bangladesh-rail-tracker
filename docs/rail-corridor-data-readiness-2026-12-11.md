# Rail corridor geometry readiness — 2026-12-11

## Decision

Do not enable train-specific GPS corridor matching yet. The repository currently has an OSM station snapshot, but the inspected data does not include a reviewed railway-track centerline dataset. Station points and straight lines between consecutive stops are not an acceptable substitute for track geometry.

## Candidate geometry sources reviewed

1. **ICIMOD Bangladesh Basemap — Railroad layer**
   - Service: https://geoapps.icimod.org/icimodarcgis/rest/services/Bangladesh/Basemap/MapServer
   - Layer: 3 (Railroad), polyline, EPSG:4326, Bangladesh extent.
   - Query formats include GeoJSON.
   - The layer metadata does not establish that it is a current Bangladesh Railway operational asset register. Treat as a candidate/reference only; record service metadata and review sample geometry before any use.

2. **GISGeeks Bangladesh Railways (OpenStreetMap, ODbL)**
   - Dataset page: https://gisgeeks.com/datasets/bangladesh-osm-railways
   - Advertises railway line and station exports, snapshot 2026-11-03/04, ODbL-1.0.
   - Attribution and ODbL share-alike obligations apply to derived databases. The existing repository station snapshot already carries OSM/GISGeeks attribution; any derived corridor database must preserve licensing metadata and attribution.
   - Volunteer mapping is not proof of current operational status, gauge, or passenger service.

3. **BIWTA_Topo ArcGIS Railroads layer**
   - Service: https://services.arcgis.com/zmBQLV64TsFvEpV0/ArcGIS/rest/services/BIWTA_Topo/FeatureServer
   - Layer: 5 (Railroads), polyline, query formats include GeoJSON.
   - Metadata says it depicts Bangladesh railroads, but lineage, freshness, and operational status are not established. Reference only pending provenance review.

4. **Bangladesh Railway Network map (2021)**
   - Government-hosted Ministry of Railways map PDF: https://objectstorage.ap-dcc-gazipur-1.oraclecloud15.com/n/axvjbnqprylg/b/V2Ministry/o/office-mor/2024/12/13c05f47e5834440a77195f8a9e37788.pdf
   - Useful for broad network context and gauge/closed-line distinctions, but a raster map is not precise GIS centerline geometry.

## Required corridor dataset contract

Store reviewed corridors separately from timetable stop sequences. Suggested GeoJSON Feature properties:

- `corridor_id`: stable internal identifier
- `name`: human-readable line/section name
- `geometry_source`: source dataset/service and layer
- `source_snapshot_date`: source snapshot date (ISO 8601)
- `source_url`: exact source URL
- `license`: e.g. ODbL-1.0 when applicable
- `attribution`: required source attribution
- `review_status`: `candidate` | `reviewed` | `approved` | `rejected`
- `reviewed_by`, `reviewed_at`: human review provenance
- `station_ids`: ordered repository station IDs where known
- `gauge`: only when independently supported; otherwise null
- `operational_status`: only when independently supported; otherwise `unknown`

## Matching safety rules

- A GPS fix may be called **near mapped railway geometry**, never automatically **aboard train X**.
- Train attribution requires a reviewed corridor plus route/direction/time consistency and additional corroboration; proximity alone is insufficient.
- Never create route geometry by drawing straight segments between station coordinates.
- Keep all community GPS reports labelled unverified until the stronger validation is implemented and tested.
- Reject or quarantine geometry with unknown CRS, invalid coordinates, implausible topology, or unclear provenance.
- Keep source licence and attribution in the data artifact and UI where required.

## Next implementation sequence

1. Acquire candidate GeoJSON from a source whose download/query is permitted.
2. Validate CRS, geometry types, feature counts, bounds, duplicates, and topology.
3. Compare candidate linework against the official 2021 network map and station points; record discrepancies rather than silently correcting them.
4. Manually review a small pilot corridor (e.g. Dhaka–Biman Bandar–Bhairab Bazar) against current authoritative operational material.
5. Only after review, publish a versioned corridor artifact and add point-to-line distance tests.
6. Do not migrate production D1 or deploy the Worker as part of this research step.

## Current repository finding

The application loads `/data/osm-railway-stations-2026-11.geojson` as station candidates and `/data/verified-routes.json` as timetable/stop data. The inspected GPS Worker validates movement plausibility only; it has no corridor geometry matching. These sources must remain distinct.
