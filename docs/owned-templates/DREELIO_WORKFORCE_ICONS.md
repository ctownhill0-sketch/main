# Dreelio source icons in AI Workforce

16 November2026. This is a bounded SVG source-code port, not a new workforce interface, application migration or replacement of the existing roles.

Source: owned `dreelio.framer.website-full.zip`, original `index.html`, `.framer-1fyijrh .framer-Z8mQo` feature rows. The corresponding compiled page module is `assets/d4dce4c5.js`. SHA-256 values are exported from `lib/owned-workforce-icons.mjs`; immutable source is retained at `references/owned-templates/dreelio/`. The source site visibly calls these features Tasks, Time tracking, Timesheets and Reports; some internals/alt text use Freelio while the site title/marketing says Dreelio.

| Actual source symbol | Source label | Existing destination role | Meaning of the visual adaptation |
| --- | --- | --- | --- |
| 3553010246 | Tasks | AI Credit Analyst | A checklist of the existing role's review questions, rather than a credit score or decision. |
| 1727193461 | Time tracking | AI Risk Analyst | Review cadence and attention over time, not live monitoring or automated alerts. |
| 2628849924 | Timesheets | AI Research Analyst | A structured list of source questions/notes, not a time-tracking feature. |
| 3408461578 | Reports | AI Document Analyst | A document outline, appropriate to permitted sample provisions and references. |
| 3553010246, reused | Tasks | AI Operations Analyst | A preparation/review checklist, not actual task execution or payment authority. |

There are **five** existing roles. All are preserved. The four actual source symbols are adapted across those five roles by deliberately sharing the task checklist. Adjacent full role names provide the meaning; the icons are decorative, `aria-hidden`, unfocusable and self-contained. All original SVG path coordinates and transforms are copied unchanged. Duplicate internal path IDs are removed because nothing refers to them. The source24pxviewBox and1.5pxstroke remain. The source palette variable uses `currentColor`, which follows the existing silver/white button states.

Files: `lib/owned-workforce-icons.mjs` exports `renderOwnedWorkforceIcon(index)` for existing indices0–4 and `ownedWorkforceIconProvenance`. `runtime/owned-workforce-icons.css` is scoped only to `.sw-wf-roles > button[data-wf-action="ROLE"] > .sw-owned-workforce-icon`. It changes icon paint and24pxsizing only. Original symbols are additionally retained in `dreelio-feature-icons.original.svg` for source inspection. No foreign font, library, browser runtime, artwork raster, controller, model call or data is imported.

Root integration should **replace the previous decorative role icon**, before the existing title span, retaining all five button elements, `data-value`, `data-wf-action`, `aria-pressed`, role content, controller/reducer behavior and responsive controls. Do not add a second icon to each button.

Three focused Node tests passed: source hashes plus exact path/transform sets; all five canonical role indices plus four unique self-contained icons; and narrow CSS without surface/controller/motion changes. Real integrated role selection, mobile layout and screenshots remain root verification responsibilities. Include these new renderer/CSS files in the shared final Impeccable detector; no duplicate scan was run here.
