# Atlas local design-partner demonstration

**29 November relocation.** Continue in `/workspaces/main`. The coordinator verified that all 47 recorded Phase II file hashes match the relocated repository. The former Desktop path is absent; the iCloud copy is stale. Post-move asset-path recovery and restart verification for port 4110 are tracked in [the phase report](atlas-phase2/IMPLEMENTATION.md). Earlier restart statements predate this move. All three services are now recovered with HTTP 200; actual post-move sign-in and source inspection passed at desktop/mobile widths. Full-suite retries remain delayed by dependency-file reads under macOS File Provider. Dependency copies were not activated; the original trees remain in use. See the phase report and relocation record for the pending manual Keep Downloaded step.

28 November 2026. A repeatable walkthrough of the actual authenticated Phase II investigation services using the supplied synthetic CSV. This is engineering demonstration software, with no customer, institutional account, confidential document, language model, external connector or financial transaction. Final tests, screenshots, current 4110 restart status and known limitations are authoritative in [the Phase II implementation report](atlas-phase2/IMPLEMENTATION.md).

## Prepare a fresh demonstration

Use `/workspaces/main` with Node 26+ and the existing dependencies. The preserved owner demonstration remains http://127.0.0.1:4110/login, with its original four unverified claims and private random `operator.json` unchanged. Rehearse elsewhere so demonstration reviews and notes do not alter that initial state.

```sh
cd "/workspaces/main"
ATLAS_PORT=4111 npm run atlas:demo:app
```

The command creates a new unique private `atlas/.local/app-demo-<uuid>/` workspace, provisions a random synthetic operator, imports the real fixture as four unverified records and prints a local URL plus the owner-only credential-file path. Open that file locally to sign in. Never include its password, cookies or credential contents in screenshots, reports, chat or public files. No record is automatically accepted; no financial result is precomputed. If 4111 is occupied, choose another unused loopback port instead of stopping an unrelated service.

A safe reset is another invocation on a free port, creating another unique workspace. Stop only the instance you started with its normal terminal interrupt when finished. Preserve previous directories and records. Do not delete databases, overwrite the owner workspace or remove locks to reset a demonstration. Local cookies are not port-isolated; use a separate browser profile/context for parallel demonstrations and sign out normally afterward.

## Create a question and import the source

1. Sign in at the printed `/login` URL. Show that this is the local **Synthetic development fund** workspace.
2. Open **Investigations**, choose **New investigation**, and enter title `Synthetic design-partner exposure review`, question `Which funded principal is counted once for the synthetic fund?`, holder source ID `synthetic-fund`, USD and as-of date `2026-11-01`.
3. In **Documents**, choose **Import document** and select the actual repository file `atlas/fixtures/principal-register.csv`. Create a new source document, retaining the normal restricted-source option. The separate seeded investigation remains preserved.
4. Inspect the imported CSV version, source hash, extraction method and actual row passages. Open **Investigation command** and inspect a current source record. Before review there is no observed calculated conclusion. A calculation attempt is expected to block on unresolved classifications; inspect the message instead of substituting zero.

The fixture is independently synthetic. Its source hints identify the training example's supplied context; they do not automatically assign an obligation, facility or duplicate identity.

## Make explicit human review decisions

Open **Review queue**. For each named source record, inspect its actual row and choose **Accept with reviewed identities**, entering the following identities and a substantive reason for the synthetic source decision. Enter the optional facility ID only after seeing that exact literal in the original row.

| Source key | Principal | Participation | Economic obligation | Holder position | Explicit facility |
| --- | ---: | ---: | --- | --- | --- |
| `register-a` | 120,000.00 | 0.500000 | `obligation-1` | `position-1` | `facility-one` |
| `schedule-a` | 120,000.00 | 0.500000 | `obligation-1` | `position-1` | `facility-one` |
| `register-b` | 40,000.00 | 1.000000 | `obligation-2` | `position-2` | `facility-two` |
| `register-c` | 40,000.00 | 0.250000 | `obligation-3` | `position-3` | `facility-three` |

This authored demonstration treats `register-a` and `schedule-a` as two representations of one reviewed position. The two other obligations/positions remain distinct despite equal principal. Explain the source basis in each review; matching amounts or hints alone never establish the relationship. Save each decision and inspect its actor, revision, reason and timestamp. These are human analytical judgments, not independently verified legal identity or financial approval.

## Calculate and follow the source

Return to **Investigation command** and choose **Run calculation**. Expected USD funded-principal reconciliation:

| Treatment | Exact amount |
| --- | ---: |
| All source representations: 60,000 + 60,000 + 40,000 + 10,000 | 170,000.00 |
| Excluded second representation of `position-1` | 60,000.00 |
| Counted once | **110,000.00** |

Group by borrower to inspect `synthetic-elm` at 100,000.00 / 90.91% and `synthetic-pine` at 10,000.00 / 9.09%. The denominator is this selected holder's counted-once outstanding principal. It is not total fund assets, NAV, commitment exposure or a risk measure. Group by reviewed facility to inspect 60,000.00, 40,000.00 and 10,000.00. Complete matching literal-backed accepted assignments enable those groups; leaving a facility blank keeps the corresponding classification unassigned.

Click a grouped amount or source-basis count. The source inspector opens the saved calculation's exact input, source passage, treatment and human review basis. Open **Full calculation trace** for every included/excluded representation and its reason. Inspect the engine version, holder/currency/as-of, result fingerprint and limitations. Current source-register inspection is labelled separately from saved historical input.

On a narrow screen, selecting a real source opens the stacked inspector. Expand its financial facts/review, then choose **Return to financial analysis**. Tables scroll in their own regions; keyboard users can focus a named region and use Arrow/Home/End. Empty inspection does not displace the initial mobile analysis.

## Preserve inspection and findings

Select relevant record checkboxes and, if useful, a document. Filter by `synthetic-elm`, focus a source and choose **Save current view** with a name such as `Elm source review`. Clear the selection, then restore it from **Saved inspection view**. Confirm that actual IDs, filter and source focus return. A saved view is personal inspection state; it never narrows the authoritative calculation scope or changes 110,000.00.

Open **Record a finding or question**, choose an observation/question/resolution, and enter a human analytical note tied to the selected records. For example, describe the reviewed repeated position and any outstanding verification question in your own words. Save, reopen its cited records/passages and confirm the note survives refresh. Notes are not independent supporting evidence or automatic financial classifications. Inspection views and finding citations are bounded to 50 references per field; use the full trace for larger dependency sets.

Use the top-bar **Search** control, or Command/Ctrl+K, to search `register-a`. Open a result into the investigation source inspector. Results derive from the current authorized tenant and source grants; a search result does not establish the truth of a claim.

## Run a governed workflow

Expand **Analyst workflows** and run Credit, Document or Risk Analyst. Show its actual stored execution, input/output fingerprints, source-linked tasks and human-review boundary. The job runs deterministic code with zero external requests; no language model, cost or provider usage is simulated. Open its source references and follow a task into the existing review/evidence/document/exposure workspace as appropriate.

A task asking comparison of related representations does not automatically exclude either. Absence of a narrow risk-queue exception is not a risk assessment. Stored history proves that a bounded workflow executed, not that every contractual or institutional question has been resolved. A source-identity review section appears only when actual supplied identifiers yield candidates; the default fixture does not require a fabricated entity candidate or legal-identity claim.

## Calculate a separate hypothetical

Expand **Hypothetical principal scenario**. Select historical `obligation-1`, enter multiplier `0.900000`, and explain the assumption, such as a synthetic sensitivity test at ninety percent of the observed principal. Choose **Calculate hypothetical**.

| Comparison | Counted-once USD |
| --- | ---: |
| Observed historical result | 110,000.00 |
| Hypothetical result: 108,000 × 0.5 + 40,000 + 10,000 | **104,000.00** |
| Hypothetical change | −6,000.00 |

The observed figure above remains 110,000.00. Inspect the **Saved hypothetical result** ID/time, base hash, assumptions, changed records and limitations. Source evidence supports the baseline only; the assumed 108,000 principal is not an extracted or reviewer-accepted source fact. Editing the form does not edit the saved result. This is a deterministic comparison, with no market, default, recovery, liquidity, FX or loss prediction.

## Export, reopen and replay

Choose **Export investigation bundle** while current accepted inputs match the saved calculation. Open the downloaded JSON locally: it contains the saved observed source/run core, verified analysis, human findings, relationship decisions and integrity/reproduction metadata. Inspect saved scenarios through their separate history. No private artifact enters the public website.

In **Reports**, replay the saved run and inspect the actual reproduced result/hash and whether current inputs match. Export its original JSON if useful. Refresh/reopen the investigation and its saved view, finding, workflow and scenario to demonstrate persistence. If source/review inputs changed, respect the historical/current notice and recalculate current accepted inputs before creating a new bundle.

## Optional document-version branch

Use a separate synthetic investigation for version comparison so extra unreviewed claims do not change the financial example's current-input status. Import the supplied CSV as a new source. Trying the exact same bytes again as another new document should disclose a duplicate-file error for the accessible existing source. A deliberate upload selecting **New version of** that document is allowed and preserves both versions.

For a visible text difference, create an operator-owned copy of the synthetic CSV outside the repository fixture, change only an authored source field such as the final row's hint from `facility-three` to `facility-three-v2`, and import that copy explicitly as a new version of the same document. Do not edit the shipped fixture. In **Investigation command**, expand **Compare document versions**, choose the before version and another version of that same document, then compare. Inspect exact before/after row text and hashes. Changes are positional extracted-text observations; inserted rows can shift references. No legal amendment or financial effect is inferred. The new claims remain unverified until separately reviewed.

## Evidence and boundaries

The executable financial evaluation is `npm run atlas:evaluate`; its independent expected cases are documented in [ATLAS_EVALUATION_REPORT.md](ATLAS_EVALUATION_REPORT.md). Browser verification uses `npm run atlas:test:browser -- --out artifacts/<new-unique-directory>` and creates separate synthetic state. A 2,000-record measurement can be run from the repository root with `node atlas/test/measure-phase2.mjs artifacts/<new-unique-directory>`; timings describe a single local process, not a production service level.

[The phase report](atlas-phase2/IMPLEMENTATION.md) owns final counts, screenshots and restart status. [Financial rules](atlas-phase2/FINANCIAL_RULES.md), [workforce architecture](AI_WORKFORCE_ARCHITECTURE.md), [security](ATLAS_SECURITY_MODEL.md) and [the roadmap](STONEWARD_ENGINEERING_ROADMAP.md) explain limits and next milestones. Local HTTP cookies are not Secure or port-isolated, state/backups are plaintext, and independent domain/security/operations approval remains outstanding before real confidential information. The broader Phase II platform vision remains future work.
