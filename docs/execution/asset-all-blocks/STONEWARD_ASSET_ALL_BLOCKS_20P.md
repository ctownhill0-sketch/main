# STONEWARD GENESIS - MASTER ASSET REBRAND + COMPLETE SARO & VERITY BLOCK INTEGRATION
**20-page Codex execution specification | November 2026 | Public marketing website only**

> **ONE SENTENCE:** Keep the ENTIRE original Asset website - its routes, blocks, landscapes, compositions, images, animations, icons, typography, responsive behavior and interactions - as the literal public-site foundation; inject STONEWARD's brand and truthful copy; then inventory, port, adapt and actually use EVERY DISTINCT SUBSTANTIVE BLOCK from the supplied Saro and Verity exports across a coherent expanded STONEWARD public site, without degrading Asset or touching the archived authenticated Atlas application.

> **READ BEFORE WORK:** This document supersedes contradictory Asset-vs-Saro-vs-Verity design instructions from earlier chats. Asset controls design. Saro and Verity supply a complete, traceable block library and useful behavioral systems. Do not simply emulate a screenshot. Work from the actual ZIP files and the current repository. Do not commit, push, merge, deploy, reset, or delete backups without explicit authorization.

<!-- PAGE 01 -->
## PAGE 01 - The non-negotiable creative and engineering contract

You are acting as the implementation engineer, source-code migration specialist, interaction designer and rigorous QA lead for STONEWARD Genesis. The founder has already reviewed an Asset-derived public site and likes its visual character. The assignment is **not** a fresh website and **not** a redesign. Deliver the original Asset experience, fully STONEWARD-branded, then build the next level with all usable Saro and Verity blocks. Treat these priorities as ordered constraints, not interchangeable tastes.

1. **Asset is primary, permanent and literal.** Locate `asset-copy-site.zip`; examine its real content; preserve its full original page structure, header, footer, art direction, photography, background textures, images, icons, illustration overlays, gradients, spacing, type, responsive layouts, hover states, animated transitions, and every distinctive UI block. Keep original visual relationships intact even when copy changes. Preserve original assets byte-for-byte unless a specific graphic depicts the old company identity or contains an inaccurate product claim requiring a localized text/image substitution.
2. **STONEWARD is the rebrand, not a new theme.** Replace product/company identity, title tags, alt copy, relevant interface wording, and metadata. STONEWARD's tagline is `Built to endure.`; headline is `The intelligence behind institutional finance.`; supporting statement is `Understand financial relationships. See exposure clearly. Build on a stronger foundation.` Its vision is `The intelligence and operating infrastructure for global finance.` Atlas remains the flagship, in development.
3. **Use all Saro and Verity blocks.** Inventory every distinct substantive component, section, CMS pattern, interactive variant, form, menu, motion module and product UI from the two exports. Create a durable block registry with a named disposition for EACH. Retain a source-faithful reference version; turn each appropriate block into an Asset-styled STONEWARD block; give it a real destination on a relevant public page or a documented local component gallery if it would otherwise confuse visitors. No silent omissions.
4. **Asset visual primacy wins conflicts.** Incorporating a Saro or Verity block must not replace Asset's original block, change Asset's main type scale or global color system, or append 70 disconnected sections to the homepage. Introduce new pages or meaningful alternate views for the additional blocks. Distinguish block coverage from making every block visible above the fold.
5. **Product truth is inviolable.** Atlas is in development; Meridian and Aegis are in development; Strata, Relay, Signet are future concepts; Nexus is planned. AI employees, simulations and crypto monitoring are not live services unless actual tested infrastructure exists. No fabricated clients, testimonials, prices, source documents, source counts, credentials, or financial claims.
6. **Protect the private legacy.** The prior Sprint/Linear authenticated Atlas application and database are archived. Inventory and verify their backups; do not restore, refactor, overwrite, or deploy that system during this public-site assignment.

Final result: a visitor sees the unmistakable original Asset website, now STONEWARD, with an expanded site whose added pages and interactions reuse the supplied Saro/Verity work within Asset's design discipline. Pass/fail is based on source inventories, screenshots and functioning controls, not prose describing intentions.

<!-- PAGE 02 -->
## PAGE 02 - Safe startup, checkpoint and non-destructive execution

Start by inspecting the exact local `stoneward-genesis` folder, not by assuming an old Next.js structure. Previous reports indicate the active site may run through `server.mjs`, with files under `runtime/` and `lib/`; verify rather than infer. Read `AGENTS.md`, `CLAUDE.md`, latest handoff(s), package scripts, Git status, tracked/untracked changes, current route map, and any existing `artifacts/` comparison galleries. Work locally. Preserve ongoing edits, backups and existing server processes. Never confuse port occupancy with data corruption.

Required setup actions, performed in order:
- Record the current branch, status, head commit, untracked/modified files, public entry points, `npm` scripts, JavaScript/runtime version, and whether a build is currently active. Put this in `docs/asset-integrity/START_STATE.md` or the existing review directory without overwriting old reports.
- Inventory source ZIPs by exact filename and hash: `asset-copy-site.zip`, `saro-copy-site.zip`, `verity-copy-site.zip`. If an archive is not accessible, do not fake inspection. Identify it as unavailable and continue only with existing verified local source copies.
- Locate the complete backup of the prior Genesis/Sprint application and databases. Verify expected directories exist, sample key files are readable, and the backup is outside the active generated website. Do not print secret values, credentials, full database contents, or private financial data.
- Inspect listener ownership before running a second dev process. If `127.0.0.1:3000` is occupied by the healthy STONEWARD server, reuse it. If another process owns that port, identify it and select a safe alternate port or resolve only a confirmed project-owned stale process. Do not use indiscriminate `killall` commands.
- Take baseline full-page screenshots of the current STONEWARD public routes at 1440, 1024, 768 and 390 widths. Capture sticky states, menu-open state and representative interactive modules. Save references under a uniquely named, non-destructive comparison folder.
- Keep a detailed edit ledger listing file path, reason, template origin and QA evidence. Do not remove the original Asset snapshot; build changes in isolated modules with explicit namespacing.

Do not restart the project just to satisfy this prompt. Existing improvements, including the STONEWARD menu and Atlas illustration, are valuable work; preserve them unless they conflict with faithful Asset source preservation. If prior changes accidentally removed an original Asset block, restore that block in a reversible, well-scoped way while preserving unrelated STONEWARD content. Every significant change must be attributable to an exact source file, block and acceptance criterion.

The safety checkpoint is complete only when you know (a) what code runs the website, (b) where each template export lives, (c) which files have uncommitted edits, (d) where the archived application is protected, and (e) how to roll back your latest site-only changes without damaging user work. Do not commit, push or deploy as a substitute for a backup.

<!-- PAGE 03 -->
## PAGE 03 - Complete source inventory and traceability tables

Before edits, produce three source inventories driven by archive contents, not template descriptions. The official public references are `https://www.framer.com/marketplace/templates/asset/`, `/saro/`, and `/verity/`; use live pages to validate appearance and behavior where accessible. An exported Framer project may contain generated HTML/CSS/JS rather than original React source. Record exactly what you have, avoiding claims of editable components that are not present.

For Asset, create `ASSET_PAGE_BLOCK_MATRIX` with one row per original route, section, visual block, animation and interactive state. Columns: reference route and section anchor; source filename/asset(s); DOM/component boundaries; desktop/tablet/mobile layout; scroll and hover behavior; dependencies; current STONEWARD destination; preservation status; screenshot references; discrepancy notes. Source content is the authority. Do not assume the previous report's four pages is current or complete until verified.

For Saro and Verity, create `SUPPLEMENTAL_BLOCK_REGISTER` with one row for **every distinct substantive block** rather than only your favorites. Columns: template; source page; section title; variant names; original source file(s); CSS selectors; JavaScript dependencies; local assets; motion behavior; keyboard/touch behavior; fidelity reference; STONEWARD adaptation; planned route; implementation status; test IDs. Include small but important pieces such as button variants, badges, FAQ items, forms, CMS card/detail pairings, footer variants and mobile navigation. When multiple instances share one underlying block, record a canonical block plus all variant states.

Saro's public description names eighteen pages and twenty-five variant-based components including navigation/mega menu, footer, buttons, tags, app icons, FAQ, team, role, and testimonial cards. Verify those within the supplied archive; if absent, label them absent in the export. Verity's public description identifies an animated shader, dashboard use-case tabs, feature and benefits areas, comparison table, pricing toggle, FAQ, and conversion sections. Again, check actual files; never infer a specific component is present merely from the marketplace.

Implement an **evidence ledger** with these statuses: `PRESENT_SOURCE`, `PRESENT_RUNTIME_EXPORT`, `REUSED_DIRECTLY`, `RECONSTRUCTED_FROM_REFERENCE`, `ADAPTED_ASSET_STYLE`, `IN_PRIVATE_GALLERY`, `PUBLIC_ROUTE`, `BLOCKED_MISSING_FILE`, `DEFERRED_WITH_REASON`, `REJECTED_INACCURATE_CLAIM`. A block is not 'integrated' if it only appears in a spreadsheet. A source item is not 'reused' if you rewrote it from scratch. Count and report all rows by source and status.

Deliver the inventory early, but do **not** stop there. The main assignment is implementation. The inventory is what prevents forgotten sections and gives the founder precise evidence of what was retained, migrated and still pending.

<!-- PAGE 04 -->
## PAGE 04 - Asset must remain visually intact, block by block

Treat Asset as a complete designed experience, not a package of interchangeable UI pieces. First establish a private, read-only source mirror of every exported page as close to the live reference as export conditions permit. Then ensure the active STONEWARD website includes all source-derived page-level sections and their visual treatments. Do not cut sections merely because their original fintech wording does not match Atlas. Rebrand their written content, or preserve the source block in a local reference view while constructing the meaningful STONEWARD version within the same visual system.

For each Asset section validate: exact DOM hierarchy where practical; grid and flex proportions; minimum and maximum widths; vertical rhythm; backgrounds and section transitions; cards and radii; image aspect ratio and crop; overlay placement; icon geometry; layer depth; typography weights; heading wrapping; paragraph widths; button alignment; interactive entry and exit states; scroll offset; breakpoint-specific changes. Pay particular attention to visually distinctive pieces the founder explicitly loves: golden fields and mountains, image-backed infrastructure cards, floating white UI overlays, and the accordion where left-hand feature labels control a large landscape-and-software image.

Preserve all original supplied Asset images in their intended visual locations. Do not replace them with charts, stock photos, gradient blobs or generic 3D shapes. If an image contains the old wordmark, modify only the brand-bearing portion using a layered recreation, retaining image crop, illumination, contrast, composition and animation. If original generated content contains invented customer outcomes or fake source counts, keep the component design but rewrite the overlaid text truthfully; do not remove the entire block.

Original source route inventory must drive page completion. All source pages must render, with their content hierarchy and distinctive blocks intact. Additional STONEWARD pages may be created after the original pages are preserved, and must inherit the Asset design system. Do not falsely label a new route as a direct Asset copy if that page did not exist in the archive.

Create a visual restoration checklist: block present; original artwork present; original layout present; original interaction present; phone composition present; brand text changed; factual copy reviewed; compare image captured. Every check must have evidence, not just a verbal confirmation. Deviations from exact layout are allowed only when necessary for STONEWARD's longer text, truthful claims, accessibility or technical limitations; favor changing copy length rather than changing source composition.

<!-- PAGE 05 -->
## PAGE 05 - Exact visual system: typography, icons, backgrounds, animation

Read Asset's actual style rules and tokens. Create an authoritative design map of colors, font families, line heights, letter spacing, paragraph max widths, shadows, borders, grid spacing, breakpoints, gradients and image treatments. Do not blindly impose a second visual system because STONEWARD historically used Newsreader, Inter Tight and Abyss Blue. The user has approved the current Asset-derived site appearance. Preserve current working Asset visual choices as default, and apply the STONEWARD standing-stone wordmark and copy without breaking those choices.

Asset visual invariants include: its black environment, confident white typography, precise interface shells, dark UI surfaces, golden landscape images, restrained label pills, subtle dotted fields, fine borders, and carefully placed light interface overlays. Inventory these as reusable source tokens or exact local assets. Keep component ratios and spacing. Review desktop 1440+ and narrow phone ~390 with matched comparison crops; an image that looks right on desktop but switches to an unrelated mobile treatment is not a faithful port.

Motion is a requirement, not a decorative extra. Capture the original entrance, hover, scroll, accordion and image-swap behavior as both code and video/still sequences. Reuse the actual implementation where possible. If the ZIP contains a generated Framer runtime, isolate the required runtime mechanisms rather than embedding an entire redundant application for each borrowed section. Keep first-frame layout stable; minimize CLS; reduce shader and background work for devices that cannot sustain it; honor `prefers-reduced-motion` without making critical content invisible.

Icons must retain original stroke character, sizing and alignment. Don't replace original icons with arbitrary packages because installing a library is easier. When importing Saro/Verity icons, scope them to imported blocks; they should adapt to Asset's typography and button treatment unless the original icon animation is essential and remains visually coherent. Preserve the original decorative artwork and avoid role-restricted or fake credential imagery.

Define source-accurate acceptance: line breaks and image crops close to reference; no missing backgrounds; no dead hover or scroll states; no flickering or duplicated animation initialization; no hidden text while animations await intersection observers; scroll does not lock unexpectedly; mobile navigation does not allow background scrolling. The product can feel more interactive only after it remains faithful and usable.

<!-- PAGE 06 -->
## PAGE 06 - Brand injection: change the business, not the template

Perform a deliberate content replacement pass across headings, body text, metadata, logos, image alt text, buttons, Open Graph text, contact prompts, footers, legal references and example UI overlays. Do not treat a global `Asset` string replacement as sufficient: source strings can be embedded in images, JavaScript data or complex visual components. Review every occurrence in context and keep original layout dimensions.

Approved identity: `STONEWARD`; `Built to endure.`; `The intelligence behind institutional finance.`; `Understand financial relationships. See exposure clearly. Build on a stronger foundation.`; `The intelligence and operating infrastructure for global finance.` The company is building Atlas, institutional relationship intelligence. The primary CTA can be `Explore Atlas` and the institutional CTA `Request a briefing`, but implement only actual reachable destinations. Do not invent an email address or claim successful form delivery without configured infrastructure.

Fit truthful content inside original components. For the original Asset fintech hero, keep the exact hero hierarchy and illustration treatment; adapt copy lengths to preserve wrapping. For workflow automation or investing copy, substitute institutional relationship/exposure descriptions without suggesting trading, financial advice, live research feeds or autonomous decision-making currently exist. For original trust/metrics sections, substitute technical principles and evidence rather than fictitious client counts. For testimonials or logo walls, keep their layouts but use clearly labeled scenarios, technology demonstrations or real approved references; never present invented endorsement as genuine.

Use exact canonical fictional data if Atlas is illustrated: Bramvox every path $502.0m, excluded duplicate $242.0m, counted once $260.0m; Splendrel connected exposure $116.0m and 21.62% of an illustrative fund. Never infer missing line-item obligations or source documents. On other Saro/Verity illustrations, replace invented live numbers and growth metrics with honest concept labels rather than exotic financial pseudo-data.

Product status terminology: Atlas in development; Meridian in development (future digital-asset intelligence); Aegis in development (risk/investigation concept); Strata, Signet and Relay future concepts; Nexus planned; AI Workforce/AI Analysts future concept. Keep status labels contextual, compact and readable; don't turn the site into a wall of disclaimers. Users should understand what works today and what is a vision.

After the rebrand, run a string and asset review: identify residual old company names, irrelevant feature terminology, stray legacy title tags, duplicated menu links, broken alt text, and mismatched call-to-action labels. Supply a before/after textual diff for major page regions and a visual comparison proving that content substitution did not rearrange the original blocks.

<!-- PAGE 07 -->
## PAGE 07 - Asset's exact header, menu, footer and original routes

Begin with Asset's original navigation and footer behavior, not a from-scratch Saro nav replacement. Preserve original header geometry, logo position, link spacing, sticky behavior, active states, mobile collapse, backdrop and page transition treatment. The site's current expanded STONEWARD Products menu may be kept as a scoped enhancement, but it must not damage the source layout or obscure the hero on narrow viewports. Make a source-faithful header baseline and compare the enhanced version separately.

Recommended active public navigation, adapted to space: Platform, Atlas, Solutions, Company, Insights, Products, Request a briefing. The Products menu may list Atlas, Meridian, Aegis, Strata, Signet, Relay, Nexus, and AI Workforce with honest status descriptions. Keep labels readable and concise; scrolling or two-column structures can handle size on desktop; mobile requires usable contained scrolling, focus trap only where appropriate, `Escape` dismissal and body scroll locking. The menu must not trap users on an overlay.

Keep all original Asset routes and their page-specific content sections. If Asset only provides a subset of the STONEWARD destination pages, do not invent source provenance: create additional routes later using Asset primitives plus mapped Saro/Verity blocks. For the original pages, preserve their specific design even when page titles change. Route definitions, hash anchors, canonical URLs and internal link behavior should be systematically checked.

Footer: retain Asset's structure and visual proportions, but replace corporate identity and links with real STONEWARD destinations, accurate product statuses, terms/privacy pages and a working contact option. Do not add dead social icons or fabricated global offices. If an Asset footer visual exists, preserve it. If a Saro footer carries a superior specific interaction, implement that behavior behind the Asset appearance rather than simply swapping footers.

Test navigation under keyboard, pointer, touch and assistive technology semantics. Check click versus hover opening; close behavior on route change; focus return; responsive hit targets; visual stacking above image/scroll effects; sticky header transitions; no double menu mounts; no console warnings; no scroll position jump. Add browser tests for routes and menu states. User approval is based on both visual continuity and correct behavior.

<!-- PAGE 08 -->
## PAGE 08 - Preserve the golden landscape / infrastructure three-card block

The founder explicitly wants the full Asset 'Adaptable Infrastructure' composition: black/dotted section background, landscape photography with golden fields and hills, three large edge-to-edge image cards, pale floating interface overlays, restrained icons and dark explanatory panels. This block must survive the STONEWARD migration. Find its exact source assets and CSS; note desktop image crop, mobile stacking, breakpoint offsets, overlay dimensions, visual entry and animation behavior.

Preserve the source order and image selection. Do not replace these beautiful backgrounds with generic finance graphics. Preserve the three-card card/overlay proportions, fonts, image borders and hover treatment. Keep any original floating icons, central radial visualization or stacked data-source UI as graphics, but rewrite claims: raw `973 sources`, `251 sources` or `22 sources` are not real STONEWARD connection counts and must not appear as verified product activity.

Suggested STONEWARD overlay copy while respecting exact sizes: `Connected Intelligence` (making permitted records navigable), `Institutional Models` (future purpose-built analytical workflows), `Evidence & Provenance` (showing the basis and limits of conclusions). For the short card descriptions use concise institutional wording: "Bring authorized financial records into clearer context"; "Model relationships and review assumptions"; "Keep sources and uncertainty visible." Keep the text density close to Asset; avoid increasing card heights to fit marketing essays. If source copy is intentionally beautiful, preserve its rhetorical rhythm but correct financial claims.

Allow useful Saro/Verity interaction code to enhance these existing cards only if the source photography and layout stay intact: image mask reveals, staggered entrances, hover overlay shifts, tab content state, reduced-motion fallback. Provide an implementation map showing Asset card image files, adapted overlay components and any supplementary interaction function copied from another export.

Visual QA must compare at the same scroll position, not simply a page-length composite. Check that the field horizons remain level, cards align, overlays stay within image bounds, imagery uses correct `object-fit`/crop, explanatory panels are equal-height where intended, and mobile uses legible text rather than scaled-down desktop content. Block all display of unsubstantiated live-data assertions in the third card. This specific section is a mandatory acceptance artifact with before, source and after captures.

<!-- PAGE 09 -->
## PAGE 09 - Preserve the Asset interactive accordion + image showcase

The second signature Asset block uses a left-side feature accordion and a large right-side scene: a verdant landscape or tree/field image with a floating, light financial software panel. Treat this as a full functional component, not a screenshot. Find the actual JS/CSS/assets behind tab selection, image swaps, text expansion, transitions and height calculations. Preserve its image background, proportions, typography, feature-list spacing, active indicator and overlay visual. Keep source animation timing as close as feasible.

Rebrand the original feature topics into five STONEWARD interactions that fit the source structure: `Explore financial relationships`, `Reconcile exposure`, `Investigate with Atlas`, `Explore AI Analysts`, and `Connect institutional information`. If the original section has exactly five tabs, preserve that count. Every tab must change both its written explanation and the accompanying UI overlay. Do not simply edit an accordion label while leaving an unrelated market-analysis image frozen to the right. Reuse Asset's original scene and animate a new corresponding layer within it.

Suggested visuals: entity-relationship explorer; Bramvox $502m-$242m=$260m reconciliation; illustrative investigation steps and review question; scripted AI analyst workflow explicitly marked concept; permissioned-record data architecture labeled proposed. Avoid copy that implies automated market execution, trade advice, live data access or source integrations that have not been built. Each state should be coherently scripted and fully keyboard-operable.

Implementation details: one authoritative state owner; active tab indicator and ARIA semantics; clear visual selected state; enter/exit transitions that do not mount duplicate event handlers; mobile mode switching from side-by-side to stacked view; overlays sized for phone; focus stable after transition; if animations require a library, prefer the already installed stack. Maintain the source background image at all stages unless the original implementation intentionally swaps it.

Capture five states at desktop and mobile; record behavior in an automated interaction test. Use a source-to-output matrix: original Asset image, selected panel, adopted source JS handler, adapted content, verification. If necessary to keep original readability, use concise copy rather than resizing the whole composition. This is a mandatory block, not optional future polish.

<!-- PAGE 10 -->
## PAGE 10 - Complete every remaining original Asset block, not just the favorites

After the hero and two signature image sections, systematically preserve the full remainder of the Asset website: feature modules; background/artwork combinations; benefits; integrations and connector visuals; business proof/credibility layout; About and company story; process/how-it-works; trust/security; FAQ; original pricing presentation; CTA; original footer; responsive/canvas effects; error, contact and legal pages where provided. Use the actual source inventory to avoid assuming exactly which blocks exist in this export. Keep the original block hierarchy and visual designs even when content changes.

Pricing requires special treatment. Keep the **design of the original pricing cards and toggle** in a private template reference. On the public STONEWARD site do not display $0/$49/$99 as genuine commercial plans. Reuse the card construction and animation to present truthful options such as `Explore Atlas`, `Discuss a design partnership`, and `Request an institutional briefing`. If a billing toggle's only purpose was changing nonexistent prices, preserve its behavior in the internal component gallery rather than putting a misleading switch on a live public page. Never claim a program is accepting customers or contacts unless approved.

Proof and people components: all illustration and decorative portraits may be preserved as artwork only when they cannot be confused for real STONEWARD staff, reviewers or customers. Replace original customer-name labels and quote attributions with source-backed factual use cases, design principles or clearly illustrative example narratives. Do not manufacture logos, awards, SOC 2 badges, AUM, bank partnerships, usage statistics or client outcomes. Maintain visual composition, typographic weight, carousel behavior and image framing.

Feature copy should be grounded in Atlas's planned relationships, exposure, evidence and investigations. A language review must flag an Asset phrase that claims live market forecasting, portfolio optimization, investor performance or 'trusted data across thousands of integrations' without evidence. Keep product messaging aspirational where necessary, not falsely operational.

Produce a complete `ASSET_COVERAGE` scoreboard listing every original block and route as retained / adapted / private reference / unavailable; screenshots and tests must support each status. The absolute requirement is **no original Asset block silently disappears**. A later Saro/Verity block can complement an Asset block, never delete it just because it seems repetitive.

<!-- PAGE 11 -->
## PAGE 11 - Saro: exhaustively collect every block and its variants

Saro is not just a page-style inspiration source. Treat its supplied export as a block system to harvest comprehensively. Its public listing describes eighteen pages, including Home, six product pages, Pricing, Solutions, Customers, About, Blog, Contact, Privacy, Terms, 404 and CMS detail pages, plus twenty-five variant components. Verify counts and actual page names within the ZIP. For EACH block on EACH page, identify reusable implementation and all variants. Do not inspect only the homepage or a screenshot.

Inventory at minimum: hero and announcement; floating app icons; navigation/mega menu/scroll state; buttons, tags, label and icon variants; product feature tabs; sticky scroll chapters; payout/motion illustrations; financial graphics; step-by-step flows; card decks; testimonials; logo-wall; user/customer stories; feature comparison; tier selectors; FAQ accordion; teams and role cards; contact and newsletter forms; article cards and CMS details; custom 404; loading state; page-footer variants; responsive mobile states. This is an **audit list to investigate**, not a claim that every named item is inside the specific ZIP.

Port directly usable styles, markup, JS handlers, SVGs, sprites and images into a source-preserved `references/saro/` copy and a namespaced component implementation. If the archive supplies only rendered Framer runtime, preserve reference output and reconstruct the interaction accurately in the active runtime. For images with Saro identity, separate design from untrue brand copy. Do not pull a whole duplicate CSS global reset into Asset.

The full Saro component registry must expose variants: idle, active, hovered, expanded, disabled, focused, mobile, reduced motion and content empty, where relevant. Record source filename, original DOM selector or component, exported assets, original behavior, adapted Asset tokens, intended STONEWARD route, QA test and screenshot. Keep exactly one canonical implementation per behavior when multiple pages reuse it.

Important rule: 'use all Saro blocks' means all distinct meaningful blocks are preserved and represented in a STONEWARD destination or local gallery. It does **not** mean paste every Saro block sequentially below the Asset homepage. Bring product storytelling into Atlas/Meridian/Aegis pages, editorial components into Insights, enterprise-style contact blocks into Contact, and CMS/article patterns into the site where applicable. If a template pricing, quote or customer-logo variant cannot be truthfully published, keep it in a local review gallery, not as fake social proof.

<!-- PAGE 12 -->
## PAGE 12 - Saro: mapped use across the expanded STONEWARD website

Create an explicit Saro destination map so every useful source block produces practical value. Do not hide behind 'selectively integrated' as a vague claim. All unique source blocks need a proposed placement and an implementation status, plus a testable reason if not publicly displayed. Work from the exact export. Use Asset typography and backgrounds around the transferred behavior; where Saro's styling is key to a motion/interaction, preserve the relevant geometry while adapting surrounding surface styles.

Recommended destinations: Saro mega-menu logic -> existing Asset STONEWARD Products menu, preserving its look; product tabs and interface swap transitions -> Atlas and Meridian showcases; sticky step storytelling -> Atlas financial relationship explanation; horizontally sequenced panels -> Platform architecture; detailed product page skeletons -> additional Atlas, Meridian, Aegis, Strata, Signet, Relay and Nexus pages; FAQ accordion -> Company/Contact; article and CMS card/detail patterns -> Insights; company/team/role cards -> actual team only if verified, otherwise methodology or concept-role directory; customer story template -> private unpublished proof library until real permissions exist; testimonials and logos -> local component gallery unless approved authentic content exists.

Do not fake functionality: contact form submit must have a real configured destination or explicit non-submission path; newsletter block must not imply a live mailing list if unavailable; pricing cannot publish invented charges; account signup cannot promise an app if the authenticated Atlas application is archived. A true Saro block may be present in the local source library even though its active public use is blocked on truthfulness or infrastructure.

Replicate the original Saro interactive behavior as a baseline test: opening a mega menu, animated text, button hover, tab selection, parallax/scroll sections, CMS card routing, mobile menu, sticky layout and any custom 404 logic. Then test the Asset-styled STONEWARD derivative for the same user-visible behavior. Save a simple paired demonstration for each imported category.

For every source component, the final report must say whether the original code was copied with minimal changes, transpiled/adapted, isolated as a generated runtime, or reconstructed from browser observation. Do not describe a rewrite as an exact port. The purpose is to obtain the original high-quality building blocks without corrupting the Asset site's distinctive visual identity.

<!-- PAGE 13 -->
## PAGE 13 - Verity: exhaustive dashboard, shader, interaction and content blocks

The supplied file is `verity-copy-site.zip`, associated with the Verity template (not the similarly named Verrity). The public Verity description includes a dark cinematic hero, shader backgrounds, interactive dashboard/use-case tabs, social proof, product feature cards, how-it-works, benefits, comparison table, testimonials, integrations, pricing toggle, FAQ, CTA, contact/legal and account-related pages. Verify the archive directly. Inventory EVERY distinct full-width section, nested block, UI overlay, dashboard state, motion effect, form element and variant.

Do not stop with the four attractive dashboard screenshots. Inspect the shader's shader/runtime dependencies, canvas lifecycle, reduced-motion behavior, background fallback, GPU overhead and responsive mode. Inspect scroll animations for easing, intersection thresholds, transform origins and stacking contexts. Inspect product cards and use-case tabs for actual state changes, not just screenshot replacements. Identify button, accordion, pricing switch, comparison and form handlers; record which rely on Framer-specific features or third-party services.

Create a local protected Verity source reference and a `VerityBlockRegistry` that includes each component's source path, intended STONEWARD adaptation, available states, performance profile, required assets and exact QA procedure. Prefer adapting actual code; do not render the entire Verity site as an iframe inside STONEWARD. Avoid duplicate runtime packages, double scroll controllers, global event handlers and CSS reset conflicts. Each block should be independently mountable and removable.

Useful destinations: dashboard and use-case tabs -> Atlas/AI Workforce; animated shader -> select product hero/background modules, only with excellent performance; layered feature cards -> Aegis and Strata concepts; 'how it works' -> research workflow; comparison table -> honest methodology matrix rather than invented competitors; integrations UI -> proposed/authorized data architecture; testimonials -> local gallery until real endorsements; pricing toggle -> non-public gallery unless actual pricing exists; FAQ -> Platform and Contact; account screens -> local demonstration library, never a fake public login.

Remember source truth: Saro and Verity expansions are part of a STONEWARD public marketing site with illustrative demonstrations. They do not establish deployed AI employees, crypto surveillance, authenticated apps, real data connections or security certifications. Preserve visual quality while removing false operational implications.

<!-- PAGE 14 -->
## PAGE 14 - Verity: premium motion with precision and performance

Verity motion is valuable because it creates visual payoff and makes software concepts understandable. Preserve actual interaction models where appropriate: reveal timing, multi-layer transitions, dashboard tab crossfades, product screen stacking, subtle pointer responses, scroll-choreographed story beats, hover motion and graceful exits. Every effect must be traced to an inspected source file or a documented browser reconstruction. "Inspired by Verity" is not acceptable as evidence of direct source reuse.

Develop a central motion integration adapter inside the current active runtime. It should scope initialization/teardown to individual mounted blocks, respect `prefers-reduced-motion`, avoid frame-by-frame layout changes, prevent excessive re-renders, and clean up listeners. Use requestAnimationFrame only where appropriate. Avoid fragile global DOM selectors and double mounting when navigating between pages. Any WebGL/shader effect needs a static fallback and should stop offscreen or when the page is hidden when technically feasible.

Produce motion demonstrations in three quality tiers: (1) source-faithful port; (2) Asset-compatible adapted effect; (3) mobile/reduced-motion fallback. For each unique Verity effect capture original reference and STONEWARD result with matching timing frames, note any discrepancy, and test important state changes. Do not measure fidelity only with still images when the actual user request concerns animation.

Primary applications: Atlas source-to-exposure transition; AI Analyst concept workflow (task, evidence, proposed result, human review); Meridian read-only address relationship preview; Aegis risk-alert inspector; Nexus architecture node selection; and a polished but restrained homepage scroll reveal. Keep the brand's architecture-becoming-intelligence metaphor. Visual effects should teach users which entity, node or workflow state changed. No 'neon crypto casino' motion, particle storms, spinning logos or constant full-viewport page hijacking.

Performance gates: meaningful content must render without waiting for motion; no persistent GPU saturation or oversized canvas on mobile; stable text contrast; no scroll traps; no jitter when crossing sticky boundaries; controls work if animations are disabled; page still accessible with keyboard. Add a route-wide `prefers-reduced-motion` smoke test, monitor console warnings, and capture at 1440 and 390 widths. Any spectacular Verity effect that violates performance or fidelity goes in the gallery until corrected rather than being forced onto the live homepage.

<!-- PAGE 15 -->
## PAGE 15 - 'Use every block' without making a Frankenstein homepage

Interpret 'use all the blocks' concretely: **100% source-block accounting plus 100% reasonable deployment to STONEWARD routes or a maintained local library; public pages remain curated and cohesive.** Build a small block gallery/review route accessible only in the local development environment (for example `/__design-lab`, never publicly deployed) with an index of the original Saro/Verity blocks and the Asset-styled adaptation beside each. A user should be able to compare states, inspect source filenames and navigate to a deployed instance, without hunting manually through a ZIP.

Group the registry into categories: typography/labels; buttons/controls; navigation/menus; interface and product showcases; animated illustrations; scroll/sticky; data visualization; cards/grids; proofs/testimonials; FAQs; forms; pricing/comparison; CMS/editorial; footers; utility/404; account/auth templates; ambient backgrounds/motion. For every distinct item maintain `reference`, `adapted`, `public destination`, `test evidence`, `status`. Source page duplicates should be represented as usage links to the canonical block, not inflated block counts.

Rule for public placement: first keep every original Asset section in the original source order. Then use Saro and Verity additions primarily on newly built product, platform, solutions, company, insight, contact and concept pages. Homepage additions should be selective: one strong interactive Atlas demonstration, the original Asset visual features and infrastructure imagery, concise ecosystem and conversion sections. Avoid duplicating five accordion systems one after another simply to show coverage.

When a block is inappropriate for factual reasons, preserve its implementation and inspectability locally: invented client quote cards, fake company logos, live plan billing, unsupported regulatory badge, speculative stock charts, fake AI account login or unconnected newsletter. It must not appear as a real public STONEWARD claim. Document this as `IN_PRIVATE_GALLERY` with explicit rationale; that is a valid preservation state, not omission.

Source versus adaptation must remain obvious to the developer: `references/saro/*` and `references/verity/*` stay read-only; `src/components/saro-adapted/*` / `verity-adapted/*` or equivalent current-runtime paths contain scoped integrations. Do not assume those paths exist - fit the architecture actually found. Design tokens stay Asset-owned; animations and complex behavior may originate in Saro or Verity. Every deployed block passes source comparison, mobile tests, keyboard review and a truthful-content check before release consideration.

<!-- PAGE 16 -->
## PAGE 16 - Public-site architecture and route-by-route block mapping

Build beyond the original Asset pages using a coherent route system, but do **not** throw away Asset's existing source pages. Maintain original Asset routes where possible; use appropriate redirects and content mapping for STONEWARD's product language. Create a route-to-block plan and then implement it. Prioritize these destinations while respecting actual export/runtime capabilities:

`/` - original Asset homepage, now STONEWARD: every original Asset section preserved; the founder's golden landscape/infrastructure cards and interactive left-feature/right-image section mandatory; a premium Atlas illustration and a concise product ecosystem; no massive collage of Saro/Verity blocks.

`/platform` - Asset-styled long-form architecture with Saro sticky sections, Verity layered motion and Nexus conceptual diagram; explain financial entities, obligations, evidence and permissions; do not claim live shared infrastructure. `/atlas` - primary detailed flagship page with a Saro product-story structure and Verity interface tour, plus correct Bramvox and Splendrel summaries. `/products/meridian`, `/products/aegis`, `/products/strata`, `/products/signet`, `/products/relay`, `/products/nexus`, `/products/ai-workforce` - substantial future product descriptions with a meaningful illustrative interaction per page; use Saro/Verity page blocks to establish real depth without suggesting deployment.

`/solutions` and credible child pages - private credit first; investment banking, asset management, digital assets and sports finance as possible use cases, not current partnerships. `/company` - actual company story and principles using source-faithful card layouts and truthful content; avoid stock portraits presented as staff. `/insights` and detail pages - source-backed writing and CMS-like patterns from Saro, no fabricated research claims. `/contact` - real configured submission or an honest alternative, no pretend delivery. `/privacy`, `/terms`, `/404` - appropriate existing/source-derived formats, provisional legal copy where needed.

Use a common STONEWARD header/footer based on Asset. Navigation labels should not imply self-service subscriptions or public account signup if none exist. Product names may be linked with status labels, concise summaries and appropriate accessible hover/focus states. No 404 from a visible product link. Ensure shared content modules are data-driven where that improves maintainability, but don't render eight visually identical title/icon/card pages; the imported Saro/Verity blocks should provide real compositional diversity under the Asset style.

Document the route and block allocation before broad implementation, update it after each milestone, and run link integrity checks at the end. The public pages must look like one company built them, not three templates stitched together.

<!-- PAGE 17 -->
## PAGE 17 - Atlas and real financial demos must be honest and excellent

Atlas is the flagship; it needs the deepest product narrative and the strongest Saro/Verity interactive block adaptation. A public illustration is not an authenticated production system. Implement interactive, stateful educational demonstrations for the relationship graph, aggregate reconciliation, investigation sequence and evidence boundaries. Use an explicit finite set of fictional or abstract records; the available data must drive the interface rather than display decorative numbers unrelated to the selected case.

Bramvox remains exact: gross/every path $502.0m; excluded duplicate representation $242.0m; counted once $260.0m. Use the deterministic arithmetic $502.0m - $242.0m = $260.0m. Splendrel: connected exposure $116.0m and share 21.62%. Do not invent a Splendrel duplicate amount or fictitious granular borrower source records. When only aggregates exist, show an aggregate explanation with a visible data limitation; design can still make the aggregate flow engaging through transitions and selected panels.

Good interactive Atlas states: case selector; explore context; inspect paths (only real supplied paths, otherwise conceptual groups); identify duplicates; reconcile counted-once exposure; review evidence, distinguishing available summary from absent supporting documents. Saro's sticky product story can make this feel guided. Verity's dashboard transitions can make the selected analytical state visibly change. Asset's dark/silver palette must control the outer composition. Add a reset action that actually restores state and keyboard navigation that works without a mouse.

AI Workforce on the site can show conceptually what a credit analyst, research analyst, risk analyst, document reviewer and operations assistant might do. Create prewritten illustrative workflows with steps such as task -> evidence -> draft finding -> human approval. Clearly label concept status; do not claim an LLM executed work if no authorized backend exists. Meridian can show read-only illustrative tokenized-asset and wallet-relationship concepts without fake live blockchain data. Aegis can have a conceptual risk alert inspector; Strata a simple capital stack; Signet an entity record; Relay an approval state machine; Nexus a product-to-data architecture map. Product demos should be meaningful, not merely moving cards.

Run data fidelity tests and screenshot captures for each significant interactive state. A source-backed financial intelligence company earns trust by acknowledging missing evidence. Don't sacrifice that distinction to make the site look busier.

<!-- PAGE 18 -->
## PAGE 18 - Replace template filler while retaining visual compositions

The current site has historically exposed template-like `Principles`, illustrative pricing and generic dashboard imagery. Preserve the original Asset block compositions, but replace content that makes STONEWARD look unfinished or implies nonexistent products. This is a content substitution problem, not a reason to remove designs. The original block variant must remain available locally and the public variant should be equally beautiful.

Principles: Structure, Evidence, Reconciliation, Human Judgment, Boundaries, Endurance. Use precise, non-promotional copy and the original card structure. If original portraits are decorative and cannot be confused with real staff, contextualize appropriately; otherwise retain block layout but replace the portrait content with original/authorized abstract graphics or small financial-diagram fragments. Never imply a fictional portrait is a client who vouched for STONEWARD.

Pricing: don't show original $0/$49/$99 amounts as STONEWARD plans. Adapt the original pricing block's three-card geometry to `Explore Atlas`, `Discuss a design partnership`, `Institutional briefing` or a comparable truthful engagement pathway. Keep original toggle source behavior in the local gallery if no real tier prices exist; do not present a functioning billing interval toggle over fictional amounts. Each CTA must land on a real usable page or a transparently described request path.

Testimonials, rankings and proof: keep all Saro/Verity testimonial and social-proof components as source blocks with actual animation. Publicly use only genuine approved people, companies and results. Until then, map testimonial-type visual patterns to labeled example workflows, research-methodology statements, FAQ or source-backed demos. Maintain a gallery ready to populate with true customer proof later. Do not invent investors, banks, sports teams, crypto exchanges, certifications, press articles or institutional customers.

Contact: if the underlying submission service is not configured, give users a truthful working alternative, not a celebratory success toast that discards messages. Privacy/Terms: do not silently publish template boilerplate as completed legal review; preserve page design and mark provisional legal content internally where appropriate. Product language: never confuse marketing-page concept art with live ledger, custody, investment banking or autonomous AI services.

The completed website should be visually full and commercially credible because the actual Asset blocks are preserved, Saro and Verity improve real interactions, and every claim is measured and specific. It should not look 'unfinished' merely because it does not invent prices or customers.

<!-- PAGE 19 -->
## PAGE 19 - Exhaustive visual, interaction, accessibility and performance QA

Quality assurance must prove both source fidelity and expanded block usefulness. Run matching captures of source Asset, before STONEWARD, and after STONEWARD at 1440, 1024, 768, 390 and 320 widths. Separate images for whole pages, individual original Asset blocks, imported Saro/Verity blocks, and important interaction states. Keep exact viewport, scale and browser conditions stable. Use a visual comparison gallery with side-by-side views and explanatory annotations for intentional copy changes.

Create a block-level test plan spanning: original Asset page/section presence; golden landscape asset hashes and intended crop; interactive left-side accordion driving a changing right-side UI; source image stability; original scroll/hover transitions; Saro menu and product-tab behavior; Verity dashboard tab and motion state; responsive footer, CMS cards, forms, FAQs, comparison table, pricing/toggle reference, testimonial reference, loaders and 404 where present. For components in the local gallery, test that they mount, show core states and do not leak styles or throw errors. For deployed public blocks, test visible navigation and interaction from actual site routes.

Accessibility: semantic navigation, buttons as buttons, `aria-expanded`/selection where appropriate, focus visible, correct keyboard order, Escape and outside dismissal, no focus traps, contrast, reduced motion, accessible explanations of financial visualizations, tap target sizes, no hover-only critical information. On mobile validate overlays, clip/overflow, sticky conflicts, scroll locking and portrait layouts. On low-power devices throttle or simplify shader effects while preserving content.

Performance: no duplicate Framer runtimes initialized on every route; no unnecessary dependencies; lazy-load heavy block assets only when safe; ensure images use correct dimensions/responsive sources; avoid layout shifts and memory leaks; review console errors and long animation tasks. Route checks must validate actual content, not just HTTP 200. A production build or equivalent must succeed, and any unresolved third-party integration must be explicitly reported.

Provide a quantified QA report: total source blocks by template; number directly copied, reconstructed, adapted, publicly deployed, gallery-preserved, blocked and unresolved; route coverage; desktop/mobile screenshots; functional browser tests; unit tests; build result; known issues. Do not claim pixel perfection, passing tests or successful contact delivery without verification.

<!-- PAGE 20 -->
## PAGE 20 - Execution milestones, deliverables and final instruction

Execute now, locally, from the existing working tree. Avoid producing a lengthy theoretical plan without implementation. Sequence milestones so the founder can review changes without risk:

**Milestone A - Preserve + baseline.** Current process, working files, ZIP hashes, prior application archive, route inventory, source Asset mirror, screenshot baseline. No destructive changes.

**Milestone B - Complete Asset fidelity.** Inventory every original Asset route/block, restore missing originals, retain all source imagery and motion, inject STONEWARD branding/copy, verify navigation. Mandatory feature: golden three-image infrastructure block, original left-accordion/right-image financial-intelligence block, and all other actual Asset sections.

**Milestone C - Full Saro block migration.** Inspect every route/variant; create protected reference; port or reconstruct each substantive unique block; implement Asset-compatible versions; map each to a public route or a local block gallery; exercise original and adapted states.

**Milestone D - Full Verity block migration.** Do the same for shader, dashboard, feature, comparison, testimonial, pricing, FAQ, form, account/404, motion and every other actual block. Ensure reduced-motion and performance fallbacks. No blanket inclusion of a competing visual theme.

**Milestone E - Expanded STONEWARD site.** Allocate imported blocks across Platform, Atlas, Products, Solutions, Company, Insights and Contact pages. Atlas first and deepest. Additional concepts are clearly future-oriented; no fabricated business evidence.

**Milestone F - QA + handoff.** Run all relevant builds and automated/browser tests; capture visual comparison gallery; complete exhaustive block registry; summarize unfinished dependencies honestly. Preserve exact file locations, commands and resume notes for any later interrupted session.

At completion provide: (1) running local URL and command; (2) source ZIP inventory and hashes; (3) original Asset source-block coverage; (4) complete Saro block coverage; (5) complete Verity block coverage; (6) route-to-block placement matrix; (7) direct source reuse versus reconstruction ledger; (8) source/baseline/final screenshots; (9) functional test and build reports; (10) status-claim audit; (11) preserved legacy-application backup location; and (12) a prioritized list of future engineering work separate from public UI.

**Strict prohibitions:** no new repository; no restarts of the design from scratch; no silent removal of Asset blocks; no stock-photo substitution for the original gold-field imagery; no generic replacement card systems; no fake social proof; no invented money metrics or operational product claims; no deletion of backups; no restoring the archived private app; no unapproved commit, push, merge, deploy or destructive reset. If the archive is static rather than editable source, reuse it faithfully and document any exact behavior that requires reconstruction.

**FINAL ORDER:** MAKE THE WHOLE ORIGINAL ASSET SITE THE STONEWARD WEBSITE, BLOCK FOR BLOCK. RETAIN ITS IMAGERY AND ANIMATIONS. REBRAND ONLY WHAT NEEDS REBRANDING. THEN ACCOUNT FOR, PORT AND USE ALL DISTINCT SUBSTANTIVE SARO AND VERITY BLOCKS IN A MAINTAINABLE ASSET-STYLE PUBLIC-SITE SYSTEM. PROVE IT WITH SOURCE MAPS, WORKING INTERACTIONS, RESPONSIVE SCREENSHOTS AND PASSING TESTS. FINISH THE ACTUAL BUILD.
