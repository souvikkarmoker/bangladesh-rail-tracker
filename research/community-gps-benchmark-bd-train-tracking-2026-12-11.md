# Community GPS tracking benchmark — BD Train Tracking (2026-12-11)

## Public product facts checked

Google Play listing for `com.gatishil.bdtrainguide` describes BD Train Tracking as a community-powered app. It explicitly says real-time train location is available only when a passenger on that train actively shares their location. Its listed features include:
- Passenger opt-in location sharing ("I'm Inside Train").
- Crowdsourced train position and journey progress.
- Search by train name, number or station, with schedules and route details.
- Station view for arrivals/departures.
- User-reported speed and estimated journey progress.

Google Play listing:
https://play.google.com/store/apps/details?id=com.gatishil.bdtrainguide

The app is described as independent and not affiliated with Bangladesh Railway. Its live-status description says user-reported data may be cross-checked against official railway information.

## Privacy / location-sharing details from the developer's public policy

The Bengali privacy policy says precise location is collected with permission when a passenger voluntarily starts sharing from a train. Position, speed and accuracy are sent periodically and used to show the train's live position to other passengers. Sharing can be stopped at any time; the app indicates when background sharing is active.

The policy also describes Firebase authentication/analytics/crash reporting, ads, and other app services. These are observations about that product's published policy, not requirements for JATRAONE.

Policy:
https://gatishil.com/privacy-policy-bn

## Product lessons for JATRAONE

Implement the same general capability independently; do not copy or scrape the competitor's private API, database, app traffic, or user locations.

Recommended flow:
1. User selects a train/run and taps **Share my train location**.
2. Explain exactly what is shared, with whom, sampling frequency, battery impact, and retention before requesting location permission.
3. Require an explicit start action; show a persistent active-sharing indicator and a one-tap stop action.
4. Send timestamped GPS fixes with accuracy and speed; reject stale, implausible, off-route, and low-accuracy samples.
5. Associate samples with a train run only after the user confirms the train and direction; avoid silently inferring the train from GPS alone.
6. Display provenance and freshness: **Passenger GPS · updated X min ago**. If there is no current contributor, show **No live passenger signal** rather than a fabricated live marker.
7. Keep schedule-based progress, passenger GPS, station reports, and official notices as separate evidence types.
8. Retain raw location for a short, clearly disclosed period; aggregate route performance separately without exposing passenger identity.
9. Add anti-abuse controls: authenticated sessions or device attestation, rate limits, duplicate-device detection, anomaly scoring, and moderator review.
10. Provide account/data deletion and a clear privacy policy before public launch.

## Proposed JATRAONE MVP scope

- Passenger opt-in GPS sharing.
- Live map with last-update age and accuracy radius.
- Train/run selector with direction confirmation.
- Next-station estimate based on the verified route geometry, labelled as an estimate.
- Share-stop control and visible active-sharing status.
- Backend expiry for stale signals; stale positions must disappear or be visibly marked.
- Admin dashboard for suspicious reports and coverage.
- No rewards/points in the first release; add only after fraud prevention and operating costs are understood.

## Data model (conceptual; not implemented)

- `train_runs`: train number, service date, direction, planned route ID.
- `location_sessions`: opaque session ID, selected run, start/end, consent version.
- `location_samples`: session ID, lat/lon, accuracy, speed, heading, captured_at, received_at.
- `live_train_state`: run ID, latest accepted position, freshness, confidence, contributor count band.
- `station_reports`: station ID, report type, timestamp, optional evidence.

Never publish passenger account IDs, phone numbers, raw device identifiers, or individual trip history on the public map.

## Important limitation

This benchmark does not establish access to BD Train Tracking's internal API or its user data. No competitor API has been accessed, no location has been copied, and no JATRAONE code or deployment has been changed in this research step.

## Sources

- Google Play listing:
  https://play.google.com/store/apps/details?id=com.gatishil.bdtrainguide
- Developer Bengali privacy policy:
  https://gatishil.com/privacy-policy-bn
- Developer support page:
  https://gatishil.com/support
