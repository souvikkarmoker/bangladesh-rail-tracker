# Pabna-area timetable verification — 2026-12-09

## Primary sources checked

1. Bangladesh Railway Western Zone Working Time Table No. 54 (WTT-54), linked directly from the official Western Zone timetable page. The page says the timetable is effective 10 March 2025 and was last updated 12 March 2025.
2. Railways Ministry press release dated 19 November 2026 for the new Pabna–Dhaka services, commercially operating from 20 November 2026.

Official WTT page:
https://railway.gov.bd/pages/static-pages/691997b8933eb65569dde71d

Official WTT PDF:
https://objectstorage.ap-dcc-gazipur-1.oraclecloud15.com/n/axvjbnqprylg/b/V2Ministry/o/office-railway/2024/12/59b5aa56840546f1a05b0741b8cca044.pdf

Official Ministry launch release:
https://mor.gov.bd/pages/press-releases/6afefaae5d06f0834d9a739a

## Confirmed Pabna corridor intercity services

### 779 / 780 Dhalarchar Express

WTT-54 confirms:
- 779 Dhalarchar Express: Dhalarchar 06:30 → Rajshahi 10:25; weekly off Thursday.
- 780 Dhalarchar Express: Rajshahi 17:20 → Dhalarchar 21:15; weekly off Wednesday.
- The official detailed station/time table on PDF page 11 (printed page XXII) provides the intermediate stops and times in both directions. This is now primary-source verification, not merely the earlier secondary Rail.bd transcription.

Station sequence for 779:
Dhalarchar → Badherhat → Kashinathpur → Sathia Rajapur → Tantibandha → Dublia → Raghabpur → Pabna → Tebunia → Dashuria → Majhgram → Ishwardi Bypass → Azimnagar → Abdulpur → Arani → Sardah Road → Rajshahi.

780 runs in the reverse direction. The exact stop times are in the official PDF's detailed station/time table.

### 807 / 808 Pabna services — important timetable version conflict

The 2025 WTT-54 PDF contains older planned entries:
- 807: Dhaka 15:25 → Pabna 21:00; Wednesday off.
- 808: Pabna 08:25 → Dhaka 14:10; Wednesday off.

However, the later Ministry press release dated 19 November 2026 explicitly says regular commercial service begins 20 November 2026 and gives the current launch schedule:
- 807 Pabna Godhuli Express: Dhaka 15:25 → Pabna 21:20.
- 808 Pabna Provati Express: Pabna 08:00 → Dhaka 14:10.
- Both directions stop at Ishwardi, Chatmohar, Boral Bridge, Ullapara, Shaheed M. Monsur Ali, Tangail, Joydebpur and Dhaka Airport.

Therefore the 2026 Ministry release takes precedence for 807/808 endpoint times and operating-service status. Do not copy the old WTT-54 endpoint times or weekly off-day into the current 807/808 records unless a current official notice confirms them. The existing dataset's 807/808 endpoint times and ordered stops match the later Ministry release.

## Other Pabna / Ishwardi commuter and mail entries

WTT-54 lists these timetable entries (origin/destination times only; do not infer intermediate stops from this table):
- 57 Ishwardi Commuter: Ishwardi 07:00 → Rohanpur 11:10; weekly off Wednesday.
- 58 Ishwardi Commuter: Rohanpur 17:10 → Ishwardi 20:40; weekly off Wednesday.
- 111 unnamed Shuttle-1: Ishwardi 06:30 → Pabna 07:30; weekly off Wednesday.
- 112 unnamed Shuttle-2: Pabna 22:00 → Ishwardi 23:00; weekly off Wednesday.
- 59 Ramasagor Mail: Bonarpara 07:00 → Pabna Court 11:50.
- 60 Ramasagor Mail: Pabna Court 15:15 → Bonarpara 20:20.
- 63 Lalmoni Commuter-1: Lalmonirhat 14:00 → Pabna Court 16:20.
- 64 Lalmoni Commuter-2: Pabna Court 06:00 → Lalmonirhat 08:30.

The WTT commuter/mail summary does not specify a weekly off-day for 59/60 or 63/64. Do not invent one. These are timetable listings, not proof of current real-time operation; check later notices and current E-Ticketing before publishing as active.

## Dataset comparison and blocker

The current `data/verified-routes.json` contains 807/808 and the Dhaka–Rajshahi services that call at Chatmohar and/or Ishwardi. It does not contain 779/780, 57/58, 59/60, 63/64 or 111/112.

All 779/780 intermediate station IDs appear to exist except **Tantibandha**, which is not currently in the station directory. Do not create a route with a guessed station ID. First add/verify Tantibandha's station-directory entry against the official WTT and validate it, then add 779/780 using the official PDF's exact stop times.

The commuter/mail entries have only origin/destination times verified here; their full intermediate stop sequences and current operation status need separate checking before route records are added.

## Data safety decision

No route data was changed in this research step. Next safe actions:
1. Add the missing Tantibandha station entry with the official WTT as its source, then run the station-directory validator.
2. Add 779/780 using exact WTT-54 stop times, with validity and source metadata; clearly label as published timetable, not live GPS.
3. Keep the 2026 Ministry press-release values for 807/808; do not overwrite them with older WTT-54 planned values.
4. Research current status and full stop sequences for commuter/mail services before adding them.
5. Run the repository's data-quality workflow after dataset changes.

## Sources

- Bangladesh Railway Western Zone official timetable page:
  https://railway.gov.bd/pages/static-pages/691997b8933eb65569dde71d
- Official WTT-54 PDF:
  https://objectstorage.ap-dcc-gazipur-1.oraclecloud15.com/n/axvjbnqprylg/b/V2Ministry/o/office-railway/2024/12/59b5aa56840546f1a05b0741b8cca044.pdf
- Ministry of Railways press release (19 November 2026):
  https://mor.gov.bd/pages/press-releases/6afefaae5d06f0834d9a739a
- Current route dataset:
  https://github.com/souvikkarmoker/bangladesh-rail-tracker/blob/main/data/verified-routes.json
- Secondary cross-check only:
  https://app.rail.bd/trains/dhalarchar-express-779
