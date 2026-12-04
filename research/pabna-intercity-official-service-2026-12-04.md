# Official Pabna intercity services — 2026-12-04

## Primary source

The Ministry of Railways press release dated 5 November 2026 states that two intercity services on the Pabna–Dhaka corridor commenced from 19 November 2026:

- Train 808, Pabna Provati Express: Pabna departure 08:00; Dhaka arrival 14:10.
- Train 807, Pabna Godhuli Express: Dhaka departure 15:25; Pabna arrival 21:20.
- Both directions stop at Ishwardi, Chatmohar, Boral Bridge, Ullapara, Shaheed M Monsur Ali, Tangail, Joydebpur, and Dhaka Airport.

Source: https://mor.gov.bd/pages/press-releases/6aec6f75cfe2bdd2cad9bc0e
Publication date: 2026-11-05
Effective/launch date: 2026-11-19

## App data changes

- Added 808 Pabna → Dhaka and 807 Dhaka → Pabna to `data/verified-routes.json`.
- Recorded the ordered station sequence in both directions.
- Added endpoint times exactly as published.
- Left intermediate arrival/departure times blank because the press release does not publish them.
- Left weekly off-day blank because the press release does not state one.
- Set `validFrom` to 2026-11-19 so these services can be found for journey dates on/after launch without misrepresenting them as one-day snapshots.
- Updated the route adapter to respect `validFrom` and show the correct Ministry of Railways source label.
- Updated route cards to state that intermediate times are not published and that this is not live tracking.
- Updated station name provenance for the ten stations in the official press release.
- Extended the data validator to check the two official service records, train numbers, effective date, and 10-stop sequence.

## Limitations

This official press release confirms the service launch, route endpoints, endpoint times, and named stopping stations. It does not provide intermediate stop times or weekly off-days. The app deliberately does not invent either. It also does not establish live train location or current operational status on a particular day; check the official e-ticketing service before travel.

## Scope

No Gojatra pairwise rows were promoted. No fares, seat availability, GPS positions, or train location claims were added.
