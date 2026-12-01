# 03 · Implementation

Work dates: 20 and 22 November 2026 (one continuous pass, resumed after a session restart). Restoration point taken before any edit: `~/stoneward-genesis-backups/pre-refinement-2026-11-20-104812/` (code tarball with SHA-256, plus a per-file hash manifest). The file list below is computed from that manifest, not from memory.

**Byte-identical to the restoration point:** every file in `content/`, including `atlas-cases.mjs` (Bramvox 502/242/260, Splendrel 116/21.62%), `product-samples.mjs`, `workflow-samples.mjs`, `ask-atlas.mjs` and `financial-visualizations.mjs`, and the whole supplied `site/` export. **Removed files: none.** No commit, push, merge, deploy or reset.

## Batch B: Home and Atlas

| Change | Files | Why |
| --- | --- | --- |
| Retired "A longer view. A focused beginning." and "Start with a concrete question." The `#reviews` and `#pricing` anchors are kept as zero-height spans | `lib/transformation-content.mjs`, `server.mjs` (restore slot emits an anchor for an empty slot) | The first repeated the closing copy and Home's overview photo; the second was a duplicate briefing CTA one screen above the closing CTA |
| Closing panel carries "Discuss a design partnership" and "Discover the company vision" | `lib/cinematic-home.mjs`, `runtime/cinematic-home.css` | No link lost |
| Product tabs preview each product's own photograph; principles section uses an unused owned photograph | `lib/cinematic-home.mjs` | Removed the 2nd use of `c72af580` and the 2nd/3rd uses of `36ed3f58` on Home |
| Slot spacing: doubled inner margins removed inside Home slots | `runtime/cinematic-home.css` | 275–384 px gaps became 155–240 px (Asset rhythm) |
| **Atlas investigation file** replaces the Axon counting scene on `/atlas` (`#reconciliation` anchor preserved) | new `lib/atlas-investigation.mjs`, `runtime/atlas-investigation.{css,js}`; `lib/product-journeys.mjs`, `lib/four-template-assets.mjs`, `lib/five-new-assets.mjs` | The page counted Bramvox three times. It now counts once in the story and investigates once: question, records, calculation, duplicates, limits, review, summary, CSV, reset |

## Batch C: product differentiation

| Product | Files | Summary |
| --- | --- | --- |
| Nexus, Aegis, Strata, Meridian | new `lib/product-signatures.mjs`, `runtime/product-signatures.{css,js}`; `lib/product-journeys.mjs`, `lib/product-marketing.mjs` (Strata hero backdrop, `benefits` option, closing photos) | Four distinct compositions built on the existing sample data. Details in `02_VISUAL_DIRECTION.md` and `docs/refinement-20261120/PRODUCT_SIGNATURES.md` |
| Signet | `lib/product-signatures.mjs` (`renderSignetRecord`), `lib/product-journeys.mjs`, `lib/four-template-assets.mjs` | Identity record card from the existing `signetProfiles`; replaces the shared feature tabs (and their Gherkin photo) |
| Relay | `runtime/relay-exception.{js,css}` | Word reveal restored to Ordina's compiled configuration; fixes about 2.2:1 contrast while words were unlit |
| Meridian | `lib/four-template-assets.mjs` | No longer loads the Strand WebGL bundle (its field made it look like Home) |

## Batch D: AI Workforce and supporting pages

| Change | Files | Why |
| --- | --- | --- |
| Analyst index numbers and role labels `#6f6f6f`/`#7d7d7d` → `#9a9a9a` | `runtime/analyst-marketing-story.css` | axe `color-contrast` (3.6–3.9:1) on Home, `/resources/demonstrations` and AI Workforce/Analysts |
| `/documentation`, `/resources` and the Company vision block use unused owned photographs | `lib/transformation-content.mjs`, `lib/alphaos-labrina.mjs` | Fewer routes repeat `70b82966`, `ae347d84` and `36ed3f58` |
| Industry heroes: Investment Banking, Asset Management, Digital Assets, Sports Finance, Corporate Finance and Private Equity each get their own photograph (Private Credit keeps its established one); `photo()` accepts signature renditions | `lib/editorial-pages.mjs`; `tests/editorial-pages.test.mjs` (now checks a rendition's declared size equals its file) | The route audit showed four photographs opening ten supporting pages |
| Contact: server-side validator prepared, **not connected** | new `lib/briefing-request.mjs` | Ready for a reviewed endpoint (limits, topic allowlist, honeypot, control-character stripping, refusal of card and account numbers). Nothing imports it; the page stays a local draft |

## Batch E: images, motion, accessibility, performance

| Change | Files | Why |
| --- | --- | --- |
| Derivative pipeline and allowlist: 10 product and support photographs, 15 story photographs × (800 w, 1200 w); `/media/r/` route | new `scripts/build-refinement-media.py`, `lib/refinement-media.{mjs,data.mjs}`, `media/refinement-20261120/` (48 files); `server.mjs` | Phones and 1x screens no longer download 2,048–2,560 px originals |
| Central `srcset` injection for story photographs (native pages and compiled Home slots) | `lib/refinement-media.mjs` (`withResponsiveImages`), `server.mjs` | One mechanism instead of editing dozens of templates |
| Image swaps carry `srcset` (workflow; product feature tabs) | `lib/platform-marketing.mjs`, `runtime/platform-marketing.js`, `lib/product-journeys.mjs`, `runtime/product-journeys.js` | A stale `srcset` would keep showing the previous stage |
| Scales and gavel `8f6e5938` removed and unallowlisted; `3686f60a` added | `lib/marketing-assets.mjs`, `lib/product-journeys.mjs` | Cliché image; the Aegis close also lost its stock portrait |
| Authored alt text kept on `/media/r/` renditions | `runtime/branding.js` | Regression found in this pass's audit: the branding script replaced it with a template disclaimer |
| Host Grotesk preload | `server.mjs` | Measured late font swap shifting content (desktop CLS up to 0.046 → 0) |
| Source springs as CSS `linear()` from Framer's own solver | new `scripts/build-source-springs.mjs`, `runtime/source-springs.css` | Faithful motion constants (see `04_MEDIA_AND_MOTION.md`) |

## Batch F: tooling and tests (new)

`scripts/capture-refinement.mjs` (before/after captures), `scripts/measure-performance.mjs` (lab metrics), `scripts/measure-section-gaps.mjs` (pacing), `scripts/extract-framer-motion.mjs` (motion constants), `scripts/audit-accessibility.mjs` (axe + AX tree), `scripts/verify-refinement.mjs` (cross-engine QA), `tests/refinement-20261120.test.mjs` (16 tests). `scripts/verify-transformation-interactions.mjs` was updated so the existing browser suite exercises the new Atlas, Nexus, Aegis, Strata, Meridian and Signet interactions instead of the retired markup. Every replaced assertion was swapped for a stricter check of the new behaviour.

## Preserved deliberately

The Home hero and Strand atmosphere (with its pause control, reduced motion and bfcache handling) are unchanged. Also unchanged: the original Asset sections and golden cards, the exposure story with its Orchid basis check and CSV export, Ask Atlas, the four-step workflow, the AI analyst workspaces and their 320 px fix, Relay's review controls, navigation, the footer, every financial value and every sample dataset.
