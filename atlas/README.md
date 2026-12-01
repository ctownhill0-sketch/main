# Current Atlas Phase II workspace

**29 November relocation.** Continue in `/workspaces/main`. The coordinator verified that all 47 recorded Phase II file hashes match the relocated repository. The former Desktop path is absent; the iCloud copy is stale. Post-move asset-path recovery and restart verification for port 4110 are tracked in [the phase report](../docs/atlas-phase2/IMPLEMENTATION.md). Earlier restart statements predate this move. All three services are now recovered with HTTP 200; actual post-move sign-in and source inspection passed at desktop/mobile widths. Full-suite retries remain delayed by dependency-file reads under macOS File Provider. Dependency copies were not activated; the original trees remain in use. See the phase report and relocation record for the pending manual Keep Downloaded step.

28 November 2026. Atlas remains a separate authenticated **local synthetic-data** application, API and CLI. It now retains the original eleven sections and adds **Investigation command** at `/app/command`: authorized organization search, exact financial grouping beside source evidence, cited findings, personal inspection views, persistent deterministic analyst jobs, explicit source-identity decisions, source-version comparison, separate principal scenarios and reproducible investigation bundles. The public website and its canonical illustrations remain unchanged.

The existing http://127.0.0.1:4110/login demonstration preserves its original four unverified records and private random operator credentials. No source was automatically accepted or calculated. Final same-workspace restart status, complete browser evidence and remaining issues belong to [the Phase II implementation report](../docs/atlas-phase2/IMPLEMENTATION.md). To rehearse or reset safely, create a **new** workspace on an available port; preserve every previous workspace:

```sh
cd "/workspaces/main"
ATLAS_PORT=4111 npm run atlas:demo:app
```

Open the printed local URL and the printed owner-only `operator.json` path locally. The command creates a unique private directory and random account, refuses an occupied port, and leaves prior state intact. Follow [the design-partner demonstration](../docs/ATLAS_DESIGN_PARTNER_DEMO.md) for actual import, explicit review, calculation, source inspection, saved views, workflows, scenario, export and replay. No credentials belong in screenshots, reports or public files.

The original fixture's `register-a` and `schedule-a` explicitly share `obligation-1` / `position-1`; `register-b` and `register-c` have separate identities. Optional facility assignments must be entered by a reviewer from the literal original source: `facility-one`, `facility-two`, `facility-three`. The observed result is USD 170,000.00 − 60,000.00 = **110,000.00**. Assuming `obligation-1` principal × `0.900000` gives a separate hypothetical **104,000.00**, with observed inputs unchanged. Neither matching hints nor equal amounts automatically establish identity. Concentration uses selected-holder counted-once principal; it does not invent commitment or fund NAV data.

Personal saved views retain actual record/document IDs, filter and focused record for inspection. They leave the authoritative calculation scope intact. Human findings are notes with source references. Source-identity decisions never merge IDs or change arithmetic. Document comparison returns actual row/page text differences, with legal interpretation left to a human. Jobs are real stored deterministic execution; no language model, external provider or financial integration is connected.

Current test checkpoint: **122/122 Atlas tests** and **258/258 public tests**, with public build passing. The final expanded Chromium/WebKit browser run passed 40 checks and 120 responsive views; evidence is in [the phase report](../docs/atlas-phase2/IMPLEMENTATION.md); earlier browser totals below are historical. From the repository root:

```sh
npm run atlas:test
npm run atlas:evaluate
npm run atlas:test:browser -- --out artifacts/<new-unique-browser-directory>
node atlas/test/measure-phase2.mjs artifacts/<new-unique-measurement-directory>
```

Use a new directory for each browser/measurement run. The optional measurement performs a real local 2,000-record HTTP import/review/calculation and browser render, with measured timings and no deployment SLA threshold. The equivalent npm command is `npm --prefix atlas run measure:phase2 -- artifacts/<new-unique-measurement-directory>`. Both forms resolve private state and relative output paths from the repository root. All runners create separate synthetic state and do not reset the owner demonstration.

New HTTP operations are scoped under `.../investigations/:id`: `GET command`, `POST findings`, `POST saved-states`, `POST workflows` / `GET workflows/:jobId`, `GET entity-candidates`, `POST entity-resolutions`, `GET runs/:runId/analysis`, `POST runs/:runId/scenarios` / `GET scenarios/:scenarioId`, `GET documents/:documentId/compare?before=...&after=...`, and `POST bundles` / `GET bundles/:bundleId`. Organization search is `GET /api/tenants/:tenantId/search?q=...`. Current sessions, membership and investigation/document grants remain authoritative for these endpoints.

Six additive append-only history tables retain the new work. Existing identity/evidence/review/calculation storage is preserved. Local HTTP sessions are not Secure or port-isolated; private SQLite/backups are plaintext. Confidential institutional information, provider transmission and public deployment remain outside this milestone. See [financial evaluation](../docs/ATLAS_EVALUATION_REPORT.md), [workforce architecture](../docs/AI_WORKFORCE_ARCHITECTURE.md), [financial rules](../docs/atlas-phase2/FINANCIAL_RULES.md) and [security](../docs/ATLAS_SECURITY_MODEL.md). The initial foundation notes below remain useful historical context; this section controls newer feature and verification status.

---

# Atlas local product foundation

Updated 28 November 2026. This is a separate, functioning **authenticated local synthetic-data browser application, API and CLI** inside the existing STONEWARD repository. The public `/atlas` page remains an illustrative marketing experience. Its eleven application sections connect to actual backend services. It remains a local synthetic-data product, not a production financial system or AI service.

## Open the browser workspace

```sh
npm run atlas:demo:app
```

Open http://127.0.0.1:4110/login. A new private synthetic workspace and random operator are created; the command prints the owner-only credential-file path, never the password. Open that file locally to sign in. Four actual source claims remain unverified until you review them. If this demo is already running, use its URL. Start a fresh instance only on an available port. No confidential material or external service is needed.

For the supplied CSV fixture, review register-a and schedule-a into the **same** explicitly reviewed obligation/position; register-b and register-c need distinct obligations/positions. Assign identities only after inspecting their actual source rows. The real engine then produces170,000−60,000=110,000USD. These are synthetic training decisions, not canonical Bramvox records.

`npm run atlas:test:browser` executes actual Chromium/WebKit workflows and all11sections atfive widths, with a Firefox launch attempt. Evidence goes to a new artifact directory. `npm run atlas:backup -- create --source <closed-private-workspace> --out <new-private-directory>` invokes cold backup; see `../docs/ATLAS_BACKUP_RECOVERY.md`. Provisioning and backup require the relevant service stopped; do not delete stale locks without operator inspection.

## Run the API example

From the actual repository:

```sh
cd /workspaces/main
node --version
npm ci --prefix atlas --ignore-scripts
npm run atlas:test
npm run atlas:demo
```

Requires **Node 26+**. The nested lockfile pins Better Auth 1.7.28, Zod 4.6.7, csv-parse 7.0.3 and pdfjs-dist 6.5.438. No Python installation or external service is needed to run this example or the tests. The PDF fixture is already present; its optional Python generator is not a runtime dependency.

`atlas:demo` creates an isolated, private `atlas/.local/demo-<uuid>/` directory, provisions a random synthetic operator, authenticates over real HTTP, imports the supplied CSV, confirms calculation is blocked before review, records explicit reviewer classifications, calculates, and exports/replays the result. It prints the result and report location; it does not print its generated password or a session credential. Each run creates new state and leaves prior examples intact.

Expected independent synthetic result:

| Measure | USD |
| --- | ---: |
| All source representations | 170,000.00 |
| Duplicate representations excluded | 60,000.00 |
| Counted once | **110,000.00** |

This fixture is separate from the unchanged public Bramvox and Splendrel illustrations. Equal amounts do not establish duplicates. The reviewer explicitly assigns obligation and holder-position identities; the deterministic engine then counts each economic position once. A separate ordinary-PDF integration test produces USD 12,500.00 from its actual quoted source.

## Start a persistent local workspace

```sh
npm run atlas:provision
npm run atlas:dev
```

Provisioning requires an interactive terminal and hides password entry. It creates a tenant or joins a supplied existing tenant ID and prints only the new IDs and role. No email, invitation, verification or public signup occurs. The server starts on **http://127.0.0.1:4100**. `/health` is a JSON health endpoint. `/login` and `/app/overview` now provide the authenticated browser workspace on that same origin.

The default state is `atlas/.local/workspace/`. `ATLAS_LOCAL_DIR` can select another private local directory; `ATLAS_PORT` selects a loopback port. Use matching settings for provisioning and serving. A normal workspace starts with no accounts until provisioned. The demo's random account is not a founder login and is not copied into the workspace.

Private storage includes separate `auth.sqlite` and `domain.sqlite`, their SQLite sidecars, and a generated `auth-secret`. The directory is mode 0700 and main private files mode 0600. Everything under `.local/` is ignored by Git and excluded from the public export. Storage is plaintext; this local milestone is for authorized synthetic material.

## API workflow

The real HTTP helper is `src/client.mjs`; `src/demo.mjs` is a complete executable example. Sign-in is `POST /api/auth/sign-in/email` with `{email,password}`. Use the returned HttpOnly cookie, and send the exact local Origin and JSON content type for mutations. Public account creation and provider password-reset routes are unavailable.

| Request | Purpose |
| --- | --- |
| `GET /api/tenants` | Current active memberships |
| `GET/POST /api/tenants/:tenantId/investigations` | List/create an accessible investigation |
| `GET /api/tenants/:tenantId/investigations/:id` | Source/review snapshot with current permissions |
| `POST .../:id/documents` | Import a bounded CSV or ordinary text-bearing PDF |
| `POST .../:id/claims` | Propose a fact against an actual extracted passage/quote |
| `POST .../:id/records/:recordId/review` | Append a decision with optimistic revision and explicit identities |
| `POST .../:id/calculations` | Calculate authoritative stored/reviewed input; body must be `{}` |
| `POST .../:id/grants` | Authorized investigation/document sharing |
| `GET .../:id/passages/:passageId` | Permission-checked actual passage |
| `GET .../:id/runs/:runId/report` | Export an immutable, integrity-checked report |
| `GET .../:id/runs/:runId/replay` | Reproduce historical input under its versioned rule |
| `POST /api/auth/sign-out` | Revoke the maintained provider session |

Create payload: `{title,lenderId,currency,asOf}`. Upload payload: `{name,mime,contentBase64}` with optional `documentId` for a new source version and `restricted` for document access. Review acceptance requires `{expectedRevision,decision:"accept",reason,obligationId,positionId}`. See the actual schemas in `src/service.mjs` for correction/rejection/sharing details. Unreviewed, conflicting, missing or inaccessible inputs block a result; the server does not accept client totals or client calculation records.

## Scope and limits

- Strict source versions, byte/passage hashes, row/page provenance, literal quoted evidence and append-only review/report history are implemented. Hashes establish internal consistency, not source authenticity, signatures or protection against the trusted local database operator.
- CSV is strict UTF-8 with 2,000 source records per investigation. Imports share that record budget with manual PDF claims. Individual files are at most 4 MiB; investigations are capped at 50 versions and 64 MiB. PDFs are at most 50 pages and 20,000 characters/page, use bounded child processes, and reject selected active/attachment features. This is not an OS sandbox or comprehensive malware scanner. No OCR or automatic PDF financial extraction runs.
- Monetary calculation uses BigInt minor units, six-decimal participation and half-even rounding per position. USD/EUR/GBP are supported in separate runs; currency conversion, netting, collateral/guarantee treatment, expected loss and regulatory exposure are outside this funded-principal rule.
- Current tenant, role, investigation and source permissions are rechecked server-side. Accounts/sessions persist across restart. Local HTTP cookies are HttpOnly/SameSite Strict but not Secure; cookies are not isolated by port. Hosted identity, HTTPS origin design, encryption, recovery, institutional review separation, operating controls and independent security review remain future work.
- No external AI, connectors, confidential documents, blockchain, trading, custody, live financial feed or autonomous decision is connected.

Current browser completion: [application report](../docs/ATLAS_APPLICATION_COMPLETION.md).

Full evidence and roadmap: [implementation report](../docs/ATLAS_IMPLEMENTATION_REPORT.md), [architecture](../docs/ATLAS_TECHNICAL_ARCHITECTURE.md), [security model](../docs/ATLAS_SECURITY_MODEL.md), [ontology](../docs/NEXUS_FINANCIAL_ONTOLOGY.md), [v 1 specification](../docs/ATLAS_V1_PRODUCT_SPECIFICATION.md), [engineering roadmap](../docs/ATLAS_ENGINEERING_ROADMAP.md).
