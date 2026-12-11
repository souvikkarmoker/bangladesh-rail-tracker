# JATRAONE community GPS implementation audit — 2026-12-11

## Scope

Read-only review of the current `main` branch files:
- `index.html`
- `app.js`
- `live-3d.js`
- `live-tracking.html`
- `data/live-data-providers.json`
- `docs/live-tracking-integration-roadmap.md`
- `README.md`

No application code, Worker, D1 database, secrets, or deployment was changed by this audit.

## Finding: passenger opt-in GPS is already implemented in the web app

The repository already has a community GPS workflow; it is not a feature that needs to be built from zero.

Current frontend behavior in `index.html` and `app.js`:
1. Passenger selects a train from the published train catalogue.
2. Passenger must tick an explicit consent checkbox saying they are currently riding that train and agree to share device GPS with the community.
3. The user taps **লোকেশন শেয়ার শুরু করুন**.
4. Browser `navigator.geolocation.watchPosition` obtains location with high accuracy requested.
5. The browser sends a report to the existing Cloudflare Worker endpoint:
   - `POST /api/report`
   - Payload includes consent, train key/label, latitude, longitude and accuracy.
6. Reports are sent immediately on first position and then at most once per minute.
7. GPS fixes with accuracy worse than 1,000 metres are not submitted.
8. User can stop sharing; changing the selected train or unchecking consent also stops the browser watch.
9. The app polls `GET /api/latest?train=...` every 30 seconds and labels results as community-reported, not official Railway GPS.
10. The 3D/live map polls the same latest-report endpoint every 30 seconds and shows known route stations separately from a real GPS marker.

Worker base URL configured in frontend:
https://bangladesh-rail-tracker-gps.shouvikshontu.workers.dev

The README and provider manifest describe the existing backend as Cloudflare Worker + D1, with community reports expiring after 24 hours. The current frontend distinguishes a server being reachable from whether any train has a live passenger report.

## Existing status / UI separation

- The homepage's GPS panel has train selection, explicit consent, start/stop controls, service-health status and latest-report panel.
- The live 3D map has separate labels for official TTMS access pending and community GPS unverified.
- When no GPS report exists, the map shows route/station context and explicitly says the current train position is unavailable.
- TTMS is a separate user-assisted SMS flow; the app does not claim the pasted SMS is authenticated or a GPS coordinate.

## Gaps to prioritize before calling it production-grade

### P0 — verify backend contract and actual health
The Worker source is not present in this static repository. The frontend's expected API is visible, but this repository alone cannot prove the current Worker deployment, D1 schema, retention job, CORS behavior, or abuse controls. Check the live `/health`, `/api/latest`, and a controlled consented test report before claiming the service is operational. Do not send a test report from a user's real device without their explicit instruction.

### P1 — session and stop semantics
The frontend's Stop button stops future browser location updates and interval sends. It does not send a backend revoke/delete request for reports already received. Existing report retention/expiry is described as 24 hours. Consider a short-lived sharing session ID and explicit session-end endpoint so the server can stop treating the contributor as active immediately.

### P1 — visible sharing state and lifecycle
The UI disables Start and enables Stop while sharing, but should also show a persistent, unmistakable active-sharing indicator, selected train/direction and last successful upload time. Consider stopping on page hide/navigation and clearly warn that browser background GPS behavior varies by device/browser; do not promise uninterrupted background tracking.

### P1 — data quality and route plausibility
Current frontend checks only whether GPS accuracy is within 1,000 metres. Server-side validation should additionally reject invalid coordinate ranges, impossible speed/jumps, stale timestamps, duplicate reports, and points far from the selected train's plausible corridor. A GPS point near a route is not proof that the passenger is on that train.

### P1 — train/run identity
Current report key is based on train number or a normalized train name/origin/destination. It does not distinguish multiple same-day runs, direction, date, or a train that returns on the opposite direction. Add a service-date/run identifier and direction confirmation to avoid merging different journeys under one train key.

### P2 — contributor confidence and privacy
The latest-report panel currently describes contributor count as distinct network sources; that is not identity verification and should never be described as unique verified passengers. Prefer coarse confidence labels and avoid exposing individual IP-derived identifiers. Confirm exact Worker retention, hashing, access controls, and deletion behavior in its deployed source.

### P2 — freshness consistency
The homepage and map should use one documented stale threshold and show both observed time and received time where available. The UI currently uses a stale label, but verify the server's exact stale-window contract and ensure stale markers cannot look current.

### P2 — tests and monitoring
Add automated tests for consent-required submission, invalid accuracy, expired reports, stale markers, malformed API responses, train-key mismatch, stop behavior and duplicate/rate-limited reports. Monitor Worker errors and D1 storage/retention.

## Recommended next implementation order

1. Inspect the deployed Worker source and D1 schema; verify health and API response contracts.
2. Add session IDs, session-end/revoke, and server-side expiry/retention checks.
3. Add persistent active-sharing status and lifecycle handling.
4. Add route plausibility and train-run/date/direction validation server-side.
5. Add automated tests and end-to-end test with a volunteer who explicitly consents.
6. Only then publish a stronger public claim about live community tracking.

## Important conclusion

JATRAONE already has the basic opt-in passenger GPS sharing and live-map retrieval flow in its frontend, with a Worker/D1 backend documented in the repository. The next work is a backend/security/quality audit and targeted hardening—not rebuilding the same basic GPS button. No live API health check or production deployment was verified during this source-code audit.

## Sources

- JATRAONE repository:
  https://github.com/souvikkarmoker/bangladesh-rail-tracker
- Homepage GPS UI:
  https://github.com/souvikkarmoker/bangladesh-rail-tracker/blob/main/index.html
- GPS frontend implementation:
  https://github.com/souvikkarmoker/bangladesh-rail-tracker/blob/main/app.js
- 3D map implementation:
  https://github.com/souvikkarmoker/bangladesh-rail-tracker/blob/main/live-3d.js
- Provider manifest:
  https://github.com/souvikkarmoker/bangladesh-rail-tracker/blob/main/data/live-data-providers.json
