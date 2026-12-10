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


## Additional information set — official Western Zone commuter/mail and local tables

A separate Western Zone timetable PDF hosted on the Bangladesh government domain was checked for the Pabna/Ishwardi commuter and local services:
https://www.rta.gov.bd/notices/12/attachment

The document's Western Zone commuter/mail table and Pakshi Division local table provide the following entries:

### Confirmed timetable summary (endpoints only)

| Train | Published service | Origin → destination | Departure → arrival | Off day |
|---|---|---|---|---|
| 57/58 | Ishwardi Commuter | Ishwardi → Rohanpur / reverse | 07:00 → 11:10 / 17:10 → 20:40 | Wednesday |
| 111 | Shuttle-1 (name field blank) | Ishwardi → Pabna | 06:30 → 07:30 | Wednesday |
| 112 | Shuttle-2 (name field blank) | Pabna → Ishwardi | 22:00 → 23:30 | Wednesday |
| 541 | Local | Ishwardi → Parbatipur | 08:15 → 11:15 | Not stated |
| 542 | Mixed/local | Parbatipur → Ishwardi | 11:40 → 21:20 | Not stated |
| 511 | Mixed | Goaland Ghat → Ishwardi | 21:30 → 05:00 (next day) | Not stated |
| 512 | Mixed | Ishwardi → Rajbari | 22:30 → 03:50 (next day) | Not stated |

The same PDF's commuter/mail table lists:
- 59/60 Ramsagar Mail: Bonarpara ↔ Parbatipur, not Pabna Court.
- 63/64 Lalmoni Commuter: Lalmonirhat ↔ Parbatipur, not Pabna Court.

This conflicts with a different secondary timetable transcription that associated 59/60 and 63/64 with Pabna Court. The government-hosted PDF is preferred for this research note; do not add Pabna Court as a stop or terminus for these trains based on the conflicting secondary data.

### Important correction to earlier draft notes

- Train 112's destination arrival is **23:30**, not 23:00, in this government-hosted PDF.
- 59/60 are shown as Bonarpara–Parbatipur–Bonarpara.
- 63/64 are shown as Lalmonirhat–Parbatipur–Lalmonirhat.
- 111/112 and 541/542 have endpoint timetable data only here. Full stop sequences and current operation status still need verification.
- The PDF's timetable may not be the latest operating circular; treat these as published timetable records, not proof of real-time operation.

### Dataset impact

No active route records were added. The active route dataset currently has no records for 57/58, 59/60, 63/64, 99, 111/112, 511/512 or 541/542. Stations Ishwardi, Pabna, Parbatipur, Bonarpara, Rohanpur and Lalmonirhat already exist in the directory. A safe next step is to verify full stop sequences and cross-check current operation notices, then add clearly partial endpoint-only records only if the app's route model and UI can label them as incomplete.

Source lines in the PDF:
- Commuter/mail entries 57–64: PDF text lines 140–148.
- Local entries 511/512 and 541/542: PDF text lines 237–245.
- Shuttle 111/112: PDF text lines 177–180.


## Critical version-conflict check — do not import commuter/local times yet

The Bangladesh Railway-hosted WTT No. 54 PDF (official portal, dated 12 March 2025) was then compared against the other government-hosted Western Zone PDF above. They disagree on some Pabna/Ishwardi commuter and local times:

| Service | RTA-hosted PDF | Bangladesh Railway WTT-54 PDF |
|---|---|---|
| 111 | Ishwardi 06:30 → Pabna 07:30 | Ishwardi 06:30 → Pabna 07:30 |
| 112 | Pabna 22:00 → Ishwardi 23:30 | Pabna 09:00 → Ishwardi 10:00 |
| 541 | Ishwardi 08:15 → Parbatipur 11:15 | Ishwardi 08:35 → Parbatipur 13:15 |
| 542 | Parbatipur 11:40 → Ishwardi 21:20 | Parbatipur 14:20 → Ishwardi 22:20 |
| 511 | Goalondo Ghat 21:30 → Ishwardi 05:00 | Goalondo Ghat 23:00 → Ishwardi 05:00 |
| 512 | Ishwardi 22:30 → Rajbari 03:50 | Ishwardi 22:30 → Rajbari 05:30 |

This demonstrates why a single extracted schedule row is not enough to safely activate these local/commuter routes. The official WTT-54 file is the latest direct Bangladesh Railway primary source found in this check, but its 2025 date still needs a current circular / e-ticketing or station confirmation before publishing as currently running. Keep all disputed records out of the active dataset until reconciled.

Sources:
- Bangladesh Railway WTT No. 54 (12 March 2025), local table and station-time pages:
  https://railway.portal.gov.bd/sites/default/files/files/railway.portal.gov.bd/page/1fef0b2f_f142_4cf0_ad40_f2747c491350/West%20Final%2012.03.25.pdf
- Other government-hosted Western Zone timetable PDF:
  https://www.rta.gov.bd/notices/12/attachment


## Additional information set — 541/542 local stop sequences (secondary-only, 2026-12-10)

A further check found detailed stop sequences for the Ishwardi–Parbatipur local pair on two specialist train-information sites. These are useful for station-directory matching and route research, but **they are not a substitute for a Bangladesh Railway station working timetable or current circular**.

### Train 541 — Ishwardi to Parbatipur

TrainKothay lists this sequence:
Ishwardi Jn → Azimnagar → Abdulpur Jn → Malanchi → Yasinpur → Natore → Basudebpur → Naldangahat → Madhnagar → Birkutsha → Atrai → Shahagola → Raninagar → Santahar Jn → Tilakpur → Jafarpur → Akkelpur → Jamalganj → Joypurhat → Panchbibi → Hili → Birampur → Fulbari → Bhabanipur → Parbatipur Jn.

That page displays endpoint times 08:15 → 17:15, which do not match either of the two government-hosted endpoint timetable rows previously compared (RTA-hosted PDF: 08:15 → 11:15; Bangladesh Railway WTT-54: 08:35 → 13:15). The 541 intermediate times displayed there must therefore not be imported into the active timetable dataset.

Source (secondary):
https://www.trainkothay.com/bn/ishwardi-jn-to-parbatipur-jn-ishwardi-parbatipur-local-live-tracking-541/

### Train 542 — Parbatipur to Ishwardi

TrainEkhonKoi lists this sequence:
Parbatipur → Fulbari → Birampur → Hili → Panchbibi → Joypurhat → Jamalganj → Akkelpur → Santahar → Ahsanganj → Madhnagar → Natore → Abdulpur → Azimnagar → Ishwardi Bypass → Ishwardi.

The page explicitly says intermediate times are not printed and shows endpoint times 11:40 → 21:20. These endpoint values match the RTA-hosted government PDF, but conflict with Bangladesh Railway WTT-54 (14:20 → 22:20). This is a route-sequence lead only, not an approved current schedule.

Source (secondary):
https://trainekhonkoi.com/train/local-parbatipur-ishwardi-542/

### Station-directory / dataset decision

- Treat the 541/542 stop sequences as provisional research leads only.
- Do not add intermediate arrival/departure times: neither specialist page establishes official intermediate times, and the 541 page's displayed duration/time is internally inconsistent with the government endpoint tables.
- Do not activate 541/542 in `data/verified-routes.json` until a current official circular or station-confirmed schedule resolves the endpoint-time conflict and confirms the stop sequence.
- Next verification target: check each stop name against the station directory, then seek a current Pakshi Division working timetable/circular or official station notice. If no current primary source is found, keep the route in research-only status.
