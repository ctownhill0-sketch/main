# Atlas authenticated application — completion report

**28 November 2026.** The local authenticated application requested in `atlas-application/OWNER_DIRECTIVE.md` is implemented in the existing Desktop repository. It runs separately from the unchanged public marketing website. The owner's later message, “keep going push also”, authorizes committing and pushing this delivery to the configured existing GitHub repository; it does not authorize deployment.

## Open and operate

**Browser-ready synthetic workspace:** http://127.0.0.1:4110/login

The running demonstration uses `atlas/.local/app-demo-bef2d883-ea92-4ac3-ac75-392fb546014e/`. Its random credentials are in that directory's owner-only `operator.json`; they are not printed, committed, or served over HTTP. Open that private file locally to sign in. Four actual synthetic CSV claims are imported and remain **unverified** until the user reviews them. No automatic acceptance or fabricated financial result is displayed.

To create a fresh browser-ready demonstration:

```sh
cd /workspaces/main
npm ci --prefix atlas --ignore-scripts
npm run atlas:demo:app
```

Requires Node 26+. The command uses 4110 by default, creates a new private workspace, prints its credential-file path and keeps the service running. If the demonstration is already listening, use its URL instead of starting another instance. Each new invocation preserves prior workspaces. It refuses an occupied port rather than stopping another process.

For a continuing operator-created workspace, first stop that workspace's service, run interactive `npm run atlas:provision`, then `npm run atlas:dev`. Default API/application port 4100; `ATLAS_LOCAL_DIR` and `ATLAS_PORT` select another workspace/origin. The shared cold-workspace lock deliberately prevents provisioning/backup while the same service owns its stores. There is no public account creation or password-recovery service.

## Implemented application sections

| Section | Actual functioning content and actions |
| --- | --- |
| Overview | Current investigation question/scope, source/review counts, saved result, real deterministic analyst-workflow lenses. |
| Investigations | Create and reopen persistent investigations with explicit holder, currency, as-of date and financial question. |
| Documents | Actual PDF/CSV imports, bounded validation, restricted access, versions/hash/parser metadata, paginated exact-version text inspection, original attachment download. |
| Entities | Supplied borrower/lender identifiers, observed roles, missing legal names and actual source evidence. No claimed legal-identity verification. |
| Obligations | Explicitly reviewed economic obligations and holder-position identities/participations; inspect source basis. |
| Exposure | Real server calculation, represented principal/duplicate exclusions/counted-once measure, exact decimal labels, meaningful chart and inspectable counting trace/history. |
| Evidence | Actual source passages, local text search, source/hash inspection and manually proposed quoted facts. The initial 200-passage window is explicitly disclosed; Documents exposes complete paginated source versions. |
| Review queue | Source search/state filtering, explicit accept/reject/missing/conflicting decisions, obligation/position IDs, cited numeric/date corrections, amendments and decision history. |
| Reports | Actual immutable JSON export/replay and human analytical assessments tied to the exact result hash; stale-input acceptance blocked. This is not financial approval. |
| Activity history | Persistent scoped audit actions, actors, resources and timestamps; the latest 200-event window is disclosed. |
| Settings | Actual current identity/organization/role/session/security boundaries, authorized grants to existing members and real sign-out. No fake settings toggles. |

All eleven sections use the functioning server; no fake successful requests or client-authoritative calculations were added. Original public Atlas/Bramvox/Splendrel illustrations remain unchanged. New synthetic acceptance is separate: **USD 170,000−60,000=110,000**, plus a separate ordinary-PDF investigation producing **USD 12,500** after a human-proposed actual quote and explicit review.

## Actual verification

| Scope | Executed result |
| --- | --- |
| Existing website tests | **258/258** pass; `artifacts/atlas-application-20261127/public-final-tests.log` |
| Public build | **Pass** —41 documents/18 original+served modules plus native syntax checks; `public-final-build.log` |
| Atlas backend/domain/auth/ingestion/recovery tests | **61/61** pass,0 skips; `atlas-final-tests.log` |
| Real authenticated browser workflows | **20 checks pass** across Chromium 158 and WebKit 27.2; CSV and PDF import/proposal/review/calculation, source dialog/keyboard, export/replay, analytical assessment, persistence/reload, responsive navigation and logout |
| Responsive application matrix | **110 section/engine/width views**, all 11 sections in both engines at 1440/1024/768/390/375; **125 actual PNGs** including login and critical workflow states; no document overflow/broken images or unexpected browser errors |
| Independent security review | **17/17 real HTTP** checks and **9/9 browser assertion records**, including delayed real responses across case changes and logout; `review/security-review.json` |
| Dependency audit | **0 known vulnerabilities** reported for installed Atlas dependencies; `dependency-audit.json`. This is a point-in-time audit, not a security certification. |
| Public/private boundary | **12/12 actual delivery checks**, including application HTML/assets, auth endpoints, product code and SQLite paths denied by both public servers |
| Refreshed public static export |41 documents/314 manifest files; **70/70 delivery/privacy checks**; new release`349654828ed6673498a79b60`, served at 3293 |
| Mechanical design scan |Scoped UI scan returned`[]`; this is not an accessibility or visual-quality certification. |

Current browser evidence: `artifacts/atlas-application-20261127/browser-complete/report.json`, with all captures beside it. One expected 422 unresolved-calculation response is recorded separately from unexpected errors. WebKit's screenshot driver injects `body {}` to synchronize animations; the application correctly blocks it under CSP. A controlled actual DOM/security-policy probe established that cause. The final harness records and verifies those exact capture-only stylesheet attempts instead of weakening CSP or silently dropping errors. No CSP bypass is enabled. Firefox was actually attempted and failed to launch; physical devices and assistive-technology certification remain unverified.

The independent visual-review agent hit its service usage limit before delivering a review. The coordinator substituted an explicit screenshot/craft-floor review and retained that limitation. No independent visual-approval claim is made. The independent **security** review completed successfully. See `atlas-application/VISUAL_REVIEW.md` for the scoped visual verdict and evidence.

## Mobile Chromium investigation

The repeated native trap was localized through actual instruction operands to Blink's composited clip-path invariant. The implicated application-owned reveal lives in `runtime/product-journeys.js`, rather than the Atlas case DOM. The minimal workaround temporarily requests main-thread paint for only that controller's own clip animations, restores the prior hint on finish/cancellation, and keeps the exact clip/scale frames, easing and 1000 msduration. It does not disable GPU, remove visuals or suppress failed assertions.

Shipping evidence: **5/5** fresh 390 px full-sequence runs passed 15/15 each; existing five-width public interactions **72/72**; Chromium/WebKit lifecycle **34/34** across 10 screenshots. Resource/listener/switching/resize/navigation controls are documented with retained failed experiments. This mitigates the observed local crash; it does not claim an upstream browser fix, a browser-only minimal reproduction, physicalAndroid approval or actual bfcache restoration. See `ATLAS_MOBILE_CRASH_INVESTIGATION.md` and `mobile/FINAL_VERIFICATION.json`.

The refreshed static candidate is `dist/public-2026-11-28T02-54-30-982Z`. It includes the exact shipping runtime hash`c18b194e8314d00334dadae190946f4f2c88d37e7189d7414a32c740b62516e4` and excludes all private application code/state. No deployment occurred.

## Reliability and security changes

Protected HTML routes now require the real maintained session, using an HttpOnly/SameSite Strict root-path cookie. LocalHTTP cookies are not Secure or port-isolated. Host/Origin and current tenant/investigation/document permissions remain server-enforced; strict self-hosted CSP prohibits inline scripts/styles. Originals download as scoped hash-checked attachments, never executable inline previews.

Asynchronous client requests bind to captured organization/investigation/scope generations. Changed scope and sign-out invalidate late calculations, evidence, reports, replays and downloads; real delayed-response tests verify this. Source material renders as escaped text. No session token or private investigation data is stored in localStorage.

The full navigation sweep exposed the provider's default 100/min session-read budget. Session inspection now has a separate 1000/min limit, while sign-in remains five attempts/min. A regression test proves 105 session reads succeed and the next excess password attempt is still refused. The UI gives explicit retry guidance for 429 responses.

Cold backup/recovery now uses a cooperating exclusive workspace lock, SQLite backup APIs, exact hash/schema/integrity verification and new-only private restore destinations. Restored actual sessions and 110,000 USDreport/replay were tested. Backups contain sensitive credentials/sessions and are **plaintext**,0700/0600 protected—not encrypted institutional backup infrastructure. Locks are never removed automatically when stale. See `ATLAS_BACKUP_RECOVERY.md`.

Credit, Document and Risk analyst foundations are deterministic scoped work queues, not chatbots or connected models. A future replaceable proposal boundary validates known record/passage IDs, literal quotes and numeric/date facts, and returns unaccepted proposals only. No provider purchase, external transmission or autonomous action occurs. See `ATLAS_ANALYST_FOUNDATION.md`.

## Preservation, changed files and remaining work

The pre-phase source checkpoint was reopened and all 694 members verified before edits: `artifacts/atlas-application-20261127/restoration-at-start.{tar.gz,json}`. Public content, canonical figures, originalAsset files, source archives and external archived databases remain preserved. Phase-specific changed/new native files are listed in `atlas-application/MODIFIED_FILES.json`; Git's first delivery necessarily also includes the earlier uncommitted project.

The next milestone is a domain-reviewed private-credit acceptance corpus and analyst usability evaluation, followed by production identity/origin/TLS, encryption/key management, recovery/retention/deletion, parser isolation, operating controls and independent security/legal review before real confidential information. OCR/XLSX, automatic PDF financial extraction, FX/netting, four-eyes enforcement, external data/model connectors and other ecosystem applications are not implemented. Public contact delivery, legal copy, image rights, SEO/hosting approval and physical-device/browser gaps remain launch requirements. No production-readiness, certification, customer, live AI or financial-transaction claim is made.
