# Complete public website buildout — implementation map

**14 November 2026.** The latest owner brief expands the earlier four-route/copy-only milestone into a complete institutional public website. The implementation is integrated in the active Asset Node site; build, 24 unit/HTTP tests and consolidated Chromium coverage (144 distinct checks, 110 route-width views after a documented retry) passed. Exact raw outcomes and corrected failures are recorded in BUILDOUT_VERIFICATION.md. Historical Asset baseline results are retained in the handoff and must not be reported as current-buildout results.

## Foundation and source distinction

The active project uses the actual supplied Asset published HTML/CSS/compiled modules, not Next.js, editable Framer project source or the archived Sprint/Linear app. Original files in `site/` remain intact. Asset's original Hero JSX, artwork, font files, background and responsive hero components are retained. Its two hero CTA records are narrowly adapted to Explore Atlas and Request a briefing.

`lib/compiled-port.mjs` replaces exact, uniquely identified compiled JSX calls at delivery, using balanced scanning that respects nested JavaScript syntax. It supplies the public header/footer and authorized homepage-section content. It fails when a required source anchor is missing or ambiguous. This is a scoped runtime transplant: it is not a claim that every new public panel was a pre-existing Asset component. New content and interactions are native HTML/CSS/JavaScript, integrated with Asset's visual language.

`lib/public-site.mjs` renders the public navigation, sections and supporting documents. `server.mjs` delivers these documents with local resources and the current transport restrictions. The original compiled modules are still delivered for Home and the original 404. Supporting pages are native server-rendered documents. The build script checks both original modules and their actually served/adapted versions.

## Homepage mapping

The source section anchors remain recognizable, while the latest instruction authorizes replacing their commercial content:

| Original source slot / anchor | Current STONEWARD purpose |
| --- | --- |
| Header | Platform, Atlas, Solutions, Company and Insights navigation; product disclosure menu; briefing CTA; mobile navigation. |
| Hero | Original Asset hero composition, official STONEWARD headline/support, current symbol/wordmark, Atlas and briefing actions. |
| Overview / `#overview` | Institutional complexity thesis and the local Atlas workflow at `#atlas-demo`. |
| Features / `#features` | Relationship intelligence, connected exposure and reconciliation; evidence/provenance, investigation and future scenario directions. |
| Integrations / `#integrations` | Seven-product selector with explicit individual maturity labels. |
| Benefits / `#benefits` | Universal Exposure Graph conceptual architecture; no fictional operational data. |
| About / `#about` | Intended institutional audience selector and analytical questions, without customer claims. |
| Reviews / `#reviews` | Six principles: Structure, Evidence, Reconciliation, Human Judgment, Boundaries and Endurance; no invented people or testimonials. |
| Pricing / `#pricing` | Atlas exploration, design-partnership discussion and institutional briefing paths; no prices, enrollment promise or delivery commitment. |
| Compliance / `#compliance` | Methodology/trust principles instead of unsupported certifications. |
| FAQ / `#faq` | Honest company, product-status, illustration, future-AI and contact answers. |
| Closing / `#cta` | Long-term platform vision and Built to endure. |
| Footer | Current identity, public information architecture, methodology and provisional legal routes. |

The current Asset palette and Host Grotesk remain the site system. The existing standing-stone symbol and outlined STONEWARD wordmark are preserved. Template artwork retained in the hero remains an illustration; no provider logo or source record becomes evidence of a STONEWARD relationship.

## Public pages and content

The initial integrated checkpoint had 13 content documents: Home, Platform, Atlas, Solutions, Company, Methodology, Insights, three article details, Contact, Privacy and Terms; `/404` is separate and preserves HTTP 404. `/privacy` redirects to `/privacy-policy`. The exact route list is in README and `publicRoutes` in `lib/public-site.mjs`.

`content/public-content.mjs` supplies seven product profiles, six principles, six intended audiences and supporting-page prose. `content/insights.mjs` contains three original educational articles with primary BIS, GLEIF and W3C references. See [BUILDOUT_CONTENT_SOURCES.md](BUILDOUT_CONTENT_SOURCES.md) for inspected sources, article lengths and editorial boundaries. The content claims neither proprietary research nor source-provider integration or standards compliance.

Platform explains the wider architecture and maturity labels. Atlas combines its development direction with the illustrative workflow. Solutions describes intended questions rather than customers. Company states only the early-stage thesis and principles. Methodology makes counting/evidence boundaries explicit. Privacy and Terms remain provisional and describe the current local behavior without inventing a legal entity, jurisdiction or verified rights/contact channel.

## Atlas and contact interactions

`content/atlas-cases.mjs` holds only the owner-supplied fictional aggregate summaries. `runtime/atlas-view.mjs` renders the selected local case and step; `runtime/public-site.js` binds case selection, five investigation steps, keyboard tab navigation and reset. Bramvox remains **$502.0m − $242.0m = $260.0m**. Splendrel remains separate at **$116.0m / 21.62%**. The view explicitly identifies the absence of granular records and supporting evidence. No entities, facilities, graph edges, fund denominator, source passage or verification state are invented.

The same runtime binds product/audience selectors and public menus. Native disclosures/links and explicit focus/selection states are used. New motion is restrained and must respect reduced-motion preferences. Integrated accessibility and responsive behavior still require actual QA.

Contact uses native required-field/email validation, a locally prepared text draft, an accessible status, copy with an honest clipboard fallback, and a plain-text download. Editing invalidates the previous prepared draft. Nothing is sent to or stored by the application server. `content/contact.json` currently records no verified email. A real destination/delivery implementation would require coordinated transport, privacy, legal and copy changes; the site does not imply one already exists. Users are asked to omit confidential financial records and sensitive personal data.

## Saro and Verity contribution

Only three contained, documented fragments enter this Asset foundation:

- Saro Product Links structure for the product navigation menu.
- Saro Post Grid hierarchy and responsive declarations for genuine Insights article links, without source photographs or fake dates.
- Verity Flow Tour text/visual hierarchy for the conceptual architecture frame, adapted to intrinsic content rather than fixed source positioning.

`lib/source-components.mjs` renders these fragments; `runtime/source-components.css` separates source-derived declarations from Asset integration overrides. [BUILDOUT_SOURCE_COMPONENTS.md](BUILDOUT_SOURCE_COMPONENTS.md) records actual source selectors, extraction hashes, adaptations, scope, isolated checks and licensing limits. Source fragments use Asset typography/palette. No complete Saro/Verity runtime, paid asset, external tracker, autonomous-AI code or new component-library dependency was added. The owner's local-use authorization is not represented as an independently verified redistribution license.

## File roles

| File or area | Responsibility |
| --- | --- |
| `site/`, source manifest | Untouched supplied published Asset source and provenance. |
| `server.mjs` | Loopback GET/HEAD delivery, original transport mapping, native public documents and exclusions. |
| `lib/compiled-port.mjs` | Narrow original compiled JSX replacement at delivery. |
| `lib/public-site.mjs`, `lib/html.mjs` | Shared public rendering and escaped native HTML helpers. |
| `lib/source-components.mjs`, `runtime/source-components.css` | Contained source-derived Saro/Verity fragments. |
| `runtime/public-site.css`, `runtime/public-site.js` | Asset-integrated public layout and meaningful browser interactions. |
| `runtime/atlas-view.mjs`, `content/atlas-cases.mjs` | Shared local Atlas views and canonical illustrative aggregates. |
| `content/public-content.mjs`, `content/insights.mjs`, `content/contact.json` | Editorial content, sourced articles and explicit destination state. |
| `branding/`, `brand/`, existing runtime adapters | Current STONEWARD text/identity and retained baseline enhancements. |
| `scripts/build.mjs`, current HTTP tests, `scripts/verify-public-buildout.mjs` | Served-module validation, public behavior checks and screenshot capture. |

## Verification and retained work

Run `npm run build`, `npm test` and `node scripts/verify-public-buildout.mjs --phase buildout-review-2` with the local server active. Use a new lowercase/digit/hyphen `buildout-*` phase name for each run. The browser harness targets 1440, 1024, 768, 390 and 320px and stores evidence in `artifacts/buildout/<phase>/`. Its reported counts and screenshots must be read and visually reviewed before recording a completed milestone. Final screenshot/browser outcomes are recorded in BUILDOUT_VERIFICATION.md; no controlled performance, cross-browser, legal or accessibility certification is claimed.

The old Next.js/Sprint/Linear app, auth, backend, financial functions, persistent investigations, notes/tasks, secrets, databases and prior uncommitted changes remain outside the active site in both retained backups. See [BACKUP_LOCATION.md](BACKUP_LOCATION.md). They are read-only recovery material for this milestone; do not alter, restore or delete them. The public server needs no credentials, environment file or database. No commit, push, deployment, reset or destructive operation is authorized or recorded here.


## Resume completion

The latest resume brief adds eight authored routes: the Products index plus Meridian, AI Analysts, Aegis, Strata, Signet, Relay and Nexus. The complete site has21 content pages plus404. `content/product-pages.mjs` contains three explicit explanatory states for each future direction; `renderProductStudy` uses the actual Verity-derived frame, while native accessible tab behavior changes authored content only. No source, finding, integration or financial record is fabricated. Six intended audience contexts now include sports finance as a potential application.

The source Asset hero/entry/layout remain in use; source files are untouched. Saro contributes the actual product-list hierarchy/CSS and editorial responsive grid, while its200ms nav timing/easing is adapted to native menu entries. Verity contributes its actual Flow Tour text/visual hierarchy/CSS plus300ms Choices timing/easing for native state entries. Travel distances, opacity ranges, typography/colors and semantic event handling are deliberate STONEWARD adaptations, not a claim that original foreign React components or animation runtimes were imported. Exact declarations, hashes and distinctions are retained in the source ledger and CSS comments.

Final evidence is in `artifacts/buildout/final-verification.json`, `backup-recheck.json`, `hero-comparison.json`, `settled-comparison/`, the two final capture run folders and the private `docs/BUILDOUT_COMPARISON.html` gallery. Source/backup hashes and all financial values are preserved. Local contact delivery remains unavailable; copy/download is real and explicitly not sent. No unrelated work or archived data was changed.


Startup follow-up: `scripts/dev.mjs` is the npm dev entry point. It reuses an identified working preview and refuses an unrecognized occupied port without stopping it. `server.mjs` provides the repository identity header. No new dependency or public backend endpoint was introduced. See the startup smoke evidence and verification report.
