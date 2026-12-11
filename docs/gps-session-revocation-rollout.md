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

## Important limitation
This patch does not add route-corridor or impossible-speed validation. GPS coordinates are checked only against broad Bangladesh bounds and accuracy threshold; displayed data must remain labelled unverified community reports until route plausibility checks are added.
