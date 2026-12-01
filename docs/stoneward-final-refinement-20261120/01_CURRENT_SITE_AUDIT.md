# 01 · Current site audit

Recorded 20–22 November 2026 on the live preview (`http://127.0.0.1:3000`, the server on port 3000 started by `npm run dev`). The audit was done in a real browser, not from extracted HTML:
- **Full-page captures:** every route at 1440, 1024, 768, 390 and 320 px (the project's browser suite, 205 unique views).
- **Interaction checks:** on all five widths.
- **Accessibility:** axe-core 4.10.2 rules plus Chromium's computed accessibility tree, at 1440 and 390 px.
- **Images:** a rendered inventory of every image on every route.
- **Visual review:** contact sheets of every route's opening view, and full-page review of Home, every product page and the industry pages.

**Route registry (verified):** 41 document routes, which are 40 content routes plus `/404` (`publicRoutes` in `lib/public-site.mjs`; `npm run build` reports the same 41).

## Route table (final code)

Suite = capture/link checks passed per route across the five widths. Heights are full-page heights in px at 1440 / 768 / 390 / 320. Axe = violations at 1440 + 390 before this pass's contrast fix → final.

| Route | Suite | Page height | Axe |
| --- | --- | --- | --- |
| / | 5/5 | 11381 / 13914 / 13498 / 14394 | 1 → 0 |
| /404 | 5/5 | 900 / 941 / 1195 / 1454 | 0 → 0 |
| /atlas | 5/5 | 7453 / 8692 / 9735 / 10785 | 0 → 0 |
| /company | 5/5 | 2970 / 2820 / 3192 / 3528 | 0 → 0 |
| /company/design-partnerships | 5/5 | 3619 / 3796 / 4189 / 4815 | 0 → 0 |
| /company/principles | 5/5 | 2755 / 3241 / 3065 / 3333 | 0 → 0 |
| /company/vision | 5/5 | 2855 / 2764 / 2982 / 3409 | 0 → 0 |
| /contact | 5/5 | 2025 / 2038 / 2495 / 2851 | 0 → 0 |
| /documentation | 5/5 | 3913 / 4055 / 5092 / 5746 | 0 → 0 |
| /enterprise | 5/5 | 3669 / 4007 / 4890 / 5611 | 0 → 0 |
| /insights | 5/5 | 1734 / 2181 / 2308 / 2711 | 0 → 0 |
| /insights/evidence-with-the-conclusion | 5/5 | 3608 / 3568 / 4401 / 5191 | 0 → 0 |
| /insights/identity-before-relationship | 5/5 | 3629 / 3554 / 4332 / 4959 | 0 → 0 |
| /insights/one-obligation-many-paths | 5/5 | 3519 / 3347 / 4243 / 4981 | 0 → 0 |
| /integrations | 5/5 | 3525 / 4202 / 4830 / 5609 | 0 → 0 |
| /methodology | 5/5 | 2755 / 3219 / 3044 / 3331 | 0 → 0 |
| /platform | 5/5 | 2632 / 2897 / 3129 / 3621 | 0 → 0 |
| /platform/intelligence-infrastructure | 5/5 | 2555 / 2746 / 3028 / 3467 | 0 → 0 |
| /privacy-policy | 5/5 | 2266 / 2395 / 2963 / 3478 | 0 → 0 |
| /products | 5/5 | 3893 / 3945 / 4934 / 5503 | 0 → 0 |
| /products/aegis | 5/5 | 3987 / 4989 / 5649 / 6256 | 0 → 0 |
| /products/ai-analysts | 5/5 | 3680 / 4695 / 5521 / 6081 | 1 → 0 |
| /products/ai-workforce | 5/5 | 3680 / 4695 / 5521 / 6081 | 1 → 0 |
| /products/meridian | 5/5 | 2907 / 3416 / 3722 / 4218 | 0 → 0 |
| /products/nexus | 5/5 | 3906 / 4880 / 5597 / 6138 | 0 → 0 |
| /products/relay | 5/5 | 4260 / 4800 / 5117 / 5549 | 0 → 0 |
| /products/signet | 5/5 | 4467 / 6006 / 6206 / 6891 | 0 → 0 |
| /products/strata | 5/5 | 2848 / 3426 / 3724 / 4140 | 0 → 0 |
| /resources | 5/5 | 3265 / 3468 / 4228 / 4767 | 0 → 0 |
| /resources/demonstrations | 5/5 | 3313 / 3589 / 4228 / 4607 | 1 → 0 |
| /security | 5/5 | 4388 / 4651 / 5530 / 6243 | 0 → 0 |
| /solutions | 5/5 | 2083 / 2139 / 2752 / 3115 | 0 → 0 |
| /solutions/asset-management | 5/5 | 3505 / 3809 / 4007 / 4643 | 0 → 0 |
| /solutions/corporate-finance | 5/5 | 3256 / 4033 / 4191 / 4836 | 0 → 0 |
| /solutions/digital-assets | 5/5 | 3224 / 3912 / 4124 / 4709 | 0 → 0 |
| /solutions/insurance | 5/5 | 3548 / 3725 / 3869 / 4512 | 0 → 0 |
| /solutions/investment-banking | 5/5 | 3200 / 3944 / 4207 / 4669 | 0 → 0 |
| /solutions/private-credit | 5/5 | 3174 / 3998 / 4186 / 4732 | 0 → 0 |
| /solutions/private-equity | 5/5 | 3200 / 3828 / 3957 / 4564 | 0 → 0 |
| /solutions/sports-finance | 5/5 | 3494 / 3783 / 4001 / 4628 | 0 → 0 |
| /terms | 5/5 | 2665 / 2819 / 3441 / 4149 | 0 → 0 |

All 41 routes pass at all five widths. Across those 205 views the suite recorded **0** page errors, console errors, failed resources, external requests or mutation requests.

## Findings and what was done

### Home
- **Strengths, preserved:** the hero and Strand atmosphere (continuous, pausable, reduced-motion still frame, bfcache-safe); the thesis; the Asset intelligence and infrastructure sections; the Lateral exposure story; the four-step workflow; Solutions; AI Analysts; FAQ.
- **Verified problems:**
  - Two marketing sections repeated other sections' copy and CTA.
  - c72af580 appeared twice and 36ed3f58 three times.
  - The gaps between injected sections were 275–384 px against 120–216 px for the Asset originals.
  - The analyst index labels failed contrast (3.6:1).
- **Done:** see `03_IMPLEMENTATION.md`. Height at 1440 went from 13,343 to 11,381 px (−14.7%).

### Atlas
- **Strengths:** the exposure story, the Orchid basis check with CSV export, and Ask Atlas.
- **Problem:** Bramvox was counted three times on one page (story, Axon scene, Ask Atlas), and nothing walked a case from question to review. Splendrel appeared only inside a disclosure.
- **Done:** the investigation file replaces the Axon scene. The page is about 990 px longer at 1440, because one complete investigation replaces a repeat.
- **Open:** the Chromium phone-emulation renderer crash (see `07_VERIFICATION.md`).

### Products
- **Problem:** Nexus, Aegis, Strata, Meridian and Signet shared one rhythm: hero, tabbed features beside a photo, essay, close. On top of that:
  - Aegis led with the scales and gavel and closed on a stock portrait.
  - Meridian reused Home's WebGL field.
  - Nexus stated its three ideas twice.
- **Done:** distinct compositions on existing sample data; see `02_VISUAL_DIRECTION.md`.
- **Relay:** the layout was strong and is preserved. Its statement reveal was mislabelled as an Ordina port and left words at about 2.2:1 contrast; this is now corrected.
- **AI Workforce / AI Analysts:**
  - The five roles already have distinct workspaces (terms review, dependency register, source map, comparison, handoff packet), so nothing was rebuilt.
  - Contrast is fixed.
  - The 320 px regression is verified fixed: 0 horizontal overflow at all five widths, and the interaction checks pass at 320.

### Supporting pages
- **Strengths:** consistent type and layout; honest status lines ("Intended institutional application · Atlas in development"); each industry poses three specific questions (e.g. "Where does the economic obligation begin and end?").
- **Problems:**
  - Four photographs opened ten supporting pages.
  - `/documentation` and `/resources` reused the most repeated architecture.
- **Done:** six industries now have their own heroes, and Documentation, Resources and the Company vision block have new photographs.
- **Remaining:** Company, Enterprise and Design Partnerships still open on the same white colonnade (`5bea76ed`); Methodology and Intelligence Infrastructure share the diagonal panels (`70b82966`); Security and Principles share the concrete wall (`2a146982`); Insurance, Integrations and Relay share the office interior (`1f3a9eb4`). These are company and institutional pages where a consistent architectural voice is defensible, but they are the next candidates.
- **Contact:** honest local draft (validation, copy/download, "Prepared locally. Not sent."). A server-side validator is prepared but not connected.

### Accessibility
- **Landmarks:** exactly one `contentinfo`, one `main` and one or two `navigation` landmarks per page.
- **Repeated footers:** the repeated footer text in extracted content comes from **three Framer breakpoint variants of one footer**. Two are `display: none`, so they are absent from the accessibility tree (verified: one "Methodology" link exposed). This is **not** a defect.
- **Mobile navigation:** the collapsed desktop navigation at 390 px is never focusable (Tab order verified).
- **axe:** 0 violations on all 82 views after the contrast fix.
- **Reduced motion:** the product signatures' pseudo-element transitions are now stopped too (found by the cross-engine QA).

### Performance and motion
See `06_PERFORMANCE.md` and `04_MEDIA_AND_MOTION.md`.
