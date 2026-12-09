# JATRAONE train data completion review — 2026-12-09

## What was checked

- Active route snapshot: 32 directional records.
- Station directory: 254 curated records with Bangla labels; not a complete official national station register.
- Source split in the active snapshot: 28 Bangladesh Railway e-ticket route records, 2 Ministry of Railways Pabna launch-notice records, and 2 Drutojan third-party station-by-station transcriptions.
- Completeness split: 30 ordered station sequences and 2 intentionally partial records (Cox's Bazar Express 813 and Parjotak Express 815).
- The structural validator already checks duplicate train numbers/route IDs, station references, time syntax, chronological ordering, source provenance and completeness.

## Implemented in this change

1. The planner now loads the dated active route snapshot as well as the Rail.bd feed and secondary detail candidates.
2. Official Ministry of Railways routes 807 (Pabna Godhuli Express) and 808 (Pabna Provati Express) are merged into the planner even if the external Rail.bd feed does not yet publish them. Official snapshot data takes precedence if those numbers are already present in the external feed.
3. The same official Pabna records are included in the schedule-service fallback path.
4. The records become valid from 2026-11-20. The Ministry notice confirms their ordered station sequence and endpoint times: 807 Dhaka 15:25 → Pabna 21:20; 808 Pabna 08:00 → Dhaka 14:10. The notice does not state intermediate station times or a weekly off-day; those are left unknown, not invented.
5. A route with an unknown weekly off-day is searchable as a published route but is labelled “date-based service not confirmed”. It is not silently represented as running daily. Routes are blocked before their validFrom date.
6. Train landing page now explains the snapshot composition and the limits of the dataset.
7. PWA cache version bumped to v44 so returning users can receive the new planner code.
8. Data validation now asserts that official Pabna records are loaded, merged and date-gated.

## Source review and conservative handling

### Pabna 807/808 — primary source
- Ministry of Railways press release, published 2026-11-19: https://mor.gov.bd/pages/press-releases/6afefaae5d06f0834d9a739a
- It says commercial service begins 2026-11-20 and publishes both terminal times and the ordered intermediate stops: Ishwardi, Chatmohar, Boral Bridge, Ullapara, Shaheed M Monsur Ali, Tangail, Joydebpur and Dhaka Airport.
- No intermediate stop times or weekly off-day are published in that release. Those fields remain null/unknown.

### Drutojan 757/758 — endpoint corroborated, intermediate data not official
- Bangladesh Railway Western Zone WTT-54 PDF (effective 2025-03-10): https://objectstorage.ap-dcc-gazipur-1.oraclecloud15.com/n/axvjbnqprylg/b/V2Ministry/o/office-railway/2024/12/59b5aa56840546f1a05b0741b8cca044.pdf
- Official WTT-54 endpoint details corroborate 757 Dhaka 20:45 → Panchagarh 07:10 and 758 Panchagarh 07:20 → Dhaka 18:55, with no weekly off-day shown. This is dated 2025 corroboration, not proof of a later 2026 operational change.
- Rail.bd and TrainJatri publish 24-stop transcriptions. RailMate's currently indexed pages show different stop counts/sequences and some differing intermediate times. In particular, the 757 RailMate list omits Jamtail and Akkelpur and differs around Ahsanganj/Santahar; the 758 list differs around Natore/Ahsanganj/Ishwardi Bypass.
- Since station-level current primary evidence was not available, the existing 24-stop sequence is retained as a third-party candidate only. Conflicting values were not averaged or merged. `verified=false` and `scheduleVerified=false` remain mandatory.

Cross-check pages:
- https://app.rail.bd/trains/drutojan-express-757
- https://app.rail.bd/trains/drutojan-express-758
- https://www.trainjatri.com/trains/drutojan-express
- https://railmatebd.com/en/trains/757
- https://railmatebd.com/en/trains/758

### Cox's Bazar 813 / Parjotak 815
- These remain partial until the Biman Bandar stop and its times can be confirmed from a primary station-level source.
- Conflicting secondary transcriptions are not sufficient reason to fill the missing stop.

## Live tracking status (do not overclaim)

- Community GPS is a separate opt-in passenger report system already deployed with Cloudflare Worker/D1. It is not official Railway GPS; no genuine passenger reports had been received in the previous production verification.
- Official Railway GPS/LOCOTRACK access remains pending written authorization/provider feed.
- TTMS SMS is passenger-assisted status, not a public JSON API.
- Bus live seat inventory needs Arohi partnership approval and sandbox credentials; bus GPS needs a participating operator feed.
- Flight FIDS and aircraft-position API remain separate integrations and are not enabled in this code change.

## Remaining external dependencies

- Official, current Bangladesh Railway machine-readable route/timetable API or approved data publication.
- Official current national station register, including station status and authoritative coordinates.
- Station-level official confirmation for Drutojan 757/758 intermediate stops/times.
- Primary source confirmation for Biman Bandar stops on 813/815.
- Written approval/credentials for official Railway GPS, Arohi bus API and any aircraft-position provider.

## Validation expectations

GitHub Actions Data quality checks run JavaScript syntax validation, imported railway data/provenance checks, station-train index checks and transport directory validation. Structural tests do not certify that an external timetable is currently operating.
