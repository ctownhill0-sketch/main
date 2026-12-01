# Product and website integration

29 November 2026. Implementation and verification in progress. The [owner directive](OWNER_DIRECTIVE.md) governs this milestone; no commit, push, reset or deployment is authorized. The previous Phase II delivery is commit `1ce6fa7b58a342ca536d95de2b348f0c895f123f`.

## Scope and current environment

The active checkout is `/workspaces/main`. The former Desktop path is absent and the iCloud duplicate is stale. The audit inspected running process commands and working directories, rather than assuming the URLs were current.

* Public development: http://127.0.0.1:3000/ — the existing Asset/Node website, not a Next.js application. Non-watch `npm start` caches server modules; restart after edits.
* Static candidate: http://127.0.0.1:3293/ — initially the frozen November 28 release `349654828ed6673498a79b60`, not automatically updated by editing the repository. Final candidate and refresh verification belong in VERIFICATION.md.
* Authenticated local Atlas: http://127.0.0.1:4110/login — the preserved owner synthetic workspace. Capture and acceptance scripts use fresh UUID-named private stores on ephemeral loopback ports, not this workspace.

No new dependency, external provider, UI runtime or database schema is introduced. The owner’s four original unverified claims are not automatically accepted or replaced by demonstration records.

## Completed code path

An authorized reviewer can open an actual saved Credit, Document or Risk workflow task, inspect its real source references, choose bounded citations and write a human finding. The optional calculation checkbox attaches a current reproducible saved run. Submission records interpretation and provenance; it does not accept claims, resolve economic identity or alter financial counting.

`POST /api/tenants/:tenant/investigations/:investigation/workflows/:job/findings` validates the actual stored task and current authorized input/output hashes. Server-derived provenance contains the role, engine and tool versions, job/task IDs, exact source hashes, selected record revisions, citation coverage and optional calculation hashes. Client-supplied provenance is rejected. Viewer roles, foreign scopes, revoked access, references outside the task, empty evidence, stale input and tampering fail closed. Each raw citation array and the derived passage union has its own 50-ID bound; oversized tasks require a visible explicit subset, never silent truncation.

The workflow getter verifies schema, output hash, supported role/tool metadata and actual authorized source lineage. It reproduces output on matching current inputs. Valid historical jobs remain readable with `currentInputMatches:false`, `outputIntegrityVerified:true`, `reproducedOnCurrentBasis:false`; their record buttons identify current state. A changed source/review basis prevents a new task finding until rerun. These flags do not claim reconstruction of an absent historical input snapshot.

New investigation bundles add an `atlas.finding-evidence/1` closure: actual cited passage text, original-file/passage hashes and document/version IDs, frozen task context and explicit note-to-source links. PDF-only citations are included even if they supplied no financial record. The getter reconstructs and compares this closure, verifies pinned review history and calculation references, and returns computed `findingEvidenceVerified:true`. The computed flag is excluded from the stored body hash. Legacy bundles without the additive field preserve their original shape, hash and verification behavior.

The browser editor exposes partial coverage, mandatory source passages of selected records and an opt-in current calculation. Draft text stays available across transient failures and historical-basis refresh. The editor names saving, stale and failure states; it requires a meaningful source-backed note. Existing scope-generation guards prevent responses from a previous investigation being applied to a newly selected one.

## Reusable infrastructure

This extends the existing scoped service and append-only `atlas_findings`, `atlas_workflow_jobs` and `atlas_bundles` tables. Better Auth sessions, organization membership, investigation/document grants, immutable source versions, explicit review history and deterministic financial primitives remain shared. No product-specific identity store or disconnected financial database is added. These are foundations relevant to Nexus and future product workflows, not a claim that those future products are operational.

## Public product proof

`lib/atlas-product-preview.mjs` adds a bounded proof scene to Home and Atlas. On Home it replaces only the Platform process donor illustration. On Atlas it appears after the hero, before the preserved fictional exposure storytelling. The architectural hero, original golden Asset photographs/cards/accordion, navigation, responsive footer and canonical cases remain.

The actual application capture uses a separate authoring fixture, `scripts/fixtures/atlas-public-preview.csv`, with authored synthetic classifications: USD159,000 represented, USD66,000 repeated representation excluded and USD93,000 counted once. This is independent of both the application evaluation fixture and the public Bramvox/Splendrel examples. The capture script uses real Better Auth, HTTP, SQLite, review, calculation, task finding and bundle verification, then publishes only two curated PNGs and a credential-free provenance manifest after its assertions pass.

Desktop shows an actual investigation workspace. Mobile uses an actual source-inspector close-up instead of shrinking a wide dashboard to unreadable text. Public HTML captions identify a working local prototype in development and authored synthetic evidence. Native disclosure text distinguishes supported CSV/selectable-text PDF review and deterministic tasks from future provider-connected AI, scanned OCR and broader portfolio models. Public buttons lead to public Atlas/design-partnership routes; no private session, app script, data file or API is embedded.

## Verified incumbent capabilities versus future work

| Capability | Implementation boundary |
| --- | --- |
| Authentication and organization membership | Maintained Better Auth and server-side membership; local synthetic operation, not production identity approval. |
| Investigations and persistence | Scoped SQLite investigations, questions, source versions, reviews, runs, notes, personal inspection views and audit/history. |
| CSV / PDF | Strict CSV and bounded ordinary selectable-text PDF extraction, original bytes and quoted passages. No scanned OCR or general agreement-understanding claim. |
| Exposure and duplicate treatment | Reviewed obligation/holder-position identity; decimal-string/BigInt funded principal for one holder/currency/as-of scope. No broad capital-market risk measure or NAV denominator. |
| Analysis | Counted-once borrower/obligation/holder concentration; complete source-literal-backed facility groups. Zero denominator stays undefined. |
| Review and exceptions | Explicit accepted/rejected/missing/conflicting records, optimistic revision checking, source-backed corrections and append-only history. |
| Entities | Conservative identifier candidates and explicit relationship decisions. No automatic legal-entity merge or changed arithmetic. |
| Documents | Actual original-byte duplicate detection and positional extracted-text version comparison. No automatic legal-amendment interpretation. |
| Scenarios | Declared principal multiplier against a historical run, with observed/assumed/delta kept separate. No forecasting or default/loss estimate. |
| Analysts | Stored deterministic Credit/Document/Risk tasks, cited human findings and review requirement. No language model, external requests or autonomous decisions. |
| Reports | Immutable reproducible calculation report/replay and investigation bundles, now including exact finding evidence. |
| Search | Current-tenant authorized investigations, sources, records and notes; permissions checked on the server. |
| Future platform | Meridian, Aegis, Strata, Signet, Relay and wider Nexus ambitions retain development/concept disclosures. No financial infrastructure/blockchain integration added. |

## Preserved constraints and actual limitations

Bramvox remains USD502.0m−242.0m=260.0m. Splendrel remains a separate USD116.0m/21.62% illustration. Strata retains its separate55/25/20-unit sample. The working authoring case supplies no missing records for those public examples.

The footer audit found three responsive variants in the DOM, exactly one visible and one accessible Methodology link at each measured breakpoint. No unnecessary footer rewrite is made. Contact configuration still has no verified receiving email; prepare/copy/download remains an unsent local draft. Legal copy remains provisional. Live delivery and deployment are not configured.

The existing controller-scoped clip-path compositor mitigation remains unchanged. New repeated interaction/lifecycle results must be recorded before claiming current local validation. Physical devices, native assistive technology, production security/TLS/encryption/operations, real institutional data approval and independent financial/legal validation remain future gates.

macOS File Provider makes cold dependency reads unusually slow. The first new seven-test invocation completed six passes and one PDF ingestion failure at the existing bounded parser deadline. A direct parser warm-up succeeded; final retry outcomes belong in VERIFICATION.md. Dependencies were not swapped, reinstalled or silently upgraded. No timeout or parser security boundary was relaxed to produce a pass.
