# Swaasa site update: lighter pages, reproducible builds, green checks (30 Nov 2026)

## Upload order (important)
1. Unzip, then upload everything in this folder to GitHub, keeping the folder structure (same paths as your repo).
2. On GitHub, delete the five old PNG files listed in `DELETE-ON-GITHUB.txt` (a zip upload cannot delete files).
3. Go to Actions > "Refresh lockfile" > Run workflow (branch: main). It rebuilds `package-lock.json` (this adds Sentry) and commits it.
   Without this step the "Checks" workflow fails at `npm ci`, because the `|| npm install` fallback is now removed, as you asked.
4. Re-run "Checks". The Vercel deploy is not affected by any of this.

## What changed

### 1. Lighter pages for mobile data
- Category tiles: 5 PNGs, 5.43 MB in total, are now 320px WebP, 114 KB in total (shown as ~156px circles, so sharp on 2x screens).
- The journal articles reused those same pictures, so they now use 640px WebP copies (`*-640.webp`, 332 KB in total) and look the same as before.
- Videos re-encoded (two-pass H.264, faststart). Audio kept on the reels (mono, 40 kbps); the hero video has no audio, as before.

| File | Before | After |
|---|---|---|
| public/hero.mp4 | 4.71 MB | 1.47 MB |
| public/reels/reel-1.mp4 | 4.50 MB | 1.47 MB |
| public/reels/reel-2.mp4 | 3.30 MB | 1.46 MB |
| public/reels/reel-3.mp4 | 4.48 MB | 1.49 MB |
| public/reels/reel-4.mp4 | 2.31 MB | 1.47 MB |
| public/reels/reel-5.mp4 | 2.42 MB | 1.46 MB |
| public/reels/reel-6.mp4 | 2.31 MB | 1.47 MB |
| public/reels/reel-7.mp4 | 4.44 MB | 1.49 MB |
| public/reels/reel-8.mp4 | 2.41 MB | 1.46 MB |
| **Total** | **30.9 MB** | **13.2 MB** |

- Reel sizes: reels 1, 3 and 7 (63-68 s) are 360x640; reels 2 and 5 are 432x768; reels 4, 6 and 8 are 480x854. Hero is 960x540. If the three long reels look too soft, host the original files in Supabase Storage and set `NEXT_PUBLIC_REELS_VIDEO_BASE_URL` (already supported) instead.
- Rows saved in Supabase that still say `/category-images/<name>.png` are mapped to the `.webp` file automatically (`modernTileImage` in `lib/home-content.ts`, used by `lib/category-data.ts` and the admin tile editor), so no database change is needed. Saving a tile in the admin screen stores the new path.
- New test `tests/media-weight.test.ts` fails if a tile, journal picture, reel or hero video grows past its size limit.
- Note: pictures the owner uploads in the admin screen are not resized by this update.

### 2. Lockfile and CI
- `.github/workflows/ci.yml`: now `npm ci --no-audit --no-fund` with no fallback, so every build uses the exact versions in the lockfile.
- `.github/workflows/refresh-lockfile.yml` (new): one-click workflow that regenerates and commits `package-lock.json`. I could not regenerate it myself (no network access in my workspace).

### 3. Checks
- Lint (2 warnings, both react-hooks/exhaustive-deps): `components/Gallery.tsx` (`close` is now a stable `useCallback` and listed in the effect's dependencies) and `components/AdminApp.tsx` (`say` is now a stable `useCallback`, declared next to `setNote`, and listed in the effect's dependencies).
- `tests/seo.test.ts`: the sitemap tests now `await` it (this was the type error) and expect `/journal` and its articles; the home-page JSON-LD test reads the two-block list (business graph, then FAQ page); `#plan-a-visit` checks now look for `#experience` and the "Call me back" button.
- `tests/guide-pages.test.ts` and `tests/home-headings.test.ts`: `#plan-a-visit` is now `#experience`.
- `tests/components/forms.test.tsx`: the ViewingRequest tests are rewritten for the call-back pop-up (opens from "Call me back", name and mobile only, "Request a call", thank-you by first name, Call/WhatsApp links, server and connection errors, Escape closes).
- `tests/setup.ts` (new) and `vitest.config.ts`: unit tests can no longer reach the live Supabase. Page loaders fall back to their built-in content, so the ~10 timeouts go away.

## Not verified, and not done
- I could not run `npm ci`, the type check, ESLint, the tests or the build (no network and no installed packages in my workspace). I checked the changes by reading the code, by a partial TypeScript check (the sitemap errors in `seo.test.ts` are gone) and by a small script that looks for hook-dependency problems (none left). Please treat the first "Checks" run as the real test, and send me the output if anything is red.
- Only `seo.test.ts` was confirmed as a test file with type errors. I could not identify the other three offline. If the type check still fails, paste the `npm run typecheck` output.
- The `reviews-manual.ts` and 11px-text test failures belong to your items 2 and 8, which were not part of this request, so they are untouched.
