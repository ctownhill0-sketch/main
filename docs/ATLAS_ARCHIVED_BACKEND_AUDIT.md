# Archived Atlas backend audit

25 November 2026. Read-only source and metadata inspection for the principal-engineering takeover. The current public website was not restored over, and no archived application, migration, package script or test was executed.

## Location and preservation

Two complete snapshots were found exactly where `docs/BACKUP_LOCATION.md` records them:

- `~/stoneward-genesis-backups/asset-reset-2026-11-14-084504/repository`
- `~/stoneward-genesis-backups/asset-reset-2026-11-14-084504/retired-working-tree`

All 22 selected server/domain/configuration/migration/operator files inspected have identical SHA-256 hashes in both snapshots. The audit inventory is `artifacts/engineering-takeover-20261125/archive-audit/inventory.json`. It records exact source paths, lengths, hashes, APIs, authored test declarations and private-file metadata. Inspection does not establish that every file in both trees is identical.

Both copies contain `.env.local`, a SQLite workspace database with WAL/SHM files, and three SQLite backup files. Their contents were not opened. The presence of account/session schemas means these databases must be treated as sensitive even though historical documents describe synthetic development. No statement that the archive contains no confidential information is justified. No secret value, account, password hash, token, cookie or database row appears in this report. Keep the entire archive private; do not copy its runtime data or secrets into a new checkout, export or fixture.

The active repository has its own verified native restoration point before the takeover, separately recorded by the coordinator. This audit modifies neither archived snapshot.

## What the archive actually is

A Next.js App Router application with React/TypeScript, a Sprint-derived authenticated workspace and a public company website. Declared and installed package metadata agree on Next 16.4.6, React/React DOM 19.3.0, Better Auth 1.7.21 and Zod 4.6.7. Other direct dependencies include Framer Motion 12.23.26 and the three earlier brand font packages. Development tools include Playwright 1.65.0, TypeScript, tsx 4.23.15, ESLint and Tailwind 4.3.3.

These are archived versions, not recommendations that every version should be reused unchanged. No archived dependency security audit or runtime compatibility test was performed. A new isolated service must pin and verify its own maintained dependency versions. The lockfile and installed package metadata can inform that assessment without running archived lifecycle scripts.

The backend uses synchronous `node:sqlite`, not Prisma, PostgreSQL, an external hosted service or a production distributed data layer. The small DAL uses parameterized SQL, transactions and checked-in migrations. `src/server/config.ts` gates the service behind explicit enablement, a sufficiently long auth secret and an HTTP loopback origin. The data path must stay inside private `.local/` or test-artifact storage. The app scripts bind Next to `127.0.0.1`.

## Authenticated functionality recovered

The archived application contains genuine persistent software rather than only screenshots:

- Better Auth password hashing, signed HTTP-only session cookies and database-backed sessions. Public signup and unconfigured recovery/email-change workflows are blocked by the HTTP auth-path allowlist.
- Operator-only account provisioning. The CLI requires a terminal, hides password entry and rejects passwords in command-line arguments. The underlying provisioning function validates input and compensates a newly created identity if membership creation fails.
- Organizations and active/suspended memberships. The caller's selected organization is checked against memberships obtained from a validated session; a caller cannot grant itself a role using a request field or cookie.
- Server-enforced case reads/creation, private notes with history and optimistic versions, and author-private review tasks with persisted status/priority/due dates.
- Idempotent creation using request IDs and payload checks, audit events, security events, organization switching and a limited profile/membership export.
- Actual browser integration tests for login, refresh persistence, role restrictions, cross-tenant isolation, session expiry/replay, concurrent edits, authority revocation during delayed mutations and snapshot restoration.

`reviewer` and `viewer` have `case:read` only. `analyst` can also create a case and write its own commentary. `owner`/`admin` additionally read membership listings. Those roles do **not** implement an evidence-acceptance reviewer permission or independent financial approval process. `can()` can drive presentation from the actor snapshot; authoritative DAL mutations separately re-read active membership and current role.

### API inventory

| Archived endpoint | Methods and actual scope |
| --- | --- |
| `/api/auth/[...all]` | GET/POST wrapper; only sign-in and sign-out are permitted by its endpoint allowlist. |
| `/api/workspace/cases` | GET scoped list; POST create a summary-fixture investigation. |
| `/api/workspace/cases/[id]` | GET scoped investigation; PATCH author-private commentary with optimistic version checks. |
| `/api/workspace/tasks` | GET scoped author-private task list; POST task creation. |
| `/api/workspace/tasks/[id]` | GET scoped task; PATCH version-checked update. |
| `/api/workspace/organization` | POST session-authorized organization selection. |
| `/api/workspace/profile/export` | Profile and active memberships only; expressly not a full privacy-rights export. |

The inventory lists seven route handlers. It does not imply production endpoints are currently running.

## Schema and financial capability

Migrations `001-better-auth.sql`, `002-workspace.sql` and `003-review-tasks.sql` define provider identity/session/account/verification/rate-limit tables plus organizations, memberships, cases, case notes, note versions, audit/security events and review tasks. Composite organization foreign keys protect note/task attachment. Migration checksums prevent silently changing an already-applied migration. The backup CLI uses the SQLite backup API and explicitly warns that snapshots are not encrypted by that tool.

The persisted `cases` table is limited to `fixture_key IN ('splendrel','bramvox')`, the `public-summary-v1` fixture revision and draft status. It is not a real portfolio, facility, document, source-passage or economic-obligation store. Notes and tasks are personal commentary, not financial evidence or accepted extracted facts.

There is a useful generic calculation seed in `src/domain/atlas.ts`: `reconcileExposure(obligations, paths)` validates canonical obligation IDs, path IDs, known references, non-negative safe-integer USD amounts and total overflow; it counts each reached obligation once and returns per-path inclusion/exclusion traces. It does not simply hard-code the marketing totals. It deliberately keeps the canonical aggregate-only examples separate and leaves unsupported relationships/evidence arrays empty.

That function still lacks explicit currency policy, as-of selection, participation ownership/slices, decimal/minor-unit rules, amendment history, reviewed identity mappings, accepted evidence dependencies and authorization. Input array order chooses the first included path. It is an **adaptation seed**, not the new institutional calculation engine. Its generic identity separation should survive; the canonical illustration must not be reverse-engineered into fabricated contracts.

No document ingestion, PDF/CSV/XLSX parser, OCR, object storage, LLM/provider adapter or source-backed extraction service was found in the inspected server/domain/API implementation. No PostgreSQL schema or server was found there. The public Atlas evidence type exists, but the fixture's source relationship/finding collections are explicitly empty.

## Security controls and limits

Reusable controls include per-request provider session validation, current membership re-checks at the SQL boundary, tenant/author-qualified queries, composite foreign keys, strict schemas, parameterized statements, bounded streamed JSON bodies, origin/host checks, private no-store responses and generic failure messages. Rate limiting is provider/database-backed; caller IP headers are replaced with a fixed loopback bucket so forwarding-header forgery cannot evade local login limits. Logout verifies authoritative database revocation before acknowledging success.

The session policy is eight hours without renewal or cookie caching, including a provider hook that clamps the nonpersistent branch. Cookies are HTTP-only and SameSite=Lax. Secure cookies are deliberately disabled under an HTTP-loopback-only configuration. That setting is unsuitable for production and must never be copied without its configuration gate.

Not implemented or not established: production TLS/identity configuration, verified email, invitations/recovery, MFA/SSO, encryption at rest, document-level ACLs, evidence/claim review authorization, durable financial calculation snapshots, production backups/restore operations, retention/deletion workflows, incident response, independent security review or certifications. SQLite filesystem permissions and WAL do not constitute at-rest encryption or institutional operational readiness. Audit records are application events, not an externally tamper-proof ledger.

The archived Next tracing exclusions omit private data/artifacts/docs/env/Git from server bundles. This is useful precedent, not proof that a future public export is safe. New product data must stay outside the marketing application and its route/asset allowlist.

## Authored test coverage and verification boundary

The source inventory finds 85 literal `test(...)` declarations across archived test files, including 41 workspace browser tests. These are authored declarations, not a current passing-test count. The suite also uses loops and fixtures, so declarations need not equal executed test cases.

Workspace coverage includes anonymous/signup denial; provider login and accessible errors; cookie attributes; refresh persistence; tenant B isolation; forged organization selection; viewer restrictions; body/origin/ID checks; idempotency; stale notes/tasks; membership suspension/removal; expired/replayed sessions; persistent rate limits; failed logout revocation; failed provisioning compensation; organization switching; delayed mutation authority loss; snapshot restoration; and responsive private workspace interactions.

No archived tests were re-run. The runner would create a fresh database, run migrations and start Next; none of that is authorized as a read-only archive audit. Current marketing baseline verification is owned by the coordinator and is separate from this source audit.

## Reuse classification

| Area | Decision | Reason |
| --- | --- | --- |
| Provider-backed auth/session/provisioning pattern | **Adapt** | Maintained authentication concept and concrete local controls are valuable; remove Next coupling and pin/retest current library behavior in the isolated service. |
| Scoped SQL DAL, fresh role checks, composite tenant keys | **Reuse pattern / adapt code** | Direct precedent for server-enforced isolation; expand to documents, claims, mappings and calculation exports. |
| Generic obligation/path reconciliation | **Adapt** | Preserve explicit economic identity and traces; replace numeric/date/currency/participation/review/evidence assumptions. |
| Notes/tasks optimistic versions and idempotency | **Reuse pattern** | Useful concurrency and audit foundations, without treating commentary as evidence. |
| Checked migrations and SQLite backup pattern | **Adapt** | Real local durability; separate auth/domain databases and new schema, fresh secrets and synthetic test data. |
| Tenant/session/security negative tests | **Adapt** | Strong adversarial cases to carry into a new service; current tests still need execution against the new implementation. |
| Sprint/Next workspace UI and public pages | **Reference only** | Preserve historical work; the current marketing site must not be replaced or coupled to confidential product state. |
| `public-summary-v1` cases and canonical fixtures | **Reference only** | Public examples must remain unchanged and cannot stand in for real evidence-backed records. |
| Archived runtime databases, accounts and `.env.local` | **Reject as migration inputs** | Unknown sensitive contents and live credentials/session material; no copying, publishing or reusing secrets. |
| Production readiness assumptions | **Replace** | The archived service is intentionally local/synthetic and has explicit release gaps. |

## Architecture recommendation

An isolated Node ESM modular service can preserve the strongest archived patterns without bringing back Next or the old website. Use maintained provider-backed authentication, operator provisioning, fresh local secrets, real durable storage and strict server-side tenant/document authorization. Keep identity/session operations separate from synchronous financial-domain transactions to avoid mixing asynchronous provider work with an open domain transaction.

The first new slice should store explicitly synthetic documents/records, immutable evidence versions/passages, append-only review decisions and reviewed representation-to-obligation classifications. Calculate reviewed funded-principal exposure with explicit currency/as-of/participation rules and integer minor units; block unresolved or conflicting inputs. Export a reproducible calculation/evidence snapshot. No external model, confidential input or autonomous financial action is needed for that first working milestone.

The selected implementation and final actual results are recorded in `ATLAS_TECHNICAL_ARCHITECTURE.md` and `ATLAS_IMPLEMENTATION_REPORT.md`. The archive observations above remain a read-only historical source audit; they must not be confused with the independently executed new service.

## Verified implementation follow-through, 27 November 2026

The coordinator implemented the recommended isolated Node ESM service under `atlas/`, using maintained Better Auth 1.7.28 and fresh separate `auth.sqlite`/`domain.sqlite` files. The old Next application/runtime data was not restored. The archived provider/DAL/current-membership patterns and explicit economic-identity counting concept were adapted; new source evidence, reviewed obligation/position identity, fixed-precision participation, as-of rules, immutable runs and replay were implemented for the new workflow.

The new full Atlas suite passed **48/48**, including this audit agent's **21 independent financial** and **seven independent HTTP/security** tests. Those 28 checks are subsets of 48, not additional totals. Initial adversarial failures led to corrected review metadata/input validation, deterministic ordering, provider-token response filtering, reauthentication after delayed body reads, verified sign-out revocation and bounded canonical upload handling. Final scoped logs are `domain-independent-shipping.log` and `security-independent-shipping.log` in this audit's artifact directory. No test used archived private data or executed archived application code.

A real fresh synthetic HTTP/auth/SQLite walkthrough imported four source representations, blocked unreviewed calculation, accepted explicit mappings/reviews, reconciled **USD 170,000.00 gross − USD 60,000.00 duplicates = USD 110,000.00 counted once**, exported the report and reproduced it. A real ordinary one-page synthetic PDF also passes extraction/quoted-claim/review/calculation tests. This is completed local API/CLI software, not an AI service or production launch. The original archive preservation and no-secret/no-database-content audit boundary are unchanged.
