# Bangladesh Rail Tracker

A Bengali-first, mobile-friendly railway information website and installable Android Progressive Web App (PWA).

## Live data — no demo records

- Train names, train numbers, train types, origin/destination, weekly off-days and classes are loaded from the public JSON endpoint: https://app.rail.bd/api/public/schedules
- Dataset information and attribution: https://app.rail.bd/open-data
- The dataset publisher says the schedule data is derived from Bangladesh Railway's published timetable and is cached hourly. It is **not a direct Bangladesh Railway API**.
- This endpoint does not provide intermediate stops, departure/arrival times, seat availability or live GPS position. The app does not invent or display those fields.
- Live position lookup is linked through the Bangladesh Railway TTMS SMS flow: send `TR TRAIN_NUMBER` to `16318` (carrier charges may apply). This is an SMS service, not in-app live GPS.
- Official verification and ticketing: https://railway.gov.bd/ and https://eticket.railway.gov.bd/

If the public dataset is unavailable, the app shows an error/empty state. It never falls back to fabricated sample trains.

## Website and Android

The same responsive site is installable on Android as a PWA using the browser's **Install app / Add to Home screen** action. Static app files are cached for offline launch; live timetable requests require an internet connection. This repository does not yet contain a native APK or Play Store package.

## Run locally

Serve the repository root with any static HTTP server. The timetable endpoint requires internet access and browser CORS permission.

## Attribution

Schedule dataset: rail.bd Open Data (ODC-BY 1.0), with source link shown in the app. Always verify time-critical travel information with Bangladesh Railway.
