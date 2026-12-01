# Corporate Finance industry page

16 November 2026. The latest complete-website brief adds Corporate Finance to the existing five institutional industry contexts. The page is implemented at `/solutions/corporate-finance` through the current industry renderer, without replacing an existing page or importing another application.

## Actual implementation

Only `content/industry-solutions.mjs` required a production edit. Its sixth record provides a distinct corporate-finance thesis, three selectable analytical lenses, three editorial sections and links to Atlas, Strata and Relay. The existing first five records were compared with the pre-milestone editable checkpoint and are unchanged.

The lenses cover **Capital structure**, **Obligations & refinancing**, and **Financial relationships**. Each changes the investigation question, required information, review boundary and proposed output. They use the existing native `runtime/industry-pages.js` controller: click/touch selection, one selected tab, correct panel labelling and Arrow/Home/End keyboard behavior. No document, counterparty, financing amount, actual transaction, completed review or source evidence is invented. There are no new money figures or percentages on the page. Atlas remains in development; Strata and Relay remain future concepts.

`lib/public-site.mjs` already derives `publicRoutes`, page metadata and the `/solutions` directory from the industry array. `renderPage` already routes industry IDs to `renderIndustryPage`. As a result, the new route and directory link require no separate route, server, global-navigation or footer changes. An already running server must be restarted normally to reload its imported content; this workstream did not stop or replace the owner's main preview.

## Source-to-destination map

| Actual supplied source | Current destination | Reuse and adaptation |
| --- | --- | --- |
| `references/verity/index.html`, SHA256 `2c0a19572fefd6ccbbb6269b1f4be149766b9f042fddd8a44213d54a05821c01`; Flow Tour `.framer-NJ1dQ.framer-19gamar`, text/intro `.framer-1arr4vu` / `.framer-1jpa7f0`, Visual/UI `.framer-1ly7fgb` / `.framer-1ynxb33` | Existing `renderProductFrame()` in `lib/source-components.mjs`, shared `runtime/source-components.css`, used by `renderIndustryPage()` | Existing directly transferred hierarchy and declaration blocks are reused for the analytical lens scene. Asset typography/surfaces, intrinsic height and responsive stacking are deliberate adaptations. The financial copy and native tab state are authored STONEWARD content, not a recovered Verity algorithm. |
| `references/saro/index.html`, SHA256 `40e3d60439216be94dd4ac86f94b134ded0098e32b668c35f59121ef10bec9a6`; Post Grid `.framer-bADnm .framer-dnxedt`, Item `.framer-12vb0h5`, title/excerpt/meta `.framer-1u5rggf` / `.framer-1de7spc` / `.framer-1wyis6y` | Existing `renderEditorialCards()` and source-derived responsive declarations; related-industry links below the Corporate Finance page | Actual selected grid/hierarchy and 3→2→1 responsive pattern retained. Original template photos, dates, customer claims and publication metrics are not introduced. |
| Existing Asset public-site primitives, Host Grotesk, source footer and current navigation | Shared industry hero, editorial prose, CTA and full page shell | Preserved incumbent design. No source Framer file, original image, global style or Atlas instrument color is modified. |

This is reuse of already integrated source-derived fragments. It does not claim that a whole new compiled Saro/Verity component runtime was copied during this content extension. Exact original declarations and adaptation boundaries remain in `BUILDOUT_SOURCE_COMPONENTS.md` and `ECOSYSTEM_SOURCE_MAP.md`.

## Actual checks

An isolated loopback QA server on3217 served the current repository. The main3000 preview was left untouched.

- `STONEWARD_TEST_ORIGIN=http://127.0.0.1:3217 node --test tests/buildout.test.mjs`: **9/9 pass**, including all current public routes, distinct metadata/readable server HTML, safe fallbacks, no-transmission and private-route exclusions.
- Real Chromium captures at **1440,1024,768,390,320px**: **20 focused interaction groups pass**. All three lenses change their question/output; panel labels and Arrow/Home/End state work; the public Solutions directory opens the page; no horizontal overflow, page errors, console errors or mutation requests were recorded. Mobile captures used reduced motion.
- Desktop1440 and mobile390 full-page screenshots were opened and visually reviewed. The source-derived stage stacks naturally on mobile and the full copy remains readable.
- The one final Impeccable detector pass on the changed content module returned `[]`. This is a content-module scan, not a comprehensive design/accessibility audit.

Evidence: `artifacts/corporate-finance-20261116/{report.json,http-tests.log,corporate-finance-1440.png,corporate-finance-1024.png,corporate-finance-768.png,corporate-finance-390.png,corporate-finance-320.png,impeccable.json}`.

Whole-site final tests, route-count documentation, release-level accessibility/performance review and the root's current captures remain separate integration checks. No commit, push, deployment, database restoration, backup modification or dependency installation occurred.
