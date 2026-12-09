# Pabna-area timetable gap found in WTT-54 mirror — 2026-12-09

## Finding

A searchable third-party mirror of Bangladesh Railway Time Table No. 54 (stated effective 10 March 2025) contains entries for train numbers 779 and 780:

- 779 Talachor Express: Talachor departure 06:30, Rajshahi arrival 10:25; listed intermediate stops include Kashinathpur, Santhia Rajapur, Tantiband, Dublia, Raghobpur, Pabna, Tebunia, Dashuria, Majhgram Junction, Ishwardi Bypass, Azimnagar and Abdulpur Junction.
- 780 Talachor Express: Rajshahi departure 17:20, Talachor arrival 21:15; the reverse sequence includes Abdulpur Junction, Azimnagar, Ishwardi Bypass, Majhgram Junction, Dashuria, Tebunia, Pabna, Raghobpur, Dublia, Tantiband, Santhia Rajapur, Kashinathpur and Bandherhat.

The searchable mirror identifies the source as Bangladesh Railway Time Table No. 54 and states an effective date of 10 March 2025. Searchable page result points to page 12:
https://dainikamarbangladesh.com/wp-content/uploads/2025/03/BR-TIMETABLE-54-Date-10March2025.pdf#page=12

## Dataset gap

The current `data/verified-routes.json` contains the new Pabna Godhuli/Provati services 807/808, but does not contain train numbers 779/780. This is a candidate data-completeness gap for the Pabna–Talachor–Rajshahi corridor.

## Important verification limits

- The searchable PDF mirror is not hosted on the Bangladesh Railway domain. Treat it as a secondary copy of an apparently official timetable, not as primary-source verification.
- The official Railway-hosted Western Zone PDF link was discovered in the source audit, but direct PDF retrieval was unavailable during this check.
- Do not add 779/780 as currently operating or mark their route, intermediate stops, or times verified from this mirror alone.
- Before publishing route data, cross-check the corresponding page/table against the Railway-hosted Western Zone PDF or a current official E-Ticketing journey search, and check whether a later notice supersedes the 2025 timetable.
- If the service is confirmed, preserve the exact timetable source page, retrieval date, service validity, and any later operational notices.

## Sources

- Bangladesh Railway official timetable portal (Western Zone):
  https://railway.gov.bd/pages/static-pages/691997b8933eb65569dde71d
- Searchable third-party mirror of WTT-54, page 12:
  https://dainikamarbangladesh.com/wp-content/uploads/2025/03/BR-TIMETABLE-54-Date-10March2025.pdf#page=12
- Existing route dataset:
  https://github.com/souvikkarmoker/bangladesh-rail-tracker/blob/main/data/verified-routes.json
