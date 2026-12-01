# Public website transformation — recorded verification

17 November 2026. Active repository: `/workspaces/main`. This milestone uses the existing Asset/Node public website. The reports below describe actual executions, corrections and saved evidence; overlapping suites are not added into an inflated total.

## Public screenshot coverage

[VIEW_LEDGER.json](VIEW_LEDGER.json) reconciles **205 unique route-width pairs: 40 content routes plus the 404 page, each at 1440, 1024, 768, 390 and 320px**. Every selected view has an existing opening and full-page PNG. All 410 selected PNGs were checked for file existence, valid PNG signature, positive pixel dimensions and SHA-256. Every view records its source report, server and any superseded captures. `/404` is expected to return HTTP 404; the other documents return 200.

This is **combined evidence, not one clean 205-view run**. The initial `buildout-transformation-all` attempt captured 192 views successfully and retained 13 failures. The first failure was Chromium’s `Page.captureScreenshot: Unable to capture screenshot` on Signet at 768px; the following 12 attempts reused the crashed page and failed while navigating to `about:blank`. No page, console, resource, external-request or mutation error was recorded by that run’s transport instrumentation. These capture failures remain real failed attempts, not silent passes.

A fresh-context run successfully captured all 13 affected 768px routes. A separate corrected run captured 55 views across Home, Strata, Meridian, Aegis, Signet, Privacy and the five institutional photo-banner pages. Focused Signet/Nexus retakes verify the final hero geometry and distinct imagery. A final fresh 3248 capture adds both pages at all five widths; those ten pairs are the selected final product screenshots. The ledger chooses one authoritative pair per route/width and retains the original failure-to-retake mapping. The selected 205 pairs come from 134 baseline, 50 corrected, 11 renderer-retry and 10 final-product captures. The earlier independent seven-view correction run remains supplemental and superseded for screenshot selection. Run summaries are not cumulative unique-view counts.

| Actual capture run | Recorded result | Evidence |
| --- | --- | --- |
| Original complete matrix | 192 successful views, 13 capture failures; 194 passed / 13 failed checks including transport checks | `artifacts/buildout/buildout-transformation-all/report.json` |
| Corrected route family | 55 views, 57/57 checks; zero recorded runtime/transport errors | `artifacts/buildout/buildout-transformation-corrected/report.json` |
| Fresh-context renderer recovery | All 13 failed route-width pairs captured; 15/15 checks, zero recorded runtime/transport errors | `artifacts/buildout/buildout-transformation-renderer-retry/report.json` |
| Independent last corrections | Seven Signet/Nexus views pass explicit geometry, decoding, three choices and overflow checks | `artifacts/transformation-20261117/independent-review/last-corrections/report.json` |
| Final fresh product capture | Signet and Nexus at all five widths: 10 views, 12/12 checks; zero recorded runtime/transport errors | `artifacts/buildout/buildout-transformation-last-products/report.json` |

The fresh-context recovery covers Signet, Relay, Nexus, the six original industry pages, three Insights articles and 404 at 768px. Later capture overlays are explicit in the ledger. A stored screenshot establishes the captured state; it does not imply every pixel or interactive state was independently reviewed.

## Executed checks

| Scope | Actual outcome | Raw evidence |
| --- | --- | --- |
| Unit and HTTP suite | **156/156 pass**, no failures, cancellations or skips | `artifacts/transformation-20261117/tests-delivery-final.log` |
| Existing build command | Pass: validates 41 public document routes, 18 original/served browser modules and native buildout modules | `artifacts/transformation-20261117/build-delivery-final.log` |
| Public interactions | **62/62 checks**, zero recorded errors; tests current Home late mounting, public simplification, product selections, responsive controls and local Contact behavior | `artifacts/transformation-20261117/delivery-public/report.json` |
| Integrated navigation | **105/105 checks**, 20 captured dropdown views, 41/41 public documents and 33/33 navigation targets; no recorded runtime/transport errors | `artifacts/transformation-20261117/navigation-integrated/report.json` |
| Retained engineering journeys | **33/33 groups**, zero recorded page/console/resource/transport errors | `artifacts/ecosystem/transformation-retained-final/report.json` |
| Retained engineering source interactions | **60/60 groups**, zero recorded errors | `artifacts/monochrome-20261117/transformation-retained-final/report.json` |
| Independent integrated review | **44/44 checks across 21 views**, followed by **7/7 focused correction retakes**; zero recorded errors | `artifacts/transformation-20261117/independent-review/final/report.json`, `independent-review/last-corrections/report.json` |

These are separate, partly overlapping scopes. The 33 and 60 engineering groups exercise preserved private teaching interactions; they are not 93 additional public pages or operational product claims. `npm test` runs the repository’s Node test suite and `npm run build` runs its source/native validation. This project does not have a separate configured ESLint or TypeScript application compiler, so no independent lint/type-check success is claimed. The final unit/build and public-interaction repeats ran against the restarted current preview, not the stale pre-move process. See the delivery section below for actual parity evidence.

## Visual review and actual corrections

The independent agent reviewed Home and all eight product experiences at desktop/mobile sizes, plus Strata’s intermediate/small widths. The complete run has 21 opening/full-page pairs; the seven focused retakes overlap four baseline views. Selected full pages, settled openings, 21 opening thumbnails, real navigation states and corrected photographs were visually opened. This is an independent agent review of root’s integration; that reviewer authored some Home ports and is not an external certifier.

Four concrete visual P2 findings were corrected and rechecked:

- Home briefing inherited a retired pricing grid, squeezing its composition into a 505px cell. Removing the obsolete stylesheet restores an 1184px section and readable two-column composition.
- Strata benefits inherited a duplicate stylesheet’s three narrow columns. Removing the duplicate restores clear editorial rows; all three layer controls work at five widths.
- Nexus repeated the same facade in hero and default feature. Its Definitions feature now uses a distinct original warm Ballance image.
- Signet’s image decoded but its mobile flex figure measured 0×0. Parent stretch and explicit figure width restore the original library image at every required width. New hero-geometry checks cover the failure that decode-only testing missed.

No unresolved P1/P2 remained in that observed scope. Exact measurements, before/after screenshots and scope boundaries are in `artifacts/transformation-20261117/independent-review/{FINISH_REVIEW.md,findings.json,final-view-ledger.json}`. The review also confirms original Asset golden landscape cards/accordion remain, photographic storytelling replaces public node dashboards, product status stays visible and Host Grotesk is loaded. Actual Home product/principle/analyst controls bind after source mounting; five analyst roles change their local content. Desktop hover, click, keyboard/Escape and mobile scrolling navigation were exercised.

The first independent run’s one failed image assertion concerned offscreen, horizontally clipped lazy analyst emblems. The diagnostic was retained; the eligibility rule was corrected and every emblem was checked after exposure. Production lazy loading was not changed to satisfy the assertion. Original source entrance motion can also appear transitional in early opening PNGs; settled openings/full pages supersede those frames. No forced visibility, CSS override or animation-endpoint injection was used to fabricate a settled result.

## Private original-source preview correction

[SOURCE_PREVIEW_FIX.md](SOURCE_PREVIEW_FIX.md) supersedes the earlier claim that Ballance’s blank reference indicated a broken supplied runtime. The fault was our private image adapter treating unstable React export aliases as callable factories. The correction intercepts actual `jsx`, `jsxs` and `createElement` initializer reads while retaining Component/Fragment identities and live bindings.

Actual semantic tests pass for deferred initialization, constructor/inheritance/static behavior, factory identity/receiver and native-image mapping without mutating component props. All 15 transformed React modules pass syntax checks; their export blocks remain unchanged. All 15 original React chunks plus three probed HTML files still match their source hashes: 18/18.

Six fresh original-source desktop/mobile views of Ballance Home, Augment About and the AgentLab-labelled source pass with zero page, console, resource, external or mutation errors. Ballance’s blank body now renders the real page; AgentLab hydration errors are gone. Augment About was already clean in the controlled baseline and remains so. Before/after captures, raw failures and acceptance data remain in `artifacts/transformation-20261117/source-preview-fix/`. These six source views are private-reference verification, not extra public matrix coverage or a complete 15-template certification.

## Preservation and limits

The public interface remains black, charcoal, white and silver; original Asset golden photography is preserved without a global grayscale filter. Source/reference bytes, archives, backups and financial/domain logic remain outside styling changes. Advanced teaching experiences remain private; public photographs, prepared explanations and status labels do not represent live AI, custody, identity, approval, integration or financial infrastructure.

This evidence uses Chromium viewport emulation and synthesized input. It does not establish physical-device behavior, Safari/Firefox compatibility, native screen-reader access, full WCAG conformance, legal approval, production authentication, a security audit or controlled release-performance results. Contact remains local draft/copy/download with no transmission; legal wording remains provisional. The private source-template claims and example records are reference material. No commit, push, deployment, reset, source overwrite or unrelated deletion is authorized or claimed.

## Final preview delivery and scoped detector

The active Desktop preview at http://127.0.0.1:3000 and a fresh process at3249 returned identical document bytes and expected statuses for **41/41routes** (`artifacts/transformation-20261117/delivery-parity.json`). The final156/156unit/HTTP repeat and passing build are in `tests-delivery-final.log` and `build-delivery-final.log`; the repeat of all62public interactions on3000 passes with zero recorded errors in `delivery-public/report.json`. No additional public UI changes followed these checks; the last content correction was the AI Workforce metadata description, which now describes its five future analyst directions rather than the removed workspace.

One real intermediate delivery failure is retained in `tests-delivery.log`:155/156passed, with Company metadata still served by the stale preview process that predated the repository move. Touching the file did not refresh its old watcher. Only the identified project launcher was stopped/restarted from Desktop; `tests-delivery-corrected.log` then passed156/156, followed by the final repeat after the metadata wording correction. This was a stale-server result, not a test removed or weakened to obtain a pass. Build was not run after the failed test chain; corrected/final builds actually ran and passed.

A **single scoped Impeccable static scan** on14new public presentation files returned **0primary findings /131advisories**:117type-ramp entries and14neutral-color entries. Raw JSON and stderr are retained as `design-detector.json` / `design-detector.stderr.txt`. DESIGN.md now records the intentional source-specific type sizes and supporting neutral roles beyond its historic48px/16pxfrontmatter pair. No detector ignores, config/hook/sidecar repairs, repeated scan or full-site clean-audit claim was made. Actual screenshot and interaction evidence remains the separate visual/usability check.

The static private comparison gallery is http://127.0.0.1:3214/transformation. `scripts/generate-transformation-review.mjs` creates it from the actual final ledger, corrected source views and saved previous-site captures. `comparison-delivery.json` records successful HEAD access for every linked artifact, zero page errors and no390pxgallery overflow. The gallery is read-only/loopback/noindex, does not distribute raw archives, and links all410selected public PNGs plus genuine source/before captures. Original claims in template screenshots are explicitly private reference content, not STONEWARD facts.

Read [PRESERVATION.md](PRESERVATION.md) for the final streamed6,437source/146Asset/16ZIPbyte checks, five exact model comparisons and metadata-only external-backup inspection. Source preservation is a real byte check; external-backup presence does not establish their operational readiness. No archived database/secret/auth contents were opened or changed.
