# Bangladesh Rail Tracker — external source registry

Last reviewed: 2026-12-05  
Purpose: a provenance-first register for external railway, timetable, station and map sources. This document records where to collect information and what each source can safely support. It does not itself certify every record or make an external source an official partner.

## Source priority and permitted use

| Source | Type / authority | Useful fields | How the app may use it | Important limits |
|---|---|---|---|---|
| Bangladesh Railway — https://railway.gov.bd/ | Primary government operator | Published train schedules, zone timetables, station/train notices, fare documents | Preferred authority for train identity, published service notices, timetable and fare verification | Documents can be dated or superseded. Store publication/effective date and re-check before travel. |
| Bangladesh Railway e-ticket — https://eticket.railway.gov.bd/ | Primary operator ticketing service | Journey-date train search, endpoints, available classes/fare/availability where displayed | Link users to official booking; verify date-specific service details where accessible | Availability is session/date-specific. Do not scrape protected flows, store passenger data, or imply a permanent seat inventory. |
| Ministry of Railways — https://mor.gov.bd/ | Primary government ministry | Press releases, service launches, route changes, policy and project notices | Use dated notices to confirm launch/effective dates, train numbers, named stops and stated endpoint times | A press release may omit intermediate times/off-days. Missing fields remain unknown. |
| Bangladesh Railway Open Data — https://app.rail.bd/open-data | Railway data portal (check dataset metadata per endpoint) | Published open-data resources and route/timetable datasets | Preferred machine-readable source where terms, update date and schema are clear | Inspect each dataset's licence, update timestamp, completeness and field definitions before importing. Do not assume every endpoint is live or authoritative for every field. |
| Gojatra — https://gojatra.com/train/ | Secondary timetable publisher | Train/station pages, station-pair observations, timetable transcription and fares | Discovery and cross-check only; retain source URL and checked date | Its landing page says the timetable was read from railway publications on 2026-08-21. Secondary transcription is not a live feed; station-pair rows must not be concatenated into a full itinerary without primary confirmation. |
| RailMate — https://railmatebd.com/en/live | Independent passenger/community service | Passenger delay reports and timetable-derived progress | Optional community context with clear user-report / estimate labels | Its live page explicitly says positions are estimated from timetable plus passenger reports, not GPS. Never label an estimate as official GPS. |
| BD Train Tracking — https://bdtraintracking.com/en | Independent tracking service | Passenger-shared positions and reported delay context | Optional corroboration for community reports after checking methodology and terms | Its page says positions are shared by passengers and indicative, not official. Do not copy its UI/code or present its data as operator-confirmed. |
| TrainJatri — https://trainjatri.com/ | Secondary timetable publisher | Train schedules and route pages | Candidate discovery and independent cross-check | Verify against the current operator timetable; retain a secondary-source flag. |
| OpenStreetMap — https://www.openstreetmap.org/ | Community geographic database | Railway station points, railway ways, names and tags | Map geometry and candidate station locations with OSM attribution | ODbL applies. Coverage and tags vary; mapped railway ways do not prove passenger service, gauge, current operation or exact train path. |
| GISGeeks Bangladesh OSM rail extract — https://gisgeeks.com/datasets/bangladesh-osm-railways | Derived OSM dataset | Reported 444 station/halts and 3,176 railway-line features in its 2026-11-04 snapshot | Potential bulk spatial import after downloading, validating, preserving ODbL share-alike and checking geometry | Snapshot is OSM-derived, not an official railway register. The counts are dataset claims, not a complete or operational station census. |
| Government NWRD rail-station catalogue — https://objectstorage.ap-dcc-gazipur-1.oraclecloud15.com/n/axvjbnqprylg/b/V2Ministry/o/office-warpo-rajshahi/2026/4/1a81c0a8-7016-4d90-8415-53f7d4625b62.pdf | Government geospatial catalogue describing a captured map layer | Historical station locations and attributes captured from a Bangladesh Railway system map | Candidate spatial cross-check and provenance reference | The catalogue describes a map-derived layer and scale limitations; do not treat it as a current operational station list or exact survey. |
| RailReport Bangladesh map — https://www.railreport.org/map/Bangladesh | Independent map / community aggregation | Railway line and station classification, OSM/OpenRailwayMap/Wikidata/timetable references | Visual cross-check and discovery of line/station classifications | Not a primary operator source. Verify each claim and its underlying source before active data promotion. |

## Field-level collection rules

1. **Train identity:** prefer current Bangladesh Railway publications and e-ticket search. Keep train number, name, direction and service date separate.
2. **Ordered route:** add a full stop sequence only when a primary source publishes it or a secondary transcription has been cross-checked against the primary source. Never infer a sequence by joining two-station pairs.
3. **Times and off-days:** preserve the exact published local time and off-day. Unknown values stay null; do not fill gaps by interpolation.
4. **Fare and seat inventory:** fares must carry class, journey date/effective date, source and retrieval date. Seat availability is ephemeral; do not persist or advertise stale inventory.
5. **Station identity:** keep stable station IDs, alternate spellings and Bangla/English labels. A plausible transliteration is a candidate, not verified spelling.
6. **Coordinates:** store latitude/longitude only with source, coordinate precision, method and verification state. OSM or a gazetteer point is a mapped reference, not proof of the station entrance/platform.
7. **Rail geometry:** OSM rail ways show mapped infrastructure, not a train's exact path. Do not draw straight-line train paths or claim a line is operational from geometry alone.
8. **Live position:** distinguish (a) device GPS voluntarily shared by a user, (b) passenger-reported position, (c) timetable-derived estimate, and (d) official operator feed. Only (a) is device GPS; do not relabel (b) or (c).
9. **Rights and attribution:** do not copy source website code, branding, photos, or bulk datasets without permission/licence. For OSM-derived data, show © OpenStreetMap contributors and comply with ODbL attribution/share-alike obligations.
10. **Audit trail:** every imported field should retain source URL, source type, checkedAt, publishedAt/effectiveFrom where known, verification status, licence/attribution, and conflict notes.

## Current repository baseline (reviewed 2026-12-05)

- The active route snapshot contains 32 routes: 30 full and 2 partial. It includes 2 Ministry press-release records for Pabna services and 2 Drutojan records marked as third-party schedule cross-checks, not official verification.
- The active station register contains 254 station entries. Existing project notes previously found no stored station coordinates in the active verified-route register; coordinates should not be assumed verified merely because a station name exists.
- The 1,592 archived Gojatra rows in the Railo-derived archive are two-station pairs, not complete ordered itineraries; they remain excluded from active full-route promotion.
- Community tracking must remain clearly distinct from official GPS. No official public live-GPS feed has been established by this source review.
- Rewards, reviews, passenger reports and GPS submissions require backend validation, consent, anti-abuse controls and clear moderation before being represented as verified/credited.

## Next import sequence

1. Download the GISGeeks OSM GeoJSON archive and verify its published SHA-256; inspect feature properties, geometry validity, duplicate stations and bounds before import.
2. Compare station candidates against the government NWRD catalogue and current railway station references; keep disagreements in a review queue.
3. Collect current official timetable documents and e-ticket journey-date results; normalize each train/direction independently.
4. Build a provenance manifest and run the existing validators before changing active route or station data.
5. Test the map in both MapLibre/WebGL and Leaflet fallback, including attribution visibility, station selection and route selection.
