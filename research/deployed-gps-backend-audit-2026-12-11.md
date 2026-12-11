# JATRAONE deployed GPS backend audit — 2026-12-11

## Scope and access

Read-only inspection of the deployed Cloudflare Worker and its bound D1 database. No SQL writes, Worker edits, secret changes, or deployment actions were performed.

## Deployed architecture verified

- Worker: `bangladesh-rail-tracker-gps`
- Worker endpoint: https://bangladesh-rail-tracker-gps.shouvikshontu.workers.dev
- Active deployment ID: `f043826c-6e69-4a5b-a60d-2573794dfc7f`
- Deployment created: 2026-12-05
- 100% traffic assigned to version `d7d311d8-2b68-4cf2-b1dd-e7031b8e2191`
- D1 binding: `DB`
- D1 database: `bangladesh-rail-tracker-gps`
- D1 database ID: `a62e0de0-ee75-4e0e-9d9c-7b76a92e0278`
- workers.dev subdomain is enabled.

## D1 inventory and activity (read-only)

Tables:
- `location_reports`
- `journey_reviews`

The `location_reports` table contains: id, train_key, train_label, lat, lon, accuracy_m, reported_at, reporter_hash.

At audit time:
- Total GPS reports: 0
- Distinct train keys with reports: 0
- Reports in last 24 hours: 0
- No oldest/newest report timestamp exists.

This means the database currently has no passenger GPS reports. The existence of a healthy Worker route or a working frontend is not evidence that trains are currently being tracked live.

## Deployed Worker source review

The downloaded deployed Worker source was reviewed read-only.

Existing safeguards:
- CORS is restricted to the production Pages origin.
- `/api/report` requires explicit `consent: true` and the production website Origin.
- Train key format, Bangladesh latitude/longitude bounds, and GPS accuracy <= 1,000 m are checked.
- A SHA-256 hash of CF-Connecting-IP is stored instead of the raw IP.
- One report per hashed IP per 60 seconds is enforced.
- `/api/latest` expires reports older than 24 hours, returns `verified: false`, and labels reports older than 30 minutes as stale.
- The Worker also proxies the public rail.bd schedule endpoint.
- Reviews are submitted as pending and only approved reviews are returned publicly.

## Issues to fix before production-grade community tracking

### P0 — Stop sharing does not revoke a server-side session
The browser Stop action clears `watchPosition` and its timer only. There is no server-side session identifier or stop/revoke endpoint. Previously submitted points remain available until 24-hour expiry. Add opaque session IDs, explicit session end, and ensure `/api/latest` excludes ended sessions immediately.

### P0 — No reports exist yet
D1 currently has zero GPS reports. Run a controlled test with a volunteer who explicitly consents, using the production website, then confirm a report appears and expires correctly. Never fabricate a report or submit the operator's location as a train position.

### P1 — IP-based rate limiting can block shared networks
The Worker rate-limits by hashed CF-Connecting-IP. Passengers on the same carrier NAT, station Wi-Fi, or shared network may block one another. This is not a per-user or per-device identity. Consider short-lived random client/session IDs with server-side abuse controls; do not expose raw IPs or stable identifiers publicly.

### P1 — contributor count is not verified passenger count
The API counts distinct reporter hashes as `contributor_count`. The frontend describes distinct network sources, but a network hash is neither a verified passenger nor necessarily a unique person/device. Public copy should say “distinct network hashes” or use a safer generic “report sources” label, not verified contributors.

### P1 — no route plausibility validation
Worker validates only Bangladesh bounding coordinates and accuracy. It does not check whether the point is near the selected train's corridor, speed/jump plausibility, heading, timestamps from the device, or consistency with the selected train run. Add server-side plausibility checks before a report can become the latest public position.

### P1 — train identity conflates multiple runs
Reports are keyed by train number or normalized train name/origin/destination. The key has no service date, direction, or run ID. Opposite-direction or separate same-day runs can be merged. Add a run identifier, service date and direction confirmation.

### P2 — stale reports are returned, not suppressed
`/api/latest` returns reports up to 24 hours old and marks those older than 30 minutes as stale. Frontend must make stale status visually unmistakable and must never show stale coordinates as a current live marker. Consider returning `available:false` for stale points on the map while retaining a separate historical-report view.

### P2 — logs and traces disabled
Worker architecture reports logs and traces disabled. Enable privacy-conscious operational logging/metrics that avoid raw coordinates and personal identifiers, to detect errors and monitor service reliability.

## Recommended next actions

1. Implement session IDs and server-side stop/revoke semantics.
2. Fix contributor wording and shared-network rate limiting design.
3. Add route/run plausibility and freshness checks.
4. Add automated tests for consent, invalid coordinates, spoofing, rate limits, session end, and expiry.
5. Perform one volunteer opt-in end-to-end test and verify D1 insert/latest/stale/expiry.
6. Only then describe JATRAONE as having operational live community train tracking.

## Conclusion

The deployed Worker and D1 binding are real and configured. However, the database has zero GPS reports at audit time. The backend has basic consent, geographic bounds, accuracy, origin and rate-limit safeguards, but it lacks session revocation and route/run validation. No code or deployment was changed during this audit.
