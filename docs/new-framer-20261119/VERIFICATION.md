# Verification: ten-source milestone

Recorded 19 November 2026 on the final code. Everything ran in Chromium (Playwright 1.65, software WebGL) on macOS. None of these scopes establishes Safari, Firefox, physical-device, screen-reader, formal WCAG or legal approval.

## Final results

| Check | Command | Result | Evidence |
| --- | --- | --- | --- |
| Unit/HTTP | `npm test` | **211/211 pass** (195 at start of session + 16 new) | — |
| Build | `npm run build` | **Pass**: 41 routes, 18 modules | — |
| Full public capture/link | `npm run test:browser -- --base http://127.0.0.1:3269 --phase new-framer-final-20261119` | **207/207**, 205 route/width views (1440/1024/768/390/320), 0 page, console, resource, external or mutation errors | `artifacts/buildout/buildout-new-framer-final-20261119/report.json` |
| Public interactions | (same invocation) | **72/72**, 0 errors | `artifacts/four-template-20261117/new-framer-final-20261119-interactions/report.json` |
| Atmosphere | `node scripts/verify-atmosphere.mjs` | **24/24** | `artifacts/new-framer-20261119/atmosphere-final/report.json` |
| Header stacking | `node scripts/verify-header-stacking.mjs` | **0 overlaps** (10 routes × 2 widths) | — |
| Minimum text | `node scripts/verify-min-text.mjs …` | **0 visible text nodes under 11 px** on the checked routes and widths | — |
| Before/after gallery | `node scripts/capture-new-framer-gallery.mjs` | 36/36 captures, 0 missing, 0 page errors | `gallery/ledger.json`, [SOURCE_GALLERY.html](SOURCE_GALLERY.html) |
| Financial values | `diff -rq content/` against the restoration point | `content/` byte-identical; Bramvox, Splendrel and Strata unchanged | IMPLEMENTATION.md |

The suite ran against a frozen non-watch server started *after* the last code change. Its "before" server ran the restoration-point tree on :3271.

## Real failures found and how they were resolved

1. **An earlier full run (phase `new-framer-20261119`) had 5 interaction failures:** "Source-led product interaction /products/relay" at all five widths. The check exercised Home's four-step workflow on Relay, which this milestone deliberately removed. The check was rewritten to verify the new exception story and to run the **local review end to end** (inspect basis → acknowledge → record → reset), which the old check never exercised. It then passed 72/72 on the dev server and in the final run. The failing run's reports are retained.
2. **That failing run's suite command exited 0.** The `test:browser` wrapper does not propagate interaction failures to its exit status. Read the report's `failed` count, not the exit code. This is a harness limitation; it was not changed.
3. **`late-marketing-mount` failed (1/209)** after the analyst index first shipped. The runtime staggers an entrance animation over each direct child of a panel, and the test counts 2. The new panel had 4 children. Fixed by grouping the panel into a head and its facts, without changing the test.
4. **Atlas CSV export did not download** at first. Chromium blocks `data:` URL downloads, and a site-wide script cancels anchor clicks. Fixed with a Blob download button (the pattern Contact uses). Verified: `bramvox-basis.csv` downloads with the canonical figures.
5. **Home showed the same photograph twice.** Hashing found that my previous session's *Reconcile* image was a high-resolution copy of Home's exposure-story chapter 2 photo. Fixed, and guarded by a test.
6. **The Relay hero used a 1024 px image in a 1291 px frame.** It was switched to the 2048 px original of the same photo.
7. **One transient unit failure** occurred while `node --watch` restarted the dev server mid-request. It passed on immediate re-run.

## Not verified

- Physical devices, Safari, Firefox, screen readers.
- Real GPU performance and energy use.
- Contrast certification.
- Legal text.
- Contact delivery (still a local draft by design).
