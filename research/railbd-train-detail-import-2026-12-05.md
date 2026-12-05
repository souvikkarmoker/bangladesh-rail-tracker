# Secondary train-detail timetable import — 2026-12-05

## Scope and result

Collected 40 individual train-detail pages from the independent rail.bd train directory and extracted their ordered station/time tables.

- Directory/API reports 252 train records.
- This crawl batch returned 40 train detail pages, not all 252.
- 40 route records were extracted.
- 38 records have a positive numeric train number; 2 pages do not publish a usable positive number.
- 588 station-stop rows were extracted.
- Published weekly off-days were extracted for all 40 pages: 20 pages say no weekly off-day; 20 specify a weekly off-day.
- 34 records contain 3 or more listed stops and are marked `secondary-detailed`.
- 6 records contain 1–2 listed stops and remain `partial`.
- Source checked date: 2026-12-05.

## Repository data

- `data/railbd-train-details-candidates.json`
- Each record retains train name, published number where available, weekly off-day, ordered stops, Bangla/English names where shown, station code, arrival/departure times, source URL, checked date, source type and completeness.
- These records are candidate secondary timetable details; `officiallyVerified=false` and `scheduleVerified=false` are explicit.

## Application behavior

- Existing 252-record schedule API remains the primary schedule-search list.
- Where a matching train detail page exists, the app enriches that train with its published stop list and times.
- Train-name/number search displays the stop list and opens the map on its known station candidates.
- Route search can match an ordered origin-to-destination pair within the secondary stop list only when the record has at least 3 stops.
- Partial records remain visible as partial and are excluded from intermediate-station route matching.
- Station board search can include stations listed in these candidate routes.
- The source link and independent-verification warning appear on route cards.
- Missing intermediate times, station names and train numbers remain missing; they are not inferred. A route with an unknown weekly off-day is not assumed to run on every day.

## Important limits

- rail.bd is an independent resource, not a Bangladesh Railway direct API. Its open-data page says its schedules draw on public railway timetables and are cached hourly; the editorial policy says schedule/fare pages are sourced from Bangladesh Railway published schedules and e-ticket pages.
- This import covers only the 40 detail pages returned in this crawl batch. The other 212 records in the 252-train index do not gain a detailed stop list from this import.
- A 3+ stop record is only a secondary detailed page, not an official verification flag.
- Station stop points are matched to the separate OSM candidate layer or geocoded on demand; missing coordinates are not fabricated.
- Train GPS, fares and seat availability are not added from these detail pages.
- Verify journey-date service, stops and fares with Bangladesh Railway / e-ticket before travel.

## Validation

The companion validator checks 40 records, 588 stop rows, source URLs, ordered sequence numbers, time formats, completeness flags and the requirement that no record is officially verified.
