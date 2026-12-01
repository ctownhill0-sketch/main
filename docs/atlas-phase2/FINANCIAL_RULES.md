# Phase II financial rules

Implemented in `atlas/src/intelligence.mjs`; the authoritative funded-principal engine remains `atlas.funded-principal/1.0.0`. This extension is a bounded interpretation of an immutable synthetic investigation report, a narrow hypothetical comparison, and conservative entity-review suggestions. It does not expand the supported amount kinds beyond outstanding funded principal.

## Historical basis and arithmetic

`buildFinancialAnalysis(report)` requires a reproduced `atlas.investigation-report/1` export, including `input.scope`, `input.records` and the full result. It reruns the existing versioned engine and compares the entire result canonically. Altered totals, trace, engine versions and inputs cannot pass this comparison. Relevant missing/conflicting/unreviewed financial classifications remain errors from that engine. Authorization against current persisted permissions belongs to `exportRun`; this pure module cannot authenticate a caller or verify a source's external authenticity. Routes must obtain the report through that service before invoking this module.

Money uses `BigInt` minor units throughout. Contributions come directly from the authoritative `counted-once` trace entries; the extension performs no further deduplication. Two obligations with the same amount, borrower or name remain distinct. Excluded entries preserve the engine's actual treatment, effective date, reviewer revision and exact source identifiers. Superseded, future, outside-holder and reviewer-rejected records are not relabeled as monetary duplicate exclusions.

Borrower, reviewed obligation, source holder and reviewed facility groups each reconcile to the same counted-once amount. Excluded representations remain linked to their groups and carry no counted-once contribution. Excluded-only groups may therefore show zero, with their reason available in the complete trace. Borrower and holder groups retain supplied source identifiers; entity suggestions and relationship decisions do not merge these financial identities.

Facility grouping uses only an optional stable `facilityId` on explicitly reviewed active representations. It never uses an obligation hint or a name. All active representations of the same obligation must carry the same explicit identifier for that obligation to appear in a facility group. No assignment produces an unassigned group; partial assignment remains unassigned with `incomplete` status. Contradictory nonempty assignments fail with `conflicting_facility`. A service accepting a facility classification must validate its source support and preserve its reviewed history before a report is created. Facility grouping never collapses obligations or positions.

## Concentration denominator and display rounding

The sole denominator is the selected holder's counted-once outstanding principal in the report's explicit currency and as-of scope. It is not total fund assets, NAV, commitment or a legal ownership assertion. The exact monetary numerator and denominator are returned with every group.

Displayed basis points equal `group minor units × 10,000 / denominator minor units`, rounded to the nearest integer with ties to even using integer arithmetic. The displayed percentage is those basis points divided by 100, with two fractional places. Independently rounded percentages need not sum to 100.00%. A zero denominator returns `null` for concentration; it does not invent a 0% ratio.

## Narrow hypothetical principal scenario

`buildScenario(report, { baseHash, asOf, currency, obligationId, balanceMultiplier, reason })` requires the exact baseline result hash, matching explicit date and currency, an active reviewed obligation, a substantive explanation, and a decimal-string multiplier from zero through two with at most six fractional places. Unknown assumption fields are rejected.

The function clones the historical records. It multiplies outstanding principal only on that obligation's effective active representations, including its duplicate appearances, while preserving position identities and participation shares. It leaves superseded and future records unchanged. Assumed principal is rounded to cents with ties to even; the existing versioned engine then applies its own per-position participation rounding. The output separates observed baseline, assumed result, signed deltas, and changed record IDs. It supplies the complete hypothetical input/result and a scenario hash for deterministic reproduction. Equivalent source orderings yield the same scenario.

No original source passage, hash, reviewer decision, record revision or historical input is edited. Modified cloned records carry an explicit assumption saying that inherited classifications and source references describe the baseline only. The source is not evidence for an assumed principal, and a baseline reviewer has not accepted that hypothetical amount. The scenario contains no market prediction, default, recovery, liquidity, interest-rate, FX or institutional-loss model.

Independent manual example: two appearances of USD 84,000 principal at a 0.375 share contribute USD 31,500 once. A distinct USD 84,000 obligation at a 0.125 share contributes USD 10,500. Gross is USD 73,500, duplicate exclusions USD 31,500 and counted-once USD 42,000. A hypothetical 1.25 multiplier on the first obligation changes its principal to USD 105,000 and contribution to USD 39,375. The hypothetical totals are USD 89,250 gross, USD 39,375 excluded and USD 49,875 counted once: a USD 7,875 counted-once increase.

## Entity candidates

`buildEntityCandidates(snapshot.entities)` operates only on an already authorized entity set. It suggests a review when source identifiers match after ASCII uppercase-to-lowercase conversion. It does not remove punctuation, trim arbitrary text, use display names or amounts, assign confidence, merge entities, create legal identities or change obligation arithmetic. Source systems may distinguish case, so even these candidates require inspection. Stable candidate IDs bind the method, source identifiers and entity IDs. Relationship decisions are a separate service concern; recording a relationship must not rewrite historical source or financial identities.

## Independent evaluation and observed verification

`atlas/fixtures/phase2-financial-evaluation.json` contains thirteen authored synthetic cases with manually specified expected totals or error codes. The fixture is test source material authored in JSON, not a claim that a PDF/CSV import occurred. `atlas/src/evaluate.mjs` materializes each explicitly synthetic source passage, runs the actual existing engine, validates successful analyses and compares the observed output with those expectations. It reports counts and per-case outcomes, without an accuracy percentage or production benchmark.

The dataset includes equal amounts on distinct obligations, duplicate partial representations, same-date conflicts, inconsistent dates without explicit supersession, accepted amendments, future effective dates, missing source passages, missing principal, unauthorized documents, excessive aggregate participations, mixed currencies, per-position cent rounding and unresolved classifications. Neither the fixture nor the scenario example uses Bramvox, Splendrel, Strata or the original USD 170,000/60,000/110,000 application fixture.

Observed on 28 November 2026:

- `node --test atlas/test/intelligence.test.mjs`: 30 passed, 0 failed.
- `node atlas/src/evaluate.mjs`: 13 authored cases passed, 0 failed.

The thirty tests include those thirteen case checks and additional analysis lineage/group reconciliation, exact ratio rounding, zero denominators, values beyond JavaScript's safe integer range, missing/conflicting facilities, report integrity, assumption boundaries, immutable source/review history, scenario reproduction and conservative entity suggestions. Dataset cases overlap those test counts; they are not additional independent thirty-plus-thirteen checks.

Current limits remain single-holder, one currency per run, synthetic local evidence, funded principal only, explicit manual identities, no fund-asset denominator, no external model execution, and no external verification or production readiness claim.

## Reporting-date history — `atlas.reporting-date-history/1.0.0` (1 December 2026)

`GET /api/tenants/:tenant/investigations/:investigation/runs/:run/history` reconstructs a stored, exactly reproduced run at each distinct effective date of the selected holder's records, up to the run's own as-of date. It uses the same access check as `/analysis`.

- Each point is a complete `calculateExposure` over the **stored** input, with only `asOf` changed. Future-effective exclusion and reviewed supersession apply unchanged. Nothing is interpolated, carried forward or read from today's reviews.
- A date whose inputs do not calculate (for example, positions over-allocated before a reviewed amendment) is reported as `blocked` with the engine's error code. It is never zero, and no change is claimed against it.
- `changes` lists the records whose treatment differs from the previous calculated point. `finalMatchesRun` confirms that the last point equals the run.
- The output is read-only and hashed (`historyHash`), and the run is not mutated. Hand-computed fixtures: `atlas/test/intelligence.test.mjs`. Jan 31,500 → Mar 42,000 (+10,500) → Jun amendment 40,500 (−1,500).
