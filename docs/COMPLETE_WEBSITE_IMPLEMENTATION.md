# Complete STONEWARD public website

16 November 2026. This phase implements the owner's [complete-website request](execution/complete-site/BUILD_COMPLETE_WEBSITE.md) inside the existing Asset/Node project. It builds on the already working public ecosystem; it does not scaffold another application or restore the archived Sprint/Linear product.

Open **http://127.0.0.1:3000/**; run `npm run dev` when stopped. Final screenshots: **http://127.0.0.1:3214/complete-site** (`node scripts/serve-review.mjs`). [Actual verification](COMPLETE_WEBSITE_VERIFICATION.md), [comparison HTML](COMPLETE_WEBSITE_COMPARISON.html), [public source registry](complete-site/PUBLIC_SOURCE_REGISTRY.json), [flagship source report](COMPLETE_SITE_FLAGSHIPS.md), [six-product source report](COMPLETE_SITE_PRODUCT_SOURCES.md) and [Company port](COMPLETE_SITE_COMPANY_SOURCE.md) distinguish source code from authored behavior.

## What is implemented

The current public family has **28 content pages plus the original404**, eight distinct interactive product experiences, six intended industry pages and three genuine educational articles. Corporate Finance is new; prior five industry records remain unchanged. Home retains all11 original Asset compositions, original golden landscapes, five-state image accordion, standing-stone identity, Host Grotesk and black canonical Atlas panels. The newly transferred Saro Suite sits after original About; its six actual card constructions introduce the broader product directions, followed by all six industry links. Source order remains intact.

The Products page keeps its working selector and uses the same actual source Suite as its directory. Company gains the complete two-tray Saro Calm composition, with eight source tilted cards/eight ordered rows and actual SVG definitions. Existing principles and prose remain. The source card contents describe scattered analytical context versus bounded review, with no live-service promise.

Atlas adds a Verity source workflow topology and contextual inspector, manually switching between evidence and future scenario concepts. Its original graph/list, entity selection, evidence, assumptions, review notes, canonical aggregate instrument and relationship story remain. AI Workforce adds the actual Saro Conversation composition with five proposed responsibilities and selectable source requirements, alongside the existing permissioned/prewritten task, interruption, evidence and human-decision workflow. No model or automatic operation runs.

Meridian, Aegis, Strata, Signet, Relay and Nexus retain their distinct native workbenches and each gain a purposeful source-derived concept section. Three layouts use actual Saro Journey/Spaces hierarchies. The Verity hairline SVG helper/four figure mounts contribute **20,096 unchanged source characters**, with a new lifecycle/selection adapter. Geometry is symbolic architecture, never misrepresented as measured financial relationships. Exact copied ranges, source constants, pointer/reduced-motion behavior and excluded foreign wrappers are in the product report.

Global navigation retains Asset's appearance and working mobile menu. Products now supports ArrowDown/ArrowUp entry, Home/End/link traversal, Escape focus return and focus-out dismissal. These keyboard additions are native adapters; they are not called a recovered Saro event engine. No new dependency or conflicting React/Framer runtime was installed. New CSS/JS is scoped and loaded on its actual routes.

## Complete route list

| Group | Routes |
| --- | --- |
| Company/core | `/`, `/platform`, `/company`, `/solutions`, `/products`, `/methodology`, `/insights`, `/contact`, `/privacy-policy`, `/terms` |
| Flagship | `/atlas` |
| Product experiences | `/products/meridian`, `/products/aegis`, `/products/strata`, `/products/signet`, `/products/relay`, `/products/nexus`, `/products/ai-workforce` |
| Compatibility | `/products/ai-analysts` renders AI Workforce; it is not a separate operational product |
| Six industries | `/solutions/private-credit`, `/solutions/investment-banking`, `/solutions/asset-management`, `/solutions/digital-assets`, `/solutions/sports-finance`, `/solutions/corporate-finance` |
| Three articles | `/insights/one-obligation-many-paths`, `/insights/identity-before-relationship`, `/insights/evidence-with-the-conclusion` |
| Original error | `/404` returns404 and retains the original error design |

`/privacy` redirects to `/privacy-policy`. It is not a30th document. Unknown/private application/API paths are not reactivated. Main route delivery remains loopback-only GET/HEAD with no credentials, production database or environment file required.

## Actual new source-to-destination map

| Supplied source | Public destination | What is directly reused | What is authored/adapted |
| --- | --- | --- | --- |
| Saro Home Suite `.framer-1vwvrhn` | Home and Products | Actual section DOM, six card compositions,225 scoped source rules,16 original SVG definitions | STONEWARD text/links, Asset skin, removed pricing/counts/operational copy, native industry links; original Framer ticker/event runtime excluded |
| Saro About Calm `.framer-1a8wj0c` | Company | Actual two trays/eight tilted cards/eight rows,157 matching CSS rules,25SVG instances/13definitions and eight compiled base rotations | Honest thesis copy, Host Grotesk/dark outer surface, mobile intrinsic stacking and bounded native entrance; original word/spring/dot loops excluded |
| Verity `op/xp` workflow visual | Atlas | Seven-node/edge tables, icon paths, cubic connector formula and node/sidebar construction | Manual evidence/scenario context, no automatic runs/statuses/timestamps/approvals; responsive measurement adapter |
| Saro AI Conversation | AI Workforce and alias | Chat Window/Bar/Thread/Question/Answer/Sources structure and exact selected declarations | Five responsibility previews, authored prewritten explanations and requirement selection; existing scripted workflow remains separate |
| Verity `He/Ue/We/Ge/Ke` geometry | Six product pages | Exact20,096-character pure SVG/helper body | Native mount/reset/keyboard/pointer host, black Asset colors and symbolic product context; React/Framer wrapper excluded |
| Saro Payouts Journey | Meridian/Aegis/Signet/Relay | Actual journey/track hierarchy and declaration groups | Conceptual lenses, native controls and readable intrinsic responsive layout |
| Saro Accounts Spaces | Strata/Nexus | Actual selector/row/heading hierarchy and declaration groups | Source-aware native context selection; no source bank balances or operational account claims |

The seven new canonical associations are additional to the earlier seven selected public CSS/hierarchy/timing associations. They are not fourteen entire original Framer applications. Only Suite/Calm are complete adapted DOM compositions; the other rows identify their precise code/partial structure reuse. `docs/asset-integrity/BLOCK_IMPLEMENTATION_LEDGER.json` now records these public destinations/reuse levels, while preserving all224 private original/adapted blocks and their historical896-view mount evidence. Alternatives remain in the maintained `/__design-lab` library.

Both supplied archives were rechecked against their actual bytes: Saro SHA256 `1b49af3b3cbd729fc0756a0eee532a263db3cba2b0d47aeca60dae0059d7b50b`, Verity `752f64d3d7904aa0aa51854c2c514c721bf98651204f8bb2a2f9df8fcc59b105`; both CRC checks pass. They contain published HTML/CSS/compiled JS/SVG/media, not recovered editable Framer/TSX projects. Original hashes/creator provenance and separately retrieved public CMS resources remain distinguishable. [License/source boundaries](asset-integrity/RESEARCH_AND_LICENSE.md) still apply; the private block workbench is not a standalone redistributable template product.

## Main changed files

New source implementations are `lib/{public-suite,company-source-port,flagship-source-scenes,product-source-scenes}.mjs`, their namespaced runtime CSS/JS, generated Suite/Company HTML and source CSS, `scripts/port-saro-suite.mjs`, focused tests and source reports. `lib/public-site.mjs` mounts them; `server.mjs` loads their assets only on relevant routes; `lib/compiled-port.mjs` inserts a trusted additional Home section while retaining original calls. `runtime/public-site.js` adds scoped keyboard/focus behavior. `content/industry-solutions.mjs` adds Corporate Finance through the existing industry renderer. Reproducible evidence/registry tooling is in `scripts/generate-complete-site-review.mjs` and `scripts/verify-flagship-source-scenes.mjs`.

The original146 Asset files and protected Saro/Verity source copies are unchanged. Canonical Bramvox **$502.0m − $242.0m = $260.0m** and separate Splendrel **$116.0m /21.62%** are unchanged. New source explanations do not invent their underlying entities, facilities, denominator or evidence. Other workshop data remain separately labelled synthetic teaching material.

## Remaining boundaries

Contact prepares/copies/downloads an unsent local draft; no verified destination/provider is configured. Privacy/Terms remain provisional. No live AI, chain monitoring, custody, transaction, external approval, production auth/backend or company credential is claimed. Release-level physical-device, Safari/Firefox, native-screen-reader and controlled performance work remain future checks.

Both archived application copies remain outside the project at the location in [BACKUP_LOCATION.md](BACKUP_LOCATION.md), untouched and recoverable. The editable pre-phase checkpoint is `artifacts/complete-site-20261116/checkpoint-before.tar.gz`; raw initial failures and screenshots are retained. No commit, push, merge, deployment, destructive reset or unrelated deletion occurred.
