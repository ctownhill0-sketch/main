# Atlas v1 product specification

Current extension, **28 November 2026**: the authenticated11-section browser workspace is implemented over these services, with61Atlas tests and110Chromium/WebKit section/viewport captures. Cold backup/recovery, deterministic analyst queues, exact-version source downloads/paging, question persistence and hash-bound analytical run assessments are implemented. See [the current completion report](ATLAS_APPLICATION_COMPLETION.md). Earlier48-test API/CLI acceptance below remains historical evidence of the initial slice.

Version 0.2 · verified 27 November 2026. The first permissioned private-credit investigation now works through an isolated local API and CLI with real authentication, SQLite storage, source evidence, explicit review, calculation and replay. The completed scope uses authorized synthetic inputs only; the public website remains separate.

## Completed milestone and acceptance evidence

The full product suite passed **48/48** tests on 27 November 2026. A fresh `npm run atlas:demo` run used real Better Auth provisioning/sign-in, imported `atlas/fixtures/principal-register.csv` over HTTP, demonstrated an **HTTP 422** calculation block before required reviews, recorded explicit obligation/position mappings and decisions, calculated the independently specified result, saved a JSON report and replayed it successfully.

| Synthetic acceptance measure | Actual result |
| --- | --- |
| Gross reviewed source appearances | USD 170,000.00 |
| Duplicate representations excluded | USD 60,000.00 |
| Counted-once funded-principal exposure | USD 110,000.00 |
| Reproduced from stored snapshot | `true` |
| Live AI, external data or financial transaction | None |

The demo is a scripted synthetic operator walkthrough, not evidence of a real independent analyst approval. Integration tests separately close/reopen SQLite and validate persistent sessions/investigations, source permissions, append-only runs and tampered-result rejection. A real ordinary one-page synthetic PDF is also tested: extraction → manually proposed quote-backed claim → explicit review → USD 12,500.00 exposure. Eight ingestion tests cover the supported parser boundary. The 21 independent domain and seven independent HTTP/security tests are included within the 48 total.

## Product question

**What is our reviewed funded-principal exposure, and what evidence supports the conclusion?**

The first product should help an analyst distinguish repeated representations from distinct economic obligations, inspect the exact source basis, resolve ambiguous classifications explicitly and produce a reproducible result. It does not attempt universal exposure analytics, autonomous investing or a platform-wide AI workforce.

## Primary user and success

An authorized analyst creates one scoped investigation, imports a small source set, reviews proposed facts and identity mappings, resolves or explicitly rejects unsuitable classifications, calculates a single-currency as-of result, and exports the calculation/evidence basis. A reviewer can examine the source and decision history. A read-only user cannot turn a presentation control into financial authority.

Success is a durable investigation whose result can be replayed from its saved inputs/rules after the process restarts. A screenshot, a hard-coded API response, an unreviewed aggregate or a generated explanation is insufficient.

## First workflow

1. **Authenticate and select an authorized tenant.** Identity comes from a maintained provider, not a client role header. Resolve current membership and document access server-side.
2. **Create a financial question and calculation scope.** Specify the measure, currency, as-of date and permitted source set. Initial scope is funded principal, not undrawn commitments or an unstated credit-risk measure.
3. **Import authorized synthetic source material.** Start with ordinary text-bearing PDF and structured CSV support. Preserve original bytes/hash/version and parser provenance. A CSV field is a proposal, not automatically a reviewed financial fact.
4. **Inspect source context.** Show or export exact document-version/page/passage or structured-record/field references. Missing documents and unsupported assertions remain explicit.
5. **Review facts and identity.** Accept, correct or reject proposed claims; classify source representations against stable economic-obligation identities. A likely duplicate is only a proposal until appropriately reviewed.
6. **Attempt the calculation.** Block missing balances, conflicting claims, unresolved classifications, invalid participation/precision, mixed currencies or unauthorized dependencies. A blocked result contains actionable issues rather than a deceptively complete number.
7. **Produce a deterministic result.** Include gross appearances, excluded duplicates, counted-once exposure, participation treatment and an exact inclusion/exclusion trace.
8. **Export and replay.** Preserve input revisions, evidence/review dependencies and rule versions in the report. Recompute the same result from that snapshot and check its canonical content hash.

## Functional requirements

| Area | Requirement |
| --- | --- |
| Durability | Actual on-disk storage; fresh process/restart must not lose accepted facts, decisions or stored runs. |
| Source identity | Immutable original/version IDs, hashes and locators; no guessed document passages. |
| Financial identity | Stable obligations distinct from source representations; borrower names and equal amounts never establish duplicates. |
| Review | Explicit actor, target revision, decision, reason and time; corrections preserve history. |
| Precision | Integer minor units, explicit currency and versioned participation/rounding or rejection policy. |
| Scope | Explicit as-of/measure/source authorization; amendment selection must be reproducible. |
| Missing/conflicting data | Block final results or clearly return incomplete issues; never silently substitute zero or pick a convenient claim. |
| Report | Reproducible calculation/evidence snapshot, not only a prose summary. |
| Authorization | Negative tests for anonymous, invalid session, wrong tenant, insufficient role and unauthorized document access. |
| Isolation | No product state, account or source document enters marketing routes/assets or the static export. |

## Independent acceptance examples

These financial and authorization cases are covered by the implemented local suite using independent synthetic expectations, not hidden reconstructions of Bramvox or Splendrel:

- A principal of 10,000 minor units with a reviewed 50% participation has exposure 5,000. Two reviewed representations of that same exposure yield 10,000 gross appearances, 5,000 excluded duplication and 5,000 counted once.
- Two distinct obligations of 10,000 each remain 20,000 counted once even with the same borrower and amount.
- An explicitly reviewed amendment from 10,000 to 9,000 is selected by the versioned as-of policy; it is not summed to 19,000. Unresolved or inconsistent amendment selection blocks the result.
- A null balance blocks a required calculation; a source-backed reviewed zero is a different input.
- Mixed currencies do not become one total without a separately implemented, approved conversion policy.
- A document or claim from another tenant, or a denied source document in the current tenant, cannot be used indirectly through a mapping or export.
- Tampering with an exported input, evidence dependency or result must fail replay/hash validation rather than silently generate a new apparently identical report.

Actual fixture IDs and expected results are specified alongside the implementation tests. Tests must independently define the expected outcome and exercise real engine/storage paths.

## Interface scope

The first slice originally delivered the local API/CLI; the current extension adds the actual authenticated browser workspace without rebranding the marketing website or adding a generic chatbot. The public Atlas investigation remains an illustrative marketing experience with unchanged canonical figures. The implemented native ESM browser workspace uses those same tested services instead of reimplementing calculations in the client.

## Out of scope

Live institutional data, confidential uploads, external AI execution, OCR, automatic entity resolution, autonomous approvals or transactions, FX/EAD/valuation models, broad instrument coverage, production SSO/MFA onboarding, cloud storage, regulatory certifications, customer cases and production deployment. Some may be future architecture options; they are not silently present because a schema names them.

## Product-status discipline

Bramvox remains $502.0m/$242.0m/$260.0m; Splendrel remains separately $116.0m/21.62%; Strata remains 55/25/20. The new product fixtures must be visibly different synthetic material. A local reviewer acceptance is a recorded interpretation, not external validation of a real institution. Marketing remains truthful while actual local software gains capabilities.

## Supported inputs and operating boundary

The service uses Node 26+, Better Auth 1.7.28 and fresh separate private `auth.sqlite`/`domain.sqlite` stores. Default origin is `http://127.0.0.1:4100`; default storage is `atlas/.local/workspace/`. Run `npm ci --prefix atlas --ignore-scripts`, `npm run atlas:test`, then `npm run atlas:demo` from the root. For a continuing local workspace, use interactive `npm run atlas:provision` followed by `npm run atlas:dev` with the same origin/storage settings.

Uploads are at most 4 MiB. CSV requires the exact supplied schema, UTF-8 and at most 2,000 records; bounded synchronous parsing occurs in the main process. Ordinary text-bearing PDF is parsed in a constrained child process, at most 50 pages and 20,000 extracted characters per page, with a seven-second timeout. Scanned PDFs, OCR, XLSX and external models are not implemented. Extracted PDF text needs a quoted manual claim and explicit review; it is not automatically accepted financial data.

Current role, investigation and restricted-document grants are checked server-side. An analyst can share its own investigation and readable documents with another active tenant member. Reviewers can review/calculate; viewers cannot mutate. The same analyst may propose and review a claim; independent four-eyes approval is a future policy, not an achieved control.

## Remaining product acceptance

This narrow synthetic local milestone is complete. A useful institutional product still requires analyst-facing source/review/error interfaces, domain-expert validation with approved data, stronger extraction evaluation, real deployment/identity/security/retention operations and commercial validation. Review `ATLAS_IMPLEMENTATION_REPORT.md` for exact run evidence, project-wide browser/export issues and launch blockers. Production readiness cannot be inferred from synthetic local acceptance.
