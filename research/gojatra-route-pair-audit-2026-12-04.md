# Gojatra station-pair route audit — 2026-12-04

## Purpose

Audit the 1,592 secondary Gojatra-derived route rows preserved in `reference/railo-source/data/trains.json` before deciding whether any can be promoted into the active train route search.

## Findings from the archived JSON

- 1,592 rows are tagged `gojatra-timetable`.
- They cover 154 distinct train-number values.
- 123 train-number groups have more than one station-pair row.
- Every row contains exactly two stations: one directional station pair, not a complete ordered stop list.
- The 1,592 train-number/from-station/to-station keys are unique in this snapshot; no duplicate directed pair keys were detected.
- The largest pair-row groups include train 711 (58 rows), 755 (43), 727 (33), 721 (31), 747 (31), and 718 (31). These counts show repeated station-pair observations across a train's source pages; they do not prove the pairs form a continuous itinerary.

## Why these rows were not promoted

A pair such as A → B does not establish that a train's full journey is A → B → C. The station pages may expose only selected pairwise schedule observations. Concatenating rows by train number could invent an order, omit intermediate stops, or combine records from different timetable contexts. Gojatra is a secondary publisher, and its statement that data was compiled from Bangladesh Railway publications is not a substitute for checking the corresponding primary timetable or current E-Ticketing Train Details.

The official Bangladesh Railway website publishes timetable and train-information sections: https://railway.gov.bd/ . The Ministry of Railways site also links the East and West zone timetable pages: https://mor.gov.bd/ . A government-hosted intercity timetable PDF is available at https://railway.portal.gov.bd/sites/default/files/files/railway.portal.gov.bd/page/e64d9448_0615_4316_87f0_deb10f5c847d/Intercity%20Trains%20%2815%29.pdf .

Gojatra's published schedule index states its timetable was read from railway publications on 21 August 2026, but it remains a secondary source: https://gojatra.com/train/ .

## Changes in this update

- No Gojatra pair was added to `data/verified-routes.json`.
- No train times, station stops, off-days, fares, GPS positions, or seat availability were changed.
- The data validator now asserts that the archived Gojatra set remains 1,592 two-stop rows, that train-number/directed-pair keys are unique, and that active verified routes use the official E-Ticketing Train Details source type.
- The validator keeps the source archive reproducible while preventing accidental promotion of pairwise secondary rows into full routes.

## Promotion criteria for future work

A route may be promoted only after the exact train number and direction are checked against a primary Bangladesh Railway source. Record the source URL, service date, verification date, ordered stop list, and each published time. Keep pass-through stops distinct from boarding/destination stops where the source does so. If the primary source is incomplete or conflicting, retain the route as partial or leave it out of route search.
