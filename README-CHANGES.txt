Swaasa homepage update

This package contains the homepage updates and earlier FAQ, category image, booking entry, hero, review, and studio changes.

Latest reel and category refresh:
- Selected reels are larger and more prominent when brought into focus; the carousel remains compact between selections on desktop and mobile.
- Reception Looks uses a realistic champagne-and-rose boutique photograph.
- Bridesmaids uses a candid photograph of two friends in sage and lilac at a Kerala wedding courtyard.
- Other occasions now uses a dusty-rose luxury salwar suit photograph, inspired by the supplied reference and shown on a different model.
- Bridal Lehengas keeps its original outfit and pose with a warm boutique background; Sangeet & Mehendi keeps its original outfit and dance pose with a festive courtyard background.
- Category image URLs are retained.

Latest category style update:
- The five categories use circular image portraits, warm neutral backdrops, uppercase serif labels, and italic captions.
- On smaller screens the categories remain in a swipeable horizontal row.

Other included homepage changes:
- The homepage hero uses the generated luxury bridal campaign image with a mobile crop that keeps the bride in view.
- The hero’s “Track your booking” link scrolls directly to the section headed “ALREADY BOOKED?”.
- The studio feature uses the supplied boutique photo and the steps “Share your occasion”, “Choose a visit date”, and “Try a few looks”.
- Homepage order is Plan a visit, Track your booking, Google reviews, FAQs, then Visit our studio.
- The FAQ panel is compact and sits above the studio address section.
- The visit request form follows the supplied desktop and mobile layouts.
- The original saved Google review cards are restored; live Places reviews are appended when configured.
- Admin settings can manage homepage FAQs and category images. Five generated category images and settings support are included.
- Supabase migrations v35 and v36 were applied previously; v37 is included to refresh alt text for the bundled category photos.

Customer Stories update:
- Added a Customer Stories page, linked from the homepage navigation, Google reviews section, and footer.
- Added owner settings to add, edit, publish, reorder, and delete reviews, manage multiple photos per review, and create entries for the photos-only gallery.
- Review photos can be swiped on touch screens and navigated with arrows/dots; the separate gallery contains photos only.
- Added stories for Ashli Elizabath Chacko, Littu Mol, Rohini Devi R, Malavika, Aswathy S Nair, Varadha A, and Pratheeksha G P. Reshma Gopi has separate reception and wedding stories. Multiple photos stay grouped with their matching review.
- Removed visible Instagram carousel-arrow overlays from the supplied Reshma and Pratheeksha photographs before adding them to the site.
- Added Supabase migration v38 for owner-managed story content and the public customer-story image bucket. Apply it before deploying the site changes.

Customer Stories gallery update:
- The celebrations strip loops continuously from right to left using a measured, seamless loop, fades softly at the left and right edges, pauses on hover or while a photo is open, and resumes after the pointer leaves. It remains manually swipeable; reduced-motion preferences disable automatic movement.
- Hovering a photo enlarges its card slightly. Clicking opens a full-size lightbox that can be closed with Escape, the close button, or the backdrop.
- Review-card photos no longer repeat in the photo galleries. Admin has separate review and photo-only sections; unnamed sets feed the strip, while sets with the same customer/group name merge into swipeable albums below it.
- Photo-only uploads no longer require hand-written image descriptions to save; a useful default description is stored automatically. Use “Add photo set” in the Photo-only galleries section, then “Save photo set” to publish it. Photos attached to a review card stay with that card and are not duplicated in the gallery.
- In photo-only sets, each photo has a “Dress / outfit description” field. The description is used as the caption when a visitor opens that photo; no database migration is needed.
- New entries start at the top. Admin supports drag or up/down controls to reorder stories and photo sets, and up/down controls to reorder photos inside each set. Save the story or photo set to publish its photo order. Review cards and albums use a wider responsive grid that fits up to four cards per row on wide screens and adapts down to mobile.
- This update reuses the existing v38 Customer Stories table and needs no additional database migration.
- The empty Celebration albums section is hidden; it appears only when named photo albums have been added.
- Customer Stories is explicitly allowed through the public-page access list, and its link stays visible in the mobile homepage navigation.
- Requests for the homepage hero, studio, category, and bundled customer-story images are allowed through the public-image middleware rules. Dress inventory and return-inspection photos remain staff-only.

Editable homepage caption:
- Home Images settings now includes an editor for the line beneath “Find your look”. Save an empty caption to hide the line; the existing wording remains the default until the database migration is applied.
- Added Supabase migration v39 for public caption reading and owner-only updates. Apply it before deploying this version or saving the caption in admin.

Replace the matching files in the existing Swaasa site project. The source has not been deployed to Vercel.

Homepage Google reviews and curated lookbook:
- Admin > Settings > Google Reviews manages the seven existing featured reviews and supports adding, editing, publishing, reordering, and deleting review cards.
- Admin > Settings > Curated Lookbook manages separate portrait photos and dress descriptions; newest additions appear first, with drag and arrow controls for a saved custom order.
- “Loved by our brides” uses the original small uppercase styling, with the Customer Stories link at the panel’s upper right. Lookbook photos appear before the review cards in a warm cream strip with portrait crops, quiet captions, soft edge fades, and a right-to-left loop. It pauses on hover, keyboard focus, and photo tap; reduced-motion settings disable automatic movement. Selecting a photo opens a larger viewer with swipe, arrow-key, and on-screen arrow navigation. The “What customers say on Google” heading is removed, the photo-to-review gap is tighter, and the review arrows sit at the bottom beside the Google link.
- The lookbook stays hidden until its first photo is published. Lookbook photos are managed separately from customer review-card photos.
- Supabase migration v41 is included in this package and has been applied to the connected project. The source package itself has not been deployed to Vercel.
- Public homepage content now uses a cookie-free anonymous Supabase client and renders per request, so guest and owner views match and admin edits appear without a rebuild. This also avoids Next.js static-render errors caused by calling cookies() during prerendering.
- Homepage Settings > Curated Lookbook includes its own auto-scroll duration control. Customer Stories Settings > Photo-only galleries includes a separate duration control for “A gallery of celebrations”; changing one does not affect the other. Longer loop durations move more slowly.
- Supabase migration v42 adds the two public-readable, owner-editable speed settings. Apply it before saving scroll speeds in admin. The homepage lookbook defaults to a 72-second loop and the Customer Stories gallery to 64 seconds.
