# Private comparison gallery

Generate the actual-source/before/after review with:

```sh
node scripts/generate-four-template-review.mjs
```

The default input is `docs/four-template/VIEW_LEDGER.json`; the output is `docs/four-template/COMPARISON.html`. Optional CLI arguments select a ledger and output HTML, in that order. The coordinator owns the private review-server alias. All screenshot URLs begin with `/artifacts/`, so use that server rather than opening the HTML directly as a file.

## Current generation scope

The final ledger is now present and the gallery has been regenerated. It contains all 41 route entries, 205 unique route/width pairs, 410 selected final PNG files and 143 original/before/component PNG files: **553 unique verified PNGs**. The current review is http://127.0.0.1:3214/four-template. Final delivery checks pass all 570 artifact links, with zero recorded errors and no mobile overflow (`artifacts/four-template-20261117/gallery-delivery.json`).

The earlier preliminary generation and its review are historical evidence. Their pending slots have been replaced with actual selected captures; the final HTML has no preliminary banner or pending-capture placeholders.

Actual evidence already included:

- Five original source groups: Platform Home; corrected Accrue Home/Solutions; Strand Home/Ask/Pulse/Integrations; Slate Home/open navigation; Focus Brand Studio Journal. Each has actual 1440/390 references. The corrected Accrue group contains all four fresh private-adapter views; Strand contains all eight original views.
- Six source/native component groups: Platform hero/process; Accrue capabilities/Ask/documents; corrected Accrue Solutions/industry stories; Strand GLSL/Pulse; Slate navigation; Focusbrand Journal/reveal. The actual integrated Home control-layer retakes are also shown.
- The real 82-view pre-integration baseline, used for selected major-page desktop/mobile comparisons. Current complete-page counterparts come only from the new ledger, not from a silently substituted earlier run.
- All 41 public route entries. With a complete ledger, every route exposes 1440/390 opening previews and direct opening/full PNG links at all five actual input widths.

The initial preliminary generation validates **143 unique existing PNG files**. This is a unique file count across the selected source, component and baseline images, not a final route/width coverage claim. The final generation adds the 410 selected ledger PNGs, giving 553 unique verified PNGs.

## Integrity and behavior

The generator normalizes the established ledger schema (`route`, `width`, `opening.path`, `fullpage.path`, `actualStatus`, `sourceRun`) and also accepts direct screenshot-path strings, `viewport`, `full` and `status`. A supplied ledger must have five widths including 1440/390, unique route/width pairs and complete coverage of the baseline route inventory. Malformed, duplicate or incomplete records fail generation.

Every displayed or linked screenshot must be an existing regular PNG inside the project `artifacts/` tree, with the PNG signature, IHDR and nonzero dimensions checked before writing the HTML. The generator does not capture, synthesize or modify any image. It reads no external service and does not execute source engines or launchers.

The gallery is static native HTML/CSS: no JavaScript, frames or external images. Native `details` provides keyboard-operable sections, focus is explicit, images have descriptive names and dimensions, and the route inventory uses a semantic table. Its self-only image policy and style-only inline policy work with the private review server's tighter CSP.

The preliminary render was checked in actual Chromium at 1440 and 390: no horizontal overflow, script elements, page/console errors or unnamed links were found; all 41 route disclosures were present. Opening the native Slate comparison remained within the viewport. Initial desktop/mobile screenshots were opened for visual review. A separate read-only reviewer then opened all 70 native disclosures at both widths: all 102 displayed images decoded, with no horizontal overflow, page error, script, frame, form or image outside `/artifacts/`. Native summary controls toggled using Space/Enter, with the 2px silver focus visible. This is bounded gallery QA, separate from the coordinator's final public-site acceptance.

One scoped Impeccable detector pass over the generator and preliminary HTML returned 38 findings: 17 leading warnings, 18 type-ramp advisories, two neutral-color advisories and one metadata em-dash advisory. It is not called a clean scan and was not repeated. The independent browser review found body/caption/summary/table text at 1.6 line height, with no nonheading text below 1.3; the detector's unidentified 1.28 snippets did not match those computed values. Intentional 1.15 heading leading was readable without collision. The neutral separators, archival type scale and descriptive capture-label punctuation were retained. No hook, ignore rule, design-system or skill configuration was changed.

The independent review's disposition is **ship the scoped preliminary gallery**, with no P1/P2 finding. It explicitly requires regeneration and a fresh render check after the final ledger arrives before calling the gallery final 205-view evidence.

## Evidence boundaries

Source content is clearly labeled as donor reference material. Platform's two uncaptured Phosphor Arrow modules and Focusbrand's uncaptured external Pexels video remain disclosed; no policy is weakened to fetch them. Corrected Accrue original views and the actual Strand lifecycle/control finish are linked to their structured reports. Native brand, density, palette, content, semantics and lifecycle adaptations are not presented as exact pixel replicas or complete foreign-engine imports.

Final ledger selection, full-site browser results, physical-device/cross-browser coverage and release readiness are separate from static-gallery generation. No commit, push or deployment occurs here.

Final regeneration and fresh desktop/mobile delivery checks are complete. Current captures are `artifacts/four-template-20261117/gallery-final-desktop.png` and `gallery-final-mobile.png`. The independent ledger audit also rechecked all 410 selected image hashes, sizes and dimensions, all 205 unique route/width pairs, their source reports and all 570 local artifact targets. The initial preliminary review is not represented as a separate final 205-view visual review.
