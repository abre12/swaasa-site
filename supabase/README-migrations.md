# Database scripts: what to run, and in which order (OP-2)

This list was checked by applying every script below, in this order, to an empty test database. The result is `schema-current.sql`.

## Which situation are you in?

| Situation | What to run |
| --- | --- |
| **Your live database today** (already has bookings) | Only the migrations it has not had yet. Apply **v26**, **v27** and **v28** as required by that release, **v29** when using its delivery chart, **v30** after deploying the signed-image website, **v31** before or after deploying the public booking tracker, **v32** (any time) so the tracker shows real preparation progress, **v33** for website enquiries, **v34** for reminder monitoring, **v35** for owner-managed FAQs, **v36** for homepage category images, **v37** for refreshed homepage image descriptions, **v38** for Customer Stories, **v39** for the editable homepage caption, **v40** for public Customer Stories reads, **v41** for homepage review and lookbook settings, **v42** for separate homepage and Customer Stories gallery scroll speeds, and **v43** for the owner-controlled homepage Journal visibility switch. Never run `schema-current.sql` on it. |
| **A new project** (staging copy, rebuild) | Run `schema-current.sql` once, apply the storage policies in **v30**, **v36**, and **v38**, then create the owner. |

## The full order (for the record)

| # | File | What it does | Notes |
| --- | --- | --- | --- |
| 1 | `schema.sql` | The first database: tables, the double-booking rule, access rules, dress-photo bucket | Old: it still contains the tables and functions that v22 later removes |
| 2 | `update-busy-function.sql` | Lets the page tell "inside the cleaning gap" from "booked" | Superseded by the next file |
| 3 | `update-staff-booking.sql` | Staff bookings and the cleaning-gap override | **Do not run after `schema.sql` on a fresh database** (it fails with "already exists"). It was only for databases that were built before it. |
| 4 | `migration-v2.sql` | Roles (owner / manager / preparation), keeps all existing data | Bookings can now be read only by owner and manager |
| 5 to 9 | `migration-v3.sql` ... `migration-v9.sql` | Payments, cash counter, deposit use, finance | |
| 10 | `migration-v10.sql` | Return inspections, cleaning queue, alterations, notifications | |
| 11 | `migration-v11.sql` | Alteration queue fills itself from bookings | |
| 12 | `migration-v12.sql` | Alteration checklist and measurements | |
| 13 | `migration-v13.sql` | Damaged queue in Alterations | |
| 14 | `migration-v13b.sql` | Booking wizard fields, atomic payment capture | Renamed from `migrationcpt-v13b.sql`; the content is unchanged. Run it right after v13. |
| 15 | `migration-v13c.sql` | Event type/date in the booking details view | Renamed from `migrationcpt-v13c.sql`; the content is unchanged. Run it right after v13b. |
| 16 | `migration-v14.sql` | Booking flow overhaul | |
| 17 | `migration-v15.sql` | Owner approvals in the bell | |
| 18 | `migration-v16-performance.sql` | Speed (indexes) | |
| 19 | `migration-v17-readiness-return-delivery.sql` | Readiness model, atomic return, delivery guard | |
| 20 | `migration-v18-cancellation-policy.sql` | Cancellation policy | |
| 21 | `migration-v19-alteration-gap.sql` | No alteration on a dress that is out | |
| 22 | `migration-v20-controls.sql` | Stage-two controls (approvals, photos, events) | |
| 23 | `migration-v21-medium-items.sql` | Medium-priority items | |
| 24 | `migration-v25-phase1.sql` | Phase 1 part 1 (additive) | Website v25 is deployed after this |
| 25 | `migration-v22-cleanup.sql` | Drops objects nothing uses (old public booking, try-on) | Runs after the new website is live. It sits after v25 in time even though its number is lower. |
| 26 | `migration-v25b-lockdown.sql` | Phase 1 lock-down | After testing |
| 27 | `migration-v26-phase2-batchA.sql` | Phase 2 batch A part 1 (additive) | Before deploying the batch A website |
| 28 | `migration-v26b-lockdown.sql` | Phase 2 batch A lock-down | After testing batch A |
| 29 | `migration-v27-phase2-customers-nearmiss.sql` | Customers table, delivery confidence log | Before deploying the Phase 2 website (additive) |
| 30 | `migration-v28-phase3.sql` | Handover notes, missed enquiries, dress costs, day close, scorecard and leakage, receipt settings, one money symbol; removes the unused `admin_notifications` | Before deploying the Phase 3 website |
| 31 | `migration-v29-staff-deliveries.sql` | Actual deliveries per staff member for the Team Momentum chart | Optional website feature; safe to run before or after the matching website |
| 32 | `migration-v30-private-dress-images.sql` | Makes the dress-image bucket private and limits image reads to active staff | Deploy the signed-image website first; after applying, purge the Storage CDN cache for `dress-images` if your plan supports it |
| 33 | `migration-v31-customer-booking-tracking.sql` | Adds a server-only customer status lookup, limited to 20 attempts per IP in 15 minutes | Matches the booking ID and last 10 phone digits; returns status and dates only. Old hashed rate-limit records are cleared after 30 days. |
| 34 | `migration-v32-tracker-derived-prep.sql` | The customer booking tracker works out "alterations in progress", "final preparation" and "ready" from the live records | Replaces the v31 function in place (same name and result), so it can go before or after the website change. "Ready" shows only within 3 days of delivery; the number is `v_ready_window_days` in the file. |
| 35 | `migration-v33-leads.sql` | Saves website enquiries in a `leads` table with a status; database-backed limiter (4 an hour per visitor, 3 a day per phone); Telegram throttled instead of a global cap | Additive; safe before or after the matching website |
| 36 | `migration-v34-reminder-runs.sql` | A log of every scheduled reminder, used by the daily watchdog to spot a missed one | Additive; only the server key can read or write it |
| 37 | `migration-v35-homepage-faqs.sql` | Adds owner-managed questions and answers shared by the homepage and FAQ page | Additive; public can read, active owner can add, edit and remove |
| 38 | `migration-v36-homepage-category-images.sql` | Adds editable homepage category cards and a public image bucket with owner-only uploads | Additive; apply before using homepage image management |
| 39 | `migration-v37-homepage-category-photo-alt.sql` | Refreshes image descriptions for the bundled homepage category photos | Additive |
| 40 | `migration-v38-customer-stories.sql` | Adds editable customer stories, multi-photo swipeable reviews, a photo-only gallery, and owner-managed image uploads | Additive; apply before using Customer Stories settings |
| 41 | `migration-v39-homepage-look-caption.sql` | Adds the owner-editable caption under the homepage category images | Additive; apply before editing the caption in Home Images settings |
| 42 | `migration-v40-customer-stories-anon-read.sql` | Separates anonymous public reads from owner-only draft reads so the public gallery can load without executing the admin-only `is_owner()` function | Additive policy repair; public visitors can read published rows and owners retain unpublished access |
| 43 | `migration-v41-home-reviews-lookbook.sql` | Adds owner-managed Google review cards and the newest-first curated homepage lookbook, with captions and reorder controls | Additive; public visitors can read published entries and only the active owner can manage them |
| 44 | `migration-v42-gallery-scroll-speeds.sql` | Adds independent loop-duration settings for the homepage lookbook and Customer Stories celebrations gallery | Additive; visitors can read the two speeds and only the active owner can update them |
| 45 | `migration-v43-journal-homepage-visibility.sql` | Adds the owner-controlled setting to show or hide the Journal preview on the public homepage | Additive; reuses the public-read and owner-update policies on `site_home_content`; the `/journal` page remains public |
| 46 | `migration-v44-journal-post-management.sql` | Adds owner-managed Journal posts and a public cover-image bucket with owner-only uploads | Additive; apply before editing or adding posts in Admin > Settings > Journal |

There are no v23 or v24 files; those numbers were used for website-only versions.

The v30 migration changes the existing bucket visibility without moving or deleting objects. Older public URLs may have been cached by the Storage CDN; purge the `dress-images` bucket cache after running v30 when that feature is available in the Supabase project.

## Rules going forward
- Every new migration gets the next number and is added to this table **and to `migration-order.txt`** in the same change.
- Then regenerate the single file: `PGHOST=... PGUSER=... bash supabase/tests/regenerate-schema.sh` (needs Postgres tools and python3). Commit the new `schema-current.sql`.
- `bash supabase/tests/run.sh` (also run automatically on every pull request) fails if the migrations and `schema-current.sql` disagree, or if a money, approval, customer or permission rule stops working. Add a check to `supabase/tests/001_core.sql` for any new rule of that kind.
- Test a new migration on the staging project first (`docs/STAGING.md`, `docs/RELEASE.md`). `staging-sample-data.sql` gives it made-up data.
