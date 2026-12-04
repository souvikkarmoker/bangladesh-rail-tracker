# Railo route-data integration review

Reviewed on 2026-12-04.

## Decision

Railo is a useful technical and research reference, but its repository does not expose a license file in the inspected root. This project therefore does **not** copy Railo's source code or bulk JSON datasets. This branch adds an original validation utility and records the import requirements. A future data import must use independently verified/authorized source data and retain field-level provenance.

Upstream: https://github.com/aashfaak/Railo

## What was inspected

- `data/trains.json`: schema version 2; metadata reports 1,696 station-pair/train records and 255 station IDs. The file contains 347 grouped directional train entries, each with one or more route candidates.
- `data/stations.json`: station identifiers and labels; its notice reports 243 identifiers while the train file metadata reports 255. This discrepancy must be resolved before import.
- `data/routes.json`: planning scaffold, not a verified timetable.
- `data/coaches.json`: explicitly illustrative; seat labels, windows and facing directions are not verified.

## Source and freshness limitations

Railo's README describes a combination of:
- Bangladesh Railway E-Ticketing public endpoint records (endpoints only in the cited snapshot);
- selected official E-Ticketing Train Details reviewed for dated service dates;
- Gojatra secondary timetable pages.

The snapshot described in the README was checked on 2026-10-23. It is not a live feed. The repository itself says coverage is incomplete, most secondary records are directional station-pair rows rather than complete ordered routes, and some routes are partial or ambiguous. Its coach preview must never be shown as real seat availability or a verified coach layout.

## Safe integration plan

1. Prefer Bangladesh Railway's current official timetable and E-Ticketing records for train numbers, endpoints, ordered stops and times.
2. Use secondary sources only as clearly labelled, unverified candidate records until independently cross-checked.
3. Preserve provenance per route/stop: source URL, source type, service date, checked date, verification state and any conflict note.
4. Deduplicate by train identity + direction + ordered stop sequence; never merge two routes merely because they share a number or similar name.
5. Keep unknown times, fares, off-days and intermediate stops null. Never infer them.
6. Do not import `coaches.json` as real seat data. Seat maps require exact train/coach evidence.
7. Do not use Railo's private implementation or data wholesale unless its owner confirms a suitable license/permission.

## Files added by this branch

- `scripts/validate-route-catalog.mjs`: original, dependency-free validator for a future normalized JSON catalog. It checks station IDs, route stop references, duplicate IDs and provenance. It does not fetch or copy Railo data.
