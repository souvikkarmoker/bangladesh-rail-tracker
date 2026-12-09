# JATRAONE

**ONE PLATFORM. EVERY JOURNEY.**

A Bengali-first, mobile-friendly travel information platform for train, bus and air journeys in Bangladesh.

A Bengali-first, mobile-friendly railway information website and installable Android Progressive Web App (PWA).

## Live data — no demo records

- Train names, train numbers, train types, origin/destination, weekly off-days and classes are loaded from the public JSON endpoint: https://app.rail.bd/api/public/schedules
- Dataset information and attribution: https://app.rail.bd/open-data
- The dataset publisher says the schedule data is derived from Bangladesh Railway's published timetable and is cached hourly. It is **not a direct Bangladesh Railway API**.
- This endpoint does not provide intermediate stops, departure/arrival times, seat availability or live GPS position. The app does not invent or display those fields.
- SMS tracking is not required by the app interface. Passengers can use browser GPS with explicit consent; where no community report exists, no live position is fabricated.
- Official TTMS passenger lookup helper: select a train, open the SMS app with `TR <train number>` addressed to `16318`, then paste the received reply into the app to parse next-station, next-stop and delay fields. This is a user-initiated SMS flow; carrier availability/charges may apply. The pasted reply is not automatically authenticated and does not provide GPS coordinates.
- Community GPS is available as an opt-in passenger report: a person must confirm they are currently riding the selected train and explicitly consent before the browser requests/shares location. Reports are labelled community/unverified, expire after 24 hours, and are limited to one report per IP hash per minute. This is not official Railway GPS and can be inaccurate or spoofed.
- Community API: https://bangladesh-rail-tracker-gps.shouvikshontu.workers.dev (Cloudflare Worker + D1). GET /health, GET /api/latest?train=TRAIN_KEY, POST /api/report.
- Official verification and ticketing: https://railway.gov.bd/ and https://eticket.railway.gov.bd/

If the public dataset is unavailable, the app shows an error/empty state. It never falls back to fabricated sample trains.

## Website and Android

The same responsive website is an installable Android Progressive Web App (PWA). Use the in-app Install app button when offered, or the browser menu's Install app / Add to Home screen action. On iPhone use Share → Add to Home Screen. Static app files are cached for offline launch; live timetable, GPS and review requests require internet. This repository does not contain a native APK or Play Store package.

## Run locally

Serve the repository root with any static HTTP server. The timetable endpoint requires internet access and browser CORS permission.

## Attribution

Schedule dataset: rail.bd Open Data (ODC-BY 1.0), with source link shown in the app. Always verify time-critical travel information with Bangladesh Railway.


## Verified route snapshot integration (December 2026)

The app now supplements the rail.bd endpoint schedule catalogue with a **partial, dated route snapshot** stored in `data/verified-routes.json`. The snapshot contains 32 route records: 30 full ordered routes and 2 partial records (813 and 815), plus 254 physical-station entries in the searchable directory (one non-station category entry excluded). The 26 older full routes and 2 partial records were extracted from the public [Railo repository](https://github.com/aashfaak/Railo), which records Bangladesh Railway E-Ticketing Train Details captures dated 29–30 October 2026. The other 2 full records (807 and 808) are based on a Railpath Ministry press release inaugurated 19 November 2026; commercial service effective 20 November 2026. Railo's broader 1,696 route records include many secondary Gojatra station-pair records; those have **not** been imported as complete train routes. The app uses only full routes for date-matched intermediate-station route search. The 28 full records include two Pabna services (807/808) added from a Railpath Ministry press release commercial service effective 2026-11-20 (inaugurated 2026-11-19); the other 26 are dated E-Ticketing captures. Partial records 813 and 815 are excluded from route search and clearly labelled if they appear in train lookup or station-board results. Dated source references are displayed on route results. It is not a complete national timetable and is not live tracking. Train/stop data should be rechecked against current official information before travel. Seat-layout placeholders from Railo are not imported.

Attribution: Railo source data repository: https://github.com/aashfaak/Railo. Primary timetable reference for each included route: Bangladesh Railway E-Ticketing Train Details (source URL retained per route in the JSON file). The dataset's Bangla station labels may be sourced from Gojatra as indicated in each station record.


## Railo source archive integration (2026-12-04)

The uploaded `Railo-main.zip` project was inspected and its original files are preserved under `reference/railo-source/` for attribution and reproducibility. The upstream repository is https://github.com/aashfaak/Railo.

- Source catalogue: 347 train entities, 172 distinct train-number values, and 1,696 directional route records. These are not 1,696 unique trains or complete ordered train routes.
- Route record composition: 74 endpoint/base records, 1,592 Gojatra-derived timetable station-pair records, and 30 Bangladesh Railway E-Ticketing Train Details records.
- The 30 official-detail records include partial/incomplete records for 813–816; the source README documents 26 complete ordered route records. The active snapshot also includes two Ministry press-release Pabna routes (807/808) and two explicitly unverified third-party Drutojan Express routes (757/758). Date-matched route search excludes the two partial records.
- Station directory: 254 physical-station entries, all with Bangla display labels. The labels are not all independently confirmed by Bangladesh Railway; see each station's provenance and checked date in data/verified-routes.json. One non-station category entry (“Intercity”) is retained in the source archive but excluded from the live directory. Twenty-two Bangla labels were cross-matched from a separate third-party station-name catalogue and are explicitly source-attributed. On 2026-12-04, Bangla display labels were added/checked for Goaland Ghat (গোয়ালন্দ ঘাট), Netrokona Court (নেত্রকোনা কোর্ট), and Sreenagar (শ্রীনগর); their per-record source notes and check dates are stored in data/verified-routes.json. These are display-label checks, not a claim of full official station-name verification.
- Coach data: 2 train-specific coach plans and 10 coach entries. Eight availability snapshots are for 31-Oct-2026 and are stale; they are archived only and are not shown as current availability.
- `data/coaches.json` also contains illustrative seat layouts/placeholders. These are retained only in the source archive and are not enabled in the live tracker.
- The source dataset contains no fare values. No fares, seat orientation, current seat availability, or live GPS have been inferred from it.

See `reference/railo-source/IMPORT-NOTES.md` for the field-level audit and source limitations.


## Station-label update (2026-12-04)

The active directory now contains 254 physical stations and 254 Bangla display labels. Three labels added/checked in this update are Goaland Ghat (গোয়ালন্দ ঘাট), Netrokona Court (নেত্রকোনা কোর্ট), and Sreenagar (শ্রীনগর). The active JSON stores a source note and check date on each of these entries. Sources include a Rajbari District Administration PDF / Bangladesh Railway Information Book cross-reference for Goaland Ghat, BD Train Info / Mapcarta for Netrokona Court, and Rail.bd / TrainKothay for Sreenagar. These are cross-source display-name checks; they are not represented as an official Bangladesh Railway master station-name list. The source catalogue's verified status remains separate from whether a Bangla display label is available.

The active route snapshot contains 32 records: 30 full ordered records and 2 partial records (813 and 815). This includes 26 Bangladesh Railway E-Ticketing captures, 2 Pabna service routes (807/808) sourced to a Railpath Ministry press release commercial service effective 2026-11-20 (inaugurated 2026-11-19), and 2 Drutojan Express third-party timetable transcriptions (757/758) checked 2026-12-08. Do not treat any dated record as a current live train position or a guaranteed up-to-date timetable.


## Drutojan Express route update (initial snapshot: 2026-12-05; cross-check: 2026-12-08)

Added both directions of Drutojan Express to the searchable route snapshot:
- 757: Dhaka → Panchagarh, 24 listed stations, scheduled departure 20:45 and arrival 07:10.
- 758: Panchagarh → Dhaka, 24 listed stations, scheduled departure 07:20 and arrival 18:55.
- The published timetable pages state no weekly off day.
- Station-by-station arrival/departure times are transcribed from TrainJatri (page last updated 2026-08-24) and cross-checked against RailMate pages and Rail.bd for train 758 on 2026-12-05.
- These records are explicitly marked as third-party timetable cross-checks, not official Bangladesh Railway data. The app labels their provenance and does not call them live or officially verified. Confirm travel-critical information with Bangladesh Railway (hotline 131 / official notices).
- No fare, coach composition, seat availability, GPS position, speed, or live ETA has been invented or added.

Sources: https://www.trainjatri.com/trains/drutojan-express ; https://railmatebd.com/en/trains/757 ; https://railmatebd.com/en/trains/758 ; https://app.rail.bd/trains/drutojan-express-758


## Passenger reviews (December 2026)

- Passengers can submit a 1–5 star rating and an optional train/route label with a text review; no phone number, email, account, or SMS is required.
- Reviews are stored in the existing Cloudflare D1 database and remain pending until manually moderated. Only approved reviews are returned by GET /api/reviews and shown publicly.
- POST /api/reviews validates ratings and text length, rejects phone numbers/email addresses/URLs, and rate-limits submissions by a hashed network identifier. The app renders review text with textContent (not HTML).
- No review is presented as verified ticket purchase or verified passenger identity. The interface labels them community reviews.
- The same PWA provides schedule search, train lookup, station directory/board, community GPS sharing, 3D map, official ticketing links, and passenger reviews in one place.


## Interface typography update (2026-12-06)

- Bengali-first body text uses Noto Sans Bengali for improved readability.
- Rajdhani is used for display headings and technical labels.
- Orbitron is used selectively for digital metrics and numeric status displays.
- Typography is applied through the shared responsive stylesheet; railway search, station, GPS and map data logic is unchanged.


## Official TTMS + hybrid GPS integration (2026-12-06)

- Confirmed from Bangladesh Railway's published TTMS material that the railway operates a GPS/GPRS-based Train Tracking & Monitoring System and exposes passenger status through SMS 16318.
- No public developer API specification or authorized third-party GPS feed is documented in the published material. Official live GPS must therefore remain marked as unavailable / API access required until written permission, API documentation and credentials are provided by Bangladesh Railway.
- The existing Cloudflare Worker and D1-backed passenger GPS are the interim hybrid fallback. Passenger GPS remains opt-in, requires the rider to select a train and explicitly consent, and is always labelled community/unverified.
- The live map must draw a current train marker only from a fresh, real GPS report. When no fresh report exists, show the known route/stations only and clearly say that the train's current location is unavailable.
- Integration requirements, access checklist, source-priority rules and privacy/security requirements: [docs/official-ttms-integration.md](docs/official-ttms-integration.md).
- Official TTMS reference: https://railway.gov.bd/sites/default/files/files/railway.portal.gov.bd/page/234e838d_1b7e_4290_b5a7_e38abe133def/TTMS01.pdf


## Live tracking readiness and remaining work (2026-12-09)

See [live tracking integration roadmap](docs/live-tracking-integration-roadmap.md) and [provider manifest](data/live-data-providers.json). A public guide is available at https://bangladesh-rail-tracker.pages.dev/live-tracking.html.

- Train: Bangladesh Railway's published TTMS guide documents passenger SMS lookup using `TR <train number or name>` to 16318. This is a user-assisted SMS response, not a public JSON API. Existing opt-in community GPS remains explicitly unverified.
- Bus: Arohi advertises partner REST APIs for live coach schedules, seat maps, booking locks and webhooks; this is inventory/booking data, not proof of GPS tracking. JATRAONE is not connected and needs OTA approval and sandbox credentials. No Bangladesh-wide public passenger bus GPS API was verified in this research pass.
- Air: HSIA publishes official flight information/FIDS for Dhaka. Flightradar24 documents live aircraft position APIs, subject to account, subscription and terms; no JATRAONE API credentials are configured.
- No live feed is fabricated. Each integration remains gated on provider authorization, credentials, server-side secrets, coverage and freshness validation.


## Train data completion review (2026-12-09)

See [train data completion and source-conflict review](research/train-data-completion-2026-12-09.md). The planner now merges the Ministry of Railways' Pabna 807/808 records into both primary-feed and fallback search paths, date-gates them from 2026-11-20, and labels their unreported weekly off-day as unknown. Drutojan 757/758 intermediate stop lists remain third-party-only due to source conflicts; 813/815 remain partial pending primary-source Biman Bandar evidence.
