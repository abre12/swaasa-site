# "Plan a visit" opens Google Maps directions to the boutique (30 Nov 2026)

Every "Plan a visit" and "Get directions" link now opens Google Maps directions to the SWAASA Wedding Rentals listing you supplied, starting from the visitor's current location. No database change.

## Why the first version did not give directions
The first version of this fix linked to the listing page itself, which shows the place but does not start a route. The link is now a directions link:
`https://www.google.com/maps/dir/?api=1&destination=SWAASA+Wedding+Rentals&destination_place_id=ChIJiXZjoj27BTsRTVZjZXHrY9M`
- It has no starting point, so Google Maps starts from the visitor's current location (on a phone, Maps asks to use the device location; on a computer the browser may ask).
- The place ID is your listing's ID (`0x3b05bb3da2637689:0xd363eb716563564d` in your link, converted to Google's standard form), so the destination is your listing, not whatever is nearest to a coordinate.
- The old links used a bare latitude/longitude destination, which Google can match to a neighbouring place.

## What changed
- `lib/site.ts`: new `MAPS_DIRECTIONS_URL` (above). `MAPS_PLACE_URL` is your listing link and is now used only for the map link in the search-engine data (`hasMap`). The old coordinate-based directions and pin links are removed.
- `app/page.tsx`: all five "Plan a visit" links (top bar, hero, "Find your look" heading, studio section, phone bottom bar) and "Get directions" use the directions link. This file also keeps the earlier tile image-size fix from swaasa-site-update.zip.
- `components/GuidePage.tsx`, `app/journal/page.tsx`, `app/customer-stories/page.tsx`: their "Plan a visit" links used to go to the home page's studio section; they now open directions. The guide pages' "Get directions" links do too.
- Tests: `tests/seo.test.ts` checks that every "Plan a visit" link on the home page is a directions link with the place ID and no starting point, and that no coordinate-only link is left. `tests/guide-pages.test.ts` checks the guide page. (Both files also keep the earlier test fixes from swaasa-site-update.zip.)

## Left as it was
- "Get directions or request a call-back" at the bottom of each journal article still goes to the home page's studio section (the "Call me back" button is there).
- The Google reviews links use the reviews listing, which already has the same place ID.
- `GuidePage.tsx` still says "Plan a visit and we will call you to fix a time" above the button. The button now opens Maps, so you may want to reword it (for example "Call or message us and we will fix a time").

I could not run the tests or a build here (no network), and I could not open Google Maps to try the link. Please tap "Plan a visit" on your phone after it is live and confirm that the route starts from where you are.
