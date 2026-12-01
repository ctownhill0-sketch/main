# Atlas deterministic analyst foundation

Verified 27 November 2026. `atlas/src/analysts.mjs` adds bounded **Credit Analyst, Document Analyst and Risk Analyst work queues** over the real authorized investigation snapshot. These names describe deterministic task assistance. No language model, subscription, external document service, hidden provider request or autonomous financial decision is connected.

## Actual implemented workflows

| Workflow | What it actually examines | Result |
| --- | --- | --- |
| Credit Analyst | Unreviewed/missing/conflicting record states; absent principal/participation; source representations sharing supplied borrower/holder identifiers and an unverified obligation hint | Explicit source/review tasks and a request to compare possible repeated representations. It never establishes a duplicate from names, amounts or hints. |
| Document Analyst | Actual source versions, extracted passages and associated proposed records | Source-inspection tasks or a request to prepare a manually quoted financial fact when no proposal exists. Empty investigations get an import task. |
| Risk Analyst | Explicit missing/conflicting inputs and representations outside the chosen holder, currency or as-of scope | Data/scope exception tasks. It supplies no risk rating, predicted loss, legal opinion, verified result or financial approval. |

Every task carries only known record/evidence identifiers, a clear action and a human-review boundary. Source text remains inert evidence. The queues do not edit records, accept reviews, run calculations, send messages or transfer money. Their current authorization is supplied by the server's actual snapshot/DAL; a raw client-provided snapshot is not a permission grant.

A narrow risk queue with no detected exception returns an inspection task and explicitly says that absence of its limited exception types is not a risk assessment. A repeated obligation hint produces a comparison task, not a declaration of legal identity or a duplicate exclusion. The deterministic calculation service and explicit reviewer identities remain authoritative.

## API and module contract

The actual authenticated endpoint is:

```text
GET /api/tenants/:tenantId/investigations/:investigationId/analyst-tasks?role=credit
```

Supported role values are `credit`, `document` and `risk`; the default is credit. Authentication, current membership, investigation and source permissions are checked before a snapshot is passed to `buildAnalystTasks(role,snapshot)`. Unknown roles fail validation. These workflow roles do not grant or replace user authorization roles.

The function validates the snapshot's investigation/date/currency and rejects foreign record scopes, duplicate record IDs and conflicting text under one passage ID. It accepts at most 2,000 source records and 50 source versions, with a bounded evidence map. Task output is schema-validated, deterministically sorted and capped at 200 tasks. `totalTasks` and `truncated` disclose additional work; the cap never means every source exception has been resolved.

```json
{
  "format": "atlas.analyst-workflow/1",
  "role": "credit",
  "name": "Credit Analyst",
  "provider": { "kind": "deterministic", "modelConnected": false },
  "humanReviewRequired": true,
  "investigationId": "a-known-investigation-id",
  "scope": { "currency": "USD", "asOf": "2026-11-01", "lenderId": "synthetic-fund" },
  "tasks": [],
  "totalTasks": 0,
  "truncated": false,
  "boundary": "Explicit synthetic deterministic-workflow boundary."
}
```

The JSON above documents the shape; it is not a stored investigation or claimed operational response. Actual `tasks` contain `id`, `kind`, `title`, `detail`, `state`, `action`, `recordIds` and `evidenceIds`. Actions point to the implemented documents/review/evidence/exposure workspaces. Live results derive from the current authorized source state.

## Replaceable future-provider boundary

`analystProposalSchema` and `validateAnalystProposal(snapshot,input)` supply a replaceable proposal validation boundary without activating any provider. An optional future adapter can propose only:

- A known authorized record ID and passage ID.
- An exact quote occurring in the actual passage.
- A bounded explanation.
- One or more supported proposed amount, participation or effective-date literals.

Identifiers must occur in the already authorized snapshot. Amounts/shares/dates pass the real deterministic domain validators, and each proposed literal must occur in its quoted source. Unknown fields such as tools, arbitrary confidence values or execution instructions are rejected. Valid output remains `accepted:false`, `humanReviewRequired:true`, `providerConnected:false`; it does not mutate a source or review.

This is a proposal contract, not an AI integration. It does not establish extraction quality, semantic truth, legal identity or external source authenticity. Future providers would still require explicit evidence-scoped tools, structured-output evaluation, contractual/privacy approval, credential handling and independent security review. Credit/Document/Risk roles must share those services rather than becoming three unrelated chatbots or arithmetic authorities.

## Executed tests

`atlas/test/analysts.test.mjs` passed **6/6** tests:

1. Credit tasks reference real source records/passages, require human classification and leave input unchanged.
2. Document tasks distinguish extracted records, absent proposals and empty imports.
3. Risk tasks identify only explicit data/scope exceptions without ratings/advice.
4. Unknown roles, foreign tenant records and conflicting passage content fail.
5. Proposed facts require known IDs, actual quotes and numeric/date literals; valid proposals remain unaccepted.
6. Work queues bound output, disclose truncation and ignore hostile source instructions as policy.

Together with recovery tests, the final owned subset passes **9/9**: `artifacts/atlas-application-20261127/reliability/final-tests.log`. Run the meaningful subset from the repository root:

```sh
node --test --test-concurrency=1 atlas/test/analysts.test.mjs atlas/test/recovery.test.mjs
```

The coordinator's final application/API/browser tests are recorded separately. These tests prove the named deterministic boundaries, not production financial intelligence, real-world extraction accuracy or institutional security readiness. The public website's prepared AskAtlas examples remain unchanged and independent from these actual product queues.
