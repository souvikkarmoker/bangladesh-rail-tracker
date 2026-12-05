# BD Train Tracker — Search Visibility & Adoption Plan

Audit date: 2026-12-05
Live site: https://bangladesh-rail-tracker.pages.dev/

## Current live audit
- Homepage returns HTTP 200.
- Bengali title, meta description, canonical URL, robots index/follow and Open Graph title/description are present.
- robots.txt points to sitemap.xml.
- sitemap.xml currently lists only the homepage.
- The homepage clearly discloses that rail.bd is a third-party schedule data source, community GPS is not official Railway GPS, and route snapshots are partial/dated.
- The live crawler snapshot displayed a map tile loading error; verify in a real browser/device before treating it as a confirmed user-facing outage.
- Reviews currently show no approved published entries.
- Referral area explicitly says the link is a preview and that rewards are not credited yet. Keep this disclosure until the authenticated referral backend and ledger are deployed.

## Highest-priority organic discovery work
1. Build crawlable, unique station detail pages (not just JavaScript-only modal content): Bengali and English names, aliases, district, station/halt classification, map coordinates with OSM attribution, source dates, routes/trains supported by dated sources, and clear unknown fields.
2. Build crawlable train detail pages with train number/name, route, dated schedule source, off-day only where sourced, and last-checked date. Never present dated snapshots as live or current without validation.
3. Build useful route pages for major origin/destination pairs only when reliable route data exists. Avoid thin or duplicated pages.
4. Expand sitemap.xml to include only canonical, HTTP-200, indexable pages. Add lastmod only when content materially changes. Submit sitemap in Google Search Console and Bing Webmaster Tools.
5. Add structured data only where page content supports it (WebSite, Organization, BreadcrumbList; FAQ only for visible FAQs). Do not mark up fake reviews, ratings, offers, live train positions or unsupported schedules.
6. Improve social sharing previews with a real branded Open Graph image and summary_large_image; keep page title and description unique and Bengali-first.
7. Add clear source, last-checked and correction-report UI to station/train pages. Publish methodology and data limitations prominently.
8. Add a lightweight feedback/report flow for station corrections with moderation and source URL required. Never publish unverified user claims as facts.
9. Improve performance: optimize images, defer map libraries until map section is opened, lazy-load nonessential widgets, avoid blocking render, test Core Web Vitals on mobile networks.
10. Add a PWA install help panel and test Android install, offline shell, update prompt and deep links.

## Fast, ethical audience growth
- Publish genuinely useful weekly posts: station guide, route explainers, train timetable update with date/source, safe GPS-sharing explainer, and product improvements.
- Use original screenshots or short screen recordings of actual working features. Do not claim official live GPS, guaranteed arrival predictions, cash rewards or complete station coverage.
- Share in relevant Bangladesh rail/travel communities only where promotion is allowed; answer questions helpfully rather than spamming links.
- Add share links to station/train pages, not only the homepage.
- Invite passengers to submit corrections with evidence; moderate before publishing.
- Ask real users for honest reviews after a journey; disclose moderation and do not fabricate ratings.
- Track Search Console queries, indexed pages, clicks, CTR, referral visits, PWA installs and returning users weekly.

## Launch gates
- No public “all stations verified” claim until reconciled with a current official station register.
- No public “live train tracking” claim for trains without a genuine, timestamped community GPS report; label community reports unverified.
- No reward/earnings promise until server-side accounts, referral attribution, ledger, anti-fraud and redemption rules are live.
- No invented train schedule, station status, GPS coordinate, ETA or passenger review.

## Success measures
- Indexable station pages and train pages with no duplicate/thin content.
- Search Console indexed pages, non-brand impressions, clicks and CTR.
- Mobile Core Web Vitals and page-load success.
- Number of sourced station corrections approved.
- GPS reports with consent and freshness, clearly separated from official feeds.
- Real user reviews and repeat PWA sessions.