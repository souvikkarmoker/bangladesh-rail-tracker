# JATRAONE flight-position integration contract

Status: engineering preparation only — no approved production subscription or API token.
Checked: 2026-12-09

## Verified provider capabilities

Flightradar24 documents:
- Live flight-position endpoints (light and full) with latitude, longitude, speed and altitude.
- Flight identifiers and, in the full response, aircraft/operator and origin/destination fields where available.
- A sandbox environment that returns static predefined data matching production response schemas.
- Bearer-token authentication and a required API version header.
- API subscriptions and credits are separate from consumer Flightradar24 subscriptions.
- API endpoint costs are credit-based; returned entities affect credit use.
- API does not currently expose scheduled flight times through its live-position endpoints.
- Provider data storage is restricted; follow the current API storage rules and delete data within the allowed retention window.

Official documentation:
- https://fr24api.flightradar24.com/docs/getting-started
- https://fr24api.flightradar24.com/docs/authentication
- https://fr24api.flightradar24.com/docs/endpoints/overview
- https://fr24api.flightradar24.com/docs/sandbox-environment
- https://fr24api.flightradar24.com/docs/faq

## Provider adapter

Implement only after a sandbox key and permission to use the API are available.

Suggested server-side adapter: FlightPositionProvider

Normalized operations:
- getLivePositions(bounds, optionalFilters)
- getPositionCount(bounds, optionalFilters)
- normalizePosition(providerRecord)
- reportProviderHealth()

Do not invent endpoints or filters. Confirm the exact live-position endpoint, query parameters, response schema, and plan entitlement against the account's current OpenAPI documentation before coding the HTTP client.

## Credential handling

Store the API token only as a server-side secret, for example:
- FR24_API_TOKEN

Never put it in:
- Git commits or repository files
- browser JavaScript or static JSON
- public build variables
- client-visible API responses
- logs, analytics events or error messages

Use the documented Bearer token authentication and API version header. Rotate/revoke exposed tokens immediately.

## Normalized position record

- provider: flightradar24
- dataType: aircraft-position
- flightId: provider flight identifier, when supplied
- flightNumber / callsign: only when returned
- latitude / longitude: only provider values
- altitude / speed / track: only when returned
- observedAt: provider position timestamp
- fetchedAt: JATRAONE server fetch time
- source: provider-reported source, when available
- confidence / coverage: documented provider metadata only; otherwise unknown
- status: live, stale, unavailable, failed

Never interpolate a missing position or use a scheduled route line as the aircraft's current location. Mark positions stale after a configurable freshness threshold. No aircraft found is a valid empty result, not an error and not a reason to invent aircraft.

## Bangladesh coverage and UX

- Query only a bounded region needed by the user; avoid global high-volume polling by default.
- Show last updated time and a clear stale/unavailable state.
- Do not promise complete coverage over Bangladesh; ADS-B reception and provider coverage can vary.
- Flight schedules and airport boards are separate datasets. Keep the official HSIA FIDS link for Dhaka as a separate source until an authorized machine-readable airport feed is verified.
- The FR24 FAQ says live endpoints show aircraft only after they are transmitting and detected by the network; schedule listings are not exposed as live-position results.

## Cost and rate safety

- No subscription, top-up, automated credit purchase or paid plan may be activated without explicit owner approval.
- Estimate credit consumption from the provider's current credit table before enabling polling.
- Use server-side caching only within provider storage rules.
- Poll adaptively; stop or slow polling when there are no active viewers or when credit/rate thresholds are reached.
- Add hard monthly credit and request limits; on limit, show unavailable rather than silently purchasing more.

## Sandbox acceptance tests

- Valid token and invalid token
- Sandbox schema parsing and static-data labelling
- Empty result
- Invalid bounds and filters
- Provider timeout, 4xx, 5xx and rate/credit exhaustion
- Missing or malformed coordinates
- Stale timestamps and clock skew
- Duplicate aircraft records
- API token absent or rotated
- Confirm token never appears in browser bundles, responses or logs
- Verify storage deletion and retention policy

Sandbox data must be visibly labelled TEST DATA and must never be presented as live aircraft.

## Release gates

1. Flight API account and sandbox token created by the owner.
2. Current API documentation and permitted use reviewed.
3. Sandbox integration and tests passed.
4. Bangladesh-region coverage and expected credit usage evaluated.
5. Owner explicitly approves any paid plan and spending limit.
6. Production token stored as a server-side secret.
7. Monitoring, retention deletion, rate limits and failure UX verified.

Current state: prior API inquiry email was sent; no provider approval, sandbox token, production token, paid plan or integration credentials have been confirmed. Do not label aircraft positions live until a valid production response and timestamp are received.
