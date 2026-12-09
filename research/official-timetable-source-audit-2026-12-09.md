# JATRAONE official train timetable source audit — 2026-12-09

## Primary-source discovery

Bangladesh Railway's official "All train schedules" page links separate Eastern and Western Zone timetable pages:
- Index: https://railway.gov.bd/pages/static-pages/691997d5933eb65569ddf8e2
- Eastern Zone page: https://railway.gov.bd/pages/static-pages/691997bf933eb65569ddec51
- Western Zone page: https://railway.gov.bd/pages/static-pages/691997b8933eb65569dde71d

Both zone pages identify the underlying timetable as Time Table No. 54, effective 10 March 2025. The portal itself was crawled/updated on 9 December 2026, but the timetable's stated effective date remains 10 March 2025. A recent portal page timestamp must not be misrepresented as a newly revised train timetable.

Official downloadable PDFs:
- Eastern Zone: https://objectstorage.ap-dcc-gazipur-1.oraclecloud15.com/n/axvjbnqprylg/b/V2Ministry/o/office-railway/2024/12/667d364484f84ac7b06d7e8e8804b2c9.pdf
- Western Zone: https://objectstorage.ap-dcc-gazipur-1.oraclecloud15.com/n/axvjbnqprylg/b/V2Ministry/o/office-railway/2024/12/59b5aa56840546f1a05b0741b8cca044.pdf

## What this confirms

- There is an official public timetable baseline with separate Eastern and Western Zone documents.
- Time Table No. 54 is the correct named source family for cross-checking route and station schedules.
- The timetable effective date is 2025-03-10, so it is a dated operational baseline, not proof that every train still runs unchanged in December 2026.
- The official E-Ticketing Train Details pages remain the better dated evidence for selected train-specific journey dates where the route details are accessible.
- Ministry press releases remain primary evidence for newly introduced services such as Pabna 807/808, when the release explicitly states service commencement and route.

## Safe data policy

1. Record source URL, timetable number, effective date, zone, page/table, and retrieval/check date separately.
2. Never set a train route to "current verified" just because the railway portal page itself was updated recently.
3. Compare train number, name, terminals, off-day, ordered intermediate stations, arrival/departure times and halt/pass-through status.
4. Where the 2025 WTT and a later dated E-Ticketing snapshot conflict, retain both source records and flag the conflict for review; do not average or silently overwrite.
5. For 2026 new services, prefer dated Ministry launch notices and later official E-Ticketing details over an older 2025 WTT.
6. If a train is absent from the 2025 PDF or a table is not readable, mark it not checked; absence alone is not proof of cancellation.
7. Keep train running status, passenger TTMS replies, community GPS and static timetable data as separate data types.

## JATRAONE follow-up verification queue

- [ ] Compare all 30 currently full route snapshots against the correct zone's WTT-54 PDF and log exact page/table references.
- [ ] Reconcile 757/758 Drutojan station sequence against WTT-54 and retain third-party-only labels for any intermediate stops not supported by the PDF.
- [ ] Check 813/815 Biman Bandar stop evidence; keep partial until primary station-level evidence is found.
- [ ] Check whether 807/808 appear in any post-launch official timetable publication; retain Ministry launch notice provenance in the meantime.
- [ ] Add automated regression assertions for duplicate train numbers, reverse-direction mismatch, missing station IDs, malformed times, impossible chronology and date validity.
- [ ] Keep an explicit stale-source warning when the best available timetable effective date is older than the current travel date.

## Verification result

This audit establishes official source locations and the source effective date. It does not certify that all current route records have been individually compared to every PDF table, nor that all services are operating unchanged today. No timetable data was modified in this source-discovery step.
