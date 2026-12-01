# Implementation: visual, imagery and motion pass

Recorded 19 November 2026. The change set was verified by `diff -rq` against the restoration point `~/stoneward-genesis-backups/pre-visual-motion-2026-11-19-184852/stoneward-genesis-code.tar` (SHA-256 `55c95a13…`). Pre-change copies are in `artifacts/stoneward-visual-motion-20261119/pre-change/`.

**Unchanged:** `server.mjs`, `package.json`, the Strand atmosphere (shaders, lifecycle), navigation, the Atlas basis check, the analyst workspaces, Relay, and every financial model:
- `content/atlas-cases.mjs`, `ask-atlas.mjs`, `financial-visualizations.mjs`, `workflow-samples.mjs` and `product-samples.mjs` are byte-identical.
- The only `content/` change is four image filenames in `content/editorial-pages.mjs` (proved by diff).

Ranked by impact versus risk, high impact and low risk first:

## 1. Accessibility defect: authored alt text was being erased (`runtime/branding.js`)

An early-phase script replaced the alt text of every image outside two legacy paths with *"Illustrative template artwork; not live STONEWARD financial data…"*. That wiped the descriptive alt text of the newer native modules (`/template-assets/`, `/library-media/`). Those paths are now exempt; compiled Asset template artwork keeps its disclaimer. Test: `tests/authored-alt-text.test.mjs` (browser).

## 2. Upscaled photographs → originals plus responsive `srcset`

`ac7a18de`, `2d482299` and `2174b64b` (1024 px) were rendered up to 1187 px wide on 3–5 routes each, which made them soft. Two of them were also served under a duplicate Lateral URL with identical bytes.

- Every public use now points to the project's 2048 px originals of the same photographs (`5bea76ed`, `2a146982`, `1f3a9eb4`; dHash distance 0, same 16:9 frame).
- The 1024 px originals return as `srcset` 1024w candidates, so phones don't download 2048 px files.
- Helper: `responsiveAttrs()` in `lib/marketing-assets.mjs`. Applied in `lib/editorial-pages.mjs`, `lib/transformation-content.mjs`, `lib/lateral-vectura.mjs` and `lib/product-marketing.mjs`.
- `content/editorial-pages.mjs` has image IDs only. The duplicate Lateral URLs are no longer used.
- Not applied to the workflow image, whose runtime swaps `src` on stage change. A `srcset` there would override the swap.

Tests: `tests/hi-res-media.test.mjs`. The editorial and closing tests were updated for 2048×1152 dimensions and `srcset`-repeated URLs.

## 3. Stock people and heavyweight PNGs on Solutions and Signet (`lib/accrue-marketing.mjs`, `lib/library-media.mjs`)

| Page | Before | After |
| --- | --- | --- |
| Investment Banking | "Two people examining a monitor" | Verkas dusk skyline |
| Asset Management | "People reviewing a report" | Ballance spiral atrium |
| Private Equity | "Person walking through a bright office" | Focusbrand sea cliffs |
| Corporate Finance | Third reuse of one concrete interior | Focusbrand mountain summit |
| Signet (identity & provenance) | Stock document-review scene | Verkas single tower |
| Insurance, Sports Finance | `08d8ac20.png`, 1.37 MB | JPEG derivative of the same photo, 220 KB |
| Private Credit, Digital Assets | `79fe0d98.png`, 476 KB | JPEG derivative, 223 KB |

There are six new optimised derivatives in `media/library-20261119/`; the allowlist now has 11 entries. Each records its source path, source and derivative SHA-256, dimensions, alt text and a licence note. Originals are never served.

## 4. Four-step workflow: evidence and progress per stage (`lib/platform-marketing.mjs`, `runtime/platform-marketing.{js,css}`)

- Each stage now changes headline, copy, photograph, **evidence overlay** and a **four-segment progress strip**. The strip is `aria-hidden`, because "Step n of 4" remains the text equivalent.
- **Reconcile** shows `$502.0m every path · − $242.0m excluded · = $260.0m counted once`, computed from `cases.bramvox`.
- **Review** shows "Open: path-level records not supplied" and "Decision: a human reviewer".
- Motion: chips enter with a 320 ms `--ease-settle` and a 70 ms stagger; the progress fills over 400 ms. Under reduced motion the states are identical, with 0 animations (verified).
- No nodes or connectors.

Test: `tests/workflow-stages.test.mjs`.

## Deliverable tooling (new)

- `scripts/inventory-visible-media.mjs`
- `scripts/capture-motion-frames.mjs`
- `scripts/measure-image-transfer.mjs`
- `scripts/capture-new-framer-gallery.mjs`, now with `--views`

## Considered and not done

- A second WebGL system.
- Recolouring photographs.
- `srcset` on the workflow image (it conflicts with its runtime swap).
- Replacing the remaining cliché `8f6e5938` (scales and gavel, one route). Low priority.
- Product signature redesigns for Nexus, Aegis, Meridian and Strata. They need art direction beyond imagery; see FINAL_HANDOFF.md.
