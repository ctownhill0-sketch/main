# Owned-template integration — independent finish review

**16 November 2026. Approved at the reviewed five-port scope after the orbit correction.** No unresolved layout, clipping, focus or text-contrast defect was identified in these surfaces at the five reviewed widths.

## Actual review scope

| Route | Integrated surface | Widths inspected |
| --- | --- | --- |
| `/company` | `[data-owned-company-process]` — Lumière process hierarchy, native disclosures and real public links | 1440, 1024, 768, 390, 320px |
| `/methodology` | `.owned-governance` — Lumora Security Pillars DOM/SVG adaptation | 1440, 1024, 768, 390, 320px |
| `/atlas` | `[data-owned-scenario-control]` — Plainrate exact-value/range pairing | 1440, 1024, 768, 390, 320px |
| `/products/ai-workforce` | `.sw-wf-roles` — Dreelio icons inside the preserved working role selector | 1440, 1024, 768, 390, 320px |
| `/platform` | `[data-owned-platform-orbit]` — Payflux orbit and selected-record inspector | 1440, 1024, 768, 390, 320px |

The initial five-route/width review ran against the real integrated server at `http://127.0.0.1:3222`. After root corrected the orbit geometry/breakpoint, all five Platform widths were independently recaptured and inspected at `http://127.0.0.1:3223`. The other four surfaces were unchanged. These are actual browser renders, not generated images or HTML mockups.

Twenty-five final surface views were visually inspected for wrapping, geometry, spacing, reading order, control separation and palette continuity. Root had already corrected Company section spacing and governance padding before this independent pass. This reviewer made no production UI edits during the finish review.

## Finding and closure

**P2 — orbit controls collided at desktop/intermediate widths. Resolved.** The first actual Platform renders showed the inner Evidence control intersecting Strata and Judgment intersecting Nexus. Intersections measured approximately9–25px horizontally and44px vertically across1440/1024/768px. This created ambiguous overlapping hit regions despite readable labels.

Root restored the appropriate original source slots and adjusted the narrow-layout breakpoint. The corrected actual renders separate every control at all five required widths. The focused independent retest passed **60/60 checks**:55 committed selection states plus five combined separation/keyboard/overflow/reduced-motion groups. Each of the11 records updated its exact title, status, selected state and public action destination at each width. Zero page/console errors were recorded in this retest.

There are no additional open findings in the reviewed surfaces. The existing AI workshop's muted selection color belongs to its preserved prior implementation; the new icon geometry is monochrome. This pass did not recolor unrelated inherited workshop surfaces or change source photography.

## Interaction and readability evidence

- Company native disclosures open by pointer and keyboard, retain one expanded phase, expose the correct public action and show a visible focus outline. Narrow content stacks without horizontal overflow.
- Atlas exact entry at25% updates the existing calculation to20 uncovered teaching units; invalid text is marked invalid and reset restores0%. The original scenario calculation remains the only result path.
- All five AI roles retain their working selected state. Actual keyboard focus is visible at all five widths.
- The corrected Platform separates all11 controls, commits selection to a useful inspector and retains real public destinations. The320px reduced-motion view uses no control transition.
- No document or component-root horizontal overflow was measured at any reviewed route/width. Sampled visible text contrast, calculated from actual computed foreground and composited ancestor backgrounds, was at least6.88:1 across these surfaces. This sample is not a comprehensive accessibility certification.

The first raw review reported ten focus-test failures, which were test assumptions rather than UI defects: direct programmatic focus after pointer activation does not necessarily request `:focus-visible`, and the orbit's actual3px global focus outline is stronger than a strict2px expectation. The review was corrected to establish real keyboard modality and accept a visible outline of at least2px. All five AI keyboard retests passed; corrected Platform focus also passed. Raw failed reports remain retained.

Initial element-crop screenshots sometimes included the fixed global header over the crop. Final captures return to document scroll origin and use absolute document clipping with a full-page screenshot. No CSS, visibility or element state was overridden to hide a defect.

## Evidence locations

`artifacts/owned-templates-20261116/independent-review/` contains:

- `report.json` — initial25views/45check groups,35passed,10focus-assumption failures, zero page/console errors.
- `focus-retest.json` —25settled captures; corrected keyboard criteria; the three genuine orbit overlap failures before correction.
- `orbit-corrected.json` —final60/60 targeted checks and five corrected Platform captures, zero recorded page/console errors.
- `settled/{company,methodology,atlas,ai}-{1440,1024,768,390,320}.png` —the twenty unchanged final surface captures.
- `settled/platform-corrected-{1440,1024,768,390,320}.png` —the five final corrected orbit captures.

The earlier `settled/platform-*.png` and unprefixed crops are pre-correction/historical evidence. Use the corrected files for final comparisons.

## Limits

This was Chromium viewport/touch emulation and a focused review of five integrated ports. It is not a fresh full-site audit, physical-device or Safari/Firefox test, native screen-reader assessment, performance benchmark or legal/security certification. Network-transport and original-file integrity claims belong to root's applicable test logs. No duplicate Impeccable detector scan was run by this reviewer; root owns the single final scoped scan. No commit, push, deployment, reset or source-original edit occurred.
