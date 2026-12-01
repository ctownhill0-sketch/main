# Canonical Atlas instrument

This work replaces the public Bramvox/Splendrel aggregate panel with a native, stateful financial explanation. It extends the existing Asset website; it does not restore the archived application or change `site/`.

## Before and after

The previous renderer used one fixed reconciliation composition (or the separate Splendrel metric pair) across five workflow steps. Selecting a step primarily changed its paragraph. Case changes retained the previous step, and Reset view returned to Bramvox even if Splendrel was active.

The new instrument has a case selector, five-step navigation, a changing analytical stage and a contextual inspector. At a wide desktop size these form three working zones. Tablet puts all five steps above the stage; narrow layouts expose all steps in a two-column grid with the final step spanning the width, use labelled calculation rows, and place the inspector immediately below the active visualization. Mobile path groups become full-width selections rather than miniature desktop cards.

## Implementation contract

| File | Responsibility |
| --- | --- |
| `lib/atlas-instrument.mjs` | `renderAtlasInstrument()` supplies the native chrome and initial Bramvox view. |
| `runtime/atlas-scenes.mjs` | `renderAtlasView(caseId, step, selection?)` renders the entire changing tabpanel; `atlasState()` validates each state and chooses its default selection. |
| `runtime/atlas-instrument-controller.mjs` | `bindAtlas(root)` handles case, step, inspector, reset and story-link interactions. |
| `runtime/atlas-instrument.css` | Scoped Asset-aligned layout, financial geometry, states, focus and bounded motion. |
| `tests/atlas-instrument.test.mjs` | Six tests cover canonical separation, real scene changes, selectable inspectors, arithmetic, evidence boundaries and invalid input. |

The root integration owns the import in `lib/public-site.mjs`, the former `runtime/atlas-view.mjs` compatibility export, browser bootstrapping, stylesheet inclusion and runtime allowlist. No new package or external service is required.

Stable hooks are `[data-sw-atlas]`, `[data-case]`, `[data-step]`, `[data-atlas-view]`, `[data-atlas-reset]` and `[data-atlas-select]`. The sole `#atlas-panel` has `data-scene-case`, `data-scene-step` and `data-selection`. The visual mirrors the selected group through `data-visual-selection`. After each interaction a bubbling `atlas:change` event carries only `{ caseId, step, selection }`.

Lower-story links with `data-atlas-jump-step="0"` through `"4"` open that step in the current case, scroll to the instrument and focus its tab. Optional `data-atlas-jump-selection` opens a valid group; otherwise the scene default is used. Reduced motion scrolls immediately. These links do not switch the case.

## Financial meaning and boundaries

`content/atlas-cases.mjs` remains the immutable source. No workshop-model, workflow-sample or product-sample record enters this instrument.

| Step | Bramvox | Splendrel |
| --- | --- | --- |
| Explore context | Aggregate scope and the distinction between every-path representation, repeated representation and economic exposure. | Connected exposure and supplied concentration share in a separate scope. |
| Inspect paths | Selectable conceptual overlap curves and aggregate groups; curves imply neither actual entities nor a path count. | An explicitly open connection boundary, with missing granular paths kept visible. |
| Identify duplicates | Retained and excluded amounts separate while the gross representation stays visible. | A completeness ledger distinguishes a supplied amount from an unavailable duplicate breakdown. Missing is not zero. |
| Reconcile exposure | Explicit **$502.0m − $242.0m = $260.0m** with inspectable terms and a prominent counted-once result. | **$116.0m** and **21.62%** remain supplied statements. The missing denominator is visible; no fund total or duplicate reconciliation is inferred. |
| Review evidence | Selectable aggregate summary, reproducible calculation and missing supporting records. | Selectable aggregate summary, incomplete calculation basis and missing supporting records. |

The curves are conceptual geometry, not invented Bramvox edges. Aggregate bars express supplied amounts/proportions; they are not operational models. Inspector records are explanatory UI copy, not evidence excerpts. No entity names, facilities, ownership percentages, fund denominators, documents or verification states are invented. Availability labels describe the illustration's content, not independent verification.

Case changes restore the selected case's first step/default group. Reset restores the **current case** to its first step/default group. All state is in browser memory; nothing is stored, uploaded, transmitted or executed by an AI model.

## Actual source technique

The supplied compiled source files were read directly, including the timing declarations at these offsets. Their SHA-256 values were rechecked locally.

| Source | Original behavior and actual declaration | Transfer and limitations |
| --- | --- | --- |
| Saro `artifacts/buildout/sources/saro/assets/framerusercontent.com/sites/1dcYqWPMw3x6WmllS0dr8n/toplevel-deps.ByDNKtUw.mjs` | Byte 258983: `kl={delay:0,duration:.2,ease:[.44,0,.56,1],type: tween}` drives navigation hover-surface variants. SHA-256 `a43d7fd31ca1050fdea0f6fd61997e0f4a13ce1dee57c440af643885073f501d`. | The exact 200ms duration and curve drive case/step/group feedback. Native CSS transitions reconstruct the behavior; compiled callbacks, foreign colors and the Framer runtime are excluded. |
| Verity `artifacts/buildout/sources/verity/assets/framerusercontent.com/sites/7lub3nG3yElnEd1hN8WT7n/-9N_4_F-puUpwdEKjiFSEw22CYB2svt1phzdQKwgL0s.01Ao-_bw.mjs` | Byte 151898: `zo={delay:0,duration:.3,ease:[.22,1,.36,1],type: tween}` is used for Request/Choices opacity variants. SHA-256 `7c1d4285ef5027cd34a7fe0f925b0eefd666af94060da23e332da5f64c1b2b01`. | The exact 300ms duration and curve drive one-shot stage/inspector entry, path reveal, duplicate separation and calculation-rule resolution. The small travel, geometric effects and domain selection state are authored adaptations. No auto-approval or automatic source sequence is imported. |

This is a native reconstruction using inspected source timing, not a claim that a complete Saro or Verity financial component was ported. The stage, financial semantics, scene renderers and reducer are authored STONEWARD code. Asset remains the font, surface, spacing and identity foundation. There are no animated counters, idle loops, global scroll handlers or additional animation libraries. Content is visible without animation, and reduced motion applies the final state immediately.

UI Skills Root and Impeccable guidance were read. The root session supplied the shared context and selected motion/accessibility references; the craft floor was read before implementation. Applied guidance includes bounded motion, native controls, explicit selected states, keyboard focus, meaningful announcements, readable responsive amounts and no invented claims.

## Verification and evidence

`node --test tests/atlas-instrument.test.mjs` passed all **6 tests**. Syntax checks passed for the renderer, scene module and controller.

The isolated loopback harness is `artifacts/definitive/atlas-isolated/verify.mjs`. It renders the actual new components using the local Host Grotesk font and tests all **50 case/step/width combinations** at 1440, 1024, 768, 390 and 320px. It additionally selects every available inspector group, checks case-value separation, resets each current case, exercises keyboard wrap/End, invokes a lower-story evidence jump, verifies narrow control sizes and checks reduced motion. Its machine result is `verification.json`; stage screenshots are `{case}-{step}-{width}.png` and `reduced-390.png`.

The first actual 320px path screenshot exposed crowded metrics across three small buttons. The mobile path controls were changed to labelled full-width rows and all five workflow controls to a coherent 2+2+1 grid, then the same harness was rerun. Desktop scope/duplicate views and narrow scope/path/reconciliation/evidence/concentration screenshots were opened for visual review. Screenshots are interaction endpoints after selecting the final available group, not all default selections.

These are isolated Chromium results. Integrated homepage/Atlas-route tests, route transport, whole-site screenshots and independent review are recorded by the root verification workstream. This report does not claim Safari, Firefox, physical-device or screen-reader certification, live financial computation, source-document ingestion, deployment, external contact delivery or legal approval. Original source files and archived backups were not edited by this workstream.
