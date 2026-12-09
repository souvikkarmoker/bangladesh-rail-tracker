# JATRAONE bus provider integration contract

Status: preparation only — no Arohi approval, sandbox credentials, or production access.
Checked: 2026-12-09

## Scope

Keep bus inventory and vehicle location as separate provider capabilities.

### BusInventoryProvider

The eventual server-side adapter may expose these normalized operations, only after Arohi supplies its official API documentation:

- searchTrips(origin, destination, travelDate)
- getSeatMap(tripId)
- createSeatHold(tripId, seatIds, passengerContext)
- confirmBooking(holdId, paymentReference, passengerContext)
- cancelBooking(bookingId)
- releaseSeatHold(holdId)
- verifyWebhook(headers, rawBody)

Do not implement guessed URLs, HTTP methods, request fields, response fields, signing algorithms, or authentication headers. Map the real API contract only from the approved sandbox documentation.

### BusLocationProvider

This is a different adapter. It requires a participating bus operator's GPS feed and written data permission. Arohi inventory or booking events must never be interpreted as vehicle coordinates.

## Normalized response envelope

Every provider response shown to users must carry:

- provider
- dataType (trip-inventory, seat-map, booking, vehicle-position)
- observedAt (provider event time, when supplied)
- fetchedAt (JATRAONE server fetch time)
- coverage
- confidence
- staleAfterSeconds
- status (live, stale, unavailable, pending, failed)

Never display a live badge unless the provider returned a valid response and its timestamp is within the configured freshness window.

## Booking safety

1. Recheck seat availability immediately before creating a hold.
2. Respect the provider's hold expiry; never promise a seat beyond it.
3. Confirm only after the provider confirms payment/booking according to its documented workflow.
4. Make webhook handling idempotent using the provider event ID or a documented equivalent.
5. Verify webhook authenticity against the official documented signature scheme.
6. Never store card numbers, CVVs, PINs, or payment credentials.
7. Show provider cancellation and refund rules before confirmation.
8. Log state transitions without exposing passenger secrets.

## Server-side secrets

After written approval, store credentials only as Cloudflare Worker secrets (or the hosting platform's server-side secret store), never in Git, static JSON, browser JavaScript, build-time public variables, or client responses.

Suggested secret names, pending provider confirmation:
- AROHI_API_BASE_URL
- AROHI_API_KEY
- AROHI_WEBHOOK_SECRET

These names are placeholders, not confirmed Arohi configuration requirements.

## Sandbox acceptance tests

- Valid and invalid route/date searches
- Empty inventory and provider timeout
- Seat map consistency and unavailable seats
- Concurrent hold attempts for the same seat
- Hold expiry and release
- Duplicate booking submission / idempotency
- Payment pending, success, failure and mismatch
- Booking confirmation webhook
- Trip update and cancellation webhook
- Invalid webhook signature and replay
- Provider rate limit and 5xx handling
- Stale response and recovery
- Credential missing/rotated without leaking secrets

## Release gates

- Written OTA approval and commercial terms reviewed
- Official sandbox documentation and credentials received
- Sandbox tests passed and evidence recorded
- Webhook endpoint verified with provider
- Production access explicitly granted
- Monitoring, rate limits, retry policy and incident handling configured
- User-facing terms, cancellation and refund disclosures reviewed

Until all required gates pass, bus booking remains unavailable and the UI must say so plainly. No sample inventory or fabricated GPS may be used as fallback.

## Provider status

Arohi's public partnership page advertises REST APIs for coach schedules, seat maps and booking locks, plus webhook notifications. It describes sandbox credentials as part of onboarding. This public marketing information is not an API specification and is not permission to connect.

Current JATRAONE status: partnership application draft prepared; submission and approval are pending confirmed applicant contact details and provider response.
