# Active route audit — 2026-12-08

## Scope and method

Reviewed the 32 active route snapshots in `data/verified-routes.json` for route identity, direction, source-query alignment, published endpoint times, weekly off-days, stop-list completeness, and source provenance. Compared available public timetable references and the Ministry of Railways notice for the Chattogram–Cox's Bazar pair.

This is a targeted cross-check, not a complete official Bangladesh Railway database reconciliation. A public e-ticket search URL is a dated journey-search reference, not a machine-readable timetable API. Third-party timetable pages are corroboration only.

## Findings and actions

### Cox's Bazar Express 813 and Parjotak Express 815

- The route records correctly describe Cox's Bazar → Dhaka, including departure/arrival and weekly off-days.
- Their stored e-ticket query URLs incorrectly requested Cox's Bazar → Chattogram, even though the route records end at Dhaka.
- Corrected the query destination to Dhaka for both records.
- Kept both records `completeness: "partial"`: the current stop lists contain Cox's Bazar, Chattogram and Dhaka but omit the Biman Bandar halt. They must not be promoted to full route snapshots until that stop and its current times are checked against a suitable primary source.
- Public cross-checks report 813: 12:30 → 21:00, off Tuesday; 815: 19:45 → 04:20, off Wednesday. See https://gojatra.com/bangladesh-train-list/ and https://coxsbazarcity.com/transportation/train-schedule.

### Saikat / Probal Express 821–824

- Name-number-direction mapping matches the Ministry of Railways order dated 9 January 2025: 821/824 Saikat; 822/823 Probal.
- The order records Chattogram ↔ Cox's Bazar, the station sequences and Monday weekly closure. It is the primary identity/route reference: https://railway.portal.gov.bd/sites/default/files/files/railway.portal.gov.bd/notices/6ecfa4eb_3f88_479d_8325_3d799942bba3/dhaka-coxs%20new%20train.pdf
- Subsequent schedule changes reported by Bangladesh Railway officials moved 821 to 05:50 and 822 to 10:00 from 10 August 2025; current public timetable cross-checks agree. 823 remains 15:10 and 824 20:00 in the checked sources.
- Keep the currently recorded directions and Monday off-days. The January 2025 order is older than the subsequent timing change, so do not use its original 821/822 departure times as current.
- Current cross-checks: https://railmatebd.com/en/trains/821 and https://railmatebd.com/en/trains/824; schedule-change report: https://www.tbsnews.net/bangladesh/schedule-adjusted-2-trains-ctg-coxs-bazar-route-1201481.

### Dhaka–Rajshahi services

- Cross-checked train identities, direction, endpoint times and off-days for 753/754, 755/756, 759/760, 769/770 and 791/792 against current published route tables.
- The published Dhaka → Rajshahi table lists 769 (Thursday off), 791 (Friday), 753 (Sunday), 755 (Saturday), and 759 (Tuesday), with endpoint times consistent with the active snapshots.
- The return directions and Banalata extension to Chapainawabganj should continue to be treated as separate directional records.
- References: https://www.ghuredekhabangladesh.com/en/train/dhaka-rajshahi and https://railmatebd.com/en/route/dhaka-to-rajshahi.

### Dhaka–Sylhet and Chattogram–Sylhet services

- Cross-checked train names, direction and weekly off-days for 709/710, 717/718, 719/720, 723/724, 739/740 and 773/774 against the current Sylhet station timetable.
- The timetable lists the same direction-specific train numbers and weekly off-days as the active snapshots.
- Reference: https://nobolok.com/en/train-stations/station-details/209/-train-station-details.

## Remaining limitations

- The two Cox's Bazar–Dhaka snapshots remain partial; the Biman Bandar stop needs a primary-source check.
- A published route timetable can change. Do not describe this audit as live operational data or as confirmation of today's train running status.
- Pabna 807/808 remain based on the dated Ministry press release already attached to those records.
- Drutojan 757/758 remain third-party cross-checks and must stay unverified as official schedules.
- Structural validation does not establish real-world schedule accuracy.

### Follow-up: Biman Bandar stop evidence conflict (checked 2026-12-08)

A further review found conflicting secondary transcriptions for the two partial records:

- Unseen Bangladesh lists train 813 at Biman Bandar 20:32–20:35 and train 815 at Biman Bandar 03:51–03:54: https://unseenbd.com/en/train/cox-s-bazar-express-813 and https://unseenbd.com/train/parjotak-express-815.
- Gojatra's current Cox's Bazar route page lists the 813 stop sequence as Cox's Bazar, Chattogram, Biman Bandar and Dhaka: https://gojatra.com/train/coxs-bazar-express-train-schedule/.
- Another WTT-54-based route summary describes these long-distance services as stopping only at Dhaka Airport and Chattogram, while its endpoint summary alone does not provide station-by-station times: https://coxsbazarcity.com/transportation/train-schedule.
- Bangladesh Railway's official Eastern Zone Timetable No. 54 publication is linked from https://railway.gov.bd/pages/static-pages/691997bf933eb65569ddec51. The linked PDF was not machine-readable in this review, and the public e-ticket journey-search URL is not a station-by-station API response.

Because the secondary stop times disagree and the official primary station-level evidence could not be extracted and confirmed, no Biman Bandar stop or time has been inserted. Trains 813 and 815 remain explicitly partial; this is intentional data-quality protection, not a missing-data fix to guess at.

### Official Western Zone WTT-54 endpoint cross-check (checked 2026-12-08)

Reviewed Bangladesh Railway's published Western Zone intercity timetable No. 54, stated effective 10 March 2025: https://railway.gov.bd/pages/static-pages/691997b8933eb65569dde71d (PDF: https://objectstorage.ap-dcc-gazipur-1.oraclecloud15.com/n/axvjbnqprylg/b/V2Ministry/o/office-railway/2024/12/59b5aa56840546f1a05b0741b8cca044.pdf).

- The official table's endpoint departures/arrivals and weekly off-days agree with the active route records for 753/754, 755/756, 759/760, 769/770, and 791/792.
- The same official PDF lists Drutojan 757 as Dhaka 20:45 → Panchagarh 07:10 and 758 as Panchagarh 07:20 → Dhaka 18:55, with no weekly off-day shown. The active snapshot endpoints and no-off-day value agree.
- The PDF is WTT-54 effective 10 March 2025, not a newly issued 2026 timetable. Treat this as an official historical cross-check, not proof that no later operational change occurred.
- For Drutojan, the intermediate 24-stop sequence/times remain sourced from third-party transcriptions. Their sourceType remains third-party-schedule-crosscheck, and both official verification flags remain false.

The Eastern Zone PDF link was not accessible for extraction in this review. No Eastern Zone station-level timings were changed from this PDF check.

## Consolidated structural audit summary (2026-12-08)

- Reviewed all 32 active route records: 28 Bangladesh Railway train-detail records, 2 Ministry of Railways Pabna service notices, and 2 Drutojan third-party station-by-station snapshots.
- Structural scan found no duplicate active train numbers or route IDs, unknown station references, malformed time strings, or non-chronological stop sequences. This is a data-integrity check, not proof of live operation.
- 30 records remain full and two records (Cox's Bazar Express 813 and Parjotak Express 815) remain partial pending authoritative Biman Bandar stop/time confirmation.
- Pabna 807/808 commercial effective date is 2026-11-20, per the Ministry's launch release.
- Western Zone endpoint cross-checks are documented above. The Eastern Zone WTT-54 PDF could not be extracted here; no station-level schedule values were changed on the basis of that inaccessible file.
- Route validation code was repaired in PR #52: duplicate declaration removed, digit/date regexes corrected, and expectations aligned with the Pabna and Drutojan data check dates. The repository's GitHub Actions Data quality checks workflow then passed on merged commits for PR #52 (run #167), PR #53 (run #169), and PR #54 (run #171). Each run completed JavaScript syntax, imported railway data/provenance validation, and station-train index validation successfully. Cloudflare static build/deploy also passed.
