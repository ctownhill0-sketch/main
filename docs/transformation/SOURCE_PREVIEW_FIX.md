# Private source-preview adapter correction

17 November 2026. This change is confined to `lib/simplification-reference.mjs`; public marketing renderers, navigation, source bytes, CSP and external-request restrictions are unchanged.

## Root cause

The previous image-URL adapter replaced every generated React export alias `l`, `o` or `d` with an ordinary callable wrapper. These aliases are not stable semantic names. In the actual supplied Ballance React chunk, `d` is `React.Component`; its subclasses then hit `Class constructor WC/gC cannot be invoked without new`. In the AgentLab-labelled source, `l` is `React.Fragment`, a Symbol; treating it as a function caused `ht is not a function` and React hydration error422. These failures were introduced by our private delivery adapter, not evidence of a corrupt ZIP or an inherent defect in the supplied template.

The captured modules also initialize several bindings lazily. A module-end `const wrapped = typeof original === "function" ? new Proxy(original,...) : original` would snapshot an initially undefined binding and break live export semantics. That approach was deliberately avoided.

## Bounded correction

`adaptSourceReactImageFactories` now intercepts only actual semantic initializer reads: `binding = namespace.jsx`, `.jsxs` or `.createElement`. It leaves every original export statement and live binding intact. The initializer obtains a cached Proxy of the actual factory when initialization happens. Only native `img`, `source` and SVG `image` props are copied/mapped; component props are passed through unchanged. `Reflect.apply` preserves the receiver and arguments, default Proxy construction remains available, and the cache preserves shared factory identity. Original Component classes, namespace objects, Fragment Symbols and initializer functions are not replaced.

The generated helper uses hoisted functions and a lazily allocated `var` cache, so both top-level and deferred factory initialization remain valid. No source IDs, classes, original logic, assets or source files are renamed. The existing allowlists, blocked account/editor/worker resources, memory-only storage, GET/HEAD boundary and restrictive CSP are unchanged.

## Verification actually executed

- A focused executable semantic fixture verifies lazy initialization; exact Component and Fragment identity; constructor, inheritance and static-property behavior; shared factory identity; call receiver; local native-image/srcSet mapping without mutating the original props; and unchanged nonnative component props. Raw result: `artifacts/transformation-20261117/source-preview-fix/semantics.json`.
- All15 captured React modules have exactly3 semantic factory assignments adapted, with their original export blocks byte-for-byte unchanged: `react-module-coverage.json`.
- All15 transformed React modules pass actual Node syntax checks. All15 original React chunks and the three probed HTML files still match their supplied manifest hashes:18/18. Evidence: `syntax-preservation.json`.
- Fresh private source-only servers, separate from the cached main QA process, captured Ballance Home, Augment About and the AgentLab-labelled Home at1440/390 before and after. Actual scrolling triggered native lazy/reveal behavior; no styles, visibility or animation endpoints were overridden. Each disposable server closed after its run.

| Actual source | Width | Before page errors | After page errors | Text characters before → after |
| --- | --- | --- | --- | --- |
| Ballance Home | 1440 | 2 | 0 | 2 → 4638 |
| Augment About | 1440 | 0 | 0 | 1880 → 1880 |
| Amani Home | 1440 | 2 | 0 | 9416 → 10081 |
| Ballance Home | 390 | 2 | 0 | 2 → 4514 |
| Augment About | 390 | 0 | 0 | 1804 → 1804 |
| Amani Home | 390 | 2 | 0 | 9955 → 10304 |

All six after-views have zero page errors, console errors, failed resource responses, external requests or mutation attempts. Ballance changes from a blank two-character body to its actual responsive landing page. Amani/AgentLab hydration errors are gone. Augment About was already clean in the controlled baseline and remains clean; this report does not falsely call its unchanged view a newly repaired failure.

Actual before/after screenshots and raw errors remain under `artifacts/transformation-20261117/source-preview-fix/{before,after}/`; `comparison-summary.json` selects the corrected captures. The corrected desktop/mobile openings were opened for visual review. Root should use the after-captures instead of the earlier blank Ballance reference. The old source-preview warning in `EDITORIAL_SOURCE.md` is historical and superseded by this correction for these tested views.

Identity nuance: the AgentLab-labelled export has Amani HTML metadata while the hydrated original page displays AgentLab and its own template variant chooser. Both are actual supplied source content, not STONEWARD claims. No original branding was altered in these private references.

## Limits

This is a targeted6-view original-source retest, not a new full15-template responsive certification. Some unselected/lazy original image elements are intentionally not requested in the exercised state; zero failed responses does not claim every original asset/interactive state was tested. Source donor claims, people, logos, prices and example records remain private reference material. The raw ZIPs are not exposed through public marketing routes.

Chromium emulation does not establish physical-device, cross-browser, screen-reader or release-performance approval. The main server must reload the updated adapter to use the correction; an already running QA process still holds its previously imported module. Public-site visual/interactions reports remain separately scoped. No dependencies, frameworks, commits, pushes, deployments or source/backups changes were performed.
