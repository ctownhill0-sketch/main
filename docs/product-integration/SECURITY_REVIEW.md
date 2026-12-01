# Analyst finding security and compatibility review

29 November 2026. Scoped source review of the new deterministic-task → human finding → investigation-bundle path. This document describes the implemented backend contract and current verification limits. It does not authorize release actions or establish production security, confidential-data readiness or regulatory compliance.

## Implemented routes

All paths below are under `/api/tenants/:tenantId/investigations/:investigationId`.

| Route | Actual behavior |
| --- | --- |
| `GET /workflows/:jobId` | Reads a currently authorized stored job, verifies completed-job output and source lineage, rebuilds the current bounded workflow, and returns the current-basis flags below. |
| `POST /workflows/:jobId/findings` | Records a human-authored note against an actual stored task and an explicit source selection. Requires the current `review` permission. |
| `POST /bundles` | Accepts `{runId}` and creates a new immutable bundle from a reproduced calculation whose inputs still match current records, including the additive finding evidence closure. |
| `GET /bundles/:bundleId` | Rechecks current access, validates the stored body hash and financial reproduction, and reconstructs the finding closure when that field exists. |

The existing `POST /findings` manual-note route remains available with its prior contract. It does not accept task provenance supplied by a client.

The task-finding request is a strict object containing `taskId`, `expectedInputHash`, `expectedOutputHash`, `kind` (`observation`, `question` or `resolution`), `text`, `recordIds`, `passageIds`, and optional `runId`. Unknown fields, including client-supplied provenance, fail validation. The server finds the job and task within the current tenant/investigation; selected identifiers must belong to that actual task.

The route uses the existing live-session revalidation after asynchronous request-body reading. Inside the service transaction it checks current membership/role, investigation access and document grants again. Permitted review roles are owner, admin, analyst and reviewer. A viewer may read an accessible job but cannot record a finding. Possession of a stored job, task or bundle identifier does not preserve access after revocation.

## Current input and integrity semantics

Completed jobs are checked against `workflowJobSchema`, their actual `outputHash`, the expected investigation/role, currently supported role/tool metadata, evidence coverage and actual passage lineage. `getPassage()` checks current document access, extracted-text hash and original-version byte hash. This includes standalone PDF passages that supply no financial record.

| Stored job condition | `currentInputMatches` | `outputIntegrityVerified` | `reproducedOnCurrentBasis` |
| --- | --- | --- | --- |
| Valid completed job, same current input and output | `true` | `true` | `true` |
| Valid completed job, changed source/review input | `false` | `true` | `false` |
| Persisted failed job | `false` | `false` | `false` |

An integrity failure is rejected; it is not returned as a successfully verified job. Matching current inputs with different deterministic output also fail closed. Historical jobs retain their stored output, but no complete historical input snapshot is reconstructed or claimed. The current-basis hash excludes audit, finding and calculation-history rows, so recording a note or a run does not itself stale the task. Source metadata and record/review changes can stale it.

New task findings require both expected hashes to match the stored job and the current rebuild to match its input/output. A stale task returns HTTP 409 `stale_snapshot`, requiring a rerun. Optional calculations are loaded through `exportRun()` in the same scope; they must reproduce and still match current accepted inputs, otherwise HTTP 409 `stale_revision` applies.

These checks concern the supplied bounded workflow. A matching job with `evidenceCoverage.complete:false` does not establish that every investigation passage was inspected. Only the currently supported role/engine/tool contract is accepted; future version changes require explicit historical-version compatibility decisions.

## Citation bounds and provenance

Each raw selection array has a maximum of 50 IDs. The server adds the selected records' actual original/correction/supporting source evidence, deduplicates the passage union, rejects a union above 50, and requires at least one actual passage. Nothing is silently truncated. Unknown job/task/source identifiers return 404; an empty evidence basis returns 422 `missing_evidence`; an oversized derived union returns 422 `limit_exceeded`. Invalid raw payload shapes/bounds return 400. Corrupted stored output or source integrity returns 422 `integrity_failure`.

The finding stays `basis:"human-authored"` and `independentlyVerified:false`. Its server-derived `provenance` contains:

- `kind:"deterministic-task-review"`, job/task IDs, role, input/output hashes, role/engine versions and tool versions.
- Selected `recordRevisions` with record ID, revision and state.
- Exact `evidenceReferences` with passage ID, document/version IDs, page/row reference, passage hash and original-file hash.
- Task/cited record and passage counts plus `coverage.complete`, describing coverage of this stored task's references.
- A calculation reference with run/result/input/engine identifiers, or explicit `null`.

Saving a `resolution` note does not accept a financial claim, merge identities, establish a duplicate, resolve underlying missing inputs or change arithmetic. Those actions retain their existing explicit review/calculation services. Source text and task text remain data; neither can supply permissions or execution instructions. No model, provider SDK, paid service or external document transmission is introduced.

The append-only findings budget remains 500 per investigation. Workflow output remains capped at 200 tasks, with up to 2,000 record IDs and 2,500 passage IDs per task; larger tasks therefore require an explicit partial finding selection. The job's normalized evidence-reference budget is 5,000. Finding-closure construction also rejects a verified passage cache above 5,000 unique IDs; that cache can include uncited job references used for validation. The exported passage list contains only actual finding citations, deduplicated by passage ID.

## Additive bundle evidence and legacy behavior

New bundles retain `format:"atlas.investigation-bundle/1"` and add `findingEvidence.format:"atlas.finding-evidence/1"`. The closure contains exact extracted passages, note-to-source mappings and immutable originating task context. Actual passage objects include text, extraction method, page/row reference, document/version IDs, passage hash and original-file hash. There is no separate invented version-object hash. PDF-only citations are included even when absent from calculation records.

Task-review notes retain their pinned citation/revision metadata. Legacy manual record citations are explicitly labeled as using the calculation's preserved record evidence at bundle creation. Generated task descriptions and human notes are interpretation, not source evidence.

On reopening a new bundle, the getter reconstructs this closure from authorized immutable sources and verified stored task context, checks historical review revisions and calculation references, and compares it with the stored closure. Only then does it add the computed `findingEvidenceVerified:true` response flag. The flag is not part of the stored body hash.

Pre-feature bundles without `findingEvidence` keep their original payload/hash and prior verification behavior; their getter does not add `findingEvidenceVerified`. A legacy financial `verified:true` response must not be read as proof that the new finding closure exists. The compatibility test constructs a legacy-shaped payload; it is not an independently archived institutional record.

## Review findings and trust limits

No direct tenant/document authorization or legacy-format blocker was identified by this source review. This conclusion is bounded by the pending runtime checks below.

Two limitations remain explicit:

1. **Large-job source hashing is unmeasured.** *Resolved 1 Dec 2026:* `verifiedPassage()` now passes a call-local version memo to `getPassage()`, so each original is hashed once per request while document access is still checked per passage. Measured with `atlas/test/measure-workflow-sources.mjs` (2,000 rows): reopening a saved Document task took about 1,345 ms before and 680 ms after. Original note: The request-local cache is per passage. `verifiedWorkflow()` can call `getPassage()` repeatedly for passages in the same version, rehashing the full original for each passage. The static cost can grow with passage count × original-file size. No new large-case latency or memory result is claimed. A future request-local version-integrity cache must preserve fresh document authorization and must not become a cross-request permission cache.
2. **Local hashes/triggers are not an external trust anchor.** SQLite and backups remain local plaintext. An operator able to bypass triggers and rewrite source/history/hash values has privileges outside the integrity model. Optional legacy-field acceptance is not an anti-downgrade signature: a privileged operator can remove an additive closure and rewrite its hash into a legacy-shaped payload. No claim of protection against arbitrary privileged database rewrites, independent source authenticity or four-eyes approval is made.

## PDF worker readiness and resource boundaries

Repeated real PDF failures showed that the former 7,000 ms child deadline included cold local dependency loading. `atlas/src/pdf-worker-runner.mjs` now separates two bounded phases. The child imports the pinned PDF.js module and awaits `PDFWorker.promise`, which initializes PDF.js's lazily imported local parsing engine. It then emits exactly one versioned IPC readiness message. The parent withholds all document bytes until that valid message arrives.

Trusted dependency bootstrap has a maximum **30,000 ms** budget. On readiness, the parent cancels that timer, starts the unchanged **7,000 ms** untrusted-processing budget and sends the bytes. This budget includes input transfer, document loading/checks/extraction and process completion. Missing/malformed/repeated readiness, pre-readiness stdout, startup failure, excessive output or either deadline fail closed and terminate the child. A concurrency slot is released only after the child closes, rather than immediately when termination is requested.

The existing maximum of two active extractions, 4 MiB input, 1,200,000-byte worker output, 50 pages and 20,000 characters per page remain. `--max-old-space-size=128` remains a V8 heap limit, not a claim of a 128 MiB total-process/OS memory limit. The child still receives only the minimal PATH environment and no application credentials. Ordinary data-only PDF.js loading flags and active-content/textless-document rejection remain in place. No worker pool, external request, SDK, timeout bypass or unbounded retry was added. Trusted local test options can shorten deadlines; HTTP upload fields cannot configure the worker entry or budgets.

These are child-lifecycle bounds, not a startup or end-to-end response SLA. File Provider can still delay loading the parent application's own modules before a worker is launched. OS scheduling and process-reaping behavior are not a financial or production capacity guarantee.

## Verification status

Before the readiness change, the coordinator's first seven-test invocation of `atlas/test/analyst-findings.test.mjs` reported six passes and one PDF ingestion failure under cold macOS File Provider dependency reads. A later ten-test invocation again reported nine passes and one initial cold PDF failure; a subsequent PDF in that run parsed promptly. A direct warm-up had not reliably removed the cold-start failure. These runs overlap and are not a combined acceptance count. The untrusted parsing deadline was and remains **7,000 ms**, not eight seconds; dependency bootstrap now has the separate bound above. Final retry/full-suite outcomes belong to the coordinator's verification record.

`atlas/test/analyst-findings-extra.test.mjs` adds three focused real-HTTP regressions:

1. Restricted-document grant revocation while the new task-finding request body is incomplete.
2. Corrupted PDF-only original bytes rejected by workflow access/finding creation despite no financial record citing that PDF.
3. Substituted exported passage text rejected even when its passage hash and outer bundle hash are recomputed.

The extra file passed `node --check`. Its three tests were included in the coordinator's later pre-readiness invocation described above; **a final passing post-readiness HTTP result is not claimed here**. It uses real maintained auth, parser, HTTP, source bytes and isolated synthetic stores. No mocks, confidential sources or private owner-workspace mutations are used.

The new `atlas/test/pdf-worker-readiness.test.mjs` suite executed **6/6 passed, zero failures/skips** after the change. Real child-process fixtures verify withheld input, separate startup/parse deadlines, termination/reaping, malformed or repeated readiness, early stdout, unchanged output limits, and rejection of enlarged local deadlines. Its real-PDF test verifies two active workers, rejection of a third, actual page text and slot reuse. The final test took about 109.6 seconds including a slow dynamic import of the parent ingestion dependencies; this is not a 109.6-second document parse or a measured production latency. Syntax checks passed for the runner, worker and ingestion module. Existing PDF/security and aggregate application acceptance still require the coordinator's final frozen-source run; no previous partial run is relabeled as a new full pass. No coordinator verification process was stopped by this reviewer.
