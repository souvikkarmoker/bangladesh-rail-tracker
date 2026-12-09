# Pabna-area timetable verification — 2026-12-09

## Primary source opened and checked

Bangladesh Railway's official Western Zone Working Time Table No. 54 PDF was opened directly from the download link on the official Western Zone timetable page. The timetable page says it is effective from 10 March 2025 and was last updated 12 March 2025.

Official page:
https://railway.gov.bd/pages/static-pages/691997b8933eb65569dde71d

Official PDF:
https://objectstorage.ap-dcc-gazipur-1.oraclecloud15.com/n/axvjbnqprylg/b/V2Ministry/o/office-railway/2024/12/59b5aa56840546f1a05b0741b8cca044.pdf

## Confirmed Pabna corridor intercity services

The official PDF's intercity table and detailed station/time table confirm:
- 779 Dhalarchar Express: Dhalarchar 06:30 → Rajshahi 10:25; weekly off Thursday.
- 780 Dhalarchar Express: Rajshahi 17:20 → Dhalarchar 21:15; weekly off Wednesday.
- The detailed official station/time table includes the full Pabna corridor sequence and times for both directions (PDF page 11 / printed page XXII). This supersedes the earlier assumption that intermediate stops were supported only by secondary Rail.bd transcription.
- 807 Pabna Godhuli Express: Dhaka 15:25 → Pabna 21:00; weekly off Wednesday.
- 808 Pabna Provati Express: Pabna 08:25 → Dhaka 14:10; weekly off Wednesday.
- The official detailed station/time table also lists the intermediate stations/times for 807/808 (PDF page 13 / printed page XXIV).

## Other Pabna / Ishwardi commuter and mail entries

The official commuter/mail table confirms these timetable entries (origin and destination times; do not infer intermediate stops from this table):
- 57 Ishwardi Commuter: Ishwardi 07:00 → Rohanpur 11:10; weekly off Wednesday.
- 58 Ishwardi Commuter: Rohanpur 17:10 → Ishwardi 20:40; weekly off Wednesday.
- 111 unnamed Shuttle-1: Ishwardi 06:30 → Pabna 07:30; weekly off Wednesday.
- 112 unnamed Shuttle-2: Pabna 22:00 → Ishwardi 23:00; weekly off Wednesday.
- 59 Ramasagor Mail: Bonarpara 07:00 → Pabna Court 11:50.
- 60 Ramasagor Mail: Pabna Court 15:15 → Bonarpara 20:20.
- 63 Lalmoni Commuter-1: Lalmonirhat 14:00 → Pabna Court 16:20.
- 64 Lalmoni Commuter-2: Pabna Court 06:00 → Lalmonirhat 08:30.

The commuter/mail summary does not specify a weekly off-day for 59/60 or 63/64. Do not invent one. These are timetable listings, not proof of current real-time operation; check later circulars and current E-Ticketing before publishing as live/active.

## Dataset comparison

The current `data/verified-routes.json` already contains:
- 807 and 808, with route stops.
- 753/754, 755/756, 759/760, 769/770 and 757/758 which call at Chatmohar and/or Ishwardi corridor stations.

It does not currently contain 779/780, 57/58, 59/60, 63/64 or 111/112. These are candidates for a carefully scoped data-completeness update. 779/780 have official stop-by-stop timing in the PDF; 807/808 also have detailed stops. The commuter/mail entries above have only been checked for origin/destination times and weekly off-day where shown, not full stop-by-stop schedules.

## Data safety decision

No route data was changed in this research step. Before adding new route objects:
1. Map every official station label to an existing stable station ID; add no guessed IDs.
2. Preserve the PDF's exact timetable times and weekly off-day.
3. Mark commuter/mail entries as timetable-sourced, not GPS/live verified.
4. Check current notices / E-Ticketing to ensure the 2025 WTT has not been superseded for these services.
5. Run the repository's data-quality workflow after any dataset change.

## Sources

- Bangladesh Railway Western Zone official timetable page:
  https://railway.gov.bd/pages/static-pages/691997b8933eb65569dde71d
- Official WTT No. 54 PDF (download linked from the page above):
  https://objectstorage.ap-dcc-gazipur-1.oraclecloud15.com/n/axvjbnqprylg/b/V2Ministry/o/office-railway/2024/12/59b5aa56840546f1a05b0741b8cca044.pdf
- Current route dataset:
  https://github.com/souvikkarmoker/bangladesh-rail-tracker/blob/main/data/verified-routes.json
- Secondary reference for a cross-check only:
  https://app.rail.bd/trains/dhalarchar-express-779
