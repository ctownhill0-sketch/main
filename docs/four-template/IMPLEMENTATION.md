# Supplied-source integration

18 November 2026. The four requested exports—Platform, Accrue Pro, Strand and Focusbrand—plus the separately supplied Slate export are present and selectively integrated into the current public renderers. Platform was temporarily skipped at the owner's direction, then supplied and restored to scope. This continues the existing Node ESM/Asset application; it does not introduce a replacement framework or editable TSX project.

This record describes code that is already wired. Final complete-site build, test, responsive and browser results are recorded separately in [`VERIFICATION.md`](VERIFICATION.md) and [`FINAL_REPORT.md`](FINAL_REPORT.md). The source map is [`SOURCE_MAP.json`](SOURCE_MAP.json); the original selection record remains in [`SOURCE_INTEGRATION_MATRIX.json`](SOURCE_INTEGRATION_MATRIX.json), with implementation statuses updated; final scoped acceptance is recorded in the verification report.

## Original source and public delivery

| Supplied export | Immutable root | Files | Captured HTML |
| --- | --- | ---: | ---: |
| Platform | `references/four-template/platform/` | 351 | 19 |
| Accrue Pro | `references/four-template/accrue/` | 517 | 41 |
| Strand | `references/four-template/strand/` | 434 | 49 |
| Slate | `references/four-template/slate/` | 532 | 49 |
| Focus Brand Studio | `references/four-template/focusbrand/` | 255 | 19 |
| Total | | 2,089 | 177 |

These are published HTML, CSS, compiled browser modules and media. No editable React/TypeScript/Framer authoring project was supplied. Actual DOM relationships, selected declarations, media, shader bodies and geometry are reused where identified below; native server renderers and bounded browser controllers provide STONEWARD content, semantics and lifecycle. Compiled donor components are not described as recovered TSX or loaded wholesale by the new public ports.

`server.mjs` retains the original Asset shell and replaces its delivered hero/header/section markup in memory through `lib/compiled-port.mjs`. The original `site/` bytes remain unchanged. Native product/editorial pages use `lib/product-journeys.mjs`, `lib/editorial-pages.mjs` and `lib/transformation-content.mjs`. `lib/four-template-assets.mjs` adds only the applicable new page CSS/JS and merges an exact **17-file** media allowlist: seven Platform, eight Accrue and two Strand assets. Focusbrand adds CSS only; Slate retains the existing native navigation controller. The allowlist does not expose arbitrary source directories or raw ZIPs.

## Platform

`lib/platform-marketing.mjs` and `runtime/platform-marketing.{css,js}` provide the public hero, process and product compositions. Source HTML/CSS fragments are preserved under `docs/four-template/fragments/platform/`; their hashes and exact source/destination paths are recorded in the source map.

- **Home hero:** actual `.framer-1ckvr7i` / `.framer-1urhe9q` / `.framer-1yflx6r` / `.framer-1h8pkmo` wrapper, five-column desktop grid, sidebar and product-feature hierarchy. The STONEWARD mark, canonical headline/statement, Host Grotesk, Atlas action and an approved Ballance architectural photograph replace donor content. The original metrics row is omitted. A bounded Strand atmosphere replaces the donor hero engine. Responsive grid areas, content rows, type and crops are native adaptations.
- **Home and Relay process:** actual `.framer-ixx64.framer-1xxwjwn` six-column geometry, image/counter/message composition and `.framer-NuAqs.framer-1jbofib` card hierarchy. Four unchanged Platform sculpture images accompany Connect, Understand, Reconcile and Review. Native controls update the image, heading, explanation and basis; arrow/Home/End navigation, reduced motion, transition cancellation and detachment cleanup are authored adapters. These are conceptual steps, with no external connection or approval performed.
- **Platform and Products:** actual `.framer-Nf0T7` product-frame/photo/title/body hierarchy, selected flex declarations and 32px foreground inset. The featured Atlas photograph remains approved Augment media; source sculpture media supports Nexus and Aegis with explicit development statuses. These images are software metaphors, not physical STONEWARD devices.
- **Nexus:** unchanged Platform sculpture media appears in the hero and a native structural study/principles composition. The study is not claimed as an unchanged donor page or component.

The source map records matching declaration examples, including the five-column hero grid, six-column/4px process grid and product foreground flex/padding. Fixed dimensions, placement, palette, responsive behavior and motion are explicitly adapted. No original Platform JavaScript engine or exact animation/pixel fidelity is claimed.

## Accrue Pro

`lib/accrue-marketing.mjs` and `runtime/accrue-marketing.{css,js}` transfer selected published structures. [`ACCRUE_SOURCE_INTEGRATION_MATRIX.json`](ACCRUE_SOURCE_INTEGRATION_MATRIX.json) links actual source selectors/modules, source hashes and evidence fragments under `docs/fragments/accrue/`.

- **Atlas capability narrative:** actual `.framer-13tn0kf` title, `.framer-1vpb0uy` persistent card layout and sticky `.framer-a9g80o` anchor rail. All four cards remain in the document, as in the source. Native anchor tracking provides the selected state; this is not presented as original state-switched tabs. Source sculpture/photo files are unchanged.
- **Atlas prepared Ask:** actual chat-header/surface/message/composer and `.framer-TxqIX` answer/basis hierarchy, with native preparation, cancellation and reset. Exactly five prepared questions use the canonical `content/atlas-cases.mjs` aggregates. Bramvox retains `$502.0m − $242.0m = $260.0m`; separate Splendrel retains `$116.0m` and `21.62%`. Explicit aggregate basis and missing-record disclosure replace donor document/page/row citations. There is no free-form AI request, external data call or inferred underlying record.
- **Signet and AI Workforce:** actual `.framer-mLsPS` photograph/format-grid/file-row hierarchy, one unchanged source photograph and neutral document SVG path geometry from `#svg-121806017_1127`. PDF/XLSX/DOCX/CSV are marked as examples. Donor file counts, vendor emblem and verification badge are excluded. This does not claim uploaded, ingested or approved documents. The AI Analysts alias resolves through the same native product journey.
- **Eight industry routes:** actual `.framer-ePZAM` alternating content/photo/question composition, using the `.framer-1m23ur8` and `.framer-niq08t` geometry variants and unchanged source photographs. Current STONEWARD narratives cover Private Credit, Investment Banking, Asset Management, Insurance, Private Equity, Corporate Finance, Sports Finance and Institutional Digital Assets. These are eight native applications of selected source geometry, not eight copied donor pages. Native CTAs link to real product directions; images and sample context are explicitly illustrative.

Accrue's optional three-stage process, large CTA and contact form remain references. The human-control source informs narrative boundaries; no donor approval-system DOM or logic is claimed. No new Accrue component is currently wired on Methodology, Contact or the Solutions overview. Existing Asset/local draft behavior remains authoritative for contact delivery. Extracted qualified CSS rules may omit surrounding media context and are retained as evidence, not as a runnable donor stylesheet.

## Strand

`lib/strand-atmosphere.mjs` and `runtime/strand-atmosphere.{css,js}` render the actual `ParticleGridThreeJSV2` heightfield from `references/four-template/strand/assets/44591d2f.js` on Home and Meridian. Both GLSL bodies and the point-grid generator are retained verbatim; template interpolation selects two noise octaves. Native WebGL supplies the matrix/attribute/uniform bindings previously injected by Three. The source map records shader-body hashes and original poster/dispersion paths.

The adapter deliberately uses fewer points: 96²×3 on desktop and initially 64²×2 on mobile, compared with the selected original 256²×3. It caps DPR, drawing-buffer dimensions and render submissions; defaults to a finite 12-second cycle; pauses offscreen/hidden work; and disposes resources on failure, removal or pagehide. Reduced motion and Save-Data start with the poster and allocate no GPU canvas. Context loss/failure returns to the original poster. Transient luminance conversion creates the silver field while the original texture bytes remain unchanged. This preserves actual shader/geometry behavior with a visibly sparser, monochrome native renderer; it is not an exact pixel replica or a whole Three/Framer/Lottie import.

`lib/strand-marketing.mjs` and `runtime/strand-marketing.{css,js}` partially port Pulse to Aegis. The actual alert-row/option hierarchy and flex declarations, selected indicator and source 200ms curve `[.12,.23,.5,1]` support one existing collateral sample from `content/product-samples.mjs`. Native observation/evidence/human-review controls preserve the sample's limitations. Readable sizing, neutral paint and inline mobile selection are adaptations. The node-rule builder, numeric score, background graph and three-alert dashboard stack are excluded; no live detection or automated review is implied.

The supplied Ask evidence-dialog and integration-category fragments are retained for reference. The new public Ask composition is the Accrue transfer. `HeroThreeJSV2`, `DotGridGL`, Cortex and the complete foreign simulation engines are not publicly ported by this work.

## Slate and Focusbrand

The actual Slate header, Product Dropdown, Product Menu, Dropdown Menu Item and footer-strip hierarchy/declarations from `assets/76475e25.js` are present in `lib/premium-navigation.mjs` and `runtime/premium-navigation.css`. [`SOURCE_NAV_MATRIX.json`](SOURCE_NAV_MATRIX.json) retains exact compiled fragments, offsets, hashes and header rules. The five current groups, Atlas feature, 72px Asset shell, brand and real destinations are native adaptations. Responsive native grid replaces fixed donor widths. `runtime/premium-navigation.js` is unchanged by the Slate port and retains established disclosure, hover/touch, keyboard/Escape/focus and cleanup behavior. Original Slate spring states, `dismissWithEsc:false`, huge backdrop and foreign overlay portal are not claimed as public behavior. See [`SLATE_SOURCE.md`](SLATE_SOURCE.md).

Focusbrand is **Focus Brand Studio, a brand/design agency**. Its genuine neutral Journal component from `assets/6fa0349f.js` is integrated on `/insights` through `lib/focusbrand-editorial.mjs` and `runtime/focusbrand-editorial.css`. Actual `.fjg-grid` lead/row hierarchy, image reveal, title shift, easing and source responsive interaction rules support the three existing STONEWARD articles. Approved unchanged Augment architectural images replace agency project photography. Visible initial content, neutral paint, retained article descriptions/gutter, explicit focus and reduced motion are native adaptations. No additional JavaScript, invented author/date/read-time or agency claim is added. See [`SOURCE_FOCUS_MATRIX.json`](SOURCE_FOCUS_MATRIX.json).

## Verification boundaries

The independent preservation check passes for all 2,089 new source files, five new ZIPs, 6,437 prior source files, 146 Asset originals and five canonical models. It is fully described in [`PRESERVATION.md`](PRESERVATION.md). Archive integrity does not establish complete rendering.

Specialized component work records real browser evidence: Accrue's 43 scoped native groups and six actual integrated views; Strand's 13 isolated native lifecycle groups and eight original views; Slate's 105 integrated navigation checks and 20 views; Focusbrand's 20 shipping checks across five widths. The later [private-preview/Strand finish note](SOURCE_PREVIEW_AND_STRAND_FINISH.md) records four fresh corrected original Accrue Home/Solutions views, 23 actual public-route Strand lifecycle groups and two corrected Home control-layer retakes. These are bounded existing reports linked by their inspection/matrix documents. This documentation audit did not rerun or replace those browser checks. The final complete-site acceptance and corrected screenshot-ledger selection are now recorded in `VERIFICATION.md` and `VIEW_LEDGER.json`.

Original-source preview limits remain explicit:

- Platform has two uncaptured Phosphor arrow imports in the original preview.
- Focusbrand's uncaptured external Pexels video is blocked by the private self-only media policy. It is excluded from the public Journal port.
- Accrue's original-preview URL mapping/blob defect was corrected in response memory. The fresh 3262 probe passes original Home/Solutions at 1440/390 with zero reported page/console/resource errors and all visible images decoded. The earlier failures remain in the raw evidence; the [finish note](SOURCE_PREVIEW_AND_STRAND_FINISH.md) scopes the correction and policy checks. Other Accrue pages/states are not certified by those four views.
- The 177 captured HTML files are inventoried and hash-verified. Every original page, viewport, animation and interaction state has not been independently browser-certified.

The private `/__four-library` and `/__four-source/<slug>/` review use response-text adapters without rewriting originals. No captured launcher/service worker was executed by this provenance/preservation work. No source, model, archive or external backup was overwritten; no commit, push, merge or deployment was performed by this workstream. Owner-authorized project use is recorded without inferring broader redistribution rights.
