# Current security extension — Atlas Phase II, 28 November 2026

The [Phase II directive](atlas-phase2/OWNER_DIRECTIVE.md) adds an authenticated investigation command workspace and persistent histories while retaining existing Better Auth, live membership, investigation grants, restricted-document grants, Host/Origin, upload/parser, immutable-source and public/private controls. Final security assertions, application-wide counts, screenshot/restart evidence and remaining defects belong to [the phase report](atlas-phase2/IMPLEMENTATION.md), now verified locally. This section describes implemented boundaries, not production certification.

Search is bounded to the current authorized tenant, uses literal parameterized matching, accepts 2–120 characters and returns at most 50 matches with truncation disclosure. Investigations whose complete restricted source set is unavailable are conservatively omitted. Source text remains inert escaped data. Private application routes/data remain outside public export; no browser storage of credentials or investigation data is introduced.

`phase2-service.mjs` derives scope from the authenticated service path and rechecks current access for command data, referenced records/passages, source comparisons and historical job/scenario/bundle retrieval. New mutations use the existing post-body session revalidation before DAL work. A historical artifact ID is not an access grant. Six additive tenant/investigation-scoped history tables reject UPDATE/DELETE; personal saved view reads additionally require their creator's ID. Views restore inspection selections only and cannot bypass or narrow the calculation's authoritative source scope.

Findings retain authenticated actor, reason/text and actual referenced IDs; they are human notes rather than financial evidence. Entity relationship decisions cite both primary source passages and never merge IDs or alter financial counting. Facility IDs must occur literally in the record's original source passage and require explicit review. New document duplicate metadata is returned only for currently accessible same-investigation sources. Version comparison checks both original hashes and current source access, returning extracted text without executing or interpreting it.

Analysis starts from a replay-verified report. New bundles require current accepted calculation inputs; stored retrieval reproduces their financial/analysis basis and distinguishes current-input changes. Scenarios clone historical inputs and store their assumptions apart from observed source facts. Current membership/document access is checked again before historical export. Hashes and local triggers support content/replay checks; neither proves source authenticity nor protects against an operator controlling the files.

Workflow jobs execute bounded deterministic tools only. They preserve real input/output hashes, source references, coverage, duration and failure history; no model, autonomous acceptance or external call is simulated. Disabled provider contracts have no SDK, credentials or network client. The local-file connector prepares the existing CSV/PDF path; authorization and commit remain separate server responsibilities. See [workforce architecture](AI_WORKFORCE_ARCHITECTURE.md) and [financial evaluation](ATLAS_EVALUATION_REPORT.md).

The UI invalidates tenant/investigation scope generations and individual source/search/job/scenario requests so late responses cannot replace a different current scope. Source material is escaped; strict self-hosted CSP remains enabled. Existing one-hour local HTTP sessions are not Secure or port-isolated, SQLite/backups remain plaintext, independent four-eyes approval and institutional identity/operations are unimplemented. Real confidential ingestion, external providers and public hosting remain unauthorized. The local 4110 entry point awaits final same-workspace restart confirmation in the phase report. Prior security results below remain historical evidence, not current final totals.

---

# Atlas security model

Current extension, **28 November 2026**: the authenticated11-section browser workspace is implemented over these services, with61Atlas tests and110Chromium/WebKit section/viewport captures. Cold backup/recovery, deterministic analyst queues, exact-version source downloads/paging, question persistence and hash-bound analytical run assessments are implemented. See [the current completion report](ATLAS_APPLICATION_COMPLETION.md). Earlier48-test API/CLI acceptance below remains historical evidence of the initial slice.

Version 0.2 · verified 27 November 2026 · implemented local synthetic controls, not production certification.

The isolated Atlas API/CLI now executes the controls identified below. Its full suite passed **48/48**, including **seven independent HTTP/security tests**, financial negative cases and access/integration/parser tests. Local synthetic acceptance does not establish that real institutional information is safe to ingest. No archived account, database, credential or session was reused.

## Assets and trust boundaries

Private assets include identities/sessions, tenant memberships, source bytes/versions/passages, proposed facts, identity mappings, append-only reviews, investigation state, calculation snapshots and audit history. The public website is a separate server and export boundary. The product lives under `atlas/`, with separate dependencies and private storage; it is not served by marketing routes.

Every request, cookie, filename, media declaration, source byte, CSV cell, PDF passage and parser response is untrusted. Document text is data. It cannot instruct the service to change authorization, tools or financial rules. No external model or document provider is configured.

## Authentication implemented

Better Auth **1.7.28** supplies password hashing, signed cookies and authoritative persistent sessions. The operator CLI requires a terminal, hides passwords and rejects arguments/piped passwords. Password length is 15–128 characters. HTTP endpoints allow session lookup, sign-in and sign-out only; public signup and recovery are unavailable.

The service binds `127.0.0.1:4100` by default. Strict Host and mutation Origin checks enforce the configured loopback origin, without permissive CORS. Session expiry is capped at **one hour**, including the provider's remember/nonpersistent branches; refresh and cookie caching are disabled. Cookies are HTTP-only, SameSite=Strict, path `/` for protected HTML and API access, with a product-specific prefix. Local HTTP intentionally lacks Secure cookies and must not be exposed as a production configuration. Cookies are not port-scoped; private production hostnames and TLS require separate design.

Provider-backed persistent rate limiting restricts sign-in to five attempts per minute; socket-derived IP replaces client forwarding identifiers. Auth request bodies are limited to 16 KiB. Returned DTOs omit raw provider tokens and private session fields; session lookup returns safe user data and expiry only. Sign-out verifies actual authoritative revocation before acknowledging success. A provider response alone is insufficient.

Every domain mutation revalidates the provider session after awaiting the streamed body and before DAL execution. Document parsing has another post-parser reauthentication. Concurrent logout or expiry during delayed input must not retain mutation authority.

## Authorization implemented

The DAL derives user identity from the provider and rereads active tenant membership/current role per action. Browser-supplied tenant/role/completed-review flags do not grant authority. Tenant-qualified queries and scoped references protect direct and indirect access.

| Action | Current roles and additional scope |
| --- | --- |
| Read | Active membership plus investigation creator/grant and any required document grant. |
| Create/import/propose | Owner, admin or analyst, with current investigation/source scope. |
| Review/calculate | Owner, admin, analyst or reviewer, with current source scope. |
| Share | Owner/admin with current investigation scope; analyst only for an investigation it created. A document grant also requires current document read access. Recipient must be an active member of the same tenant. |
| Viewer mutations | Denied. |

Administrators do not silently bypass private investigation/document grants. Restricted documents default to creator/grantee access. Source permissions propagate through versions, passages, claims, calculations, reports and replay. Snapshot/calculation access conservatively requires all investigation source documents rather than returning a misleading partial total. Current authorization is checked when retrieving even an immutable historical report.

Review decisions record actor, target revision, reason and time. The initial policy allows an analyst to review its own proposal; **independent four-eyes approval is not enforced**. The HTTP API supplies grant creation, not a complete user-facing membership, revoke-access or enterprise policy administration system.

## Safe ingestion actually implemented

JSON bodies are bounded while streaming (about 5.7 MB for upload envelopes). Files must be nonempty canonical base64, at most **4 MiB**, with a plain `.csv`/`.pdf` filename and matching media/signature. User filenames are metadata, never storage paths. Original bytes/hash/version are private.

CSV accepts strict UTF-8, exact expected headers, validated fields and at most **2,000 logical records** with a **16,000-character parser record limit**. Formula-like/control input is rejected rather than evaluated. Parsing is synchronous in the main process under these bounds; it is not an OS-sandboxed parser.

PDF extraction runs in a child Node process with a **128 MiB V8 heap setting**, **seven-second timeout**, **1.2 MB stdout cap**, at most **50 pages** and **20,000 text characters per page**. Concurrent parser work is bounded. Parser output receives strict bounded schema validation. Document-level JavaScript, attachments and open actions are denied; eval/font/external-fetch behavior is disabled in the extractor. Scanned/image-only files and unsupported documents fail rather than inventing text.

These limits reduce exposure; they do not establish total process-memory isolation, a complete OS sandbox, malware detection or safe processing of hostile customer files. OCR, XLSX, antivirus/content disarm, quarantine and stronger isolation are future decisions. No confidential documents were used for acceptance.

## Evidence and financial integrity

Original versions/passages and append-only review decisions are preserved. Proposed PDF claims require actual source quotes and corresponding numeric and effective-date literals. CSV imports and manual claims share the 2,000-record investigation budget. Extraction is not acceptance; reviewer acceptance is not external verification. Economic duplicates require explicit reviewed obligation/position identities; equal names/amounts never suffice.

The pure deterministic engine uses integer minor units, explicit currency/as-of, fixed six-place participation and ties-to-even per-position rounding. Missing balances/shares, invalid precision/dates, unauthorized evidence, unreviewed identity and conflicting facts block final results. No AI calculates or approves money.

Reports contain immutable canonical input/result snapshots and evidence/review/rule references. Export validates stored hashes and exact canonical recomputation. Underlying source hashes are rechecked once per version per operation. `currentInputMatches` distinguishes a reproducible historical snapshot from later accepted state. SHA-256 establishes content comparison, not legal authenticity, a signature or nonrepudiation.

## Storage, secrets and audit

Fresh `auth.sqlite` and `domain.sqlite` are separate. The default directory `atlas/.local/workspace/` has mode 0700; main private files including `auth-secret` have mode 0600. Parameterized SQL, foreign keys, bounded transactions, review revision checks and immutable-table UPDATE/DELETE rejection triggers execute in the local service. No general exactly-once import guarantee or comprehensive recovery system is claimed.

Relevant imports/reviews/calculations/exports/grants are audited with actor/resource/time context. Tests and logs avoid credential values and full private source contents. Application audit rows and local immutability triggers do not resist a filesystem administrator. SQLite is **not encrypted at rest**. Managed secrets/key rotation, encrypted backup/restoration, retention/deletion/legal hold, privacy-rights administration and external tamper evidence remain absent.

## Executed negative evidence

The seven independent security tests exercise real boundaries: separate sign-in and session-view checks for serialized provider credentials; the one-hour nonpersistent-session cap; revoked authority during delayed mutation input; verified failure when sign-out revocation fails; bounded auth bodies; and bounded canonical-upload validation without a regex stack overflow. The broader 48-test suite also covers anonymous/expired sessions, forged/cross-tenant references, role/document restrictions, current membership/access changes, persistence across reopened storage, malformed imports, unresolved/conflicting financial data, immutable run protection and tampered-result rejection. The independent tests are subsets of the 48 total.

The audit's own scoped logs are in `artifacts/engineering-takeover-20261125/archive-audit/`; final whole-suite evidence belongs to `ATLAS_IMPLEMENTATION_REPORT.md`. Archived tests were inspected, not executed.

## Provider and release boundaries

Future AI tools must remain proposals over permissioned evidence/calculation services. Confidential external processing requires approved contracts, training/retention/region/subprocessor settings, scoped access, logging and incident obligations. No service was purchased or activated, and no autonomous investment/payment/custody/approval action exists.

Before external or confidential use: independent security review, actual hosting/TLS configuration, maintained dependency review, MFA/SSO and account lifecycle decisions, production authorization/concurrency evaluation, encryption, backups with restoration exercises, retention/deletion, observability, incident response and legal/data-use review. The current service is intentionally loopback-only synthetic software; these are unresolved launch requirements.
