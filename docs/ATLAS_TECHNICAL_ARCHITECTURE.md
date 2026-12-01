# Current architecture extension — Atlas Phase II, 28 November 2026

**29 November relocation.** Continue in `/workspaces/main`. The coordinator verified that all 47 recorded Phase II file hashes match the relocated repository. The former Desktop path is absent; the iCloud copy is stale. Post-move asset-path recovery and restart verification for port 4110 are tracked in [the phase report](atlas-phase2/IMPLEMENTATION.md). Earlier restart statements predate this move. All three services are now recovered with HTTP 200; actual post-move sign-in and source inspection passed at desktop/mobile widths. Full-suite retries remain delayed by dependency-file reads under macOS File Provider. Dependency copies were not activated; the original trees remain in use. See the phase report and relocation record for the pending manual Keep Downloaded step.

This implements the bounded investigation slice of [the Phase II directive](atlas-phase2/OWNER_DIRECTIVE.md), over the existing local service and eleven application sections. `/app/command` adds the integrated financial-analysis/source workspace; the public website and maintained authentication remain separate. Final verification, screenshots, local restart status and exact changed-file list belong to [the phase implementation report](atlas-phase2/IMPLEMENTATION.md), now verified locally.

| Module | Phase II responsibility |
| --- | --- |
| `atlas/src/phase2-service.mjs` | Current-authorized command snapshots/search; persisted findings, personal views, workflow history, relationship decisions, scenarios and reproducible bundles. |
| `atlas/src/intelligence.mjs` | Verified-run groupings/concentration, explicit facility completeness, conservative source-ID candidates and historical principal-multiplier scenarios. |
| `atlas/src/document-intelligence.mjs` | Actual extracted-text comparison at immutable row/page references, with before/after passages and source hashes. |
| `atlas/src/workflow-engine.mjs` | Versioned deterministic Credit/Document/Risk job output, source-scope/hash validation, actual duration and bounded evidence coverage. |
| `atlas/src/provider-interface.mjs` | Strict disabled OpenAI/Anthropic adapter contracts and local proposal validation; execution returns unavailable without network requests. |
| `atlas/src/connector-interface.mjs` | The manual CSV/PDF parser preparation path with actual source/parser provenance; authorization and commit remain in existing services. |
| `atlas/ui/app.js` and `app.css` | Authorized search, split/stacked command inspector, persisted view/note/job/scenario/comparison/bundle controls; existing sections retained. |

`initializePhase2` additively creates six tenant/investigation-scoped tables: `atlas_findings`, `atlas_saved_states`, `atlas_workflow_jobs`, `atlas_entity_resolutions`, `atlas_scenarios` and `atlas_bundles`. Each preserves actor, creation time and structured payload, with UPDATE/DELETE rejection triggers. The existing identity database, core domain tables, source versions/passages, reviews, calculations and audit service are retained. Personal view reads are actor-scoped. Foreign keys and current authorization remain authoritative; these tables are not encryption or an external immutable ledger.

Financial analysis recomputes a saved report before grouping borrower, obligation, holder and reviewed facility. Money never passes through binary floating point. Concentration rounds the exact ratio to integer basis points with ties to even; the denominator is selected-holder counted-once outstanding principal, and zero yields null. Facility membership is an accepted literal-backed classification, not an inferred source hint. A scenario clones the exact historical input, changes one active obligation's principal by a declared 0–2 decimal multiplier, reruns the same financial rule and stores observed/assumed/delta results separately. Re-fetching scenarios and bundles rechecks source access and reproduction.

Manual source import rejects duplicate original bytes as a new document when an accessible same-investigation source already exists; deliberate version import remains explicit. Comparison validates both original hashes and exposes positional extracted-text differences without interpreting amendments. Analyst findings and entity relationships are human notes, not source evidence or automatic financial identity changes. Saved view IDs/filters only restore inspection state.

Existing session, Host/Origin, body/parser budgets, current grants and no-store/CSP boundaries remain in force. Application scope/request generations reject late UI responses. No provider SDK, paid API, external document transfer or autonomous financial action is activated. Local entry point remains http://127.0.0.1:4110/login, with the same-workspace restart and actual authentication verified. See [financial rules](atlas-phase2/FINANCIAL_RULES.md), [evaluation](ATLAS_EVALUATION_REPORT.md), [workforce architecture](AI_WORKFORCE_ARCHITECTURE.md) and [security](ATLAS_SECURITY_MODEL.md). Earlier architecture records below are historical; this remains synthetic local software, with wider Phase II ambitions outstanding.

---

# Atlas technical architecture

Current extension, **28 November 2026**: the authenticated11-section browser workspace is implemented over these services, with61Atlas tests and110Chromium/WebKit section/viewport captures. Cold backup/recovery, deterministic analyst queues, exact-version source downloads/paging, question persistence and hash-bound analytical run assessments are implemented. See [the current completion report](ATLAS_APPLICATION_COMPLETION.md). Earlier48-test API/CLI acceptance below remains historical evidence of the initial slice.

Version 0.2 · verified 27 November 2026 · completed local synthetic API/CLI milestone.

Atlas now has a working isolated investigation service under `atlas/`. The full product suite passed **48/48** tests, and a fresh real HTTP/provider/SQLite demonstration imported, reviewed, calculated, exported and replayed synthetic source material. This is a narrow local engineering milestone. It is not an institutional production service or AI analyst. The subsequent local browser workspace is documented above. See `ATLAS_IMPLEMENTATION_REPORT.md` for the coordinator's run evidence and remaining project-wide issues.

## Decision and rationale

The Asset/Node public website stays intact. The product is a separate Node ESM modular service with its own package, lockfile, private data and loopback origin. The marketing server neither imports its financial services nor proxies confidential state. No archived Next application, database, account, session or secret was restored into either application.

The read-only archived audit recovered useful provider-backed authentication, parameterized SQLite DAL, current membership checks and obligation-versus-representation counting patterns. The new code adapts those patterns and implements a new evidence/review/participation model. It does not pretend the old summary-fixture schema was already a document intelligence product. Source locations, hashes and classifications are in `ATLAS_ARCHIVED_BACKEND_AUDIT.md`.

The implementation requires **Node 26 or newer** and uses `node:sqlite`. Its isolated lockfile pins Better Auth **1.7.28**, Zod **4.6.7**, csv-parse **7.0.3** and pdfjs-dist **6.5.438**. This avoids a second frontend/framework while proving the financial workflow. PostgreSQL and hosted infrastructure remain future evaluation work. Pinning is not a claim of zero vulnerabilities.

## Actual modules

| File under `atlas/src/` | Implemented responsibility |
| --- | --- |
| `auth.mjs` | Maintained password/session provider, fresh private secret, local operator provisioning and one-hour provider-session policy. |
| `store.mjs` | SQLite schema, private storage, transactions, current membership, investigation and document authorization, audit events. |
| `ingest.mjs` | Strict bounded CSV/PDF upload validation, structured fact schema, PDF subprocess/output validation. |
| `pdf-worker.mjs` | Ordinary text-bearing PDF extraction with page/text limits and prohibited document features. |
| `domain.mjs` | Pure fixed-precision financial validation, reviewed identity, as-of/participation handling, duplicate reconciliation and deterministic hashes. |
| `service.mjs` | Durable investigations, original versions/passages, claims, reviews, persisted entities/obligations/positions, calculations, sharing and report/replay checks. |
| `server.mjs` | Loopback HTTP transport, strict Host/Origin, bounded bodies, provider-backed routes, reauthentication after asynchronous body/parser work. |
| `client.mjs` | Local HTTP client used by the real operator demonstration. |
| `provision.mjs` | Interactive terminal-only account provisioning with hidden password entry. |
| `demo.mjs` | Fresh synthetic real HTTP/auth/storage walkthrough, expected-result assertions, export and replay. |

The product currently has an API and CLI. The authenticated browser UI in `atlas/ui/` consumes these services; it does not duplicate authoritative calculations. No autonomous analyst or language model is connected.

## Storage and current authorization

The default private directory is `atlas/.local/workspace/`, configurable by `ATLAS_LOCAL_DIR`. A fresh `auth.sqlite` holds provider accounts/sessions; a separate `domain.sqlite` holds investigations. A private `auth-secret` is generated locally. Directory mode is 0700 and main private files are 0600. SQLite uses foreign keys, WAL and a busy timeout. Separation avoids asynchronous provider work sharing a connection with an open synchronous domain transaction.

Domain schema version 1 persists tenants, memberships, investigations, investigation grants, entities, obligations, positions, documents, document grants, versions, passages, records, reviews, runs and audit events. Parameterized SQL and tenant-qualified queries enforce scope. Original version/passages, review history, runs and audit events have UPDATE/DELETE rejection triggers. Current work-record review state has revision checks; original facts and append-only decisions remain available.

Authorization reads current active membership at the DAL. Every investigation needs creator ownership or a grant, including for administrators. Restricted documents default to creator/grantee access. Document permissions propagate into passages, claims, calculation input and report retrieval; current snapshot/calculation access conservatively requires the investigation's complete source set. Owners/admins/analysts can create/import. Reviewers also review/calculate; viewers read only. An analyst may share only its own investigation, and can grant document access only to a document it can read. Independent four-eyes approval is not enforced.

These file modes and SQLite triggers are local controls. They are not encryption at rest, externally tamper-proof storage, encrypted backup operations or institutional production readiness.

## Financial rules actually implemented

The only measure is reviewed **outstanding funded principal** (`amountKind: outstanding_principal`) for a selected holder, one currency and an explicit as-of date. Engine version is `atlas.funded-principal/1.0.0`; ontology version is `nexus.private-credit/1`.

Money uses `BigInt` integer minor units and decimal strings. Supported currencies are USD, EUR and GBP, each in a separate run. Participation is a positive fraction up to one with at most six decimal places. The engine rounds each economic position to the nearest minor unit, with ties to even, under the versioned policy. It validates real calendar dates and rejects unsupported precision, negative/missing amounts, missing shares, unreviewed identity and conflicting required facts.

Only explicit reviewed obligation and position identities establish duplicates. Borrower names, equal amounts, source hints and shared facilities do not. Separate holder positions can count legitimately; their aggregate share for an obligation cannot exceed one. Effective-date selection preserves amendment history. Every included/excluded/rejected/superseded/out-of-scope representation has a trace. This is not commitment exposure, EAD, guarantee netting, valuation or an FX engine.

## Supported imports and evidence

Only authorized synthetic UTF-8 CSV and ordinary text-bearing PDF are supported. Original uploads are nonempty, at most **4 MiB**, with canonical bounded base64, plain filenames and media/extension/signature checks. The JSON body is bounded while streaming.

CSV uses the exact header schema in `atlas/fixtures/principal-register.csv`, at most **2,000 records** and a **16,000-character parser record limit**. It is parsed synchronously in the main process under those bounds; it is not subprocess-sandboxed. CSV fields become unverified proposals with immutable logical-record evidence.

PDF parsing uses a separate Node process with a **128 MiB V8 heap setting**, **7-second timeout**, **1.2 MB stdout cap**, at most **50 pages** and **20,000 extracted characters per page**. Parser output is schema-validated. Document-level scripts, attachments and open actions are refused. These limits do not provide a complete OS sandbox or malware guarantee. Scanned/image-only PDFs, OCR and XLSX are unsupported.

A PDF passage is not automatically a financial fact. A manually proposed claim must reference an actual extracted quote and numeric literal, then receive explicit review. Extraction and reviewer acceptance do not independently establish legal truth. No external model, OCR service or confidential data transfer is configured.

## API and replay

The service binds `127.0.0.1`, default port **4100**. Authentication exposes only session lookup, sign-in and sign-out; no HTTP signup is available. Private JSON uses no-store/noindex controls, strict Host/Origin, bounded bodies and server-derived identity. Public site port 3000 remains separate. Cookie names/path and origin checks reduce accidental coupling; cookies themselves are not port-scoped.

Tenant-scoped routes create/list investigations, import documents, propose claims, append review decisions, calculate, grant access, retrieve passages, export reports and replay stored runs. Calculations load accepted server records rather than trust client-provided totals. Original document BLOB hashes are checked with a cache limited to each operation.

Report format is `atlas.investigation-report/1`. Stored canonical input/result snapshots identify rules, scope, evidence, review revisions and hashes. Export checks stored result hashes and exact canonical reproduction; current source permissions are checked again. Historical snapshots remain historical after later reviews; `currentInputMatches` explicitly reports whether today's accepted input still matches. SHA-256 supports content comparison and replay, not source truth, a digital signature or nonrepudiation.

## Local setup and verified evidence

Run from the repository root:

```sh
npm ci --prefix atlas --ignore-scripts
npm run atlas:test
npm run atlas:demo
npm run atlas:provision
npm run atlas:dev
```

Provisioning requires an interactive terminal, hides password input and refuses passwords in arguments or piped input. Provision and dev must use the same private directory and origin configuration. `ATLAS_PORT` changes the port; `ATLAS_LOCAL_DIR` selects private local storage. The provider HTTP origin remains loopback-only. The isolated package also exposes `dev`, `test`, `demo` and `provision` when invoked inside `atlas/`.

The full suite passed **48/48** on 27 November, including **21 independent domain**, **7 independent HTTP/security** and **8 ingestion** tests; those are subsets, not extra totals. Integration checks cover real session persistence after reopening storage, role/tenant/document boundaries, report immutability and tampered-result rejection. The real demo returned **$170,000.00 gross − $60,000.00 duplicates = $110,000.00 counted once**, with `reproduced: true` and no live AI. The ordinary one-page synthetic PDF test follows extraction → explicit quoted claim → review → **$12,500.00** counted exposure.

## Next architecture work

Build analyst usability and evaluate real permitted workflows before expanding the stack. PostgreSQL, private object storage, production TLS, MFA/SSO, managed secrets, encryption, backups/restoration, retention/deletion, observability and external provider/data-processing decisions remain future work. No local test pass authorizes confidential institutional uploads or production deployment. Public mobile-rendering defects and static-export validation have separate evidence and acceptance in the main implementation report.
