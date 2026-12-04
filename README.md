# Bangladesh Rail Tracker

A Bengali-first, mobile-friendly railway information website and installable Android Progressive Web App (PWA).

## Live data — no demo records

- Train names, train numbers, train types, origin/destination, weekly off-days and classes are loaded from the public JSON endpoint: https://app.rail.bd/api/public/schedules
- Dataset information and attribution: https://app.rail.bd/open-data
- The dataset publisher says the schedule data is derived from Bangladesh Railway's published timetable and is cached hourly. It is **not a direct Bangladesh Railway API**.
- This endpoint does not provide intermediate stops, departure/arrival times, seat availability or live GPS position. The app does not invent or display those fields.
- SMS tracking has been removed from the app interface at the project owner's request.
- Community GPS is available as an opt-in passenger report: a person must confirm they are currently riding the selected train and explicitly consent before the browser requests/shares location. Reports are labelled community/unverified, expire after 24 hours, and are limited to one report per IP hash per minute. This is not official Railway GPS and can be inaccurate or spoofed.
- Community API: https://bangladesh-rail-tracker-gps.shouvikshontu.workers.dev (Cloudflare Worker + D1). GET /health, GET /api/latest?train=TRAIN_KEY, POST /api/report.
- Official verification and ticketing: https://railway.gov.bd/ and https://eticket.railway.gov.bd/

If the public dataset is unavailable, the app shows an error/empty state. It never falls back to fabricated sample trains.

## Website and Android

The same responsive site is installable on Android as a PWA using the browser's **Install app / Add to Home screen** action. Static app files are cached for offline launch; live timetable requests require an internet connection. This repository does not yet contain a native APK or Play Store package.

## Run locally

Serve the repository root with any static HTTP server. The timetable endpoint requires internet access and browser CORS permission.

## Attribution

Schedule dataset: rail.bd Open Data (ODC-BY 1.0), with source link shown in the app. Always verify time-critical travel information with Bangladesh Railway.


## Verified route snapshot integration (December 2026)

The app now supplements the rail.bd endpoint schedule catalogue with a **partial, dated route snapshot** stored in `data/verified-routes.json`. The snapshot contains 28 complete ordered route records and 76 referenced station IDs (64 source-labelled stations plus 12 English fallback labels). It was extracted from records in the public [Railo repository](https://github.com/aashfaak/Railo) that are explicitly marked as verified Bangladesh Railway E-Ticketing Train Details, with service dates 29–30 October 2026. Railo's broader 1,696 route records include many secondary Gojatra station-pair records; those have **not** been imported as complete train routes. The app uses the snapshot for intermediate-station route matching and station-board lookups, and displays the dated source on each result. It is not a complete national timetable and is not live tracking. Train/stop data should be rechecked against current official information before travel. Seat-layout placeholders from Railo are not imported.

Attribution: Railo source data repository: https://github.com/aashfaak/Railo. Primary timetable reference for each included route: Bangladesh Railway E-Ticketing Train Details (source URL retained per route in the JSON file). The dataset's Bangla station labels may be sourced from Gojatra as indicated in each station record.
