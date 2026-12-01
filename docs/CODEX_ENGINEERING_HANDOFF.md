# Current status — 1 December 2026 (Claude, Codespace)

Read the cloud header in `CLAUDE.md`/`AGENTS.md` first. Commits and pushes to `origin/main` are authorized; deployment is not. The four checks the 29 Nov product-integration handoff left pending were completed on 1 Dec. Results and fixes: [verification/BASELINE_20261201.md](verification/BASELINE_20261201.md).

- **Delivered after `5d80c43`:** cloud baseline (`npm test` now starts its own website server), Atlas reporting-date history (`runs/:run/history`), the shared Nexus core (`nexus/ontology.mjs`) and a read-only Atlas projection (`runs/:run/nexus`).
- **Complete authenticated Atlas browser matrix:** 60/60 checks, 120 views, Chromium + WebKit. Firefox is not installed. It previously stopped on three test-harness defects; none was an app bug.
- **Public bug fixed:** the Framer runtime cancelled cross-page `#` links (Home's "See Atlas in detail" went nowhere). `runtime/public-site.js` now lets cross-page anchors navigate; same-page smooth scroll is unchanged.
- **Atlas UI fixes:** text below 11px raised to 0.75rem (11.25px); command-table record checkboxes enlarged to 24px.
- **Public checks:** 20/20 Home/Atlas preview views and 72/72 interactions. The mobile crash repeats ran 5/5 clean (15/15 each, 0 renderer crashes). Fresh export `fac38a0cc68205c5238cb830` passes 70/70 privacy and delivery checks.
- **Added later on 1 Dec:**
  - The Investigation command screen now shows **Reporting-date history** and **Nexus relationships** (with an as-of rebuild). Both load on request.
  - Nexus `identity-decision` edges hold human entity decisions.
  - Each original file is now hashed once per request when verifying a saved task's sources: about 2× faster at 2,000 rows.
  - Atlas browser matrix 62/62; Atlas tests 144/144; public tests 273/273.
- **Owner decisions:** GitHub `main` is complete; nothing is pending on the Mac. The contact form and legal copy stay on hold, and the owner will handle the contact form.
- **Next:** a committed-versus-outstanding exposure measure (Nexus commitment concept), a domain-reviewed private-credit corpus, and analyst acceptance.

---

# Current continuation — 29 November 2026

Read [the current integration directive](product-integration/OWNER_DIRECTIVE.md) and [implementation](product-integration/IMPLEMENTATION.md) before older handoff records. Active checkout: `/workspaces/main`. Phase II was pushed as1ce6fa7; the new milestone explicitly prohibits commit/push/reset/deployment. Current work adds source-grounded task findings, additive bundle evidence closure and curated real-product public proof from a separate authored fixture. Preserve the original4110workspace and all canonical/source libraries. Tests and captures are still being consolidated; do not reuse historical counts as current outcomes.

---

# Current release authorization — 29 November 2026

The owner explicitly confirmed **“Also commit and push to GitHub.”** This authorizes committing the current Phase II source/documentation delivery and pushing to the existing `origin/main`, superseding earlier no-push statements for this milestone. Deployment remains unauthorized. [Release scope and verification](atlas-phase2/RELEASE.md) record exclusions and actual checks; use Git history and the remote branch to establish delivery completion. Preserve all private state and unrelated work.

---

# Current handoff — Atlas Phase II, 28 November 2026

Continue from the completed coherent slice in [atlas-phase2/IMPLEMENTATION.md](atlas-phase2/IMPLEMENTATION.md) and its [owner directive](atlas-phase2/OWNER_DIRECTIVE.md), inside `/workspaces/main`. The previous authorized push is commit `4f564b1`; this phase remains uncommitted and unpushed. No deployment is authorized. Preserve public source, private workspaces, archived applications and all existing changes.

Atlas now has twelve real authenticated sections, including Investigation command, plus current-authorized search, cited findings, personal saved views, exact grouping/concentration, source-version comparison, persisted deterministic analyst jobs, source-identity review, separate scenarios and verified bundles. Six additive append-only history tables preserve these services. The unchanged original four-claim workspace is running on 4110; private credentials remain in its original 0600 operator file. Use 4111 for a safe fresh demonstration: `ATLAS_PORT=4111 npm run atlas:demo:app`. [Full guide](ATLAS_DESIGN_PARTNER_DEMO.md).

Final evidence: 122/122 Atlas tests, 258/258 public tests/build, 13 authored financial cases, 40 browser checks / 120 views / 153 PNGs in Chromium+WebKit. [Security/recovery](ATLAS_SECURITY_MODEL.md), [evaluation](ATLAS_EVALUATION_REPORT.md), [exact file manifest](atlas-phase2/MODIFIED_FILES.json), [current architecture](ATLAS_TECHNICAL_ARCHITECTURE.md), [next work](STONEWARD_ENGINEERING_ROADMAP.md). Firefox/physical-device/assistive-technology/production approval remains unverified. Local HTTP and private plaintext state are synthetic-only. Narrow future work is a domain-reviewed private-credit corpus, analyst acceptance and windowed large-table performance before broader financial types or an independently authorized external provider. Do not represent architecture contracts as connected services.

---

# STONEWARD engineering handoff —28 November 2026

The requested authenticated local Atlas application is implemented. Read `ATLAS_APPLICATION_COMPLETION.md`, `atlas-application/OWNER_DIRECTIVE.md` and `../atlas/README.md`. Continue in **`/workspaces/main`**, never the iCloud duplicate.

The owner explicitly authorized **commit and push** to the existing origin in the later message “keep going push also”. Deployment remains unauthorized. Historical zero-commit/no-push entries describe prior milestones; inspect current Git/remote state. Do not reset, force push, overwrite remote history, modify external backups or delete unrelated work.

## Run

- Public development: `npm run dev` →3000.
- Verified public static candidate: `npm run preview:static -- --dir dist/public-2026-11-28T02-54-30-982Z --port 3293`.
- Browser-ready synthetic Atlas: `npm run atlas:demo:app` →4110/login. The currently running private workspace is `atlas/.local/app-demo-bef2d883-ea92-4ac3-ac75-392fb546014e/`; random credentials live only in its 0600`operator.json`. Four actual CSV claims await explicit review.
- Existing operator workspace: stop its service, interactive `npm run atlas:provision`, then `npm run atlas:dev` →4100. RequiresNode 26+, `npm ci --prefix atlas --ignore-scripts`. Workspace locks prevent concurrent server/provision/backup. No stale-lock removal is automatic.
- Real API walkthrough: `npm run atlas:demo`; expected independent synthetic 170,000−60,000=110,000 USD.
- Cold backup: `npm run atlas:backup -- create --source <closed-workspace> --out <new-private-dir>`; verify/restore commands in `ATLAS_BACKUP_RECOVERY.md`.

## Architecture and actual coverage

Public Asset/Node remains 40 content routes+404 with unchanged original source/content/financial figures. Only the native product-journey clip animation controller changed: a temporary scoped paint hint preserves original visuals/timing and avoids the observed Blink crash. Static export release`349654828ed6673498a79b60` remains public-only; application code, credentials, SQLite, source archives and artifacts are excluded.

Atlas is separate NodeESM, pinned BetterAuth/Zod/csv-parse/pdfjs dependencies, identity/domain SQLite and private state. `atlas/src/web.mjs` serves only explicitly allowlisted UI assets; real provider sessions guard `/app/*`. `atlas/ui/` implements login and 11 connected sections. Existing domain/services retain server authority. Added persistent question context, exact-version source pagination/attachment downloads, scoped activity, immutable hash-bound analytical result reviews, deterministic analyst queues and cold backup/recovery. No frontend private-data localStorage or external model exists.

Current checks: **258 public tests**, build, **61 Atlas tests**, **20 real browser workflow checks** and **110 section/engine/width views with 125 PNGs**. Chromium 158/WebKit 27.2 at 1440/1024/768/390/375; Firefox launch unavailable. Independent security review:17 HTTP and 9 browserassertion records including delayed real-response scope races. Captured screenshot-only WebKit driver CSP warnings are identified by exact`body {}` injection and recorded; CSP is not bypassed. One planned 422 review gate is separately recorded.

P1 locally mitigated: fivefresh 390 runs 15/15 each; full public interactions 72/72; cross-engine lifecycle 34/34. PhysicalAndroid, actual bfcache restoration and universal engine-fix claims remain unverified. Updated investigation: `ATLAS_MOBILE_CRASH_INVESTIGATION.md`.

Latest evidence: `artifacts/atlas-application-20261127/`, final aggregate`FINAL_VERIFICATION.json`; screenshots`browser-complete/`; original/failed reports retained. Source checkpoint 694 members was reopened/verified before edits. Current phase modified/new source list: `atlas-application/MODIFIED_FILES.json`. All public content and originalAsset files remain unchanged by hash.

## Where to continue

The visual application milestone is complete at local synthetic scope. Next: domain-reviewed private-credit acceptance corpus and analyst usability validation. Before real confidential data, establish hosted identity/origin/TLS, encryption/keys, recovery/retention/deletion, parser isolation, operating controls and independent security/legal review. LocalHTTP cookies are not Secure or port-isolated, SQLite/backups are plaintext, hash/trigger integrity is not external tamper protection, and independent four-eyes approval is not implemented.

OCR/XLSX, automaticPDFfinancial extraction, FX/netting, provider-connected AI, livefeeds, autonomousfinance and the broader ecosystem are future work. Keep public marketing honest and separate. Contact remains an unsent draft; legal/image-rights/SEO/hosting approval is outstanding. Do not expand scope or make production claims because local tests pass.
