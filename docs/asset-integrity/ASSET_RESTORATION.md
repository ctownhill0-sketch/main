# Asset source-section restoration

15 November 2026. This work restores the actual remaining Asset Home sections and the actual Contact and Privacy page bodies. It does not replace them with native generic card systems. `site/` remains unmodified. The caller in `lib/compiled-port.mjs` controls section placement; this workstream owns `lib/asset-restoration.mjs`, `runtime/asset-restoration.{css,js}` and its source-integrity tests.

## Exact source and API

All three source modules are under `site/assets/framerusercontent.com/sites/ld0qiE41ZhPTzR6ZYBJsQ/`.

| Module | Original supplied SHA-256 |
| --- | --- |
| `wl9lPlrItC0qjvDGP0mkgxng_NaFgkYOzibHGkWXnWY.BwvKl11X.mjs` — Home | `7337bf43b2aa9d8969206d06c1773ac9d30d72b0ef2514ab05dec89f7627f787` |
| `FeleMoxKwYhHdeEnMviXfe1Hi4JtBsSogwHgGlMLWtw.Be0fbmvI.mjs` — Contact | `ab37ebfed74afcd25b5d10cceedca54eb7af62777349a389c9fe0055b2a12e67` |
| `Mf9ozB-i5QkoH1IORh1kd4vQXYE1nesBEdK_82ayKTg.THnm2ViW.mjs` — Privacy | `721d4924b2e8acb66d11f9de562ce07878fddd3e2e498fddc67d45d93efef0f0` |

`adaptAssetRestorationSection(pristineCall, key)` accepts only a balanced complete original section call. `ASSET_RESTORATION_SECTIONS` exports the seven section anchors; `ASSET_RESTORATION_CLOSING` exports the closing CTA anchor. Exact, unique replacements fail closed when source wording, boundaries or card counts drift. No global identifier/path/SVG renaming occurs.

`adaptAssetRestorationModule(text, relative)` dispatches only the three exact basenames above. For Home it adapts the bounded original `Vi`/`Ui` Pricing and `fi`/`Wr` FAQ dependency components. For Contact and Privacy it adapts their actual original bodies. The existing Asset runtime remains the only Framer runtime, with its original dependencies, source CSS, variants and motion. This adapter is called before the existing branding and confined-transport stages.

## Restored Home blocks

| Original block / root selector | Actual reuse | Truthful adaptation |
| --- | --- | --- |
| Integrations / `.framer-u1p1r9` | Entire original JSX call, heading geometry, source `Do`/`Ka` ticker, connector images, CTA and responsive wrappers | Future information architecture; explicit provider-mark illustration/no-integration/no-partnership wording; source CTA now opens `/platform`. |
| Benefits / `.framer-4i19r` | Original dotted background, six `Rn` icon cards, source icon geometry, grid and staggered transitions | Defined questions, visible assumptions, evidence context, human judgment, explicit boundaries and enduring foundations replace operational/security/deployment claims. Atlas remains in development. |
| About / `.framer-k7ug20` | Three original alternating image/text compositions, all original mountain/UI rasters, crop, CTA components and motion | Relationship context, research basis and future AI Analyst workflows. Three source CTAs open `/atlas`, `/methodology`, `/products/ai-workforce`. Original executed-trade/forecast/autonomous-agent wording is covered only in its baked UI text regions. |
| Reviews / `.framer-rvnq4w` | Original dotted background, six actual `ta` testimonial-card constructions, divider, circular image frame, type and responsive grid | Structure, Evidence, Reconciliation, Human Judgment, Boundaries, Endurance. Descriptions are explicitly principles, not testimonials. Names, jobs and quoted customer results are removed. Source portraits are replaced in the same image prop with decorative supplied scene crops. This export uses a grid here, not a review carousel; no carousel is falsely attributed. |
| Pricing / `.framer-5nlz5b`, dependency `.framer-XRT2R` | Original three-card grid, 15 source check icons, headings, lists, divider, button components, component CSS and source section appearance | Explore Atlas, Design dialogue, Institutional briefing. Numeric counters become equally sized nonnumeric captions in their existing slots. Real links open `/atlas` or `/contact`. The public billing switch slot becomes a concise development/local-draft statement. No prices, billing interval, open program or delivery promise is offered. |
| Compliance / `.framer-dc1k8l` | Original five `wi` media cards, image frames, labels and staggered source motion | Scope, Evidence, Assumptions, Review, Limitations. Credential rasters are replaced inside the original image prop with the existing STONEWARD symbol. Adjacent copy explicitly makes no certification/compliance-status claim. Original credential art remains in read-only source. |
| FAQ / `.framer-17mjisp`, dependencies `.framer-YPszv` and `.framer-ZVxDj` | Original eight `Wr` accordion records, two-column/phone layout, actual Framer open/closed/hover variants, click handlers and source motion | Product maturity, sample limitations, no connected providers, no commercial enrollment, no certifications, prewritten AI examples and unsent local briefing drafts. |
| Closing CTA / `.framer-mr7o1o` | Original dotted background, two-panel CTA/image composition, source artwork, button and responsive order | “Build on a stronger foundation”; request opens `/contact`. The original UI raster receives precise nonoperational workflow wording and its tiny Asset mark becomes the existing STONEWARD symbol. |

The earlier actual Overview accordion and three-image Infrastructure ports remain separate in `asset-intelligence-port.mjs` and `asset-infrastructure-port.mjs`. Their provenance is not claimed by this module.

## Artwork and necessary visual deviations

All large About/closing image bytes remain original. About identifiers: `QDJ1llyOwMGAxYkNFYaMteHdafs`, `1syVCCkaDxIa5Biljiq5qTfVq4`, `Vxk0TjEzBS4JnSawHN0ewFifdU`; closing: `WhBcHipWpIPrspcMWOX2lGi4dQ`. Their mountains, crop, illumination, original light interface shells, shadows and icons remain visible. `runtime/asset-restoration.js` adds authored DOM wording fields over the old trade/forecast/AI/live-monitoring text only. These layers are not recovered source vectors or functioning software screenshots.

Layer coordinates use the real image frame, natural dimensions, `object-fit` and `object-position`. Font scaling follows source-image coordinates; it deliberately preserves the original raster UI density. The surrounding native section copy carries the product explanation and development status. Layers do not receive pointer events. Image-load and `ResizeObserver` updates keep their alignment responsive; disconnected frames release observers/listeners. No scrolling animation loop, network data, model call, persistence, `localStorage`, canvas or image re-encoding is introduced.

The Review-card portrait image props use decorative supplied artwork. There is no assertion about the identities in the original portraits or independent rights clearance beyond supplied-source provenance. The unmodified originals remain available to the local reference workstream. Compliance image changes are necessary because SOC2/ISO/GDPR/CCPA artwork cannot imply STONEWARD credentials.

Pricing removes the public billing control and animated price counters because genuine billing plans do not exist. Original source toggle callbacks, variants, counters and artwork remain intact in `site/` for the private reference. This report does not claim the gallery reference interaction was independently browser-verified by this workstream. The card construction is reused directly; replacement status headings and the local-draft context line are authored content inside its existing slots. Scoped CSS permits the inherited 340px minimum card width to contract below 719px and lets longer engagement titles grow, preserving usable 320px behavior.

## Original Contact and Privacy routes

The source Contact module retains its original dotted atmosphere, title/lead, two icon contact cards, large form panel, all original label/field/row structures and source submit-button component. The false template email/phone become actual `/atlas` and `#briefing-form` links. The six controls become Name, Organization, Work email, optional Role, Area of interest and Your question. Source `inputName` values are `name`, `organization`, `email`, `role`, `topic`, `details` so the existing `runtime/public-site.js` local workflow can bind.

The Framer network-form wrapper alone becomes a native `<form data-briefing-form>`; its external action and callback-owned success state are removed. The original default submit-button appearance is retained and labelled Prepare request. Native status/copy/download/preview hooks are added for the already implemented local behavior. The optional Role slot preserves the original sixth field layout. No newsletter, account, transmission or response-time promise is implied. Existing server bootstrap and form-transport guard remain required; they are not replaced by this module.

Privacy reuses every original section, list, text wrapper, responsive rule and source motion. All nine sections now describe the actual local runtime and provisional status: browser-memory drafts, no configured contact delivery, source references, browser-managed history/downloads/clipboard, absence of intentional application storage, development boundaries and review before publication. The fictitious policy date and email are removed. This is an implementation description, not legal review or a complete production privacy program.

The root integration serves compiled original documents for `/contact` and `/privacy-policy`; `/privacy` remains its redirect. Header/footer and route metadata are root-owned integration, distinct from this source-body adapter.

## Workstream verification and limits

`node --test tests/asset-restoration.test.mjs`: **8/8 passed**. Tests exercise real supplied source, all eight section calls, exact class/motion/responsive-wrapper preservation, source images except the declared portrait/credential adaptations, six principle cards, five media cards, actual pricing grid/15 icons/three local CTAs/source CSS, eight FAQ component records, original Contact controls/source CSS, Privacy nine sections/four list items, correct scope and source-drift failure.

`node --check` passed on the fully combined adapted Home module, both adapted Contact/Privacy modules and the new browser runtime. The original three source-module hashes above were rechecked after implementation. Integrated `npm run build`, full unit/HTTP/browser coverage, original source mirror comparisons and final shipping conclusions belong to the root report; this workstream's checks do not substitute for them.

Initial integrated browser capture: `artifacts/asset-integrity/restoration-review/` contains 40 real section/width captures (eight blocks at 1440/1024/768/390/320), with zero page errors/element overflow and actual Enter-driven source FAQ changes at all five widths. These initial captures jumped directly to tall section centers; unvisited Framer appearance children were therefore still hidden. They are retained as raw evidence, not passed off as settled visual review. Inspection also found and corrected a Quick-actions left edge and closing-sidebar row cadence in the authored wording layers.

Settled recaptures and Contact/Privacy behavior results are recorded in the adjacent artifact reports when completed. Only Chromium viewport emulation is covered here; this is not physical-device, Safari/Firefox, screen-reader, comprehensive WCAG or legal verification. No commit, push, deployment, private-application restoration or backup modification is part of this workstream.
