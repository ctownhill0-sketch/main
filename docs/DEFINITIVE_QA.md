# Definitive Home and Atlas verification

## Before implementation

The existing identified STONEWARD server on `http://127.0.0.1:3000` was reused. No server was started, stopped or replaced by the QA workstream. The baseline was completed before existing production files were released for editing.

`artifacts/definitive/before/report.json` records **43 actual Chromium screenshots**:

- Home opening and naturally scrolled full-page views at 1440, 1024, 768, 390 and 320px.
- Default canonical Atlas at all five widths.
- Every canonical case × workflow step at 1440 and 390px: 20 states.
- Reset after Splendrel at those two widths.
- Open Products or mobile navigation at all five widths.
- A reduced-motion 390px evidence state.

No CSS, opacity, motion-endpoint or content-visibility override was applied. Full-page captures were preceded by ordinary scrolling to expose source scroll reveals; component clips used actual document bounds from scroll position zero so the fixed header was not stitched over the component. The baseline runner is retained at `artifacts/definitive/qa/capture-baseline.mjs`.

Baseline observations: the five workflow selections changed the explanatory text while keeping the same financial summary structure (zero SVGs within the canonical view). Reset after selecting Splendrel returned to Bramvox; the latest brief explicitly requires resetting the current case instead. The mobile workflow used a contained horizontal rail. The captured browser recorded no page/console errors or external/mutation requests, and every viewport had document width equal to viewport width. The baseline is historical evidence of the incumbent, not a passing result for the new implementation.

The source Hero headline measurements and Host Grotesk font were recorded at all five widths for direct comparison. Actual 1440px canonical duplicate-state and 390px opening/evidence images were opened during baseline review.

## Focused current-build runner

`scripts/verify-definitive.mjs` complements the existing unit/HTTP, build, whole-site and ecosystem suites. It uses a unique phase directory under `artifacts/definitive/qa/` and refuses to overwrite an existing phase.

```sh
node scripts/verify-definitive.mjs --base http://127.0.0.1:3000 --phase definitive-unique-phase
```

The runner captures five-width Home views and navigation; checks preservation against recorded Hero copy, geometry and fonts; exercises all ten canonical scenes on desktop/mobile; records actual scene geometry signatures; checks inspector selection with pointer and keyboard; verifies exact separate amounts; requires current-case reset and accessible workflow navigation; checks reduced motion, document overflow, resource/console errors and transport confinement. It does not start or stop any server.

Current-build execution and results will be recorded after the integration owner declares a stable build. No proposed check is reported as passed before it runs.

## Limits

Chromium emulation and synthesized keyboard/touch only. This does not establish Safari/Firefox, physical-device or native-screen-reader conformance, legal/financial correctness, verified source evidence, live product capability or production deployment. Contact remains a local draft/copy/download workflow with no verified external destination. The QA workstream did not modify `site/`, archived application backups, production routes or Git history.
