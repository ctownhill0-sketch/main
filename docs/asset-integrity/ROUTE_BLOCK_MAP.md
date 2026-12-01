> Historical15November checkpoint. Current16November public source placements/results supersede its deployment counts; see [complete website implementation](../COMPLETE_WEBSITE_IMPLEMENTATION.md) and [verification](../COMPLETE_WEBSITE_VERIFICATION.md). Original source/provenance findings remain retained.

# Public routes and source-block placement

15 November 2026. **28 public document routes** (27 content pages and 404) are distinct from the **37 source route patterns** discovered in the three exports: Asset 4, Saro 18, Verity 15. The final public browser matrix covers 28 × 5 = 140 route-width views. A source route pattern, isolated component mount and final public route are different verification units. The 896 private block views do not establish full-page rendering of all 37 source routes or every CMS item.

Every public page uses the common STONEWARD navigation and the actual captured Asset footer variants. The navigation retains its authored Products enhancement inside Asset's shell; it does not execute Saro's complete mega-menu runtime. Source Asset routes retain their compiled body implementations. Other public bodies are authored native rendering with explicitly bounded source fragments.

## Public placement matrix

| Route | Main content/interaction | Actual source contribution and authored boundary |
| --- | --- | --- |
| `/` | All 11 Asset compositions; native Hero Atlas workshop; canonical aggregate instrument; source five-state accordion and golden infrastructure cards | Actual Asset compiled sections/CSS/motion. Hero media and aggregate instrument are authored. False pricing/proof/artwork wording is locally adapted; see [ASSET_COVERAGE.md](ASSET_COVERAGE.md). |
| `/platform` | Institutional architecture, compact Nexus concept, seven-product selector and development narrative | Authored native architecture/state. Selected Saro/Verity rail, stage and tab declarations; no live infrastructure. |
| `/atlas` | Deepest product page: synthetic relationship graph/list/inspector, evidence/scenario/review, guided three-chapter story and separate Bramvox/Splendrel aggregate instrument | Selected Saro Product Tour rail/stage geometry and Verity Flow Tour hierarchy; actual institutional records, calculations and controllers are authored teaching UI. |
| `/products` | Product index and maturity-aware seven-product selector; AI Workforce direction | Authored data-driven directory/selection in Asset style, shared source-derived menu rows. |
| `/products/meridian` | Synthetic digital-asset relationship, instrument, custody-context and provenance lenses; conceptual workflow | Selected Saro rail/stage and Verity Dashboard container/header/tab declarations; records and state are authored. No chain connection or custody. |
| `/products/ai-workforce` | Permission-scoped prewritten task, source review, interrupt/resume, reversible human decisions and local note | Selected Verity request/detail/choice styling, native authored reducer and scripted outputs. No LLM execution. |
| `/products/ai-analysts` | Compatibility route for the same AI Workforce experience and scope | Same bounded fragments and native teaching implementation; not an additional operational product. |
| `/products/aegis` | Synthetic alert queue, categories, evidence request and reversible review | Selected source rail/stage declarations; authored risk examples/state. Experimental/in development. |
| `/products/strata` | Authored capital layers and deterministic shock/waterfall teaching model | Source-derived spatial declarations with native calculations, assumptions and boundaries. Future concept. |
| `/products/signet` | Synthetic entity/source review preserving incomplete identity status | Selected Verity detail/choice styling; authored incomplete-review state machine. Future concept; no verification service. |
| `/products/relay` | Record acknowledgement, visible exception and reversible local approval review | Selected Verity Decision request/detail/choice declarations; manual authored reducer. No transmitted approval or execution. |
| `/products/nexus` | Product/layer selection and explicit missing-API boundaries | Selected Verity Story Tab declarations; authored conceptual architecture. Planned infrastructure. |
| `/solutions` | Industry directory and intended-audience selector | Authored industry records and native selection; Asset style and shared editorial structures. No customer list. |
| `/solutions/private-credit` | Priority industry story, three analytical lenses and related concepts | Verity-derived `renderProductFrame` structure, Saro-derived editorial grid; native lens content/state. |
| `/solutions/investment-banking` | Three investigative lenses and institutional questions | Same bounded source fragments; authored industry content, no client/deployment claim. |
| `/solutions/asset-management` | Three analytical lenses and exposure/research context | Same bounded source fragments; authored industry content and selection. |
| `/solutions/digital-assets` | Three on-chain/off-chain analytical lenses | Same bounded source fragments; no blockchain service or connected wallet data. |
| `/solutions/sports-finance` | Three finance-context lenses and related directions | Same bounded source fragments; no team, league or customer relationship asserted. |
| `/company` | Actual early-stage thesis, long-term vision and six principles | Native page content and source-derived Asset icon treatment; no invented staff portraits or company history. |
| `/methodology` | Definitions, evidence/calculation/interpretation distinctions and missing-data boundaries | Authored educational prose in the Asset shell; no certification or standard-conformance claim. |
| `/insights` | Three genuine educational perspectives | Selected Saro Post Grid DOM roles and responsive 3/2/1 declarations; actual articles authored with primary citations, not copied CMS claims. |
| `/insights/one-obligation-many-paths` | Exposure-counting explanation | Native original article and citations; shared Asset shell. |
| `/insights/identity-before-relationship` | Entity/relationship explanation | Native original article and citations; shared Asset shell. |
| `/insights/evidence-with-the-conclusion` | Evidence/provenance explanation | Native original article and citations; shared Asset shell. |
| `/contact` | Local prepare/copy/download request with optional Role | Actual compiled Asset form/body geometry and source button; network form wrapper replaced by native local workflow. Nothing sent. |
| `/privacy-policy` | Nine provisional descriptions of actual local behavior | Actual compiled Asset text/list hierarchy and responsive styling; provisionally rewritten copy. `/privacy` is a redirect, not a 29th content page. |
| `/terms` | Provisional public-website terms and development boundaries | Authored text in shared Asset shell; no legal approval claimed. |
| `/404` | Original error-page behavior | Actual Asset compiled 404, adapted branding and safe fallback text; returns 404. |

The current route list is exported by `lib/public-site.mjs`, with Home/404 and the source Contact/Privacy routing handled in `server.mjs`. Article slugs come from `content/insights.mjs`; industry slugs come from `content/industry-solutions.mjs`. This matrix includes the AI Analysts compatibility route intentionally.

## Seven public source-fragment associations

The static inventory records seven canonical supplemental records associated with **selected public declarations or hierarchy**. These associations do not mean the complete source component runs publicly. Exact original source-file hashes/offsets are in [SOURCE_BLOCK_INVENTORY.json](SOURCE_BLOCK_INVENTORY.json); the prior detailed maps remain in [BUILDOUT_SOURCE_COMPONENTS.md](../BUILDOUT_SOURCE_COMPONENTS.md) and [ECOSYSTEM_SOURCE_MAP.md](../ECOSYSTEM_SOURCE_MAP.md).

| Canonical source association | Public implementation | Reuse versus reconstruction |
| --- | --- | --- |
| `saro-navigation-cb5e84a` | Shared Products menu via `renderProductMenu` in `lib/source-components.mjs`; public pages | Product Links DOM roles and row/list declarations transferred. STONEWARD navigation, disclosure, focus and links are native; no entire Saro Navigation state machine. The static inventory's `/platform` destination is an example, not an exclusive placement. |
| `saro-home-latest-posts` | `/insights` grid and related-industry cards via `renderEditorialCards` | Post Grid roles and exact responsive declarations adapted to Asset. Original CMS runtime, covers and publication claims not imported publicly. |
| `saro-home-product-tour` | `/atlas` story/workbench and product rail/stage composition | Selected Body/Nav Column/Cards flex declarations reused; native chapters, financial models and controls. |
| `verity-flow-tour-18e1bf9` | `renderProductFrame`, Atlas guided composition, product conceptual workflows and five industry lens panels | Selected Intro/Visual/UI hierarchy and declarations reused. Native selection and intrinsic responsive geometry are documented reconstructions. |
| `verity-decision-f424ee9` | Relay, Signet and AI Workforce detail/choice surfaces | Selected Request/Detail/Choices declaration blocks reused. Permissions, review history and manual state reducers are authored; original automatic approval/notification excluded. |
| `verity-dashboard-f12b0e6` | Meridian and related product containers/header/tab treatment | Selected Dashboard/Header/Chart-container declarations transferred. Native graphs, sample records, inspectors and deterministic state are authored. |
| `verity-story-tab-97fd276` | Nexus product/layer controls | Selected Story Tab declarations transferred; native architecture selection and records. |

Exact Saro 200ms and Verity 300ms easing/timing configurations also support scoped native transitions. Their timing reuse is separately documented in the ecosystem source map; it does not add another whole-block deployment count. Native travel/opacity choices and reduced-motion handling are adaptations.

## All supplemental whole blocks: private destination

| Source | Canonical whole-block records | Source/adapted private mounts | Whole-block public deployments in current ledger |
| --- | ---: | ---: | ---: |
| Saro | 116 | 116 original + 116 Asset-style | 0 |
| Verity | 108 | 108 original + 108 Asset-style | 0 |
| Total | 224 | 448 mounts, checked at two widths for 896 views | 0 |

Each row has a real destination `/__design-lab?block=<canonical-id>` plus its independently openable `/__design-source/<id>/` and `/__design-adapted/<id>/` documents. [BLOCK_IMPLEMENTATION_LEDGER.json](BLOCK_IMPLEMENTATION_LEDGER.json) carries every ID, source file, statuses and four latest mount/capture results. Its `publicDestination:null` means **the complete runtime block is private**, not that the separately documented fragments above are unused. Six duplicate FAQ usages link to canonical source records and are not counted twice.

The gallery is a maintained local implementation, not a spreadsheet-only disposition. Search, filters, real variants, width/reset and side-by-side previews function. Source prices, people, account screens, marketing records and original claims remain clearly labelled private template material. CSS-only Asset adaptation does not make that source copy suitable for public publication. All preview traffic is confined to loopback GET/HEAD resources; inquiry/upload/account transport is blocked and browser storage is disposable memory.

Original reference entry points are `/__reference/asset/`, `/__reference/saro/` and `/__reference/verity/`. Their original 37 route patterns are inventoried in [ASSET_PAGE_BLOCK_MATRIX.md](ASSET_PAGE_BLOCK_MATRIX.md). Private preservation, source-route registration and successful isolated mounts must not be reported as a 37-route full-site browser test. Current completed tests and limitations belong to [VERIFICATION.md](VERIFICATION.md).
