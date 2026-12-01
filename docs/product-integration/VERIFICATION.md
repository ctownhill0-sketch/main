# Product integration verification

29 November 2026. Final browser/static consolidation is in progress. Counts below are actual completed checks, not estimates. Earlier attempts remain preserved; no failed or interrupted run is relabeled as passing.

| Check | Actual result / evidence |
| --- | --- |
| Final complete Atlas suite | **138/138 passed**, zero failures, skips or cancellations. `node --test --test-isolation=none --test-concurrency=1 atlas/test/*.test.mjs`; [log](../../artifacts/product-integration-20261129/atlas-final.log). Single-process test-module isolation avoids repeatedly loading slow File Provider dependencies; every integration test still uses its own real scoped store and HTTP/authentication. |
| New HTTP findings/security tests | The ten new task-finding tests are included in138. Current, stale and partial citations; viewer/cross-tenant/revoked permissions; original-PDF corruption; fabricated source closure; immutable financial state and legacy compatibility. |
| PDF worker protocol | Six new real-child/readiness tests are included in138; also passed independently. Trusted bootstrap≤30seconds, withheld input until readiness, unchanged7second document budget, process reaping, protocol/output limits and actual two-worker PDF parsing/slot reuse. |
| Public build | **Pass**,41public document routes and18original/served browser modules plus native syntax checks. [Log](../../artifacts/product-integration-20261129/public-build.log). This JavaScript project has no configured ESLint or TypeScript compiler; neither is claimed to have run. |
| New public component tests | **7/7 passed** on final responsive dimensions/alt text; [log](../../artifacts/product-integration-20261129/preview-renderer-final-tests.log). Included in the complete public suite rather than an additional aggregate count. |
| Complete public suite | Pending final summary in [public-tests.log](../../artifacts/product-integration-20261129/public-tests.log). |
| Genuine product capture | **7/7 checks**, no page errors or external requests. [Final report](../../artifacts/product-integration-20261129/product-capture-03/report.json), [public provenance manifest](PUBLIC_CAPTURE_MANIFEST.json). Actual Better Auth sign-in, reviewed authored fixture, calculation, browser finding/reload, source-closed bundle, desktop/mobile pixels and historical-job draft preservation. |
| Private owner workspace | Verified cold three-file backup before restart. All16original domain tables remain unchanged, four unverified claims and zero runs; integrity/foreign-key checks pass. [Preservation](../../artifacts/product-integration-20261129/preserved-domain.json), [backup receipt](../../artifacts/product-integration-20261129/cold-backup.json). |
| Live private application | **4/4 checks**, zero page errors: unauthenticated protection, served UI source hashes, actual existing login/source inspection/logout at1440/390with preserved records. [Report](../../artifacts/product-integration-20261129/live-app/report.json). |
| Complete authenticated browser matrix | Pending final frozen source run04; [log](../../artifacts/product-integration-20261129/browser-task-findings-04.log), [tested source hashes](../../artifacts/product-integration-20261129/browser-task-findings-04-source.json). |
| Public proof responsive matrix | Pending20Home/Atlas views across Chromium/WebKit at1440/1024/768/390/375. |
| Motion / crash recurrence | Pending current repeated interaction/lifecycle checks. Existing mitigation is preserved byte-for-byte. |
| Static candidate / privacy | Fresh isolated export and verification pending. Port3293initially serves the previous frozen release; do not assume it is current until the final receipt below. |
| Impeccable source detector | Scoped scan of app.js, app.css, the new renderer and cinematic-home.css returned **[]**, no findings. [JSON](../../artifacts/product-integration-20261129/impeccable-detector.json). Subsequent transport-state hardening is covered by the frozen browser run; a regex scan is not visual/a11y approval. |

## Real screenshots

* [Authored product desktop capture](../../brand/product/atlas-workspace-desktop.png):1600×1000,157,429bytes.
* [Actual mobile source close-up](../../brand/product/atlas-source-mobile.png):358×701,35,501bytes.
* [Human finding editor](../../artifacts/product-integration-20261129/product-capture-03/task-finding-editor.png).
* [Preserved live desktop application](../../artifacts/product-integration-20261129/live-app/command-1440.png) and [mobile](../../artifacts/product-integration-20261129/live-app/command-390.png).
* Before comparison: `artifacts/product-integration-20261129/before-ready/` — four naturally scrolled Home/Atlas views,8PNGs, checksum manifest, zero broken images/overflow/page errors. These show the actual previous implementation with no new proof scene. The first `before/` attempt did not trigger all offscreen reveals; use `before-ready/` for full-page comparison.

The two public PNGs total192,930bytes. They are lazy-loaded, use intrinsic desktop/mobile dimensions and introduce no additional public controller, font, model request or animation/GPU loop. No controlled Lighthouse or production performance score is claimed.

## Errors and superseded attempts

The first seven-test invocation completed6/7; its first real PDF import exceeded the old parser deadline during cold File Provider reads. The later ten-test invocation completed9/10with the same first-PDF issue; the following PDF parsed in about0.47seconds. A direct parser warm-up alone did not reliably solve the cold-start boundary. The implemented readiness protocol now separates bounded trusted dependency loading from the unchanged untrusted parse budget. Final138/138includes these previously failing PDF cases.

The first complete129-test run finished128/129. Its sole failure compared a stored job with a getter that now adds three computed verification flags. The recovery test now asserts those flags separately and still compares every stored field and deterministic output hash. It passes in the final138.

Capture01 signed in but remained on the default Overview page; its script omitted explicit navigation to the scoped command route. Capture02 completed the financial, finding, bundle and image checks, then attempted a hidden saved-job button after reload without expanding its disclosure. Capture03 corrects both harness errors and passes all checks. Only its validated images/provenance were published. No application control was bypassed or replaced with a fake response.

Browser attempts01–03were stopped by their owner before emitting test results while dependencies loaded: initial state-hardening changes, then the concrete old-ingest/new-IPC-worker mismatch required a fresh process. Stop reasons and source manifests are retained; none is counted as browser acceptance. Run04starts after source freeze. The older relocation retry with103pass lines had no completed summary and is not counted as a full pass.

macOS File Provider causes long cold file reads, including source-library hashing and dependency traversal. The original dependency trees remain active; no dependency swap/reinstall or global configuration change is claimed. Native Finder access returned “Computer Use permissions are not granted,” so Keep Downloaded was not changed through automation. CLI/browser verification continues independently.

## Remaining limits

Local desktop browser engines in emulation do not establish physical-device, native assistive-technology or universal Chromium-crash approval. Contact remains an unsent local draft, legal copy provisional and future products honestly labeled. No external model, confidential data, institutional integration or live financial action is connected. Production TLS/secure cookie isolation, encryption/operations, domain/legal validation and real institutional data approval remain separate gates. No commit, push, reset or deployment is performed in this milestone.
