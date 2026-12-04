# Gojatra station-pair data quality audit

Audit date: 2026-12-04  
Input: `reference/railo-source/data/trains.json` from the user-provided Railo archive  
Secondary source represented in records: Gojatra timetable pages

## Results

- Gojatra records inspected: **1592**
- Distinct non-empty train-number values: **153**
- Unique directed (train number, origin station ID, destination station ID) keys: **1592**
- Duplicate directed keys: **0**
- Rows with missing train number: **5** (all five still have two station IDs)
- Rows with missing station IDs or non-two-stop shape: **0**
- Distinct station IDs referenced: **155**
- Train numbers with multiple spelling/name variants: **45**
- Rows with a reverse-direction counterpart in the same dataset: **26**
- Distinct Gojatra source URLs: **118**

## Data-quality cautions

1. A pair is only an origin/destination observation from a secondary timetable page. It does not prove that intermediate stations are served.
2. Train-name variants occur under the same train number. Examples include 4, 702, 703, 704, 711, 721, 722, 736, 741, 742, 709 and 718. Preserve source spellings; do not silently merge names without an authoritative mapping.
3. Five records have no train number: Joydevpur Commuter-1, Joydevpur Commuter-2, Tongi Commuter-1, Rangpur Commuter-2, and Tangail Commuter. Their station pairs are retained as source observations, not train-number-confirmed routes.
4. Reverse-direction counterparts are not proof of identical schedules, service days, stop patterns, or current operation.
5. No Gojatra pair record is promoted into the active complete-route search by this audit.

## Import policy

Keep these records in the archived reference dataset. Promote a route only after matching the exact train, direction, ordered stops, and service date against a current Bangladesh Railway primary source. Store the source URL and verification date. Never infer intermediate stops, fares, seat availability, or live position from a two-station pair.
