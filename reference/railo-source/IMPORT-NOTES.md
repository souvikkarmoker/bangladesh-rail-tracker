# Railo source archive — import notes

Imported on 2026-12-04 from the user-provided `Railo-main.zip`, cross-checked against the upstream repository https://github.com/aashfaak/Railo (main branch).

## What is preserved

The complete project source files are kept under this directory: data JSON files, original README, HTML, JavaScript, CSS, favicon, and collection CSV template. The original Railo website source is archived as reference; it does not replace this project's active app.

## Dataset audit

- 347 train entities.
- 172 distinct train-number values across those entities.
- 1,696 directional route records: 74 base/endpoint records, 1,592 Gojatra timetable station-pair records, and 30 Bangladesh Railway E-Ticketing Train Details records.
- The 1,592 Gojatra records are directional station pairs, not necessarily complete ordered stop-by-stop routes. They must not be concatenated into invented complete itineraries.
- The 30 official Train Details records include 813–816 partial/incomplete route captures. The source README identifies 26 complete ordered routes.
- 255 station IDs in the embedded train dataset; the separate station file has 243. 229 embedded station records have Bangla labels; 26 are English-only.
- Two train-specific coach plans, 10 coach entries, and eight availability snapshots dated 31-Oct-2026.
- 210 seat labels appear in the archived coach availability records. These are dated snapshots, not current availability.
- The illustrative class preview includes placeholder seat labels and estimated class-level counts. It is not real train/coach seat geometry.
- No fare values are populated in the source train catalogue.

## Live app integration policy

- The active station directory includes 254 physical-station entries. One Railo ID labelled “Intercity” was excluded because it is a category/index page, not a physical station. All 254 active entries now have Bangla display labels. The three labels added/checked on 2026-12-04 are Goaland Ghat (গোয়ালন্দ ঘাট), Netrokona Court (নেত্রকোনা কোর্ট), and Sreenagar (শ্রীনগর); source notes and checked dates are stored per record in data/verified-routes.json. Bangla display labels are not equivalent to full official Bangladesh Railway verification.
- The active route snapshot contains 30 records: 28 full ordered routes and 2 partial records (813 and 815). Date-matched route search uses only full routes; partial records are labelled if shown in train lookup or station-board results. The 28 full records include 26 dated Bangladesh Railway E-Ticketing captures and two Pabna services (807/808) based on a Railpath Ministry press release, effective 2026-11-19. The 1,592 secondary route-pair records are not treated as complete itineraries. See GOJATRA-PAIR-AUDIT.md for a data-quality audit: 1,592 unique directional keys, no duplicate keys, five records without train numbers, and 46 train numbers with multiple name variants.
- Archived seat maps and seat-availability snapshots are not presented as live, and the illustrative preview is not activated.
- No live GPS position, fare, current seat inventory, or train-running status is inferred from this archive.
- Before promoting any additional route, re-check the exact train and direction against current Bangladesh Railway E-Ticketing Train Details or a current official timetable and record the service date, source URL, and verification date.

## Attribution

Original project: https://github.com/aashfaak/Railo  
Official references cited by the source README: https://railway.gov.bd/ and https://eticket.railway.gov.bd/  
Secondary timetable source cited by Railo: https://gojatra.com/train/

This archive is retained for research, attribution, and reproducibility. It is not an official Bangladesh Railway dataset.
