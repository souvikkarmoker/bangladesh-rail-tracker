# Community GPS session and revocation rollout

## What changes
- Every explicit share action creates a random, opaque session via `POST /api/session/start`.
- Reports must include that session ID; the API verifies that it is active and belongs to the selected train.
- Stop sends `POST /api/session/end` and marks the session ended server-side.
- `/api/latest` returns only reports from non-ended sessions received in the last 30 minutes.
- Rate limiting moves from network/IP-wide to the individual session (one report per minute), avoiding shared-carrier-NAT collisions.
- Old reports have no session ID after migration and are deliberately excluded from live results.
- Location remains community-submitted and unverified; no identity or passenger status is inferred.

## Files
- Worker source: `workers/gps-api/src/index.js`
- D1 migration: `workers/gps-api/migrations/0002-location-sessions.sql`

## Frontend contract (must be implemented before rollout)
1. On Start, call `/api/session/start` with `{consent:true, train_key, train_label}`; retain returned `session_id` in memory only.
2. Include `session_id` in every `/api/report` request.
3. On Stop, call `/api/session/end` with `{consent:true, session_id}`; await best-effort completion before clearing local state. Clear local session ID after response or failure.
4. On train change, consent withdrawal, geolocation error, and explicit Stop, end the active session.
5. If the tab closes unexpectedly, the session cannot be explicitly revoked; reports naturally disappear from latest after 30 minutes and are purged after 24 hours. Do not claim unload delivery is guaranteed.
6. If session start fails, do not start geolocation or send reports.

## Rollout order — production is NOT changed by this branch
1. Review the Worker and migration.
2. Back up D1; apply migration once.
3. Deploy the Worker.
4. Deploy the matching frontend session flow.
5. Test start → report → latest → stop → latest unavailable, plus wrong-train, expired/ended session, missing consent, bad accuracy, and 60-second rate limit.
6. Confirm no report from an ended session is shown.

## GPS plausibility guard added in this PR
- Each report is compared with the previous accepted report from the same active session.
- A conservative 180 km/h upper-bound guard is applied only when the previous fix is no more than 10 minutes old.
- The calculation uses Haversine distance and subtracts both reported GPS accuracy radii before deciding whether movement is implausible.
- A rejected jump returns HTTP 422 with code `IMPLAUSIBLE_MOVEMENT`; it is not inserted into D1.
- Six Node.js unit tests cover distance calculation, plausible movement, impossible jumps, accuracy tolerance, long gaps, and invalid elapsed time.

## Remaining limitation
This is a speed-plausibility filter, not route-corridor verification. It cannot prove that a phone is aboard the selected train, and it does not compare a point with an authoritative railway alignment. A verified route geometry dataset and station/track corridor policy are still required before claiming route validation. Keep all reports labelled as unverified community locations.
