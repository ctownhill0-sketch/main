# Shared Nexus core — 1 December 2026

The ontology now has shared code: [`nexus/ontology.mjs`](../nexus/README.md) (`nexus.core/1`, graph format `nexus.graph/1`). It owns the `nexus.private-credit/1` profile identifier that Atlas re-exports as `ONTOLOGY_VERSION`, with the value and hashes unchanged. It declares 11 node kinds and 12 typed edges drawn from the concept table below. IDs are tenant-scoped and stable, and identities are never merged. Effective-dated validity supports `graphAsOf` reconstruction.

Since 1 December, human entity-relationship decisions appear as `identity-decision` edges: the latest per pair, never merging the two identifiers. The Atlas command screen shows the graph and an as-of rebuild under **Nexus relationships**. Atlas integration is read-only. `atlas/src/nexus-projection.mjs` turns one exactly reproduced run into a sealed graph. In that graph, representations `represent` reviewed positions until a reviewed amendment's effective date, and entities stay `supplied-unverified`. Each representation reaches its passage, version and document, and the run carries each record's treatment. The graph must reconcile to the run's counted-once total. Tests show that its as-of reconstruction agrees with the engine's reporting-date history. Concepts in the table that are not node kinds (commitment, guarantee, collateral, ownership, unresolved issue, exported report, audit event) remain extension points.

---

# Current model extension — Atlas Phase II, 28 November 2026

The [Phase II investigation slice](atlas-phase2/OWNER_DIRECTIVE.md) extends `nexus.private-credit/1` without replacing its core outstanding-principal rule or introducing a universal financial ontology. Final test/browser totals and implementation status belong to [the phase report](atlas-phase2/IMPLEMENTATION.md), now verified locally. Public Bramvox, Splendrel and Strata illustrations remain separate from the synthetic application corpus.

Source entity identifiers still denote supplied, unverified identities. Candidate generation compares identifiers conservatively by ASCII letter case only. A human can record same-entity, distinct or unresolved relationships with both primary source passages and a reason; the decision never merges entity IDs, assigns obligation/position identity or changes arithmetic. Names, amounts, facilities and fuzzy similarity do not prove duplication.

An optional `facilityId` is now an explicit accepted review classification. It must occur as an exact identifier in the original source passage. An obligation is grouped into a facility only when every active counted/duplicate representation supplies the same reviewed ID. Incomplete classification remains unassigned; conflicting IDs block facility analysis. Facility membership does not collapse distinct obligations or holder positions. Explicit null can clear a prior facility classification; omission retains it.

`atlas.financial-analysis/1` retains the replay-verified run scope, exact totals, included/excluded records with reasons and evidence, and borrower/obligation/holder/facility groupings. Concentration uses this selected holder's counted-once outstanding principal as denominator, not commitment, fund assets, NAV, risk or loss. Integer basis-point rounding uses ties to even; a zero denominator leaves the ratio undefined. The financial engine remains `atlas.funded-principal/1.0.0` with reviewed identities, participation/amendment rules, explicit currency/as-of and integer-minor-unit arithmetic.

`atlas.principal-scenario/1` is a separate historical hypothetical: base result/input hashes, one active obligation, declared 0–2 balance multiplier, reason, observed/assumed totals, delta and changed-record references. Inherited source/review references establish the baseline only. They neither support nor accept an assumed amount. No default, recovery, rate, liquidity, FX or market prediction is introduced.

Six additive append-only history tables retain findings, personal inspection views, deterministic jobs, entity relationships, scenarios and bundles beside the established core model. A human finding is an analytical note; extracted text is a source representation; reviewer acceptance is a decision; financial totals are deterministic results. None of these independently verifies a source or legal identity. File-byte duplicates and row/page text differences are separate document concepts and never economic-identity rules.

See [exact financial rules](atlas-phase2/FINANCIAL_RULES.md), [authored evaluation](ATLAS_EVALUATION_REPORT.md), [workforce architecture](AI_WORKFORCE_ARCHITECTURE.md) and [technical architecture](ATLAS_TECHNICAL_ARCHITECTURE.md). Commitments, guarantees/collateral valuation, ownership/netting, fund-level denominators and a richer instrument/legal-entity ontology remain future domain-reviewed extensions. Current operation is authorized synthetic local data only; the full Phase II vision is not complete.

---

# Nexus financial ontology

Current extension, **28 November 2026**: the authenticated11-section browser workspace is implemented over these services, with61Atlas tests and110Chromium/WebKit section/viewport captures. Cold backup/recovery, deterministic analyst queues, exact-version source downloads/paging, question persistence and hash-bound analytical run assessments are implemented. See [the current completion report](ATLAS_APPLICATION_COMPLETION.md). Earlier48-test API/CLI acceptance below remains historical evidence of the initial slice.

Version 0.2 · verified 27 November 2026 · initial private-credit investigation model.

Nexus is the shared model direction. A small private-credit subset is now implemented and tested in the isolated Atlas service; the wider concepts below are not all implemented products. The actual boundary is recorded here and in `ATLAS_IMPLEMENTATION_REPORT.md`.

## Implemented subset, 27 November 2026

The domain schema is version **1**, the model identifier is **`nexus.private-credit/1`**, the financial rule is **`atlas.funded-principal/1.0.0`**, and exports use **`atlas.investigation-report/1`**. Actual persisted tables cover tenants/memberships, investigations/access grants, source entities, reviewed economic obligations, holder positions, documents/access grants, immutable versions/passages, proposed source records, append-only reviews, calculation runs and audit events.

Imported entity identifiers are **supplied/unverified source identifiers**, not automatically verified legal identities. Actual source roles are retained, while a legal name may remain absent. Explicit review assignments create persisted obligation and holder-position identities. The engine never resolves identities by name, repeated amount or an unreviewed obligation hint.

The implemented measure is outstanding funded principal for one holder, a real ISO calendar as-of date and one of USD/EUR/GBP. Money is integer minor units using `BigInt`; participation is a positive fraction at most one with six decimal places maximum. Each position is rounded to the nearest minor unit with ties to even. Distinct positions remain distinct; the sum of reviewed position shares on an obligation is capped at one. Commitment, collateral, guarantees, verified ownership and richer instrument taxonomy remain extension concepts.

Immutable historical report input preserves selected versions/reviews and exact evidence references. Replay rechecks current access while recomputing the saved snapshot; `currentInputMatches` distinguishes it from today's accepted state. Hashes establish content comparison, not authenticity or external verification. This subset is exercised by the completed 48-test local product suite, including 21 independently authored financial tests.

## Identity and conventions

Identifiers are stable opaque IDs. Display names and financial amounts are attributes, never identity keys. Every private record belongs to a tenant, with an investigation/document scope where applicable. References must be validated inside that scope; a valid ID from another tenant is not a valid reference.

Money has explicit currency and integer minor units, serialized as decimal strings. Dates are explicit calendar dates with a declared as-of interpretation. A missing balance is not zero. An effective date is not an upload timestamp. Document version, record revision, review decision and calculation rule versions are separate concepts.

## Concept model and extension vocabulary

| Concept | Meaning and minimum relationships |
| --- | --- |
| Tenant | Isolation boundary for users, investigations and private data. |
| User / membership | Provider identity plus current tenant membership, role and status. User identity does not itself grant document access. |
| Permission / access policy | Server-evaluated authority for reading, importing, reviewing, calculating, exporting and administering; not a client flag. |
| Organization / legal entity | Institutional identity with source-backed identifiers where available. Borrower, lender, fund, investor, guarantor and counterparty are roles an entity can play, not assumptions derived from a name. |
| Facility | A financing arrangement or contextual grouping. One borrower can have several facilities; facility membership alone does not collapse their obligations. |
| Economic obligation | The underlying financial obligation the investigation intends to count. It must be distinguished from repeated source representations. |
| Instrument / loan | A financial instrument or loan record related to a facility/obligation. Initial support may be limited to funded-principal records rather than a universal instrument taxonomy. |
| Source representation | An imported appearance of an asserted amount or relationship, with its source locator, effective date, currency and proposed classification. Two representations can refer to one obligation, or remain distinct/unresolved. |
| Participation | The holder/slice/share that defines whose economic exposure is being measured. It must not be inferred from borrower identity or a repeated amount. |
| Balance claim | A proposed or reviewed monetary fact at an effective date, connected to its source representation/evidence. |
| Commitment | A distinct concept from outstanding funded principal. It is not automatically summed into the first measure. |
| Guarantee / collateral / ownership interest | Important future relationship types. Do not create unsupported edges or imply their valuation/netting is implemented in the initial engine. |
| Source document / version | Original supplied artifact and immutable version, preserving original identifier, hash, media type, byte length and storage reference. |
| Document page / passage | Extracted text locator tied to a specific version/page, with exact text/offset conventions and extraction method. |
| Structured source record | CSV or other structured record with an immutable version and logical record/field locator. Logical CSV record index is not necessarily a physical line number. |
| Extracted claim | A proposal about a financial fact, tied to exact evidence. A generated explanation is never the primary source. |
| Review decision | Append-only acceptance, correction, rejection or classification decision, with actor, target revision, reason and time. Correction preserves the old proposal/history. |
| Unresolved issue | Explicit missing evidence, conflicting claims, ambiguous identity, invalid input or unsupported classification. Missing evidence is not a fabricated passage. |
| Investigation / financial question | The scoped analytical question, authorized documents and intended measure. |
| Calculation scope | Selected authorized inputs, holder/participation policy, currency, as-of date, treatment rules and required review state. |
| Calculation run | Immutable versioned inputs, rules, reviews, result/blocked issues and exact trace. |
| Exported report | A reproducible snapshot of the run and its evidence basis, with canonical serialization/hashes. |
| Audit event | Who performed a relevant authorized action and when. An application audit table alone is not an externally tamper-proof ledger. |

## Evidence states

The user-facing states describe different facts and should not be collapsed into a single automatic progression:

- **Supplied:** an artifact or source record was provided; its content has not thereby been validated.
- **Extracted:** a parser produced text/fields using a named method.
- **Unverified:** a proposed claim awaits an explicit appropriate review.
- **Reviewed:** a specific reviewer recorded a decision on a specific revision; this does not imply external verification or legal truth.
- **Conflicting:** relevant proposals or accepted interpretations disagree and need resolution.
- **Missing:** required material was not supplied or is unavailable.
- **Rejected:** a reviewer rejected a proposal/classification with a reason.

A rejection or acknowledgement does not manufacture missing evidence. A corrected claim is a new version or proposal referencing what it supersedes. Original source bytes and passage text are not edited to match the proposed conclusion.

## Reviewed identity and duplicate handling

A representation-to-obligation classification must be explicit and reviewable. Names, equal amounts, shared borrowers, visual proximity, model similarity scores and matching dates are insufficient to establish an economic duplicate.

For example, two independent synthetic facilities with the same borrower and amount remain two obligations. Two records can count once only when the accepted classification and participation/balance scope establish repeated representation of the same economic exposure. If shares, dates or balances conflict, the engine must block or surface an unresolved issue rather than select the first record silently.

Duplicate exclusions need a trace identifying the excluded representation, the included economic identity, the counting policy and the supporting review/evidence references. The gross relationship-path total and counted-once exposure are separate measures. Neither invalidates the underlying relationship simply because its representation is excluded from a sum.

## Dates, amendments and revisions

Keep the document's version and the financial assertion's effective date. Amendments must not erase earlier agreements. An explicit supersession/selection policy determines which reviewed balance applies at the as-of date. Two inconsistent claims effective at the same time are a conflict, not permission to choose a convenient value.

Reproducibility requires storing the selected immutable versions and decisions in the calculation snapshot. Replaying an old run must not silently read the latest amended document, today's review status or today's permissions as if they were the original input set. Authorization to retrieve/replay the stored private snapshot is still checked now.

## Calculation invariants

1. Inputs are authorized, in scope and syntactically/semantically valid.
2. Required facts and identity classifications are explicitly reviewed.
3. Currency, as-of and participation policies are explicit; no implicit FX or precision loss.
4. Distinct obligations remain distinct even when names and amounts match.
5. Gross appearances, included economic exposures and excluded duplicates reconcile under the stated rule.
6. Missing/conflicting required inputs block a final numeric conclusion rather than becoming zero.
7. Every included/excluded material fact has stable evidence and decision references.
8. A saved run can be replayed using its own versioned snapshot and rules.

## Public illustrations and synthetic engineering fixtures

Bramvox's $502.0m/$242.0m/$260.0m and separate Splendrel's $116.0m/21.62% remain owner-supplied aggregate illustrations. Strata's 55/25/20 example remains separate. No underlying contracts are invented to justify them.

The actual engineering fixtures use different clearly synthetic entities/documents and independently specified expected outcomes: the source register has four representations of three reviewed positions, yielding $170,000.00 gross, $60,000.00 excluded duplicates and $110,000.00 counted once in USD. They are unrelated to the public canonical examples. New fixtures must preserve this separation. They test the model rather than retrofit the website's numbers. Fixture provenance must label authored synthetic source material explicitly; it is useful reproducible test evidence, not real institutional evidence.

## Extension points

Future concepts may include richer commitments, collateral/guarantee scope, legal ownership, risk scenarios, treasury/liquidity, regulatory assertions, accounting/reconciliation, digital assets and developer integrations. Add them through versioned schemas and validated workflows. Do not pre-build a universal graph or publish every strategic direction merely because the ontology can accommodate a later relationship.
