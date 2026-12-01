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

# ⭐ START HERE — Master context (recover the whole project)

**If you are a new session and lost the conversation, read `docs/STONEWARD_MASTER_CONTEXT.md` first.** It consolidates the full development history (all Claude + Codex sessions), the current verified state, what is functioning vs. illustrative vs. planned, open problems, rejected concepts and launch requirements. Companions: `docs/CODEX_ENGINEERING_HANDOFF.md` (engineering next steps) and `docs/CHATGPT_STRATEGIC_HANDOFF.md` (strategy). These three are the recovery entry points; the dated milestone notes below are detail.

---

# Latest: final refinement pass, Claude, 20–22 November 2026

Read `docs/stoneward-final-refinement-20261120/09_FINAL_HANDOFF.md` first (then 01–08 in that folder; working notes in `docs/refinement-20261120/`). Restoration point: `~/stoneward-genesis-backups/pre-refinement-2026-11-20-104812/` (tarball + per-file hashes).

- **Products:** Nexus, Aegis, Strata, Meridian and Signet have distinct compositions (`lib/product-signatures.mjs`, `runtime/product-signatures.{css,js}`) built on the existing sample data. Atlas has an investigation file (`lib/atlas-investigation.mjs`) in place of the repeated Axon counting scene; `#reconciliation` is preserved.
- **Home:** two redundant marketing sections retired (their links moved into the closing panel; `#reviews` and `#pricing` remain as anchors); spacing corrected.
- **Images:** responsive renditions via `lib/refinement-media.mjs` (`/media/r/`, generated by `scripts/build-refinement-media.py`); `withResponsiveImages()` adds `srcset` centrally. The scales photo is retired; `c72af580` appears once.
- **Motion:** `runtime/source-springs.css` is generated from Framer's own spring solver; the Relay reveal follows Ordina's compiled text effect.
- **Do not** add `/media/r/` paths outside the allowlist; `runtime/branding.js` must keep `media/r` in its authored-alt allowlist.
- `content/` and `site/` are byte-identical to the restoration point. No commit, push or deploy has been performed or authorized.
- **Open issue:** a Chromium renderer crash after the Atlas case switch, seen only in the 390 px phone-emulation browser suite. Read `07_VERIFICATION.md` before changing `runtime/atlas-investigation.js`.

---

# Previous: visual/imagery/motion pass, Claude, 19 November 2026

Read `docs/stoneward-visual-motion-20261119/FINAL_HANDOFF.md`. Changes:
- Alt text is no longer erased (`runtime/branding.js`).
- 2048 px originals with responsive `srcset` (`responsiveAttrs()` in `lib/marketing-assets.mjs`).
- Stock people and heavy PNGs were replaced on Solutions and Signet (`lib/library-media.mjs`, 11 derivatives).
- The four-step workflow gained evidence and progress per stage.
- Motion lab and image atlas are in the docs folder.

Final checks: 230/230 unit, build, 207/207 + 72/72, atmosphere 24/24. Restoration point: `~/stoneward-genesis-backups/pre-visual-motion-2026-11-19-184852/`.

---

# Latest continuation: Claude, 19 November 2026 (two milestones)

Read `docs/27-framer-library-20261119/12_FINAL_HANDOFF.md` first, then `docs/new-framer-20261119/FINAL_HANDOFF.md`.

- **Ten-source batch:** Orchid basis check with CSV export on Atlas/Home; Pixkit closing panels; Relay exception story; Home legibility; tap targets. Salix is a duplicate.
- **27-archive library:** 26/27 archives were already imported, and 25 distinct sources were researched live. AI Workforce now has an illustrative analyst workspace (Crewmate/AVRA-informed, authored data only, local on-the-record log). Five optimised Verkas/Focusbrand photographs are served via `lib/library-media.mjs`.
- **Final checks:** 221/221 unit, build, 207/207 + 72/72 browser, atmosphere 24/24, header overlaps 0, no text under 11 px on the checked routes.
- **Caution:** the `test:browser` wrapper exits 0 even when checks fail. Read the reports' `failed` counts.
- **Restoration points:** `~/stoneward-genesis-backups/pre-ten-framer-2026-11-19-143314/` and `pre-27-library-2026-11-19-153407/`.
- No commit, push or deploy was performed or authorized.

---

# Latest continuation — Claude, 19 November 2026

Read `docs/claude-handoff/REPORT_20261119.md` first. The homepage atmosphere is now continuous, denser and restored correctly after back/forward-cache navigation. It has a 32 px "Pause background motion" control that keeps its accessible name and reports state with aria-pressed; a pause lasts for the visit (sessionStorage); reduced motion gets a still frame. The source GLSL is unchanged. Metallic cube/hardware renders are retired from all public routes in favour of unchanged Augment photography, and a test enforces this. `.sw-source-section{z-index:0}` stops Home sections painting over the fixed header. Checks: 195/195 unit, build, 207/207 + 72/72 public browser suite, `scripts/verify-atmosphere.mjs` 24/24, `scripts/verify-header-stacking.mjs` 0 overlaps. Open visual items and soft-launch blockers are in the report. No commit/push/deploy was performed or authorized.

---

# Latest milestone — five new source integrations, 18 November 2026

The current request is `docs/five-new/OWNER_DIRECTIVE.md`: Lateral, Axon.dev, Vectura, AlphaOS and Labrina. Work remains in `/workspaces/main`, using the existing Asset/Node ESM application. The owner’s earlier AGENTS instructions remain revoked; historical records below do not restore them or grant release permission.

Implementation is complete at the scope in `docs/five-new/FINAL_REPORT.md`. Exact original/native boundaries, source hashes, all routes, verification and screenshots are in that folder. Twelve content routes improve directly; all 40 content routes plus 404 remain. No new dependencies, donor runtime, font, backend, external AI service or receiving mailbox was added. Existing hero/identity, golden Asset photos, navigation controller, financial models and archived applications/databases remain.

Current review: http://127.0.0.1:3000/ and http://127.0.0.1:3214/five-new. Start with `npm run dev` and `node scripts/serve-review.mjs`. The actual checks pass 187 unit/HTTP tests, build, 207 capture/link checks, 72 public interaction checks, retained 33/60 groups and the separately scoped component/lifecycle checks. Final ledger: 205 unique views/410 PNGs. Do not sum overlapping scopes. Raw failed attempts and limits remain in `docs/five-new/VERIFICATION.md`.

Contact is an unsent local draft. Legal text is provisional. Atlas and future products retain honest status labels. No commit, push, merge, deployment, reset, source overwrite, backup modification or unrelated deletion occurred. Physical-device/other-browser/assistive-technology/legal/performance approval is not established.

---

Final milestone report and delivery evidence: `docs/four-template/FINAL_REPORT.md` and `artifacts/four-template-20261117/delivery-smoke.json`.

# Current continuation record — five supplied source integrations

18 November 2026. The owner revoked the previously supplied AGENTS.md instructions. Older records below remain history; the current owner request is `docs/four-template/OWNER_DIRECTIVE.md`, plus the later Platform ZIP/continuation message. The active repository is `/workspaces/main`, using the existing Asset/Node architecture, not Next.js.

Actual source integration, routes, preservation, current tests and screenshots are documented in `docs/four-template/{IMPLEMENTATION.md,SOURCE_MAP.json,ROUTES.json,PRESERVATION.md,VERIFICATION.md,VIEW_LEDGER.json}`. Platform, Accrue, Strand and Focusbrand plus supplied Slate are all accounted for:2,089immutablefiles/177capturedHTMLpages. Source original engines stay private; selected public ports add17exactmediafiles and native scoped code.

Main integration files remain server.mjs, lib/compiled-port.mjs, product-journeys.mjs, editorial-pages.mjs and transformation-content.mjs. New presentation modules are platform-marketing, accrue-marketing, strand-atmosphere, strand-marketing and focusbrand-editorial. The five-group menu uses actual Slate hierarchy/CSS while retaining premium-navigation.js. The new homepage replaces the complete delivered Asset Hero call in memory; Asset originals, golden landscape cards and original accordion remain unchanged.

Important verified integration fixes: root pathname normalization loads Home's selected assets; captured image height attributes must be released for responsive ratios; the hero context stays below Asset's sticky-header ancestor; shading sits inside the atmosphere beneath its button; stable #product-story anchors clear the72pxheader; industry dispatch precedes generic editorial routing so Insurance and Private Equity receive the selected source story. These defects have real before/after evidence; do not silently restore the old arrangements.

Strand source shader/geometry is bounded by point count, DPR,30fps and12-second cycles, with pause/replay/offscreen/reduced-motion/context-loss/poster handling. Ask Atlas is five prepared fictional aggregate explanations, never a live model. Bramvox502−242=260m and separateSplendrel116m/21.62% remain exact; Strata55/25/20is separate synthetic teaching data. Existing domain models, private engineering tools and external archived auth/databases remain intact. Contact is unsent/local; legal provisional.

The current preview is http://127.0.0.1:3000; comparisons http://127.0.0.1:3214/four-template. Commands: npm run dev, npm test, npm run build, npm run test:browser with a unique phase. Complete results and raw failure/retake history are in VERIFICATION.md, not inferred from older counts. Private Platform icon/Focusvideo capture omissions are not public dependencies. No commit/push/deploy/reset/backup modification was performed or authorized.

---

# Historical continuation records — superseded scope and counts

# Current handoff — cinematic public transformation, 17 November 2026

Continue in `/workspaces/main`. Read the first current-authority section of AGENTS.md, then `docs/transformation/{MASTER_DIRECTIVE.md,IMPLEMENTATION.md,SOURCE_MAP.json,VERIFICATION.md,VIEW_LEDGER.json,ROUTES.json}`, PRODUCT.md, DESIGN.md and docs/GENESIS_HANDOFF.md. No Next.js scaffold, backend restoration or new template engine is needed.

The public website has **40 content routes plus 404**. The owner's latest directive replaces technical dashboards/connected node-box graphs with image-led institutional storytelling. Actual Augment layout declarations, Ballance photographs/crops and Asset identity/golden cards/accordion are combined in the existing Node/compiled-Asset implementation. Eight product pages, eight industry pages, company/platform/editorial/legal pages and five-group premium navigation are implemented. Source versus native adaptation is explicitly recorded; do not claim editable React source or complete foreign-engine reuse.

Main integration files: `server.mjs`, `lib/public-site.mjs`; new surfaces: `lib/{cinematic-home,premium-navigation,product-journeys,product-marketing,analyst-marketing-story,editorial-pages,transformation-content,marketing-assets}.mjs` and scoped runtime files. The source homepage mounts late: preserve idempotent observers, focus behavior, finite animation cleanup and reduced motion. Signet needs its explicit mobile photo stretch rule. Strata's original overlapping Fuse cards use exposed 44px native heading controls; do not make obscured card centers the only hit targets.

Complex engineering tools are retained separately at `/__engineering/` (not linked publicly). Their domain models, exact financial values, notes/tasks/review reducers remain intact. Bramvox is502−242=260m; Splendrel is separate116m/21.62%; Strata is a separate55/25/20-unit synthetic sample. Five content/model modules have before/after hash evidence. External archived apps/auth/databases remain read-only and outside this site. Contact is unsent/local and legal copy provisional. Product maturity disclosures must stay truthful.

All16 archives remain accounted for as15distinct sources/6,437files/473HTMLpages. Private originals are under references/simplification and `/__source-15/`; `/__source-library` retains unused useful alternatives. Never expose raw ZIPs or alter original source bytes. Qarin is not Cairn; Cairn was retrieved separately in the previous phase. AgentLab-labelled export has Amani metadata and AgentLab hydrated UI. The private reference adapter's old export-alias wrapping bug is fixed; see SOURCE_PREVIEW_FIX.md for semantic tests and six corrected source captures.

Current checks:156unit/HTTP and build;205unique public route-width captures consolidated after documented retries;62public interaction checks;105navigation checks;33+60retained engineering groups. Counts overlap. Exact reports, real failures, corrected screenshots and limitations are in VERIFICATION.md. Chromium emulation does not establish other-browser/device/accessibility/legal/performance release approval. No commit/push/deploy/reset occurred or is authorized.

Open http://127.0.0.1:3000 or run `npm run dev`. Real comparisons: http://127.0.0.1:3214/transformation (`node scripts/serve-review.mjs`). Run `npm test`, `npm run build`, `npm run test:browser -- --phase <unique-name>`; legacy engineering browser suites require `--engineering` explicitly. Do not reinstate removed public graphs from older historical instructions below.

Final delivery records: `artifacts/transformation-20261117/{delivery-parity.json,tests-delivery-final.log,build-delivery-final.log,delivery-public/report.json,comparison-delivery.json}`. The current3000preview matches a fresh process for41/41documentstatuses/bytes and passes the62public checks. The single scoped final design scan has0primary/131type-neutraladvisories, documented in DESIGN.md; it is not a general clean audit. A stale pre-move preview caused one intermediate metadata test failure; the identified project launcher was restarted and both corrected/final156-test runs pass. Raw evidence stays retained.

---

# Historical handoffs

The dated records below are retained history; conflicting public graph requirements and counts no longer govern this build.

# Current handoff — monochrome and six-source completion

Read the authoritative 17 November section of AGENTS.md first. Continue the existing Asset/Node public site. New work and exact source-versus-native boundaries: `docs/six-template/IMPLEMENTATION.md`, `SOURCE_MAP.json`, `ROUTES.json`. Current paint/motion decisions, actual test results and limits: `docs/monochrome/IMPLEMENTATION.md` and `VERIFICATION.md`.

## Current milestone — black-first interface and six-source integration, 17 November 2026

This section supersedes earlier exceptions permitting blue/green UI accents or large light dashboard trays. The public interface is predominantly black, charcoal, white and silver. `lib/monochrome-palette.mjs` and `runtime/monochrome-system.css` define the actual roles. Keep original Asset golden photographs unfiltered, Host Grotesk, all approved section geometry, current identity/navigation and canonical financial values. Never use a global grayscale filter or modify original `site/` / source-reference bytes to achieve the paint adaptation.

Actual Corelith AskDemo, retrieved Cairn workflow/profile/supporting-page source and Ovalux chart/legend/table/alert compositions now supplement existing Asset/Saro/Verity ports. Read `docs/six-template/IMPLEMENTATION.md`, `SOURCE_MAP.json`, `ROUTES.json`, and `docs/monochrome/IMPLEMENTATION.md` / `VERIFICATION.md`. The supplied Qarin ZIP is **not Cairn**; do not rename it or claim a complete Cairn project was supplied. Actual Cairn source was retrieved separately and hash-recorded in `references/cairn-public/`. Corelith/Ovalux/Qarin originals remain immutable in their own references directories. No new public template engine/library was installed.

There are **33 content routes plus 404**, including five new institutional pages: Security/Governance, Enterprise, Documentation, Resources and Integrations. Footer utility links provide access without replacing the original generated Asset footer/header. `/__six-library` adds private actual-source accounting alongside existing galleries; no private gallery is linked publicly.

Ask Atlas is five prepared explanations with basis/limitations, cancellation, local notes/reset; no model/query runs. The shared eight-stage trace is on Atlas, AI Workforce, Aegis, Relay and Signet. Approval/rejection/further-review are memory-only teaching decisions after sample-note inspection and boundary acknowledgement. Existing analyst roles remain the source of responsibilities/permissions/tasks. Ovalux views keep Bramvox and Splendrel separate, and Meridian/Aegis/Strata use existing separate synthetic product samples. No operational AI, identity, blockchain, financial approval or external connector is represented.

Company retains actual Saro Calm trays/cards/rows/SVGs with a native five-stage viewport-triggered sequence. Preserve finite transforms/opacity, mobile four-card paging, item inspection, replay, reduced-motion readability and observer/timer/animation cleanup. Corelith question reveals, bounded trace/chart feedback and native hero entrances supplement existing meaningful source motion. Do not add idle animation loops or hide information to make a composition cleaner.

Current evidence and retained failures are documented in `docs/monochrome/VERIFICATION.md`; older dated test counts below are history. Preview: http://127.0.0.1:3000; before/source/after gallery: http://127.0.0.1:3214/monochrome. Real Chromium emulation does not establish physical-device, cross-browser, screen-reader, legal or release-performance approval. Both external archived applications/databases remain read-only; no release or destructive action is authorized.

---

## Historical handoff records

# Latest handoff — owned source ports and Home polish

16 November2026. Continue the existing minimal Node/Asset website. Read AGENTS.md, PRODUCT.md, DESIGN.md and docs/GENESIS_HANDOFF.md, then `docs/owned-templates/IMPLEMENTATION.md`, `PUBLIC_SOURCE_MAP.json`, `VERIFICATION.md` and `FINISH_REVIEW.md`. Five CRC-valid owner-authorized exports are retained in references/owned-templates. Their actual identities are Plainrate, Lumière, Lumora, Dreelio and Payflux, with115captured pages/1,675files. Public code uses bounded source ports, not five added page engines.

New ports: owned-scenario-control (Atlas existing model), owned-company-process (Company), owned-governance (Methodology), owned-workforce-icons (existing five analyst roles), owned-platform-orbit (Platform). The homepage’s six SVG principle links and five interactive methodology miniatures are targeted refinements inside the original source section geometry. New surfaces are monochrome; retain all golden photos, other source compositions and existing behavior. Do not collapse the distinction between actual source reuse and authored native adaptation.

Current main preview http://127.0.0.1:3000; real before/source/after gallery http://127.0.0.1:3214/owned-templates; unused useful components/original pages http://127.0.0.1:3000/__owned-library. Existing224source alternatives remain in /__design-lab. Preserve immutable source manifests, private source transport restrictions and both external archived application/database copies. No commit/push/deployment/reset is authorized.

All121unit/HTTP tests and build pass;179public checks cover145route-width views, with7corrected Platform retake checks.35integrated port groups,40Home polish groups,33ecosystem groups and corrected5-width Platform captures pass; consult verification for full current consolidation and retained failures. Plainrate’s original private preview references one uncaptured remote Unsplash backdrop; public ports have no such dependency. No live model, service delivery, institution approval or new backend was added. Contact remains unsent/local, legal provisional and financial cases separate.

---

# Current handoff — Complete public website,16 November2026

The latest owner request is `docs/execution/complete-site/BUILD_COMPLETE_WEBSITE.md`. Current implementation/source maps/routes are in `docs/COMPLETE_WEBSITE_IMPLEMENTATION.md`; actual results/limits are in `docs/COMPLETE_WEBSITE_VERIFICATION.md`. Continue the existing Asset/Node runtime. There are28content pages plus404, six industries and eight distinct local product experiences. Corporate Finance and meaningful new public Saro/Verity ports are integrated. Preserve all original Asset sections, golden imagery, current identity, Host Grotesk and black canonical Atlas boxes. All224private source alternatives remain.

Current checks:94unit/HTTP, build,179public checks/145views,12focused retake checks,29reduced-motion views,33ecosystem groups,11Asset-section groups,145integrated flagship selection states and120product-source lens checks. Current screenshot review: http://127.0.0.1:3214/complete-site. Exact partial/whole/code reuse is in `docs/complete-site/PUBLIC_SOURCE_REGISTRY.json`; native financial models/controllers are never called copied source algorithms. Contact remains unsent/local, legal provisional and products honestly in development/concept status. No commit/push/merge/deploy/reset/backup modification.

Older dated checkpoints below remain history; their counts do not describe the current phase.

---

# Current handoff — Master Asset restoration and supplemental block library

Latest owner refinement,16 November2026: canonical Atlas instrument green boxes/panels are now black, with silver selection outlines. See `runtime/atlas-instrument.css`, DESIGN.md and the latest GENESIS_HANDOFF entry. Preserve existing blue accents and all source photography.

Read AGENTS.md, PRODUCT.md, DESIGN.md and docs/GENESIS_HANDOFF.md first. The authoritative new request is preserved at docs/execution/asset-all-blocks/STONEWARD_ASSET_ALL_BLOCKS_20P.md. Continue the existing minimal Node/Asset application; do not scaffold Next.js or restore the archived Sprint application.

The source Asset Home sequence, Contact/Privacy bodies and responsive source footer are restored. All224 canonical Saro/Verity blocks have original and scoped Asset-style local previews in `/__design-lab`. Source-copy manifests, complete inventory, implementation ledger, actual tests and known limits are in docs/asset-integrity. Read IMPLEMENTATION.md and VERIFICATION.md before making a completion claim. Current checks:78 unit/HTTP, build,140 public route-width views,33 public interaction groups,31 ecosystem groups,11 source-section groups,28 reduced-motion views,896 private mount views and8 workbench groups. The actual screenshot gallery is http://127.0.0.1:3214/all-blocks. Private whole-block mounts and publicly deployed source fragments are distinct ledger states.

Preserve original source/archives, all current uncommitted work, immutable canonical case summaries, local-only draft behavior and external archived application/database copies. No commit, push, merge, deployment or destructive operation is authorized. Source references are private project tooling, not a redistributable template/component product. Older checkpoints below are retained as history; their counts do not describe the current milestone.

---

# Claude Code

Read `AGENTS.md`, `PRODUCT.md`, `DESIGN.md`, `docs/GENESIS_HANDOFF.md` and `docs/BACKUP_LOCATION.md` before changing files. The active project is the actual Asset Framer export with a minimal Node runtime. The Next.js/Sprint/Linear app, auth, backend, private records and uncommitted prior work are retained outside this working tree; do not restore or alter either backup.

The latest authorized milestone is the **complete institutional product ecosystem**. It expands the earlier four-route/copy-only scope with institutional navigation, supporting pages, sourced educational articles, a local illustrative Atlas investigation and honest institutional contact. Asset remains the visual foundation: current background, palette, Host Grotesk, standing-stone symbol, outlined wordmark and responsive language. Saro/Verity contributions are contained source fragments and documented behaviors, not replacement page designs.

Keep `site/` supplied bytes intact. Public-site adapters belong in `lib/` and `runtime/`; editorial content is in `content/`. See `docs/BUILDOUT_CONTENT_SOURCES.md` and source-fragment provenance documentation. Template prices, portraits and unsupported customer/certification claims are being replaced by institutional engagement, principles and methodology under the owner's explicit authorization.

Atlas is in development. Bramvox's $502.0m − $242.0m = $260.0m and Splendrel's separate $116.0m/21.62% illustration must remain distinct. No invented supporting records, real financial feeds, operational AI or blockchain integrations. Preserve product maturity labels throughout the platform family.

Contact drafts stay local unless a real verified communication route is implemented; do not report delivery. Privacy/Terms are provisional. The Node server binds loopback, serves GET/HEAD, excludes captured services and needs no database, credentials or environment file.

The current ecosystem is locally verified with build, 49 unit/HTTP tests, 174 public browser checks covering 140 views, and 31 additional journey groups. There are 27 content pages plus 404. Read docs/ECOSYSTEM_VERIFICATION.md and the latest handoff for raw outcomes and limits. Older milestone results are historical. No commit, push, deployment, merge, reset or unrelated deletion.


Latest checkpoint: Complete Institutional Product Ecosystem, completed locally15 November 2026. Read docs/ECOSYSTEM_IMPLEMENTATION.md, ECOSYSTEM_SOURCE_MAP.md, ECOSYSTEM_VERIFICATION.md and ECOSYSTEM_FINISH_REVIEW.md. There are 27 content pages plus 404; eight substantial public concepts, five industries and an interactive Atlas hero.49 unit/HTTP tests/build pass,174 public checks cover 140 views, and 31 additional journey groups pass. The sole material visual finding—Products unavailable900–1199—was corrected and scored resolved by the independent reviewer. Older24/144/21-page records above are historical.

The latest brief authorizes NEW synthetic teaching datasets separate from the immutable canonical aggregates. They are not fabricated supporting records for Bramvox/Splendrel. Preserve those boundaries and explicit local/prewritten/memory-only status. Original Asset code/assets and archived backend/database hashes remain intact. No auth/backend restore or operational financial/AI/chain service is authorized. Keep the corrected tablet dropdown, quote-safe compiled HTML adapter and source-frame hero proportion. No release actions without authorization.
