# Public website buildout verification

This record covers the owner's complete public website buildout, using the approved Asset website as its visual foundation. It does not certify or restore the archived authenticated application.

## Current status

**Completed and locally verified on 14 November 2026.** The active public site has **21 content pages plus the custom 404**, with no restored private backend. The earlier four-route Asset baseline remains historical evidence.

- `npm run build`: passed; validates 22 public document routes, 18 original browser modules, their actually served adaptations, and native buildout JavaScript.
- `npm test`: **24/24 passed** (13 HTTP/integration checks and 11 financial/source-integrity/compiled-adapter regression checks).
- Chromium: **144/144 distinct checks verified after a focused retry**, including **110/110 route-width captures** (22 documents × 1440/1024/768/390/320px), 32 interaction checks and two destination/anchor checks.
- Zero recorded page errors, console errors, resource failures, offsite requests or mutation requests in those final coverage runs. The expected 404 document response is recorded separately.
- Five-width hero measurement comparison: official headline text, position, width, height, font, line height and letter spacing match the approved baseline exactly. All 146 supplied Asset files retain their manifest hashes.
- Read-only full backup recheck: **39,948 files / 43,667 entries / 3,493,925,238 bytes**, zero manifest mismatches. No backup file was modified.

The full run itself recorded three interrupted 1024px navigations while the development watcher restarted after a metadata edit. It was **not** a clean single-run pass: those three views were recaptured successfully after the server settled. The consolidation script retains that history and requires all 110 unique views to exist. Original reports are preserved, not edited into passes.

Authoritative evidence: `artifacts/buildout/final-verification.json`, assembled from `buildout-resume-final-20261114/report.json` and `buildout-resume-1024-retry-20261114/report.json`. Use `node scripts/summarize-buildout.mjs` to reproduce that consolidation. Unit/build outputs were also actually run. No ESLint, TypeScript or Next.js build is claimed; this active source-based Node project does not have those scripts.

Contact preparation, validation, copying and downloading work locally. A verified delivery destination is still absent. Nothing is represented as sent. Product illustrations remain non-operational; legal text remains provisional.

## Required regression matrix

| Area | Evidence required |
| --- | --- |
| Public pages | Home, Platform, Atlas, Solutions, Company, Insights, Methodology, Contact, Privacy, Terms, three articles and the intended 404 response |
| Responsive rendering | Real Chromium captures at 1440, 1024, 768, 390 and 320 CSS pixels; one H1, loaded Asset font/media, no horizontal overflow |
| Navigation | Working primary links, active-page state, Products menu, Escape/outside dismissal, mobile keyboard focus and scroll lock |
| Atlas | Both independently labelled illustrative cases; five meaningful workflow states; keyboard tabs; explicit missing-evidence and product-development boundaries |
| Financial invariants | Bramvox $502.0m every path − $242.0m excluded duplicates = $260.0m counted once; separate Splendrel $116.0m and 21.62%; no inferred fund denominator |
| Ecosystem and intended users | Seven functioning product selector states; all six authored audience states; honest development/future-concept labels |
| Engagement and principles | Three working engagement CTAs; no fictional subscription prices/billing switch; six meaningful principles without portraits |
| Contact | Local request preparation, copy/download actions, explicit not-sent feedback and no mutation request; external contact only if founder-verified |
| Legal and integrity | Provisional legal wording, meaningful page links, no invented customers/certifications or fake operational activity |
| Delivery boundary | GET/HEAD only, Host allowlist, noindex/no-store/CSP, private application/API routes absent |
| Browser health | Actual console/page/resource failures, offsite requests and mutation attempts recorded separately; expected 404 document is not a defect |

## Reproduction commands

Run only after the implementation is stable and the local server is already running:

```sh
npm run build
npm test
node scripts/verify-public-buildout.mjs --phase buildout-review-YYYYMMDD-HHMM
```

The browser script writes a unique ignored `artifacts/buildout/<phase>/report.json` with actual captures and outcomes. It never changes image-loading attributes, source visibility, animation endpoints or production styles to produce a passing screenshot. Normal browser scrolling triggers supplied lazy media before full-page captures.

## Baseline and comparison evidence

The owner-controlled baseline capture is under `artifacts/buildout/before/`. Earlier source-era captures and reports remain intact. Final report paths, comparison findings, test counts and corrected failures will be recorded here after actual execution.

## Guidance and limits

UI Skills Root was used to select `ibelick/fixing-accessibility`; the retrieved local guidance is preserved under `artifacts/buildout/qa/`. Its relevant checks are accessible names, native semantics, keyboard state changes, focus restoration, explicit form feedback and reduced-motion support. Impeccable's technical audit guidance informs the review. No full WCAG, screen-reader, physical-device or performance certification is implied.

Only Chromium viewport emulation and synthesized touch were exercised for this milestone. Safari, Firefox, physical-device interaction, actual external message delivery and legal review remain outside the automated evidence. Local request preparation is not message delivery.

## Actual corrections and visual review

The first interaction run found background scrolling behind an open mobile menu. Root/document overflow locking and capture-phase wheel/touch handling now prevent the inherited smooth-scroll engine from moving the background; synthesized touch, focus containment, Escape restoration and navigation all passed on retest. The initial focus failure was a harness cascade after the failed lock assertion; test isolation was corrected. Three early desktop/tablet 404 captures lacked the skip destination; the source page now receives a legitimate main target while preserving source hero anchors and markup ownership. Narrow Atlas figures initially exceeded their own columns; mobile reconciliation now uses clear labelled rows, with all three amount text widths verified to fit at 320px. A duplicate article-title assertion was caused by including article routes twice in the expanded HTTP inventory; the test inventory was corrected, not the distinct production titles.

Root opened actual desktop/mobile full-page and section screenshots, all five complete opening review sheets, and settled hero comparisons. Reviewed areas include navigation, Atlas, product selector, conceptual architecture, audience selector, six principles, engagement, contact, Insights and product-direction pages. The new six principles have authored stroke icons; source portraits are absent. No subscription prices/billing controls remain in the rendered engagement scene. The source hero artwork is retained as an illustration.

Screenshot gallery: **http://127.0.0.1:3214/buildout**, generated as `docs/BUILDOUT_COMPARISON.html`. `artifacts/buildout/settled-comparison/` contains ten before/after hero openings and ten key section captures; `visual-sheets/` contains actual opening review sheets for all five widths. Full-page captures remain under their individual run folders.

Impeccable's final static detector reported zero primary findings and 131 advisory palette/type-ramp additions against the compact source DESIGN.md header. These are not a rendered contrast/accessibility certification. Asset's pinned typography/neutral world and the native analytical variations are documented in DESIGN.md; no detector hook or unrelated project repair was installed.

## Known limits

No verified external contact destination or server-side delivery; provisional legal wording; Chromium-only emulation rather than physical-device/cross-browser/screen-reader certification; retained hero artwork is illustrative; future product tours change explanatory content only. No live blockchain, AI, financial operations or restored authentication is represented. No controlled performance benchmark or deployment was performed. The original Framer homepage/404 still require JavaScript; authored supporting content is server-rendered.


## Port3000 startup follow-up

Confirmed duplicate watchers had this repository as cwd. Stale watchers were stopped while the active listener was retained; no unrelated process was killed. `scripts/dev.mjs` now identifies an existing working preview from the same resolved repository and exits successfully with its URL instead of spawning another watcher. An occupied unrecognized port is reported without stopping its owner. Actual checks verified normal `npm run dev` reuse, refusal of a separate temporary HTTP service, and continued200 responses from both services. The temporary verification server closed itself. This small startup-only change adds a response identity header and does not change rendered pages or financial/contact behavior. Build and the24-test suite were rerun after it.
