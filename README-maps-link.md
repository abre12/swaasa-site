# Plan a visit opens the boutique's Google Maps listing (30 Nov 2026)

Every "Plan a visit" link now opens the SWAASA Wedding Rentals listing you supplied, in a new tab. No database change.

## What changed
- `lib/site.ts`: `MAPS_PLACE_URL` is now your listing link. The old `MAPS_DIRECTIONS_URL` (a search for bare coordinates, which Google could match to a neighbouring place) and `MAPS_PIN_URL` are removed. The map link in the Google structured data (`hasMap`) uses the listing too. The coordinates are still kept for the `geo` data.
- `app/page.tsx`: all five "Plan a visit" links (top bar, hero, "Find your look" heading, studio section, phone bottom bar) and the "Get directions" button use the listing. This file also keeps the earlier tile image-size fix from swaasa-site-update.zip.
- `components/GuidePage.tsx`, `app/journal/page.tsx`, `app/customer-stories/page.tsx`: their "Plan a visit" links used to go to the home page's studio section; they now open the listing. `GuidePage.tsx` and `app/bridal-lehenga-rental-trivandrum/page.tsx` "Get directions" links use it too.
- Tests: `tests/seo.test.ts` now checks that every "Plan a visit" link on the home page contains the listing's place ID, that no coordinate-only `destination=` link is left, and that `hasMap` is the listing. `tests/guide-pages.test.ts` checks the guide page the same way. (Both files also keep the earlier test fixes from swaasa-site-update.zip.)

## Left as it was
- "Get directions or request a call-back" at the bottom of each journal article still goes to the home page's studio section (the "Call me back" button is there).
- The Google reviews links ("See all reviews on Google") use the reviews listing, which already has the same place ID.
- `GuidePage.tsx` still says "Plan a visit and we will call you to fix a time" above the button. Since the button now opens Maps, you may want to reword it (for example "Call or message us and we will fix a time").

I could not run the tests or a build here (no network), so the first GitHub Checks run is the real test.
