# Official Bangladesh Railway TTMS integration

**Status (2026-12-06): access not yet granted; no public developer API documented.**

## What is confirmed

Bangladesh Railway's published TTMS material describes a GPS/GPRS-based Train Tracking & Monitoring System. It says railway control staff can view train location, real-time speed and distance from stations. The public passenger-facing method documented in that material is SMS: send `TR <train number or train name>` to `16318` (the document lists supported mobile operators). The publication does not document a public REST, GraphQL, WebSocket or developer API.

Official reference: https://railway.gov.bd/sites/default/files/files/railway.portal.gov.bd/page/234e838d_1b7e_4290_b5a7_e38abe133def/TTMS01.pdf

## Integration rule

Do not scrape or reverse-engineer the railway's internal TTMS control portal, reuse private credentials, or claim an official live position without an authorized feed. The official source remains disconnected until Bangladesh Railway supplies written permission and API details.

## Access request checklist

Request from Bangladesh Railway / the Ministry of Railways:
- Written permission for third-party display of TTMS train positions.
- API base URL and environment (test/production).
- Authentication method and credential provisioning/rotation procedure.
- Endpoint and response schema for train number/code, latitude, longitude, speed, next station/distance, delay, timestamp and data quality.
- Train identifier mapping and direction/up-down semantics.
- Update frequency, rate limits, uptime/support contact and permitted caching.
- Data attribution, redistribution, privacy, retention and security conditions.

Never place official API credentials in browser JavaScript or Git. Store them as Cloudflare Worker secrets only after access is granted.

## Target hybrid source policy

1. Query the authorized official feed first, by normalized train number/code.
2. Mark an official record as usable only when the response is authenticated, coordinates are valid for Bangladesh, and the provider timestamp is within the agreed freshness window.
3. If a fresh official record exists, show it as **Official TTMS** with provider timestamp and reported speed (only when supplied).
4. If official data is missing or stale, fall back to a passenger report only when the passenger explicitly selected the train and consented to browser geolocation. Show it as **Community GPS — unverified** with accuracy and report age.
5. Never average official and community coordinates. If both exist and disagree materially, retain the official position as primary and show a data-quality warning.
6. If neither source is fresh, show the route/stations only and state **No live location available**. Never animate an estimated marker as if it were live.

## Existing project implementation

- Frontend: Bengali-first static PWA in the repository root.
- Community GPS Worker: `https://bangladesh-rail-tracker-gps.shouvikshontu.workers.dev`.
- Existing Worker routes: `GET /health`, `GET /api/latest?train=...`, `POST /api/report`, `GET/POST /api/reviews`, and `GET /api/schedules`.
- D1 database: `bangladesh-rail-tracker-gps`; tables `location_reports` and `journey_reviews`.
- Passenger location is opt-in; the app asks the user to confirm they are currently riding the selected train and tick the consent checkbox before browser geolocation is requested. Reports are community data, not official railway GPS.
- Live map polls the selected train's latest community report and draws a train marker only when a real report is available. Route stations are not presented as the train's current location.

## Next implementation gate

Once written authorization, API documentation and credentials are available, implement an authenticated server-side official-feed adapter in the Worker, normalize the provider response, add a separate official-position store, then connect the source-priority policy above to the live map. Until then, keep official status explicitly marked as **API access required**.
