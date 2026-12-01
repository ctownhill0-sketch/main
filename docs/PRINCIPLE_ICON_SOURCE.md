# Principle icon family — targeted Home polish

16 November2026. The owner approved the existing six Asset principle cards and requested new relevant iconography inside their circular image slots. These vectors replace the decorative tiny screenshot crops. Card layout, typography, spacing and principle content remain root-owned and unchanged by this asset workstream. Company-page iconography is outside this targeted change.

## Family and meaning

All six assets are standalone48×48SVGs designed for the measured48px source portrait slot. Each uses the same black circular plate, thin neutral perimeter and28px internal drawing on a24-unit grid. Main strokes are Silver Mist `#E4E4E4`; Graphite `#484848` marks small semantic nodes/folds/layers, with Void Eclipse `#0B0B0B` behind them. The outline carries the shape even when the graphite fill is hard to distinguish. There is no raster screenshot, portrait, repeated company mark, filter, gradient, script, text font or external resource.

| Asset | Visual concept | Origin |
| --- | --- | --- |
| `brand/principles/structure.svg` | Three institutional records with a clear branch relationship | New geometric composition, using the source family's rounded stroke/corner language |
| `brand/principles/evidence.svg` | Folded source page, two reference lines and an attached provenance node | New compact geometric composition; the original Verity book icon was inspected but did not express both source reference and provenance at this size |
| `brand/principles/reconciliation.svg` | Three visible paths converge at one economic-exposure node | New geometric composition, not a case graph or invented financial record |
| `brand/principles/human-judgment.svg` | Actual source person contour with an authored review tick | Verity `fp.person` circle/path reused verbatim, positioned1unit right; review mark authored |
| `brand/principles/boundaries.svg` | Explicit perimeter, included node and separated dashed outside node | New geometric composition; uncertainty/scope is conveyed by line pattern as well as color |
| `brand/principles/endurance.svg` | Three stable structural layers | All three actual Asset stack paths and their transforms reused verbatim; presentation normalized to the common stroke and upper-layer graphite fill |

`lib/principle-icons.mjs` exports the immutable `PRINCIPLE_ICON_ASSETS` registry and `principleIconURL(indexOrName)`. Unknown values fail instead of constructing arbitrary asset paths. `runtime/principle-icons.css` is a narrow optional enhancement for root integration:180ms/2px image movement on actual card hover/focus-within, visible silver focus on the real link and zero movement under reduced motion. The images introduce no focusable controls or dead tab stops. Root wraps the existing complete cards in useful Methodology links and owns that integration.

## Actual supplied source inspection and reuse

1. **Asset icon system:** `components/asset-icons.json`, extracted from the supplied `site/index.html`. Four original icons were inspected: IDs2039305298 (stack),3442838478 (connected curves),3656053333 (connected solids) and1473583651 (institutional architecture). The first icon's three exact `d` paths/transforms are reused for Endurance. Source `site/index.html` SHA256 is `e549996a3f083665b6ab3dc662ef3866a601c6b0351492550bbf725cd5e74d0f`; extracted icon registry SHA256 is `9700aab2e939b247957743532495d76a95ec0275932fffb82c207cd8c24a32d0`.
2. **Verity workflow icon table:** `references/verity/assets/framerusercontent.com/sites/7lub3nG3yElnEd1hN8WT7n/-9N_4_F-puUpwdEKjiFSEw22CYB2svt1phzdQKwgL0s.01Ao-_bw.mjs`, SHA256 `7c1d4285ef5027cd34a7fe0f925b0eefd666af94060da23e332da5f64c1b2b01`. Its `fp.person` source around offset556006 contains the exact reviewer circle/path reused here. The mail/book/branch treatments were also inspected; no foreign runtime or operational approval behavior is imported.
3. **Saro mark treatment:** actual `references/saro/assets/framerusercontent.com/images/upuZfSFBOQ3LcLCyA3EBVdOXHg.129gog3.svg`, SHA256 `a834c3fd9d8ae4f8c775dae8c09b128aa395a52d499e5267b8894fbe487627b2`, was inspected. Its brand-like hexagon/center-dot construction is not a suitable distinct principle icon and was not copied. Available Verity provider-mark SVGs were likewise rejected as unrelated company/provider branding.

This is two direct source-geometry reuses plus four purpose-drawn vector concepts in one family, not a claim that six suitable ready-made principle illustrations existed in the exports. Original source files remain unchanged. Existing template licence/provenance boundaries in `asset-integrity/RESEARCH_AND_LICENSE.md` continue to apply. No external asset purchase, icon library or dependency was introduced.

## Verification boundary

`node --test tests/principle-icons.test.mjs` checks all six distinct self-contained assets, source path identity and canonical lookup. A real Chromium image-element board renders all six at48/40/32px:18/18images decoded. Root received the actual source-frame measurements and preview screenshot before final integration. Evidence: `artifacts/principle-icons-20261116/preview-actual-sizes.png`, `render-report.json` and `preview.html`.

This workstream reviewed the actual rendered family at its shipped48px size and smaller. It does not claim final HOME layout, touch/link semantics, global responsive screenshots, whole-site tests, comprehensive accessibility or production release verification; the root's integrated review owns those. The minor preview-script syntax error from its first inline attempt was corrected in the retained reusable renderer; no production code was affected.

The installed UI Skills Root selected `wshobson/visual-design-foundations` for coherent icon grid/stroke/contrast guidance. Impeccable context selected refinement of the incumbent world; the explicit brief supplies the direction, so no design interview or replacement visual world was needed in this subagent. Source-preservation geometry overrides general template-avoidance heuristics. The root will include these changed assets/CSS in its single final mechanical scan; no hook repair, skill update or duplicate scan is performed here.
