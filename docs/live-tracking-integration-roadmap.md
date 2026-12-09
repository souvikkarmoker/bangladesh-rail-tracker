# JATRAONE live-data integration and completion backlog

Checked: 2026-12-09

## Ground truth and provider status

| Mode | Verified source/capability | What it means | JATRAONE status |
|---|---|---|---|
| Train | Bangladesh Railway TTMS passenger SMS: send `TR <train number or name>` to 16318; government TTMS document says response can include train direction, departure, position, next station/stop and delay. Operator/charges apply; document lists Grameenphone, Robi and Banglalink at publication time. | Operational status returned to a passenger by SMS; not an open JSON API and not automatically GPS coordinates for our app. | User-assisted SMS reply parsing exists; machine integration requires Railway authorization. Community GPS is a separate opt-in, unverified source. |
| Bus | Arohi OTA partnership page advertises REST API, live coach schedules, seat maps, booking locks and webhooks; sandbox credentials after onboarding. | Live inventory/booking/trip events, not proof of live vehicle GPS. | Not connected. Apply for OTA partnership; obtain documentation, sandbox keys, commercial terms and production approval. |
| Bus GPS | No public, verified Bangladesh-wide passenger bus GPS API found in this research pass. | Requires a participating operator/fleet GPS provider and permission. | Provider discovery/onboarding required. |
| Air | HSIA official FIDS pages provide arrival/departure board information for Dhaka. | Airport flight information; not an aircraft map feed and not JATRAONE's own API. | Official external FIDS links; no direct ingestion. |
| Air positions | Flightradar24 API documents live aircraft position endpoints including latitude, longitude, speed and altitude; paid plans/terms apply, sandbox available. | Live aircraft movement where the provider has coverage; schedules are not necessarily exposed through the live positions API. | No key/plan; integration slot only. |

## Sources checked
- Bangladesh Railway TTMS PDF: https://railway.gov.bd/sites/default/files/files/railway.portal.gov.bd/page/234e838d_1b7e_4290_b5a7_e38abe133def/TTMS01.pdf
- Railway e-ticket: https://eticket.railway.gov.bd/
- Arohi OTA partnership: https://arohi.com.bd/partnership/
- HSIA FIDS: https://www.hsia.gov.bd/flight-info
- CAAB: https://caab.aero/
- Flightradar24 API getting started: https://fr24api.flightradar24.com/docs/getting-started
- Flightradar24 live endpoints overview: https://fr24api.flightradar24.com/docs/endpoints/overview
- Flightradar24 API FAQ: https://fr24api.flightradar24.com/docs/faq

## Architecture slots (no secrets or fake data)
1. `TrainStatusProvider`: official TTMS integration only after written Railway approval; meanwhile parse user-pasted SMS reply and label it user-provided with received-at time.
2. `BusInventoryProvider`: Arohi adapter after approved sandbox; keep seat inventory, booking lock, ticket confirmation and GPS as separate capabilities.
3. `BusLocationProvider`: adapter for each operator/fleet GPS source only after signed data permission and documented freshness/coverage.
4. `AirportFidsProvider`: official airport board links or an authorized feed; identify airport coverage and update timestamp.
5. `FlightPositionProvider`: server-side Flightradar24 adapter after plan/license/key; never expose API key in frontend.
6. Common status envelope: `provider`, `dataType`, `observedAt`, `fetchedAt`, `latencySeconds`, `coverage`, `confidence`, `staleAfterSeconds`, `status`. Never substitute timetable estimates for GPS or live inventory.

## Train completion backlog (prioritized)
- [ ] Refresh master train catalogue from an attributable current source; record retrieval time, source revision and checksum.
- [ ] Reconcile train numbers/names and direction pairs against current Bangladesh Railway e-ticket details.
- [ ] Complete ordered station stops and scheduled arrival/departure times; retain partial records as partial, never infer missing stops.
- [ ] Validate station IDs, Bangla/English aliases, district/division and geographic coordinates against authoritative sources.
- [ ] Distinguish boarding stops, pass-through stations, terminals and non-operating stations.
- [ ] Revalidate weekly off-days and date-based running calendar.
- [ ] Cross-check recently added/changed trains including Drutojan Express 757/758; retain third-party provenance until official corroboration.
- [ ] Expand route-search tests: reverse direction, intermediate station, same station, aliases, off-day, date boundaries, no-service and ambiguous route.
- [ ] Expand TTMS reply parser tests for both languages, number mismatch, stale messages, delay formats, malformed replies and unsupported carriers.
- [ ] Community GPS: stronger rate limiting, report deduplication, route/geofence plausibility checks, anti-spoof signals, consent records and clear expiry.
- [ ] Add source/checked-on/freshness badges to every train record and a stale-data warning.
- [ ] Do not enable old coach/seat placeholders or stale seat snapshots as current inventory.

## Release gates
- No production API keys in repository or client bundle.
- No live label without a live provider response and timestamp.
- Every timetable/route claim has provenance and checked date.
- API failures render an explicit unavailable/stale state, never sample data.
- Partner integrations require approval and sandbox-to-production sign-off.
