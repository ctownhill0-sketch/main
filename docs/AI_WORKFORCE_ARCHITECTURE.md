# Atlas governed analyst workflows

28 November 2026. This architecture describes local deterministic software over authorized synthetic investigations. No language model executes, and no external provider receives source text.

## Implemented modules

`atlas/src/analysts.mjs` remains the actual task-producing implementation. `atlas/src/workflow-engine.mjs` wraps its `buildAnalystTasks(role,snapshot)` function with versioned roles, source-scope and hash checks, structured output validation, input/output hashes and measured local execution metadata. It does not replace the calculation engine or review service.

| Role | Actual responsibility | Human boundary |
| --- | --- | --- |
| Credit Analyst | Identify unreviewed classification, missing amount/participation, and source representations sharing supplied identifiers and an unverified obligation hint | A comparison request never establishes obligation identity or a duplicate exclusion. |
| Document Analyst | Identify source versions with extracted records and versions requiring a quoted fact proposal | Extracted text and proposals remain unaccepted until explicit review. |
| Risk Analyst | Surface explicit conflicting/missing inputs and holder, currency or date scope exceptions | No credit rating, market prediction, default probability or financial approval. |

Each role declares the required `read` permission and the tools `build-analyst-tasks` and `validate-evidence-scope`. These describe the actual tools used by the deterministic job, not arbitrary model-selected tools. Workflow roles do not grant application permissions. There are no record mutation, messaging, external provider, payment or trading tools.

## Service boundary and execution

The service must obtain its snapshot from the authenticated, currently authorized database path. Client-supplied snapshots are not permission grants. Current membership, investigation access and every document's access are enforced by the application service before the pure workflow function runs. Retrieving a stored job or its source snapshot must repeat current authorization; possession of a job identifier does not preserve access after revocation.

The module contract is:

```js
runDeterministicWorkflow("credit", authorizedSnapshot, {
  expectedInputHash: optionalPreviouslyObservedHash,
});
```

Options are strict. Unsupported options, roles or inputs fail validation. The function rejects foreign tenant/investigation metadata, unknown document versions, inconsistent passage hashes and conflicting lineage under one evidence ID. It checks the actual output with `analystWorkflowSchema` and the job with `workflowJobSchema`. The existing queue cap remains 200 tasks; `totalTasks` and `truncated` disclose the rest.

A completed job has format `atlas.workflow-job/1`, role/engine/tool versions, `inputHash`, `outputHash`, `humanReviewRequired:true`, source evidence references and the actual existing task output. `execution` records real start/completion timestamps and measured local duration, one deterministic attempt and zero external requests. `model`, `modelVersion` and `usage` are null because no model ran. No token counts, provider cost or model quality are invented.

The hash basis contains the role version, investigation, source-version metadata, records and normalized actual source passages. Input arrays are sorted by stable IDs before hashing. Expected-hash mismatch fails with `stale_snapshot`; a failed call does not return a completed job. Persistence, failed-job audit events, access enforcement and application-facing job identifiers belong to the calling service. Error messages must not include source text or credentials.

`evidenceReferences` contains source passage IDs, document/version IDs, exact references and source/passage hashes; it omits passage text. The source snapshot retained by the service remains the reproduction basis. `evidenceCoverage` explicitly discloses whether the bounded snapshot contains all available passages. In particular, an ordinary application snapshot can contain only its first 200 passages plus embedded record evidence; incomplete coverage must remain visible. A completed job means this bounded workflow completed, not that the entire document set was reviewed.

## Evidence and prompt injection

Document contents are inert source data. They never modify role definitions, authorized tools, permissions or execution policy. Tests include source text instructing approval of every loan; task output still requires human review, and source records remain unchanged.

The evidence engine distinguishes supplied files, software extraction, deterministic calculations, proposed corrections and reviewer decisions. A task explanation or generated proposal cannot become its own supporting source. Source identity, contractual interpretation and institution-level authenticity are not established merely by a SHA-256 hash or an exact quote.

`atlas/src/document-intelligence.mjs` compares actual source versions by numeric row/page reference, retaining exact before/after passage IDs, text and hashes. Added, removed, changed and unchanged positions are reported, with explicit page changes. File-byte equality and extraction equality are disclosed independently. It does not infer financial effects, amendment terms or legal conclusions. Row insertions can shift later row references; this is a positional comparison rather than a semantic diff.

## Disabled model-provider interface

`atlas/src/provider-interface.mjs` declares OpenAI and Anthropic as unimplemented, unconfigured and disabled. `createDisabledProviderAdapter(provider).execute(request)` validates a bounded request contract and then rejects with structured `provider_unavailable`, `retryable:false` and zero external requests. The module has no SDK, network client, environment-key lookup or purchase path. It cannot be enabled by an option.

The request contract specifies a role, operation (`structured-extraction`, `evidence-reasoning` or `tool-proposal`), explicit model and model version, timeout, retry maximum, output-token budget and an evidence/proposal tool allowlist. These are future adapter requirements, not executed timeout, retry or usage-accounting functionality. Any future implementation must preserve real provider version/usage/error metadata, apply bounded retry policies only to eligible failures and enforce cancellation and output validation.

`validateProviderProposal(snapshot,proposal)` delegates to the existing `validateAnalystProposal`. Known scoped record/passage IDs, a verbatim source quote and every proposed amount/share/date literal are required. Unknown instruction fields and fabricated literals fail. Valid proposals remain `accepted:false`, `providerConnected:false`, `humanReviewRequired:true`; this local validation does not imply model execution.

Before any provider activation: explicit authorization, source licensing, contractual/security approval, isolated credentials, minimum permitted source scope, revocable access, confidential-data policy and independent evaluations are required. Financial arithmetic continues through deterministic code. No such provider activation is implemented in this phase.

## Verification and limits

The owned new suites are `atlas/test/document-intelligence.test.mjs` and `atlas/test/workflow-engine.test.mjs`. They cover exact CSV/PDF reference ordering, source versions, duplicate file hashes, changed extraction, malformed lineage/hashes, empty investigations, incomplete coverage, injected source instructions, deterministic replay hashes, all three roles, unavailable providers, real quoted proposal validation and the actual local file parser wrapper. At the initial completed run, these suites passed 13/13 tests; the final phase verification records aggregate application results separately.

Run from the repository root:

```sh
node --test --test-concurrency=1 atlas/test/document-intelligence.test.mjs atlas/test/workflow-engine.test.mjs
```

This is a governed deterministic foundation, not autonomous AI, real-world extraction accuracy, financial advice, production readiness or institutional security certification. The next useful milestone is a domain-reviewed private-credit corpus and measured analyst review workflow, followed by a separately authorized provider adapter only when the security and contractual gates are satisfied.
