# Atlas Phase II — implemented investigation slice

Implementation verified locally on **28 November 2026**; relocation recovery on **29 November 2026** in `/workspaces/main`, continuing commit `4f564b148a1044178324e61a88e7e6167af80b88`. [The owner directive](OWNER_DIRECTIVE.md) is the current scope. This completes a coherent private-credit investigation slice across batches A–G. The wider institutional platform remains a roadmap. No commit, push or deployment was performed for this phase.

## Relocation recovery — 29 November

The same checkout was found under `Desktop/Desktop/stoneward-genesis`; the former Desktop path is absent and the iCloud duplicate remains stale. Before new edits, all 47 delivery-manifest paths matched their hashes and 53 local documentation links resolved. The old process returned HTTP 500 for login because its module asset paths still referenced the former directory. It was stopped; its matching process ID/nonce and stopped state were inspected. Its orphaned lock was preserved in a new private archive rather than deleted. A fresh three-file cold backup verified successfully. All three services now return HTTP 200, with actual sign-in, preserved claims and desktop/mobile source inspection verified. Full-suite retries are delayed by dependency-file reads; original dependencies remain active, copies were not activated, and a manual Keep Downloaded request is pending. Details are recorded in [RELOCATION.md](RELOCATION.md). Original November 28 evidence below remains dated evidence, not a claim that every suite was rerun on the relocated copy.

## Open and run

**Existing preserved workspace:** http://127.0.0.1:4110/login. Its original four CSV claims remain unverified, with no invented result or automatically accepted review. Generated credentials remain in the owner-only local `atlas/.local/app-demo-bef2d883-ea92-4ac3-ac75-392fb546014e/operator.json`. They are not printed, served, committed or placed in these documents. The service was restarted against that same workspace with the final implementation.

For a fresh demonstration alongside it:

```sh
cd "/workspaces/main"
ATLAS_PORT=4111 npm run atlas:demo:app
```

This creates a new private workspace and prints its credential-file path; it preserves previous workspaces and refuses an occupied port. Node 26+ is required. Existing pinned dependencies install with `npm ci --prefix atlas --ignore-scripts`; this phase added no dependency. The public website remains separate on 3000 (`npm run dev`), with the existing static candidate on 3293.

Follow [the design-partner demonstration](../ATLAS_DESIGN_PARTNER_DEMO.md) for the actual question → source → explicit review → calculation → findings → scenario → export → reopen/replay workflow and safe fresh-workspace reset.

## Actual implementation

| Batch | Working result |
| --- | --- |
| A — recover | Independently ran the original 61 Atlas and 258 public tests. Inspected the real authenticated workspace/schema; found no competing writer. Verified 933 Git-archive members, then acquired and reverified a cold private three-file backup. Source recovery and private state remain separate. |
| B — workspace | Retained eleven application sections and added `/app/command`: real financial question/scope, split analysis/source pane, selectable calculation dependencies, source records/documents, cited human findings, personal saved inspection views, current-authorized global search, actual investigation history and bundle export. Saved selections organize inspection; they never silently narrow financial calculation scope. |
| C — financial foundation | Verified historical-run analysis groups exact counted-once principal by borrower, reviewed obligation, holder and explicitly reviewed source-literal facility. Each group reconciles to the same total with source/position/evidence references. Concentration uses the selected holder's counted-once principal, not NAV or total assets; a zero denominator produces an undefined ratio. Entity candidates use conservative ASCII case matching of source IDs, with evidence-backed human relationship decisions and no automatic merges. |
| D — sources and workflows | Exact-byte duplicate detection blocks an accidental second document in the same readable case; explicit new-version imports remain allowed and disclosed. Actual extracted row/page comparisons retain before/after passages and original hashes. Credit, Document and Risk roles execute versioned deterministic jobs with persisted inputs/output fingerprints, evidence coverage, actual duration, failure records and zero model requests. Source instructions remain untrusted text. |
| E — integrations and scenarios | Actual CSV/PDF imports use a local-file connector preparation contract and the existing authorized commit path. Strict disabled OpenAI/Anthropic interfaces validate future contracts/proposals but cannot call a provider. A narrow Horizon foundation applies a declared 0–2 principal multiplier to one historical obligation in cloned inputs, persists assumptions/observed/assumed/delta, and reproduces the result without changing observed source facts. |
| F — security and reliability | New routes recheck current membership, roles, case/document access and source integrity. Historical scenarios and bundles are independently reproduced. Added current-permission search, partial-body revocation tests, append-only storage, safe diagnostic request IDs/timing and a bounded 200-sample process-local buffer without URLs, queries, source text or identities. No diagnostics HTTP endpoint was added. |
| G — demonstration and QA | Repeatable fresh-workspace guide; actual browser CSV/PDF review/calculation, source inspection, notes/views/search, stored jobs, scenarios, comparison, entity review, export/replay and mobile keyboard journeys. Cold restore independently preserves all six new histories and reproduces results. |

The independent application fixture remains **USD 170,000 − 60,000 = 110,000**. Multiplying its first reviewed obligation by 0.9 produces **USD 104,000 assumed** and **−6,000 delta**; the observed USD 110,000 report remains unchanged. Separate PDF acceptance produces USD 12,500. None of these sources support the public Bramvox, Splendrel or Strata illustrations.

## Storage, authorization and evidence

`initializePhase2()` adds six tables and immutable update/delete triggers: `atlas_findings`, `atlas_saved_states`, `atlas_workflow_jobs`, `atlas_entity_resolutions`, `atlas_scenarios` and `atlas_bundles`. Composite investigation scope and actor metadata bind every entry. Existing identity/domain databases, core schema, reviewed records, runs and calculation version remain. A scoped source-hash index supports duplicate lookup. Existing records without a new facility classification keep their previous exported shape/hash basis.

History budgets are explicit: 500 findings, 100 personal saved states, 100 scenarios, 100 bundles, 200 workflows and 200 relationship decisions per investigation. The full 500-finding history is returned and included in bundles; overflow is rejected. A new bundle requires a current calculation, captures the then-current notes/relationships, verifies its whole body and compares its core/analysis with the authoritative reproduced report. Later notes do not rewrite it. Immutability and hashes provide internal consistency, not signatures or protection against a fully privileged database operator.

Personal states are visible only to their actor. Viewer roles may save personal navigation, while financial review/calculation/workflow/relationship/bundle mutations remain role restricted. Search uses bound SQL parameters and literal matching across authorized case questions, source fields, reviewed IDs, documents, passages and findings. Cases with an inaccessible restricted document are conservatively omitted entirely. Duplicate lookups do not reveal unreadable matching sources. Restored and historical exports still require current permissions.

See [technical architecture](../ATLAS_TECHNICAL_ARCHITECTURE.md), [ontology](../NEXUS_FINANCIAL_ONTOLOGY.md), [financial rules](FINANCIAL_RULES.md), [security model](../ATLAS_SECURITY_MODEL.md), [AI Workforce](../AI_WORKFORCE_ARCHITECTURE.md) and [integration architecture](../STONEWARD_INTEGRATION_ARCHITECTURE.md).

## Actual verification

Evidence is local and ignored by Git. Counts below overlap where specified; they are not an aggregate accuracy score.

| Executed scope | Result and evidence |
| --- | --- |
| Full Atlas test suite | **122/122**, zero failures/skips — `npm run atlas:test`; [shipping log](../../artifacts/atlas-phase2-20261128/atlas-shipping-tests.log). This retains all 61 original tests and adds 61 tests. |
| Authored financial evaluation | **13/13 cases**, within the financial test scope — `npm run atlas:evaluate`; [dataset/report](../ATLAS_EVALUATION_REPORT.md). Cases have manually specified totals/error expectations; no production accuracy percentage. |
| Public tests | **258/258**, zero failures/skips — `npm test`; [shipping log](../../artifacts/atlas-phase2-20261128/public-shipping-tests.log). |
| Public build | **Pass** — 41 public document routes, 18 original/served modules plus native syntax validation; [log](../../artifacts/atlas-phase2-20261128/public-shipping-build.log). This JavaScript project has no configured ESLint or TypeScript compiler; neither is claimed to have run. |
| Real browser workflows | **40/40 checks**, Chromium 158.0.8127.18 and WebKit 27.2; [shipping report](../../artifacts/atlas-phase2-20261128/browser-shipping/report.json). Actual maintained auth, HTTP, SQLite and source bytes; no API mocks. |
| Responsive captures | **120 section/engine/width views**, all twelve sections at 1440/1024/768/390/375; **153 PNGs** including login and critical states. No whole-document overflow, broken images or unexpected browser errors. Mobile also verifies keyboard table scroll, source focus/return and saved scenario reopening. |
| Independent negative/recovery review | **13/13**, included in 122 — [security report](../../artifacts/atlas-phase2-20261128/security/REPORT.md), [recovery report](../../artifacts/atlas-phase2-20261128/security/RECOVERY_REPORT.md). Tenant/document isolation, viewer restrictions, private states, partial-body membership/role/document revocation, literal facilities, duplicate privacy, tampering and cold restore. |
| Dependency audit | **0 known vulnerabilities reported** for installed Atlas dependencies — [audit JSON](../../artifacts/atlas-phase2-20261128/dependency-audit.json). Point-in-time result, not certification. |
| Preservation and delivery boundary | **408 tracked public files unchanged**, **314 static manifest files hash/length verified**, **22 HTTP private-path refusals** across public development/static servers. All sixteen original live domain-data tables match the cold baseline; both source integrity and current login/command are checked. [Evidence](../../artifacts/atlas-phase2-20261128/preservation-final.json). |

Firefox was actually attempted and failed to launch. No physical device or native assistive-technology approval is claimed. The one intentional 422 unresolved-calculation response is separately recorded. WebKit screenshot synchronization attempts inject exactly `body {}`; the strict application CSP correctly blocks those driver-only styles. The harness audits those exact capture-time attempts (70 in the shipping run), records them separately and does not bypass CSP or suppress unrelated console errors.

## Real screenshots and review

| View | Capture |
| --- | --- |
| Desktop financial/source workspace | [1440 px](../../artifacts/atlas-phase2-20261128/browser-shipping/chromium-phase2-financial-source.png) |
| Mobile command, analysis before empty inspector | [390 px](../../artifacts/atlas-phase2-20261128/browser-shipping/chromium-390-command.png) |
| Mobile selected source and return action | [390 px](../../artifacts/atlas-phase2-20261128/browser-shipping/chromium-390-command-source.png) |
| Saved hypothetical result | [WebKit mobile](../../artifacts/atlas-phase2-20261128/browser-shipping/webkit-390-saved-scenario.png) |
| Exact source-version comparison | [Desktop](../../artifacts/atlas-phase2-20261128/browser-shipping/chromium-phase2-version-comparison.png) |
| Actual deterministic job output | [Desktop](../../artifacts/atlas-phase2-20261128/browser-shipping/webkit-phase2-workflow-output.png) |

UI Skills Root and Impeccable guidance were used with the existing **Operate** surface: restrained Asset/STONEWARD typography, stable task hierarchy, precise numbers, native controls, visible focus and responsive source inspection. No public redesign or donor runtime was introduced. Independent screenshot review inspected ten initial representative captures and five final retakes; [its bounded findings](../../artifacts/atlas-phase2-20261128/VISUAL_REVIEW_AGENT.md) distinguish visual observations from source-only findings. One scoped mechanical scan returned `[]` before final review fixes; it is not a visual/accessibility certification, and no extra scan/config repair was added.

Review corrections hide the empty mobile inspector until selection, expose scroll hints and keyboard-operable labeled table regions, return focus from sources to analysis, focus actual error containers, restrict comparison choices to distinct versions of the same document, and identify saved scenarios separately from editable assumptions. No screenshot-observed P1 remains. Raw CSV line wrapping in narrow before/after columns remains a bounded P2 readability issue.

## Measured behavior

`node atlas/test/measure-phase2.mjs artifacts/<new-unique-directory>` or `npm --prefix atlas run measure:phase2 -- artifacts/<new-unique-directory>` runs a fresh **2,000-record** synthetic HTTP/auth/storage exercise. It performs actual CSV parsing, 2,000 individual reviewed decisions, calculation and real Chromium navigation. Expected result: USD 2,000,000 counted once, zero duplicate exclusions. No SLA threshold or external benchmark is asserted.

| Local measurement | First recorded run | Final recorded run |
| --- | --- | --- |
| Import, including HTTP/parsing/persistence |154.761 ms |187.283 ms |
| 2,000 sequential real review requests |3,309.817 ms |3,934.970 ms |
| Calculation, including immutable persistence/HTTP |400.756 ms |481.029 ms |
| Command snapshot, three samples |1,006.802 /1,156.894 /1,057.416 ms |1,151.941 /1,457.553 /1,317.952 ms |
| Authorized literal search, three samples |18.553 /19.339 /16.323 ms |27.895 /12.002 /18.409 ms |
| Verified report export, three samples |765.079 /617.511 /1,179.268 ms |893.413 /938.778 /869.346 ms |
| Chromium command navigation to ready |3,609.775 ms |2,713.540 ms |
| Filter to one record |28.197 ms |39.741 ms |
| Node RSS, start → after browser navigation |166.89 →538.72 MiB |166.36 →578.16 MiB |

Both runs rendered 2,000 source rows /26,480 DOM nodes with zero page overflow or browser errors. [First report](../../artifacts/atlas-phase2-20261128/performance-first/report.json), [final report](../../artifacts/atlas-phase2-20261128/performance-final/report.json). The final implementation removes one redundant verified-analysis fetch. These host runs overlapped other verification and do not isolate a causal speedup. RSS is the Node process only, excludes browser subprocesses and remains allocated after close; no leak or production-capacity conclusion follows. Pure-function 2,000-record probes are separately disclosed in the evaluation report and are not HTTP measurements.

The measured large-case costs justify the next performance work: window source rows, avoid repeated authorized reconstruction within a request, and move expensive bounded parsing/calculation work off the API event loop where warranted. Do not add shared caches that outlive permission changes.

## Findings fixed and retained failed attempts

- Independent negative tests reproduced an actual stored-scenario integrity defect: a corrupted stored result could be returned despite successful reconstruction of its old hash. The getter now canonically compares the complete stored body with the independently rebuilt scenario. The regression passes. This was a storage-corruption test, not a demonstrated authorized-API exploit.
- A review found that a 500-finding write budget was paired with a 200-row read default. Command and bundle reads now return the complete bounded history; a 500-note/501st-rejection regression passes. Bundle retrieval also compares its entire stored core with the authoritative export.
- An existing public browser test raced its short animation lifetime under host load. It now observes actual native animation invocations rather than assuming animations remain active. Public runtime source is unchanged; the full 258-test rerun passes.
- The expanded mobile test found that WebKit's touch viewport did not natively scroll the focused table with arrow keys. A targeted region-only Arrow/Home/End handler fixes the real interaction; both engines now pass. It never intercepts table-cell controls or modified shortcuts.
- Nested npm argument forwarding initially sent browser captures to the default folder. The root script now forwards arguments; that successful earlier run remains at `artifacts/atlas-application-20261127/browser-8507baad-3e3d-48b5-9d8b-475220a9fc0e/`. The shipping run uses the explicit Phase II folder. Measurement paths are normalized to the repository, including execution through the nested npm script.
- The initial new HTTP fixture queried one character although search requires two; the fixture was corrected to test the literal two-character wildcard string. Preservation-harness attempts also hit Git's default child-output buffer and initially confused manifest URL keys with file paths; the harness was corrected and its final full check passes. Raw failed reports/logs remain locally available.

## Boundaries and continuation

Implemented finance remains reviewed **outstanding funded principal**, one selected holder/currency/as-of scope, explicit obligation/position identity, accepted amendments and precise per-position rounding. No commitment-versus-drawn model, ownership look-through, guarantees/collateral valuation, NAV denominator, FX/netting, regulatory exposure, loss/default/recovery prediction, interest-rate/liquidity simulation or external verification is claimed. The narrow scenario is an assumption comparison within Atlas, not a new public Horizon product.

Ordinary text PDFs and the strict CSV schema work; arbitrary credit agreements/statements/covenant documents are not semantically understood. OCR was investigated as a future local processing stage: `tesseract` was not available on PATH, and no OCR dependency was installed. [Tesseract documentation](https://tesseract-ocr.github.io/tessdoc/) is a candidate reference, not an implemented parser. Textless/scanned files remain rejected rather than assigned fabricated passages. A future OCR path needs isolated rasterization, page/coordinate lineage and a manually verified scanned corpus.

Provider contracts prepare for structured outputs ([OpenAI](https://developers.openai.com/api/docs/guides/structured-outputs), [Anthropic](https://platform.claude.com/docs/en/build-with-claude/structured-outputs)); no SDK, model call, token usage, autonomous employee or external integration executes. Vendor-specific synchronization, enterprise identity, distributed job retries/queues and external connector entitlements remain future work.

Local HTTP cookies are not Secure or port-isolated. Databases/backups are private plaintext. There is no production TLS/key management, MFA/recovery, independently protected audit, retention/deletion service, confidential institutional-data approval or regulatory/security certification. The prior public Chromium crash remains locally mitigated by the unchanged controller-specific paint workaround; this phase makes no upstream or physical-device claim.

Next milestone: a domain-reviewed private-credit source corpus and analyst acceptance sessions, including windowed large-table performance, before broader financial measures or an independently authorized provider/connector. Production identity/storage/retention/security gates precede confidential data. [The engineering roadmap](../STONEWARD_ENGINEERING_ROADMAP.md) preserves the full Atlas/Nexus/product-family vision without claiming simultaneous implementation.

Exact changed paths and hashes are recorded in [MODIFIED_FILES.json](MODIFIED_FILES.json). Public source/content/photography, canonical Bramvox $502m − $242m = $260m, separate Splendrel $116m / 21.62%, separate Strata 55/25/20, original authentication, sources and archived applications remain preserved.
