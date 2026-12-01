# Independent public finish review — 18 November 2026

This review examined the actual Node/Asset website, not a generated presentation or source inventory. Production files remained read-only for the reviewing agent; the root agent applied the corrections below. No commit, push, merge or deployment was performed.

## Scope and evidence

Evidence is under `artifacts/four-template-20261117/independent-finish/`.

- `capture-report.json`: 22 complete public route/viewport records at 1440×900 and 390×900: Home, Atlas, Relay, Nexus, Solutions, Insights, Signet, Meridian, Aegis, Strata and AI Workforce. Each has full-page and hero screenshots; selected actual-source sections have additional captures. All 22 recorded zero document horizontal overflow and no console, page or HTTP error responses.
- Additional Home hero/process, Atlas Ask and Insights captures at 1024 and 768, then 320 in the focused run. These selected layouts were opened and visually inspected. They are not a replacement for the root agent's full route matrix.
- All eight product full-page captures were opened in desktop/mobile contact sheets. Individual Home, Platform process, Atlas capability/Ask, Signet document, Nexus study, Aegis observation, Insights and Private Credit industry captures were also opened at useful reading sizes.
- `focused-report.json`: 65 successful state assertions and four source capture records. Home and Relay each exercised all four Platform selections with Enter and Home/End/left/right keys at desktop/mobile. The five Atlas prepared answers, disclosed basis, reset, Aegis keyboard controls and selected navigation keyboard state were exercised. State assertions alone did not establish menu visibility; the separate painted hit test found the P1 below.
- `industry-final-report.json`: fresh Insurance/Private Equity follow-up, four route/viewport checks with complete images, zero overflow and four actual CTA navigations to Atlas; zero errors.
- `final-retakes-report.json`: 16/16 successful checks after fixes: every one of the five navigation groups opened using the keyboard, its first link was visibly hit-testable and actually navigated at 1440 and 390; all three restored product hero anchors landed with heading clearance at both widths. Zero page errors were recorded.
- Actual private originals were opened at `/__four-source/platform/` and `/__four-source/accrue/` in desktop/mobile. `source-platform-1440-story-section.png` and `source-accrue-1440-story-section.png` were opened alongside the public ports. The Platform image/grid relationship and Accrue title/sticky-rail/card hierarchy are visibly retained. Native labels, copy, controls, brand paint and graph/statistics omissions are material adaptations; this review does not certify pixel identity or original editable React/TypeScript source.

The first capture process completed all 22 main views and eight intermediate views, then hit a connection refusal during the root's normal main-server restart before 320. That incomplete attempt is retained. The 320 captures and subsequent focused/final verification used the stable QA server on port 3265.

## Findings and corrections

### F1 — P1 — Home hero covered the navigation panels — resolved

Selector: `.sw-platform-hero-root`, compiled sticky `.framer-19b29fg-container`, `[data-pn-panel]`.

The header's compiled sticky ancestor and the new hero root both had stacking level 1. The later hero painted over the open mega-menu despite the inner header's larger z-index. This affected pointer navigation and hid the focused keyboard link on desktop and mobile.

At 1440, the Products panel was `(112,76,1216,463.47)`. Its focused first link was `(137,406.47,111.39,44)`, but `elementFromPoint()` at the center returned the hero `.framer-1yflx6r`. The menu remained covered after 600 ms, so this was not a transition capture. The mobile capture likewise showed the hero covering most menu content.

Before: `navigation-1440-products-settled.png`, `navigation-390-products.png`. Root corrected the hero root to z-index 0. Final: `final-navigation-1440-products.png`, `final-navigation-390-products.png`, plus the other four group screenshots at both widths. All ten real link clicks reached their intended destination and all ten center hit tests passed.

### F2 — P2 — Three product hero anchors had no destination — resolved

Selector: `.pj-product-hero a[href="#product-story"]` on `/atlas`, `/products/aegis`, `/products/relay`.

The replacement story sections lacked the prior `product-story` ID. Clicking changed the hash but left scrollY at 0. At 1440 the affected CTA rectangles were Atlas `(1144.61,454.19,167.39,44)`, Aegis `(1160.53,454.19,151.47,44)` and Relay `(1161.34,535.78,150.66,44)`.

Root restored the shared stable target ID in each actual-source section. Six actual desktop/mobile clicks subsequently scrolled to the intended section. Evidence: `fixed--atlas-390-cta.png`, the other `fixed--*-cta.png` captures and `focused-report.json`.

### F3 — P2 — Nexus artwork retained a fixed 1024 px height — resolved

Selector: `.pl-nexus-study > figure img`.

At 390 the artwork was `(20,2304.06,350,1024)` even though the authored responsive frame declared an aspect ratio of 1.3. The image helper's HTML height attribute prevented that ratio from sizing the frame; the result was a very tall, heavily cropped strip.

Before: `nexus-390--pl-nexus-study.png`. Root added height:auto. Re-measured result: desktop 1184×640 (1.85), mobile 350×269.22 (1.3), both loaded. Evidence: `fixed-nexus-390-study-section.png`, `fixed-nexus-1440-study-section.png`, `final-nexus-1440-full.png`, `final-nexus-390-full.png` and `focused-report.json`.

### F4 — P2 — Atlas mobile anchor heading clipped under the header — resolved

Selector: `.pj-page #product-story`.

After restoring the target, the Atlas heading landed at y=63.84 behind a header ending at y=72 on a 390 px viewport. Aegis landed almost flush at y=72.47. Root added scroll-margin-top:104px. All six Atlas/Aegis/Relay desktop/mobile anchor checks now place the heading below the header. Evidence: `final-anchor--atlas-390.png` and the other `final-anchor-*` captures, with rectangles in `final-retakes-report.json`.

### F5 — P2 — Two industry routes bypassed the actual Accrue story — resolved

Location: `lib/public-site.mjs`, `renderPage()` first editorial dispatch branch; `lib/editorial-pages.mjs`, `renderIndustryEditorial()`.

`/solutions/insurance` and `/solutions/private-equity` belonged to the generic editorial route collection. The first dispatch branch rendered them directly with `renderEditorialPage()`, so the new industry-story helper was never reached. Both public pages lacked `[data-accrue-industry]`; direct current `renderPage()` output confirmed false for those two and true for Private Credit. A browser attempt to inspect the insurance industry section timed out because it was absent.

Root moved `/solutions/*` dispatch before the generic editorial branch, preserving existing metadata and routing the two pages through `renderIndustryEditorial()`. Fresh port 3266 was used for the follow-up to avoid treating the older frozen HTML as updated. Both routes were actually opened at 1440 and 390; their actual Accrue sections, source imagery, readable body, explicit development statuses and CTA compositions were visually inspected. Each had exactly one expected source story, complete images, zero horizontal overflow and a visibly hit-testable question CTA. All four real question-CTA clicks reached `/atlas`; no console/page/HTTP errors were recorded. `industry-final-report.json` records 4/4 successful checks. Current direct-render inspection also confirmed the correct source-story identifier for all eight industry routes.

Before: `industry-dispatch-before.json`, `before-dispatch-{insurance,private-equity}-{1440,390}-full.png`. Final: `final-industry-{insurance,private-equity}-{1440,390}-{full,viewport,section}.png`. These actual screenshots were opened; the full/viewport captures are the unambiguous layout proof when the full-element image includes a fixed-header screenshot artifact. The original Private Credit source composition was also opened successfully at desktop/mobile.

All five findings from this selected independent review are resolved and retested. No unresolved P1 or P2 remains in this tested scope.

## Positive observations and limits

The eight reviewed product pages use readable editorial, sculptural, photographic or concise selected-observation treatments. No node/edge financial graph or graph canvas was visible in those full-page reviews. Only Home and Meridian allocated the permitted decorative atmospheric canvas. No product graph canvas appeared. The Strata 55/25/20 illustration remains a small, legible capital stack rather than a dense calculation dashboard.

The Platform controls have one selected state, meaningful changing imagery/alt text/body/basis and visible keyboard focus. The fourth step explicitly preserves human judgment. The Atlas Ask answers preserve Bramvox $502.0m − $242.0m = $260.0m and the separate Splendrel $116.0m / 21.62% example, with clear supplied-aggregate limitations. Signet's document-format tiles say Example and do not imply uploaded or processed records. The opened industry story retains development-status boundaries.

All active images pictured in the selected captures loaded. The raw image inventory includes hidden lazy navigation/inactive carousel images that are not yet decoded; these were inspected as inactive content and are not asserted to be broken public images. Full-element screenshots can include fixed-header/sticky-rail artifacts; the final navigation/anchor proofs use actual viewport screenshots and measured hit tests.

This is Chromium desktop/mobile viewport and input emulation, with selected source comparison. It is not physical-device, cross-browser, native-screen-reader, WCAG certification, exhaustive financial validation, or a claim that every private original runtime state was tested. The root agent owns the complete route matrix and build/unit checks.
