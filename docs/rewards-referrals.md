# BD Train Tracker — Rewards & Referral System

Status: product/engineering specification. The frontend currently exposes a referral-link preview only; no points, cash, referral conversion, or redemption are credited until authenticated server-side APIs and a durable ledger are deployed.

## Product goals
- One account and reward wallet shared by the installable PWA and future Android application.
- Reward useful, verified contributions to railway data quality and voluntary train GPS coverage.
- Reward genuine invitations only after the invited person becomes an active, verified user.
- Keep all existing timetable, station, GPS, review, map and PWA features additive and intact.

## Proposed earning categories (rates are admin-configurable; not yet active)
1. Verified community GPS contribution: award only after server-side validation of consent, accuracy, time freshness, plausible movement and duplicate/spoof checks.
2. Railway data correction: award only after a moderator approves a sourced station, route, schedule or fare correction.
3. Passenger contribution: useful report/review may qualify after moderation; no reward for spam, copied content or unverified claims.
4. Referral: inviter receives a configurable bonus only when the invitee completes account verification and a qualifying first action. Invitee may receive a welcome bonus under the same published rules.
5. Leaderboard: rank by net approved points, not raw submissions. Show weekly/monthly windows and moderation state.

## Referral qualification
- Generate referral codes on the authenticated server, not only in the browser.
- Persist inviter_id, invitee_id, created_at, attribution source and qualification status.
- One invitee can be attributed to only one inviter; define an attribution window before launch.
- Do not credit a referral for a click or install alone. Require verified account plus a qualifying action.
- Block self-referrals, duplicate devices/accounts, disposable or abusive patterns, repeated IP/device clusters, and invite loops. Use risk scoring and manual review rather than automatic irreversible forfeiture.
- Provide an appeal/review path for held or reversed credits.
- Never ask users to share passwords, OTPs, or private contact lists.

## Wallet and ledger
Use an append-only ledger; never store only a mutable balance.
Suggested tables:
- users(id, auth_provider, created_at, status)
- referral_codes(code, owner_user_id, created_at, status)
- referrals(id, inviter_user_id, invitee_user_id, code, attributed_at, qualified_at, status, risk_flags)
- reward_rules(id, event_type, points, effective_from, effective_to, active, config_json)
- reward_events(id, user_id, event_type, source_id, points, status, reason, created_at, reviewed_by)
- wallet_entries(id, user_id, reward_event_id, delta_points, entry_type, created_at)
- redemptions(id, user_id, points, reward_type, status, requested_at, reviewed_at, payout_reference)
- moderation_cases(id, subject_type, subject_id, reason, status, reviewer_id, created_at)

Ledger entries must be idempotent and auditable. Balance = sum of posted wallet entries. Pending, approved, rejected, reversed and redeemed states must be distinct.

## API contract (to implement in the authenticated Worker/backend)
- GET /api/me — authenticated profile and wallet summary
- GET /api/rewards/rules — currently published earning rules
- GET /api/rewards/ledger — paginated wallet ledger
- POST /api/referrals/code — create or retrieve the signed-in user's code
- GET /api/referrals/summary — clicks, attributed signups, qualified referrals and held referrals
- POST /api/referrals/attribute — validate and attach an invite code during signup (server-side)
- POST /api/rewards/contributions — submit a contribution reference for review; never accept client-supplied points
- POST /api/rewards/redeem — request redemption subject to published eligibility and admin approval
- GET /api/leaderboard?period=weekly|monthly — public display name and net approved points only

Every write endpoint needs authentication, rate limiting, CSRF/origin protections where applicable, schema validation, idempotency keys, audit logs and abuse monitoring. Client must never choose points, balance, inviter identity or approval status.

## Redemption and monetization
Start with non-cash perks (profile badges, partner coupons, data bundles or railway-travel related offers) only after partners and inventory are confirmed. Cash/bKash/Nagad payouts require a published conversion rate, minimum threshold, KYC/age and tax/legal review, payment provider integration, fraud checks, receipts and dispute handling. Do not advertise cash earnings before this exists.

## Privacy and safety
- GPS sharing is always opt-in and clearly stoppable.
- Collect the minimum location precision and retention needed; explain purpose, retention and visibility before consent.
- Never award points for continuous tracking without explicit consent.
- Public leaderboards use display names; never expose phone, email, precise location or journey history.
- Define age eligibility, guardian requirements, account deletion and reward forfeiture rules with Bangladesh legal review.
- Publish complete Terms, Privacy Policy, Community Guidelines, reward rates, caps, expiry, redemption and appeal process before activation.

## PWA and Android
The current site is an installable PWA (manifest + service worker + install prompt). Use the same HTTPS backend and identity provider for PWA and a future Android app. A native Android package/Play Store release is a separate deliverable and is not created by a PWA deploy.

## Launch checklist
- [ ] Choose identity provider and durable database.
- [ ] Deploy authenticated Worker endpoints and append-only wallet ledger.
- [ ] Configure admin-editable earning rules and caps.
- [ ] Add referral qualification and anti-abuse checks.
- [ ] Build wallet history, referral analytics, leaderboard and moderation console.
- [ ] Publish terms/privacy and test deletion/appeal/redemption.
- [ ] Run staging fraud tests before enabling real rewards.
