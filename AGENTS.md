# Current work — cloud development, 1 December 2026

**Development happens in GitHub Codespaces at `/workspaces/main`.** Read [docs/CLOUD_DEVELOPMENT.md](docs/CLOUD_DEVELOPMENT.md) for setup, commands, ports and the private-assets overlay, and [PRIVATE_ASSETS.md](PRIVATE_ASSETS.md) for what is licensed. Earlier Mac, iCloud and File Provider paths and the 29 November “do not reset, commit, push or deploy” milestone directive are superseded; dated sections below are history.

**Owner authorization (current):** ordinary development, testing, focused commits and pushes to `ctownhill0-sketch/main`, and to `ctownhill0-sketch/stoneward-private-assets` for licensed assets only.

- **Never** deploy publicly and never make Codespaces ports public (Atlas 4100/4110 included).
- **Never** commit private or licensed paths (`site/`, `media/`, `components/`, `references/`, `runtime/*source*.css`, non-Markdown `docs/` evidence, databases, secrets). The pre-commit hook `scripts/check-public-boundary.sh` enforces this; never `git add -f` an ignored file.
- **Ask first** before destructive operations (reset, force-push, history rewrite, deleting work or Atlas state).
- No language model, external connector, live contact delivery, confidential data or autonomous financial action. Atlas data is synthetic.

`npm test` starts and stops its own website server (`scripts/test.mjs`); set `STONEWARD_TEST_ORIGIN` to test an already-running one. Current engineering direction: Atlas Phase II (persistent investigations, evidence intelligence, deterministic calculations), then the first shared Nexus ontology integrated into Atlas. Use Git history for delivered steps.

---

# Current work — Atlas Phase II, 28 November 2026

**29 November relocation.** Continue in `/workspaces/main`. The coordinator verified that all 47 recorded Phase II file hashes match the relocated repository. The former Desktop path is absent; the iCloud copy is stale. Post-move asset-path recovery and restart verification for port 4110 are tracked in [the phase report](docs/atlas-phase2/IMPLEMENTATION.md). Earlier restart statements predate this move. All three services are now recovered with HTTP 200; actual post-move sign-in and source inspection passed at desktop/mobile widths. Full-suite retries remain delayed by dependency-file reads under macOS File Provider. Dependency copies were not activated; the original trees remain in use. See the phase report and relocation record for the pending manual Keep Downloaded step.

The current owner request is [Atlas Phase II](docs/atlas-phase2/OWNER_DIRECTIVE.md). Continue in `/workspaces/main`; the iCloud duplicate is not authoritative. The previous authenticated-application delivery and explicitly authorized push are recorded at commit `4f564b1`. This Phase II request introduces no new commit, push or deployment request; no such action is part of this batch. Preserve the public website, original sources, private owner workspace and historical records below.

The implemented slice extends the existing eleven authenticated sections with `/app/command`: financial analysis beside exact source evidence, current-tenant authorized search, cited human findings, personal saved inspection views, stored deterministic Credit/Document/Risk jobs, explicit source-identity relationship decisions, source-version text comparison, separate principal scenarios and reproducible investigation bundles. Selections organize inspection; they never change the authoritative calculation scope. Six additive append-only SQLite history tables retain this work without replacing identity or core evidence/review/run storage.

Financial analysis preserves decimal-string/`BigInt` outstanding funded principal. Concentration uses only the selected holder's counted-once principal as denominator; zero yields an undefined ratio. Facility grouping needs the same explicit, source-literal-backed accepted facility ID on every active representation. Entity candidates never merge IDs or alter arithmetic. A scenario applies a declared 0–2 principal multiplier to one historical obligation; hypothetical values stay separate from observed facts. Matching file bytes and positional extracted-text changes do not establish economic duplication or legal amendments.

Local synthetic material only. Existing Better Auth, tenant/investigation/document grants, source integrity and public/private boundaries remain authoritative. Stored jobs execute deterministic code; no model, external provider, institutional integration or autonomous financial action is connected. The local entry point remains http://127.0.0.1:4110/login; the same private workspace has been restarted and authenticated against the final code. Use `npm run atlas:demo:app` for a fresh preserved demonstration or operator provisioning plus `npm run atlas:dev` for the separate default workspace. Do not overwrite the owner's private records with QA data.

Read [the Phase II implementation report](docs/atlas-phase2/IMPLEMENTATION.md) for completed verification, screenshots, restart status and known limits: 122 Atlas tests, 258 public tests, 40 browser checks and 120 responsive views. Read [financial evaluation](docs/ATLAS_EVALUATION_REPORT.md), [workforce architecture](docs/AI_WORKFORCE_ARCHITECTURE.md), [financial rules](docs/atlas-phase2/FINANCIAL_RULES.md) and [security](docs/ATLAS_SECURITY_MODEL.md). This is a coherent local engineering slice, not completion of every Phase II ambition or production readiness. Older counts, release permissions and unfinished-work descriptions below are historical.

---

# Current delivery — authenticated Atlas, 28 November 2026

The current owner request is `docs/atlas-application/OWNER_DIRECTIVE.md`. The owner additionally authorized **commit and push** to the existing `origin` (“keep going push also”); deployment remains unauthorized. Verify actual Git/remote state rather than relying on historical zero-commit or no-push notices below. Active checkout remains `/workspaces/main`.

**Atlas now has a real authenticated browser application with all 11 implemented sections**, backed by the existing maintained authentication, scoped persistent sources/reviews, deterministic calculation and report/replay services. Open http://127.0.0.1:4110/login for the running synthetic demonstration; its generated credentials remain only in private `atlas/.local/app-demo-bef2d883-ea92-4ac3-ac75-392fb546014e/operator.json`. Start a fresh demonstration with `npm run atlas:demo:app`. Default persistent workspace: provision interactively with its service stopped, then `npm run atlas:dev` on 4100. No default founder password, external model or confidential source material is used.

Actual results: **61/61 Atlas tests**, **258/258 public tests**, public build; complete Chromium/WebKit workflows,110 section/engine/viewport captures and 125 PNGs at 1440/1024/768/390/375; independent security 17 HTTP/9 browserchecks. Screenshot-only WebKit driver CSP warnings are verified and separately recorded, never bypassed. Firefox could not launch; physical devices remain unverified. A native-select target issue found visually was corrected with explicit 44 pxheight and checked in the final matrix.

The observed public mobile crash is **locally mitigated** through a controller-scoped clip-path paint workaround preserving all frames/timing. Shipping 5/5 mobile repetitions,72 public interactions and 34 cross-engine lifecycle checks pass. No upstream/physical-device/universal browser fix is claimed. New static candidate`dist/public-2026-11-28T02-54-30-982Z`, release`349654828ed6673498a79b60`, passes 70 delivery/privacy checks and remains on 3293. Original Asset files, canonical content, references and external archives remain preserved.

Read `docs/ATLAS_APPLICATION_COMPLETION.md`, `docs/ATLAS_BACKUP_RECOVERY.md`, `docs/ATLAS_ANALYST_FOUNDATION.md`, `docs/ATLAS_MOBILE_CRASH_INVESTIGATION.md` and `docs/atlas-application/MODIFIED_FILES.json`. Public marketing stays separate and contains no private app routes, sources, state, databases or credentials. LocalHTTP cookies are not Secure or port-isolated; state/backups are plaintext and private. Production identity/TLS/encryption/operations, domain/commercial validation and real confidential-data approval remain future work. No deployment or live AI/financial action is authorized.

Earlier records below describe prior milestones and do not reverse this current state.

---

# Current engineering milestone — 27 November 2026

**Active repository: `/workspaces/main`.** The iCloud copy is stale. Read `docs/STONEWARD_MASTER_CONTEXT.md`, `docs/ATLAS_IMPLEMENTATION_REPORT.md` and `docs/CODEX_ENGINEERING_HANDOFF.md` first. The current owner principal-engineering request authorizes the isolated Atlas backend and ordinary required dependencies; older blanket prohibitions on backend/dependency work are superseded. Historical records below do not authorize release actions or reverse current design decisions.

The public Asset/Node website remains 40 content routes plus 404, with unchanged brand, photography and canonical content. `atlas/` is now a **separate functioning local synthetic-data API/CLI**, using pinned BetterAuth, separate identity/domain SQLite stores, real CSV/PDF ingestion, quoted passage evidence, explicit obligation/position review, fixed-precision calculation, immutable reports and restart/replay. It is not connected to the public marketing runtime, and is not a hosted production product, new dashboard or AI service. Archived applications, databases and secrets remain read-only and unrestored.

Verified: **258/258 public tests**, public build 41 routes/18 source modules, **48/48 Atlas tests**, a fresh synthetic **USD 170,000 − 60,000 = 110,000** HTTP/auth/storage/report/replay example. Public static export passes 8 unit (within 258),70 delivery/privacy,30 interaction and 84 capture/link checks covering 82 views/164 PNGs. Counts overlap. **P1 remains open:** native Chromium 390 px renderer SIGTRAP reproduced 3 of 5 controlled runs; no cause/fix/physical Android approval. A passing static run does not resolve it. Browser report validators now reject interrupted/incomplete/fatal runs. No new ESLint/TypeScript configuration exists in this JavaScript project.

Commands: `npm run dev` (public 3000); `npm run atlas:demo`; `npm run atlas:test`; `npm run atlas:provision` (interactive hidden password); `npm run atlas:dev` (local API 4100); `npm run export`; `npm run preview:static -- --dir dist/public-2026-11-27T17-04-05-268Z --port 3293`. Atlas requiresNode 26+, setup `npm ci --prefix atlas --ignore-scripts`; see `atlas/README.md`. Current verified static preview: http://127.0.0.1:3293. No public authenticated dashboard exists yet.

Preserve all uncommitted work, original`site/`/`references/`, public canonical figures, source archives and private records. `.local/`, dependencies, secrets, databases, `references/`, `dist/` and artifacts are ignored and excluded from public delivery. New local material is authorized synthetic data only. **No commit, push, merge, deploy, reset, backup change or unrelated deletion without owner authorization.** No operational AI, external financial integration, confidential-data readiness or licensing/compliance claim. Contact remains an unsent local draft; legal copy provisional. Next steps are the thin authenticated review UI over tested server services, physical Android P1 evidence and production security/methodology gates.

Current restoration proof: `artifacts/engineering-takeover-20261125/restoration-before.{tar.gz,json}`. Final preservation evidence: `artifacts/engineering-takeover-20261125/product-access/preservation-final.{json,md}`. Do not restore archives over current work. Earlier records below are retained as historical provenance.

---

# Latest milestone — five new source integrations, 18 November 2026

The current request is `docs/five-new/OWNER_DIRECTIVE.md`: Lateral, Axon.dev, Vectura, AlphaOS and Labrina. Work remains in `/workspaces/main`, using the existing Asset/Node ESM application. The owner’s earlier AGENTS instructions remain revoked; historical records below do not restore them or grant release permission.

Implementation is complete at the scope in `docs/five-new/FINAL_REPORT.md`. Exact original/native boundaries, source hashes, all routes, verification and screenshots are in that folder. Twelve content routes improve directly; all 40 content routes plus 404 remain. No new dependencies, donor runtime, font, backend, external AI service or receiving mailbox was added. Existing hero/identity, golden Asset photos, navigation controller, financial models and archived applications/databases remain.

Current review: http://127.0.0.1:3000/ and http://127.0.0.1:3214/five-new. Start with `npm run dev` and `node scripts/serve-review.mjs`. The actual checks pass 187 unit/HTTP tests, build, 207 capture/link checks, 72 public interaction checks, retained 33/60 groups and the separately scoped component/lifecycle checks. Final ledger: 205 unique views/410 PNGs. Do not sum overlapping scopes. Raw failed attempts and limits remain in `docs/five-new/VERIFICATION.md`.

Contact is an unsent local draft. Legal text is provisional. Atlas and future products retain honest status labels. No commit, push, merge, deployment, reset, source overwrite, backup modification or unrelated deletion occurred. Physical-device/other-browser/assistive-technology/legal/performance approval is not established.

---

Final milestone report and delivery evidence: `docs/four-template/FINAL_REPORT.md` and `artifacts/four-template-20261117/delivery-smoke.json`.

# Current owner notice and project record —18 November 2026

The owner explicitly revoked the previously supplied AGENTS.md instructions. The historical material below is preserved as provenance, not as active instructions or permission. The current implementation request is retained in `docs/four-template/OWNER_DIRECTIVE.md`, together with the owner's later confirmation supplying Platform and continuing the complete assignment.

Current project facts: the working repository is `/workspaces/main`; the iCloud path is not the active code checkout. The runtime remains Node ESM serving the preserved Asset published export and native source ports, with40contentroutes plus404. This phase integrates actual Platform, Accrue Pro, Strand, Slate and Focus Brand Studio source. No Next.js scaffold, new backend, competing full public template engine or new UI dependency was introduced.

Actual implementation/source boundaries are in `docs/four-template/IMPLEMENTATION.md` and `SOURCE_MAP.json`; routes in `ROUTES.json`; preservation in `PRESERVATION.md`; current acceptance and limits in `VERIFICATION.md`; corrected screenshots in `VIEW_LEDGER.json`. Original source layers remain immutable under `site/` and `references/`. Private source previews are `/__four-library` and `/__four-source/<slug>/`; prior libraries remain. Public delivery adds exactly17new selected media files through a strict allowlist.

The public site uses the actual Platform hero/grid/process/product structure, Strand GLSL/geometry with bounded native lifecycle, Accrue capability/Ask/document/industry structures, Slate menu hierarchy with the retained native controller, and Focusbrand's journal grid. Native accessibility, copy, state and responsive changes are documented separately from code/asset transfer. All eight industry routes reach their new source composition. Only Home and Meridian use an atmospheric canvas; the public financial node/dense-dashboard renderers remain absent.

Bramvox502−242=260m, separate Splendrel116m/21.62%, and separate Strata55/25/20units remain unchanged. Atlas is in development; other product maturity labels remain. Ask Atlas has five prepared examples, no AI query or unrestricted input. Contact remains an unsent local draft, legal text provisional. Retained engineering tools and both external archived applications/auth/databases were not replaced or restored.

The current preview is http://127.0.0.1:3000 (`npm run dev`). Current comparisons are http://127.0.0.1:3214/four-template (`node scripts/serve-review.mjs`). `npm test`, `npm run build` and `npm run test:browser -- --phase <unique-name>` are the actual verification commands. The browser interaction wrapper now starts a fresh browser per width and retains failed child evidence. This is a minimal JavaScript project without configured ESLint or a TypeScript application compiler.

Current request limits remain those stated by the owner: no commit, push, merge, deployment, destructive reset, source overwrite, backup change or unrelated deletion. Chromium emulation and source comparisons do not establish physical-device, Safari/Firefox, native screen-reader, legal or controlled release-performance approval. Original Platform's two uncaptured icon modules and Focusbrand's uncaptured external video remain private-preview limitations, not public dependencies.

---

# Revoked historical AGENTS records — reference only

# Current authority — cinematic public transformation, 17 November 2026

**This section supersedes conflicting historical dashboard/public-graph requirements below.** The active repository is now `/workspaces/main`; it was moved from iCloud without restarting or re-extracting the project. Continue the actual Asset Framer HTML/CSS/compiled browser modules plus minimal Node server. Do not scaffold Next.js, restore the archived Sprint/Linear app, or replace the current work.

Read `docs/transformation/MASTER_DIRECTIVE.md`, `IMPLEMENTATION.md`, `SOURCE_MAP.json`, `VERIFICATION.md`, `VIEW_LEDGER.json`, and `ROUTES.json`, then PRODUCT.md, DESIGN.md and docs/GENESIS_HANDOFF.md. The latest owner request deliberately removes complicated graphs, connected node boxes, dense dashboards and technical inspectors from public marketing. Do not put those presentations back behind a public disclosure or one-click demo. Preserve useful engineering implementations in the development-only `/__engineering/` context, without linking it publicly.

## Implemented public structure and design

There are **40 content routes plus 404**. All previous routes remain, with seven additions: Intelligence Infrastructure, Vision, Principles, Design Partnerships, Private Equity, Insurance and Product Demonstrations. `lib/public-site.mjs` owns route rendering; server.mjs injects native additions into the preserved Asset homepage. Five-group premium navigation is Platform / Products / Solutions / Resources / Company plus Request a Briefing. Native disclosures support hover, click, keyboard, Escape, touch and mobile scroll locking without layout movement.

Design priority is **Augment page architecture, Ballance cinematic imagery, Asset STONEWARD identity**. Retain Host Grotesk, the existing standing-stone symbol and outlined wordmark, black/charcoal/white/silver UI, original unfiltered golden photographs, three infrastructure cards, the five-state Asset landscape accordion and source FAQ/footer behavior. Source files stay immutable. Do not use global grayscale, random colored UI, competing full Framer engines, or generic dashboard substitutes. Official blue remains a recorded identity color, not a new public UI accent. The five Crewmate tool-emblem images have an explicitly scoped monochrome treatment; this never applies to Asset photographs.

Current public implementations are cinematic-home, premium-navigation, product-journeys, product-marketing (Strata), analyst-marketing-story, editorial-pages and transformation-content. Read their source documentation before editing. Source hierarchy/CSS/JPEG/SVG reuse and authored controllers/responsive/accessibility adaptations are distinct claims. No editable React/TypeScript project was supplied in these compiled exports. Motion is finite, purposeful, cancellable and reduced-motion aware. Late-mount observers are necessary because the original Asset engine mounts after document initialization; preserve cleanup and idempotence.

## Sources and preserved engineering

All 16 named ZIPs were accessible; they contain **15 distinct exports**, **6,437 files / 473 captured HTML pages**. Both Verkas archives contain the same files. The anonymous export is Kassa. The AgentLab-labelled export has Amani metadata but hydrated AgentLab UI; document both rather than guessing. Immutable captures live in `references/simplification/`; inventory and hashes are in `docs/simplification/`. Raw ZIPs must never be publicly served. Private originals and unused alternatives remain in `/__source-library` and `/__source-15/<slug>/`, alongside all prior galleries. Owner project-use authorization does not establish a general redistribution license.

`lib/simplification-reference.mjs` now intercepts semantic JSX/createElement initializers without altering export aliases, React classes, Fragment or lazy bindings. Its prior wrapper caused the blank Ballance and AgentLab hydration failures; those were adapter bugs, not damaged archives. Read SOURCE_PREVIEW_FIX.md before touching it. Six corrected source desktop/mobile views pass.

The old graphs, source workshops, canonical instrument, calculations, roles, tasks, notes and review traces remain in `renderEngineeringPage` and `/__engineering/{atlas,hero,meridian,aegis,strata,signet,relay,nexus,ai-workforce,platform,company,methodology,solutions/<original-six>}`. They are local development teaching tools, not a production authenticated app. Existing public /app, /login and API endpoints remain absent. Both external archived applications/databases are read-only; see docs/BACKUP_LOCATION.md. Do not restore, modify or delete them.

## Product truth and verification

Atlas is the flagship in development. Meridian is a future platform in development; Aegis experimental/in development; Strata, Signet, Relay and AI Workforce future concepts; Nexus planned infrastructure. Preserve **Bramvox $502.0m − $242.0m = $260.0m**, separate **Splendrel $116.0m / 21.62%**, and separate synthetic Strata **55/25/20 units**. Never invent canonical entities, facilities, evidence or fund denominators. Contact prepares/copies/downloads an unsent local draft. Legal text remains provisional. No operational AI, financial approval, identity verification, blockchain, custody, external connector or new backend is implemented or claimed.

Run `npm test`, `npm run build`, and the current `npm run test:browser -- --phase <unique-name>`. Browser tests need a running preview. The new default covers current public views and interactions; retained engineering suites require explicit `--engineering`. Current verification includes 156 unit/HTTP checks, build, a consolidated 205 route-width screenshot ledger after documented retries, 62 public interaction checks, 105 navigation checks, and 33 + 60 retained engineering groups. These scopes overlap and must not be summed. Raw failures and exact retakes stay in VERIFICATION.md. Browser emulation is not physical-device, Safari/Firefox, screen-reader, legal or release-performance approval.

Preview: http://127.0.0.1:3000 (`npm run dev`, safely reuses this repository). Comparison: http://127.0.0.1:3214/transformation (`node scripts/serve-review.mjs`). The server stays loopback-only, GET/HEAD-only, with captured telemetry/editor/account/worker resources and form transmission excluded. No secrets, credentials or database are needed. Preserve all uncommitted work. No commit, push, merge, deploy, reset or unrelated deletion is authorized.

Final delivery records: `artifacts/transformation-20261117/{delivery-parity.json,tests-delivery-final.log,build-delivery-final.log,delivery-public/report.json,comparison-delivery.json}`. The current3000preview matches a fresh process for41/41documentstatuses/bytes and passes the62public checks. The single scoped final design scan has0primary/131type-neutraladvisories, documented in DESIGN.md; it is not a general clean audit. A stale pre-move preview caused one intermediate metadata test failure; the identified project launcher was restarted and both corrected/final156-test runs pass. Raw evidence stays retained.

---

# Historical instructions and evidence

The dated records below preserve previous milestones. Their conflicting public dashboard requirements, page counts and test results are historical, not instructions to revert the current transformation.

# STONEWARD Genesis — Asset public website

The active website runs the actual published Asset Framer HTML/CSS/compiled browser modules with a minimal Node server. It is not the archived Next.js/Sprint application. Do not scaffold Next.js or import that application.

## Current milestone — black-first interface and six-source integration, 17 November 2026

This section supersedes earlier exceptions permitting blue/green UI accents or large light dashboard trays. The public interface is predominantly black, charcoal, white and silver. `lib/monochrome-palette.mjs` and `runtime/monochrome-system.css` define the actual roles. Keep original Asset golden photographs unfiltered, Host Grotesk, all approved section geometry, current identity/navigation and canonical financial values. Never use a global grayscale filter or modify original `site/` / source-reference bytes to achieve the paint adaptation.

Actual Corelith AskDemo, retrieved Cairn workflow/profile/supporting-page source and Ovalux chart/legend/table/alert compositions now supplement existing Asset/Saro/Verity ports. Read `docs/six-template/IMPLEMENTATION.md`, `SOURCE_MAP.json`, `ROUTES.json`, and `docs/monochrome/IMPLEMENTATION.md` / `VERIFICATION.md`. The supplied Qarin ZIP is **not Cairn**; do not rename it or claim a complete Cairn project was supplied. Actual Cairn source was retrieved separately and hash-recorded in `references/cairn-public/`. Corelith/Ovalux/Qarin originals remain immutable in their own references directories. No new public template engine/library was installed.

There are **33 content routes plus 404**, including five new institutional pages: Security/Governance, Enterprise, Documentation, Resources and Integrations. Footer utility links provide access without replacing the original generated Asset footer/header. `/__six-library` adds private actual-source accounting alongside existing galleries; no private gallery is linked publicly.

Ask Atlas is five prepared explanations with basis/limitations, cancellation, local notes/reset; no model/query runs. The shared eight-stage trace is on Atlas, AI Workforce, Aegis, Relay and Signet. Approval/rejection/further-review are memory-only teaching decisions after sample-note inspection and boundary acknowledgement. Existing analyst roles remain the source of responsibilities/permissions/tasks. Ovalux views keep Bramvox and Splendrel separate, and Meridian/Aegis/Strata use existing separate synthetic product samples. No operational AI, identity, blockchain, financial approval or external connector is represented.

Company retains actual Saro Calm trays/cards/rows/SVGs with a native five-stage viewport-triggered sequence. Preserve finite transforms/opacity, mobile four-card paging, item inspection, replay, reduced-motion readability and observer/timer/animation cleanup. Corelith question reveals, bounded trace/chart feedback and native hero entrances supplement existing meaningful source motion. Do not add idle animation loops or hide information to make a composition cleaner.

Current evidence and retained failures are documented in `docs/monochrome/VERIFICATION.md`; older dated test counts below are history. Preview: http://127.0.0.1:3000; before/source/after gallery: http://127.0.0.1:3214/monochrome. Real Chromium emulation does not establish physical-device, cross-browser, screen-reader, legal or release-performance approval. Both external archived applications/databases remain read-only; no release or destructive action is authorized.

## Historical refinement — five owned exports, 16 November 2026

The owner-authorized five templates supplement the existing Asset public website. Their archives were found in `~/Desktop/aaaa`, inspected and retained byte-for-byte in `references/owned-templates/{plainrate,lumiere,lumora,dreelio,payflux}`. Actual identities,115 pages/1,675 files, all hashes, source-to-destination mapping and limitations are in `docs/owned-templates/`. Never execute or serve their launcher/service-worker files. Keep the original146 Asset files and prior Saro/Verity references immutable.

Public ports are deliberately bounded: Plainrate StudioKit range/exact-value entry inside the existing Atlas scenario; Lumière Process on Company; Lumora Security Pillars on Methodology; Dreelio SVGs on the five existing AI analyst roles; Payflux OrbitIntegrations geometry on Platform. Actual hierarchy/declarations/path/math reuse and authored DOM-controller/mobile adaptations are distinguished in `PUBLIC_SOURCE_MAP.json`. No complete competing template runtime is loaded publicly. Original engines run only under the private `/__owned/<slug>/` references; `/__owned-library` retains useful alternatives alongside the previous224-block `/__design-lab`.

New UI is black, graphite, charcoal and silver. Preserve Asset golden photography, Host Grotesk, current navigation, all pages, local teaching models and canonical financial values. The targeted Home polish adds six48px principle SVGs and five interactive methodological miniatures inside existing source wrappers; no homepage redesign is authorized. Exact-value entry must dispatch the existing Atlas range event, keeping the existing calculation as the single authority. Orbit lines describe product directions, not integrations; source provider logos/financial/security/AI claims are excluded.

Current evidence:121unit/HTTP tests and build;179public checks/145route-width views plus7corrected Platform retake checks;35integrated port groups/25views,40Home polish groups,33ecosystem groups, and corrected Platform5-width public captures pass. Full current suite consolidation and real comparisons are in `docs/owned-templates/VERIFICATION.md`; previous counts below are historical. Running preview3000, comparison3214/owned-templates. Private Plainrate has one uncaptured/blocked remote backdrop; public ports have no missing resource dependency. Do not claim physical-device, Safari/Firefox, screen-reader or release certification.

## Underlying public-website contract

The earlier **Build the Complete Website — Asset Foundation + Full Saro & Verity Source Integration** request (`docs/execution/complete-site/BUILD_COMPLETE_WEBSITE.md`) supersedes conflicting earlier design scope. Finish an institutional STONEWARD public website while preserving Asset's approved visual foundation. New supporting pages, a useful public navigation, institutional product storytelling, a local illustrative Atlas workflow, and the removal of template pricing, portraits and certification claims are authorized. This is a public-website milestone, not a backend rebuild.

- Read `docs/GENESIS_HANDOFF.md`, `docs/BACKUP_LOCATION.md`, `PRODUCT.md` and `DESIGN.md` before work. The prior baseline's verification is historical evidence; do not present it as verification of the current buildout.
- Asset remains the authority for the homepage foundation, background, Host Grotesk typography, palette, spacing language, artwork treatment and responsive behavior. Keep the current standing-stone symbol and outlined STONEWARD wordmark. Do not introduce another design direction or a full Saro/Verity layout.
- Preserve `site/` as supplied source. Branding and transport adaptations belong outside it. The current buildout adds native public-site rendering in `lib/public-site.mjs` and `runtime/public-site.{css,js}`; selected Saro/Verity source fragments live in `lib/source-components.mjs` and `runtime/source-components.css`. Record actual provenance, adaptation and limitations in the source documentation. Do not globally rename Asset substrings in identifiers, paths or SVG data.
- The public structure includes Home, Platform, Atlas, Products and eight product experiences, six industry Solutions, Company, Methodology, Insights with real educational articles, Contact, Privacy and Terms. Keep the original 404 behavior and document exact routes after implementation. Public pages must not reactivate private application/API routes.
- STONEWARD is an early-stage institutional financial technology company. Tagline: **Built to endure.** Vision: **The intelligence and operating infrastructure for global finance.** Do not invent people, offices, customers, partnerships, revenue, operating metrics, certifications or delivery commitments.
- Atlas is the flagship **in development** and the primary engineering focus. Meridian is a future institutional digital-asset intelligence platform in development. Aegis is experimental/in development; Strata, Signet and Relay are future concepts; Nexus is planned infrastructure. Product storytelling must preserve those distinctions. AI Workforce is a future capability. No live AI, blockchain, custody, execution, approval or financial-infrastructure service is authorized by this milestone.
- Public Atlas interactions are illustrative and local. Bramvox remains **$502.0m − $242.0m = $260.0m**. Splendrel remains a separate illustration at **$116.0m** and **21.62%**. Do not combine them or invent their entities, edges, facilities, fund denominators, ownership percentages, evidence excerpts or verification states. The latest brief explicitly authorizes separate synthetic workshop records for the public concepts; keep those in their own sample modules and never attach them to Bramvox/Splendrel.
- The latest milestone replaces the original NASDAQ/trading hero image only in its rendered source slot with a real native Atlas workshop. Preserve the original frame ratio7136/3840, source Hero copy/type/background/layout and the untouched source files.
- Separate sample modules are content/workshop-model.mjs, workflow-samples.mjs and product-samples.mjs. Their graph, assumptions, notes and state are teaching data, not evidence of operational products. No persistent/localStorage data or actual AI execution may be implied.
- Product experiences live in lib/*experience*.mjs and runtime/*experience*.{css,js}; industry pages use lib/industry-pages.mjs, runtime/industry-pages.* and content/industry-solutions.mjs. Public delivery explicitly allowlists only the intended sample modules. Read docs/ECOSYSTEM_SOURCE_MAP.md and the workstream reports before changing source integration.
- Replace source pricing with institutional engagement, portraits with principles, and unsupported certification/customer claims with honest methodology and product-status content. Retained source product artwork needs adjacent illustration/no-claim wording. Never present its fictional records or provider marks as STONEWARD facts.
- Editorial data lives in `content/public-content.mjs` and `content/insights.mjs`; primary-source boundaries are documented in `docs/BUILDOUT_CONTENT_SOURCES.md`. Source links are educational references, not integrations, endorsements or conformance claims.
- Contact is a local draft/copy/download workflow unless a verified destination and real delivery implementation are separately confirmed. `content/contact.json` currently records no verified email. Do not claim a draft was sent. Privacy and Terms remain provisional until checked against actual company practices and legal requirements.
- The server remains loopback-only, GET/HEAD-only, with captured account/editor/telemetry/worker resources excluded. No credential, database or environment file is required. Keep form transmission blocked, constrain inherited source transport and preserve keyboard access, reduced motion, focus visibility and usable mobile behavior.
- The previous Sprint/Linear app, authentication, backend, investigations, financial fixtures, notes/tasks, secrets and databases remain outside this project in both retained backups. Do not alter, restore or delete them. `.git` and `origin` remain; no commit, push, deploy, merge, reset or unrelated deletion.

## Source restoration and local workbench

The complete original Asset Home sequence, original Contact/Privacy bodies, source footer variants and current working navigation are integrated. The navigation keeps its authored Products enhancement in Asset's1080px/65px shell. All224 canonical Saro/Verity source blocks have isolated original/Asset-style mounts in `/__design-lab`; private references must never become a competing standalone template library. Read `docs/asset-integrity/IMPLEMENTATION.md`, `BLOCK_IMPLEMENTATION_LEDGER.json`, `SOURCE_INSPECTION_FINDINGS.md`, `DESIGN_REVIEW.md` and the latest verification/handoff before editing.

Keep `site/` and `references/saro/`, `references/verity/` read-only. Their manifests preserve original bytes. Missing public CMS/image resources were separately retrieved from actual source URLs and hash-recorded in `references/runtime-resources/MANIFEST.json`; never call them original ZIP contents. `lib/reference-site.mjs` provides confined, loopback, GET-only reference delivery. Preview storage is disposable document memory. Source component isolation, authored behavior harnesses, CSS-only adaptation and public native reconstruction are different provenance claims.

Regenerate the actual captured footer through `npm run source:footer`; don't patch its generated HTML manually. Preserve its desktop/tablet/mobile classes and correct visible label/link pairs. Keep the source Contact local form wrapper, optional role, explicit no-transmission status, safe no-JavaScript fallback and the `/contact#briefing-form` target. Home's raster wording layers must cover source counts, trades and activity labels while preserving original photo bytes/crops.

The owner's16 November refinement makes canonical Atlas instrument card/panel backgrounds black (`#0B0B0B`) instead of green. Preserve its silver selected outlines and existing blue case/exposure accents. The scoped implementation is `runtime/atlas-instrument.css`; source photography is unchanged.

## Complete website source integration —16 November2026

The public family is28content pages plus404, with six industry pages including Corporate Finance. Keep all original Asset Home sections and black canonical Atlas panels. Actual Saro Suite DOM/CSS/SVG now runs on Home/Products; actual Saro Calm runs on Company. Atlas/AI use additional Verity workflow/Saro Conversation source, and six products use Saro Journey/Spaces plus20,096unchanged characters of the Verity SVG helper. New assets load only on relevant routes; no foreign runtime/iframe or new dependency. Exact whole/partial/code-transfer levels and current public destinations are in `docs/complete-site/PUBLIC_SOURCE_REGISTRY.json` and the updated implementation ledger. All224private alternatives remain preserved.

Read `docs/COMPLETE_WEBSITE_IMPLEMENTATION.md` and `docs/COMPLETE_WEBSITE_VERIFICATION.md` before changing these ports. Generated Suite/Company source presets remain namespaced and are overridden by Host Grotesk. Six Suite artwork stages are decorative/inert; enclosing real links own navigation. Do not restore dead source tab stops, pricing, consumer payment behavior or automatic workflow approvals. Existing domain models/reducers/canonical data stay independent from source artwork.

## Verification

`npm run dev` serves or safely reuses **http://127.0.0.1:3000**. Current checks:94unit/HTTP tests and build;179public browser checks covering145route-width views;12focused Home/Products cleanup checks;29reduced-motion route views;33ecosystem journeys;11Asset-section groups;145integrated flagship selection states;120six-product source lens checks. Read the current verification for exact runs, focused retakes and limits. Screenshots: http://127.0.0.1:3214/complete-site (`node scripts/serve-review.mjs`). Historical896private block mounts are not a fresh current test run.

Actual errors and raw failed attempts are retained alongside focused retests. Source rendering needs JavaScript; Contact/Privacy provide safe readable fallbacks with no form submission. Contact delivery, legal approval, physical-device/Safari/Firefox/native-screen-reader checks, production authentication/data/AI/blockchain infrastructure and release actions remain outside this local milestone. No commit, push, deploy, merge, reset, source overwrite or unrelated deletion without authorization.
