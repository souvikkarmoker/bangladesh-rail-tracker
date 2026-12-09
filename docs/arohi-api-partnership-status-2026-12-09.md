# Arohi API partnership application status — 2026-12-09

## Verified findings

- JATRAONE's earlier applications to `support@arohi.co` and `partnership@arohi.co` were rejected by mail servers with SMTP 550 5.1.1 (mailbox does not exist). They must not be treated as delivered.
- Arohi's current `arohi.com.bd` partnership page advertises an OTA/API integration track with REST APIs for coach schedules, seat maps and bookings, plus webhooks for trip updates and cancellations. It describes sandbox credentials as part of onboarding.
- The live partnership page currently displays `+8809638012777`. A separately indexed slash-variant page has displayed `+8809638012888`; confirm the correct partnership contact before calling or submitting.
- The visible “Become a Partner” route was inspected, but the fetched page exposed only the site footer and no usable application fields. No application was submitted.
- The older `arohi.co` email addresses are not to be retried after the confirmed bounces.

## JATRAONE integration gates

1. Confirm the correct Arohi partnership contact and JATRAONE applicant phone number.
2. Submit an OTA/API partnership inquiry (not a fleet-operator application).
3. Obtain written approval, developer documentation and sandbox credentials.
4. Test schedules, seat maps, booking locks, booking confirmation and cancellation webhooks in sandbox.
5. Review commercial terms and obtain explicit owner approval before accepting any paid commitment.
6. Obtain production approval before enabling live inventory in JATRAONE.

## Important capability boundary

Arohi's advertised API is for bus inventory and booking workflows. It does not, by itself, establish live bus GPS/vehicle-location access. JATRAONE must keep bus inventory and bus GPS as separate providers and must not label inventory updates as live vehicle tracking.

## Current status

**Not submitted / awaiting contact verification.** No API key, sandbox access, partnership approval or live bus feed has been received. No credentials are stored in the repository.
