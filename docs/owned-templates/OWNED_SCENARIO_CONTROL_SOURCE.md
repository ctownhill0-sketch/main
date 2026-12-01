# Plainrate StudioKit → Atlas scenario control

16 November 2026. This is a bounded control source port for the existing synthetic Atlas scenario, not a mortgage calculator or a new financial model.

## Actual supplied source

- Archive: `~/Desktop/aaaa/plainrate.framer.website-full.zip` (the owner authorizes its STONEWARD use).
- Original module: `references/owned-templates/plainrate/assets/cbb1d259.js`.
- SHA256: `f9bb9a7cf522213125bab69a525ba3dd13016ccd2b4950f69184fe06a585500e`.
- Actual symbols: `ce` scoped range/number CSS, `E` exact-value field and commit/cancel semantics, `le` label/value/range/note structure.
- Verbatim original excerpt: `docs/owned-templates/source-snippets/plainrate-studiokit-controls.txt`. Tests verify that these exact bytes occur in the unchanged original module.

`lib/owned-scenario-control.mjs` transfers the actual `le` control hierarchy and the original source's exact-value editing pattern into server-rendered native HTML. `runtime/owned-scenario-control.css` transfers the original appearance-none slider, 6px rail, 22px circular thumb, radius, shadow and numeric field declarations, scoped to one control. Theme expressions become monochrome Asset variables. The source's React calls and state hooks are **adapted**, not executed or described as recovered TSX.

`runtime/owned-scenario-control.js` is an authored native-DOM adapter for the actual `E` focus/select, commit on blur/Enter, cancel on Escape, clamping, and formatted value pattern. The stricter parser rejects malformed text rather than stripping arbitrary characters. Values round to the existing range's 5-point step. The input remains 0–100 and starts at 0. Invalid text reports a recoverable error without changing the scenario. A direct-value input and a 44px range interaction box improve keyboard/touch use. Source rail/thumb dimensions remain inside the larger hit box.

## Preserved product boundaries

The existing `data-ax-decline` range and `data-ax-decline-label` output contracts remain. A successful edit dispatches the same bubbling `input` event used by the existing Atlas calculation listener. The original `content/workshop-model.mjs` and its calculation function are not imported, modified or copied by this port. Existing workshop and scenario reset actions synchronize the companion exact-value field after the original handler runs.

The existing assumption of 80 collateral units remains in the label. No mortgage rates, amortization, financial records, canonical figures, uploads, backend, storage, network requests or AI are added. Bramvox/Splendrel remain separate and untouched. All original template mortgage calculations, currency switches and application links are excluded.

## Integration and verification

Root integration replaces only the existing `.ax-range-label` markup with `renderOwnedScenarioControl()` and loads the new stylesheet/module on `/atlas`. The surrounding checkboxes, results, formula, model limitations, reset buttons and data model remain intact. Files are intentionally separate so the root can review the exact insertion without concurrent edits to the main Atlas files.

The unit test validates actual original bytes, strict normalization and preserved markup contracts. Browser results and integrated screenshots must be recorded by the root against the running `/atlas`; an isolated control check is not proof of the integrated calculation.

UI Skills Root selected interaction-design guidance in the parent task. This child loaded the actual Impeccable context/craft floor. Because no user decision tool exists in this child, the parent's explicit control brief and existing Asset world supply the design decision. The root performs the single final scoped detector across these files; no duplicate child detector is run.
