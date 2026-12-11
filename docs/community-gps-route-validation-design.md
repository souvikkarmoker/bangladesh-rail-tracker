# Community GPS route-validation design

Status: design and test plan only; not enabled in production.
Prepared: 2026-12-11
Depends on: PR #67 (revocable GPS sessions).

## Goal

Reduce accidental and fabricated community GPS reports without claiming that mapped infrastructure or a passenger phone proves a train's identity. A report is a device location shared with consent; it is not an official train position.

## Data inputs and trust boundaries

- `data/verified-routes.json`: dated train stop sequences. Only records explicitly marked verified may be used as timetable evidence. Partial routes must not be used for hard route rejection.
- `data/osm-railway-lines/`: OpenStreetMap/GISGeeks operating-line geometry. This is mapped infrastructure, not an official passenger route, and can be incomplete or displaced.
- `data/osm-railway-stations-2026-11.geojson`: candidate station points, not surveyed platform coordinates.
- A train's selected number/name and a session ID are user supplied and are not proof that the reporter is aboard that train.

Do not treat the closest mapped railway line as proof of train identity. Shared corridors, yards, parallel tracks, stations, construction diversions and stale map data can all cause ambiguity.

## Validation pipeline

1. **Request integrity** — require a valid active session, consent, finite latitude/longitude, Bangladesh bounds, acceptable reported accuracy, and a server timestamp. Ignore any client-supplied timestamp for freshness decisions.
2. **Basic plausibility** — compare with the prior accepted report from the same session. Calculate great-circle distance and elapsed server time. Reject impossible jumps only when both fixes have good accuracy and elapsed time is positive. Do not compare different reporters as if they were one moving device.
3. **Rail-network proximity** — calculate distance to the nearest operating railway geometry. Use the combined GPS accuracy and a configurable corridor tolerance. A practical initial *review* threshold is 1.5 km, not a hard reject. Never hard-reject when geometry is missing, stale, or ambiguous.
4. **Route consistency** — only for a complete, dated, verified train route with a known service date: compare candidate location to the route's rail corridor and the order of route stops. If multiple trains share the corridor, retain the ambiguity rather than guessing.
5. **Freshness and session state** — only active sessions and reports no older than 30 minutes may appear as live. Ended sessions are immediately excluded.
6. **Evidence labels** — return explicit machine-readable flags and user-facing labels. Community GPS must never be labelled official or verified solely because it passed these checks.

## Suggested decision model

- `accept`: request integrity passes; no physical impossibility; rail proximity is plausible or unavailable without contradictory evidence.
- `hold_for_review`: ambiguous corridor, weak accuracy, incomplete route data, or a moderate anomaly. Do not expose as a confident live marker.
- `reject`: invalid consent/session/coordinates, outside Bangladesh bounds, or a physically impossible same-session jump supported by reliable fixes.
- `not_assessable`: no route geometry or trustworthy route mapping. Keep the report explicitly community-reported and low-confidence; do not invent a route match.

Do not use a single arbitrary speed ceiling as the only validator. Any ceiling must be configurable, documented, calibrated against actual Bangladesh Railway operations, and combined with accuracy and elapsed-time checks. A single GPS spike should not permanently penalize a reporter.

## Data model and API response

Persist validation metadata separately from raw report facts:
- `validation_status`: accepted / held / rejected / not_assessable
- `validation_flags`: bounded list such as `poor_accuracy`, `off_rail_corridor`, `route_ambiguous`, `impossible_jump`
- `rail_distance_m`: nullable, derived from the versioned network dataset
- `network_dataset_version`: exact OSM/GISGeeks extract identifier
- `validated_at`: server timestamp

Never store precise location longer than operationally necessary. Keep the existing retention policy and provide an explicit deletion/expiry plan before enabling new fields.

## Required tests before enabling

1. Valid fixes along a verified route are accepted.
2. A GPS point at a station platform is not rejected because the mapped track is offset.
3. A point near parallel tracks/shared corridors is marked ambiguous.
4. A partial or unverified route never causes hard rejection.
5. A poor-accuracy fix is held, not labelled verified.
6. One large GPS jump with poor accuracy does not trigger a hard rejection.
7. A physically impossible same-session jump with two reliable fixes is rejected and logged without storing unnecessary personal data.
8. Different reporters are never speed-compared.
9. A train diversion or missing OSM geometry produces not_assessable, not false rejection.
10. Ended sessions and reports older than 30 minutes remain absent from live results.

## Rollout sequence

1. Implement pure validation helpers and fixture-based unit tests.
2. Run in shadow mode: record only aggregate validation outcomes; do not block or change map markers.
3. Review false-positive rates against known routes and station observations.
4. Enable `hold_for_review` handling first.
5. Only then enable narrowly scoped hard rejection for invalid sessions, impossible coordinates, and well-supported impossible jumps.
6. Deploy Worker and D1 changes only after backup, migration review, staging tests and explicit production approval.

## Explicit non-goals

- No scraping of private third-party app APIs or other passengers' location feeds.
- No collection of identity, phone number, contacts or background location without clear opt-in.
- No claim that a crowd GPS report is official Bangladesh Railway telemetry.
- No production migration, Worker deployment or change to the live site in this design-only step.
