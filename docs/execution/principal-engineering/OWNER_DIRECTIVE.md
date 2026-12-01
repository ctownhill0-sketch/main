# STONEWARD GENESIS
## PRINCIPAL ENGINEERING TAKEOVER AND ATLAS PRODUCT DEVELOPMENT
### From Institutional Website Prototype to Functional Financial Intelligence Infrastructure

## 1. MISSION

You are taking over engineering responsibility for STONEWARD following extensive development by Claude Code and previous Codex sessions.

Act as a principal software engineer, financial systems architect, AI infrastructure engineer, security engineer and technical product lead.

STONEWARD's long-term ambition is to become the intelligence and operating infrastructure for global finance.

However, the immediate priority is no longer to endlessly expand the marketing website.

**The immediate priority is to establish a genuinely functional, evidence-backed institutional financial intelligence product, beginning with Atlas and private credit.**

Preserve the excellent website and existing work while transitioning the company toward real financial technology.

Do not confuse illustrative website demonstrations with functioning production software.

---

## 2. CORRECT WORKING ENVIRONMENT

The authoritative repository is:

`~/Desktop/stoneward-genesis`

Do not use the old iCloud Drive copy.

Before editing, confirm the physical working directory.

Read:

- `AGENTS.md`
- `CLAUDE.md`
- `DESIGN.md`
- `PRODUCT.md`
- `README.md`
- `package.json`
- `docs/STONEWARD_MASTER_CONTEXT.md`
- `docs/CODEX_ENGINEERING_HANDOFF.md`
- `docs/CHATGPT_STRATEGIC_HANDOFF.md`

Inspect the relevant historical development reports and latest verification artifacts.

Claude has completed the historical context recovery and reported that no competing coding agent is modifying the repository.

Verify that independently.

Do not assume historical reports reflect the current actual state.

The repository has historically had no Git commits.

Create a verified, non-destructive restoration point before modifying application files.

Do not reset, clean, delete, commit, push, merge or deploy without my separate authorization.

---

## 3. ESTABLISH THE VERIFIED CURRENT STATE

The latest Claude handoff reports:

- 40 public content pages plus a 404 page.
- 246/246 passing unit tests.
- Passing build covering 41 routes.
- 207/207 browser capture checks.
- 72/72 browser interaction checks.
- Zero automated accessibility violations across 82 tested views.
- Chromium cross-engine checks: 51/51.
- WebKit cross-engine checks: 51/51.
- One unresolved Chromium phone-emulation renderer crash after switching Atlas cases.
- No current production backend.
- No current database.
- No authentication in the current public application.
- No connected AI model.
- No external institutional data.
- An earlier authenticated Atlas application archived offline.
- A local-only development server.
- A 2.9 GB references directory that should not be included in a future Git commit.

Verify these facts against the current repository and actual test reports.

Do not blindly trust exit codes. Previous browser scripts reportedly could exit successfully despite failed checks.

Review individual test outcomes.

Determine exactly what has changed since the latest handoff.

---

## 4. FINISH REMAINING WEBSITE ENGINEERING

Complete the outstanding website work without restarting another broad redesign.

### P1 — Atlas Chromium mobile renderer crash

Investigate the reported renderer crash following Atlas case switching in Chromium phone emulation.

Reproduce it using a controlled test environment.

Capture:

- Browser version.
- Emulation configuration.
- Reproduction steps.
- Console messages.
- Browser crash logs where available.
- Resource and memory behavior.
- DOM changes.
- Animation behavior.
- Image decoding behavior.
- Any reproducible GPU or renderer issues.

Determine whether this is an application defect, an animation/resource issue, an emulation limitation, or a browser-specific problem.

Do not assume the cause.

Use a physical Android Chrome device if available.

If unavailable, document the missing coverage and do not claim physical-device verification.

Fix verified application defects.

Do not block all backend development indefinitely if physical-device testing is unavailable.

### P2 — Production static website export

Build or complete a safe production static export of the public marketing website.

Requirements:

- Include only explicitly approved public routes and assets.
- Exclude private engineering pages.
- Exclude archived source collections.
- Exclude internal reports and backups.
- Exclude secrets and development configurations.
- Exclude private application routes.
- Preserve functioning public interactions.
- Preserve route navigation.
- Preserve responsive image behavior.
- Preserve accessibility and reduced-motion behavior.
- Include appropriate 404 handling.
- Include tested asset references.

Use an explicit public-route allowlist.

Add automated verification that private files and routes cannot accidentally enter the production output.

Do not deploy.

### P3 — Remaining visual cleanup

Resolve outstanding repeated photography only where superior licensed replacements exist.

Do not perform another unnecessary wholesale visual redesign.

Preserve the latest distinctive Nexus, Aegis, Meridian and Strata designs.

### P4 — Runtime cleanup

Identify dead or unnecessary runtime assets.

Remove them only after confirming they are not required by another route or interaction.

Measure actual impact.

### P5 — Launch preparation

Document remaining requirements for:

- Real contact delivery.
- Production hosting.
- Legal review.
- Privacy policy.
- SEO and indexing.
- Image licensing.
- Physical-device testing.
- Git repository protection.

Prepare safe local implementation work where appropriate.

Do not configure live contact delivery, deploy, purchase services or make legal claims without approval.

---

## 5. RECOVER THE ARCHIVED ATLAS APPLICATION

This is a critical development priority.

The Claude handoff reports that an earlier authenticated Atlas application with backend functionality exists outside the current repository.

Locate the archived application using the available handoff documents, backup directories and relevant project references.

Perform a read-only inventory first.

Do not restore it over the current website.

Do not execute unreviewed archived scripts or migrations.

Determine:

- Exact archive location.
- Application architecture.
- Programming languages and frameworks.
- Backend services.
- Authentication implementation.
- Database schemas.
- Existing financial models.
- Existing API endpoints.
- Data ingestion capabilities.
- Financial calculation logic.
- Document processing.
- Existing security controls.
- Test coverage.
- Dependency versions.
- Deployment assumptions.
- Known technical debt.
- Whether any confidential data or credentials are present.

Do not display secrets in reports.

Evaluate which parts remain genuinely useful and safe to reuse.

Classify existing components as:

- Reuse.
- Adapt.
- Reference only.
- Replace.
- Reject.

Create:

`docs/ATLAS_ARCHIVED_BACKEND_AUDIT.md`

If the archive cannot be located, document the exact searches performed and proceed with a clean, separately scoped foundation.

Do not overwrite the existing marketing application.

---

## 6. DEFINE THE ACTUAL ATLAS PRODUCT

Atlas is STONEWARD's flagship institutional financial intelligence platform.

Its initial commercial focus should be private-credit financial investigation and exposure reconciliation.

The core question is:

**What is our actual financial exposure, and what evidence supports the conclusion?**

The first real product should allow an authorized analyst to:

1. Import permitted financial documents and structured records.
2. Identify relevant entities and obligations.
3. Review extracted financial information.
4. Inspect supporting source passages.
5. Resolve ambiguous entity and obligation matches.
6. Identify overlapping representations of economic exposure.
7. Calculate exposure deterministically.
8. Inspect missing or conflicting information.
9. Review and correct proposed findings.
10. Export a reproducible investigation report.

Do not attempt to build a universal autonomous finance platform in one development session.

Build the strongest technically coherent foundation for this first use case.

---

## 7. ESTABLISH THE NEXUS FINANCIAL ONTOLOGY

Nexus should eventually become STONEWARD's shared financial intelligence infrastructure.

Create a versioned, extensible financial domain model.

Initial concepts should include:

### Institutional entities

- Organization.
- Legal entity.
- Borrower.
- Lender.
- Fund.
- Investor.
- Guarantor.
- Counterparty.

### Financial structures

- Facility.
- Loan.
- Instrument.
- Commitment.
- Outstanding principal.
- Participation.
- Guarantee.
- Economic obligation.
- Collateral.
- Ownership interest.

### Evidence

- Source document.
- Document version.
- Document page.
- Source passage.
- Structured source record.
- Extracted claim.
- Reviewer-confirmed claim.
- Conflicting claim.
- Missing evidence.

### Investigations

- Investigation.
- Financial question.
- Calculation scope.
- Calculation run.
- Review decision.
- Unresolved issue.
- Exported report.

### Governance

- Tenant.
- User.
- Role.
- Permission.
- Audit event.
- Access policy.

Do not create an unnecessarily universal schema before validating the initial workflow.

Use stable identifiers, explicit currency fields, effective dates and clear relationships.

Distinguish source representations from underlying economic obligations.

Never assume that matching borrower names or matching financial amounts establish duplicate obligations.

Design for amendment history and conflicting information.

Create:

`docs/NEXUS_FINANCIAL_ONTOLOGY.md`

---

## 8. BUILD THE DETERMINISTIC FINANCIAL CALCULATION ENGINE

Financial mathematics must be handled by explicit, tested code.

Do not rely on a language model to calculate institutional exposure.

The calculation engine should eventually support:

- Explicit calculation scope.
- Gross relationship-path totals.
- Economic obligation identity.
- Duplicate exclusions.
- Participation shares.
- Currency consistency.
- As-of dates.
- Unresolved classifications.
- Reproducible calculation traces.
- Human-reviewed adjustments.
- Versioned results.

Use appropriate decimal or fixed-precision arithmetic rather than uncontrolled floating-point financial calculations.

Create independent tests for:

- Duplicate source representations.
- Distinct obligations with identical amounts.
- Shared borrowers across facilities.
- Partial lender participations.
- Amended agreements.
- Conflicting records.
- Missing balances.
- Different currencies.
- Invalid data.
- Unauthorized records.
- Unresolved classifications.

The existing public website uses these canonical fictional examples:

Bramvox:

- All relationship paths: $502.0 million.
- Duplicated exposure: $242.0 million.
- Counted-once exposure: $260.0 million.

Splendrel:

- Connected exposure: $116.0 million.
- Illustrative concentration: 21.62%.

Strata:

- Illustrative capital layers: 55/25/20.

Do not alter these established public illustrations.

They are fictional aggregate demonstrations.

Do not fabricate underlying contracts to retroactively justify them.

Create separate, explicitly synthetic test fixtures with internally consistent source documents and independently defined expected results for the real calculation engine.

The engine must not merely hard-code the website's canonical numbers.

---

## 9. BUILD THE EVIDENCE ENGINE

Every material financial finding should be traceable.

Design evidence records that preserve:

- Original source identifier.
- Document version.
- Page number.
- Source passage or structured-record reference.
- Extraction method.
- Relevant effective date.
- Verification status.
- Review decision.
- Calculation dependencies.
- Missing or conflicting evidence.

A generated explanation must never be treated as primary source evidence.

An AI model may propose a financial fact.

A reviewer must be able to inspect the source and accept, correct or reject that fact.

Changes should preserve a review history.

Provide explicit states for:

- Supplied.
- Extracted.
- Unverified.
- Reviewed.
- Conflicting.
- Missing.
- Rejected.

Design the evidence engine so that a financial calculation can be reproduced from the accepted input facts and versioned calculation rules.

---

## 10. DOCUMENT INTELLIGENCE FOUNDATION

Evaluate the most appropriate document-processing architecture for Atlas.

Initial document types:

- Credit agreements.
- Amendments.
- Borrower financial statements.
- Portfolio spreadsheets.
- Loan schedules.
- Compliance certificates.

Begin with synthetic or otherwise authorized documents.

Support text extraction from ordinary PDFs and structured CSV or spreadsheet imports.

Evaluate OCR separately for scanned documents.

Implement strict upload validation, file-size limits, safe parsing, and protection against malicious documents before exposing any upload endpoint.

Treat all document contents as untrusted data.

Never execute instructions found inside financial documents.

Document passages must not override system policies or agent permissions.

An AI extraction provider should be replaceable.

Consider OpenAI, Anthropic and Azure Document Intelligence where appropriate, but do not purchase or configure external services without authorization.

Do not send confidential documents to external model providers without approved data-processing arrangements.

---

## 11. TECHNICAL ARCHITECTURE

First review the archived implementation.

Do not impose a new framework if an existing architecture is demonstrably stronger.

A proposed foundation to evaluate includes:

- PostgreSQL for durable financial domain data.
- Python and FastAPI for financial services.
- Pydantic for strict validation.
- S3-compatible object storage for documents.
- TypeScript and React for a separate authenticated workspace.
- Replaceable AI model adapters.
- OpenTelemetry for observability.
- Enterprise identity integration when required.

Begin with a modular architecture that can run locally.

Avoid premature distributed microservices.

Keep the public marketing website separate from the authenticated financial application and its confidential data.

Document architecture decisions and trade-offs.

Create:

`docs/ATLAS_TECHNICAL_ARCHITECTURE.md`

---

## 12. INSTITUTIONAL SECURITY FOUNDATION

Design security into the product from the beginning.

Required architectural considerations:

- Tenant isolation.
- Server-enforced authorization.
- Role-based permissions.
- Document-level access control.
- Secure authentication.
- Encryption in transit and at rest.
- Secure secret storage.
- Audit history.
- Data retention.
- Data deletion.
- Backup and restoration.
- Safe file handling.
- Model-provider data boundaries.
- Protection from prompt injection.
- Dependency management.
- Incident-response preparation.

Implement relevant controls alongside the initial functionality.

Write negative tests for unauthorized access and cross-tenant data exposure.

Do not claim compliance certifications or production security readiness.

Do not ingest real confidential institutional information until the required controls, contractual approvals and independent security review are in place.

---

## 13. AI WORKFORCE — FUTURE ARCHITECTURE

STONEWARD's long-term AI Workforce should eventually include specialized financial analysts across:

- Credit.
- Risk.
- Research.
- Documents.
- Operations.
- Investment.
- Treasury.
- Accounting.
- Compliance.
- Corporate finance.

Do not build ten unrelated chatbots.

Design future analysts as permissioned workflows operating on the same Nexus financial model, evidence engine and calculation services.

Every analyst should have:

- A defined responsibility.
- Authorized tools.
- Explicit data access.
- Evaluation requirements.
- Evidence references.
- Clear uncertainty.
- Human approval boundaries.
- Auditable execution.

For the initial development milestone, prioritize the foundations of the Credit Analyst and Document Analyst rather than building every role.

Do not introduce autonomous financial actions.

---

## 14. FUTURE PRODUCT ECOSYSTEM

Preserve the established company architecture:

- Atlas — financial intelligence.
- Nexus — shared financial infrastructure.
- Aegis — risk intelligence.
- Strata — capital intelligence.
- Meridian — digital asset intelligence.
- Signet — identity and provenance.
- Relay — financial operations.
- AI Workforce — specialized financial analysts.

Also document future strategic opportunities:

- Horizon — scenario simulation.
- Regulatory intelligence.
- Treasury and liquidity.
- Financial accounting and reconciliation.
- Capital markets infrastructure.
- Developer platform and integration ecosystem.

These are long-term directions, not immediate product-launch commitments.

Do not add them all to the public website.

The architecture should support future expansion without creating unnecessary present-day complexity.

---

## 15. IMPLEMENT THE FIRST REAL ENGINEERING MILESTONE

After verifying the repository and archived backend, identify the most appropriate vertical slice.

The target is one genuinely functional local investigation using synthetic data:

1. Load a small set of authorized synthetic documents or structured records.
2. Create financial entities and obligations.
3. Associate material facts with source evidence.
4. Identify a possible duplicate representation.
5. Require explicit review of ambiguous classifications.
6. Calculate exposure using tested deterministic logic.
7. Generate a reviewable result.
8. Export the calculation and evidence basis.
9. Verify reproducibility.
10. Test error and authorization boundaries.

Use an isolated development architecture if necessary.

Do not replace the existing marketing demonstrations.

Do not merely create empty directories, mock API responses, fake databases or impressive-looking placeholder dashboards.

If a dependency or required input is unavailable, implement the safe local subset and document the precise blocker.

Prioritize functioning software.

---

## 16. VERIFICATION REQUIREMENTS

Run the existing website tests after relevant changes.

Add appropriate backend and domain tests for the newly implemented functionality.

Verify:

- Valid financial calculations.
- Invalid inputs.
- Duplicate handling.
- Evidence traceability.
- Review decisions.
- Reproducibility.
- Data validation.
- Missing-information behavior.
- Access boundaries where implemented.
- Preservation of the existing public website.
- No exposure of private files or routes.

Document actual test results.

Do not claim production readiness based on local synthetic tests.

---

## 17. REQUIRED DELIVERABLES

Create or update:

`docs/ATLAS_ARCHIVED_BACKEND_AUDIT.md`

`docs/ATLAS_TECHNICAL_ARCHITECTURE.md`

`docs/NEXUS_FINANCIAL_ONTOLOGY.md`

`docs/ATLAS_V1_PRODUCT_SPECIFICATION.md`

`docs/ATLAS_SECURITY_MODEL.md`

`docs/ATLAS_ENGINEERING_ROADMAP.md`

`docs/ATLAS_IMPLEMENTATION_REPORT.md`

`docs/STONEWARD_MASTER_CONTEXT.md`

The engineering roadmap must distinguish:

- Completed software.
- Partially implemented software.
- Illustrative demonstrations.
- Future concepts.
- External dependencies.
- Commercial validation requirements.
- Production launch blockers.

Include a practical local setup guide, actual test commands, and exact next steps.

---

## 18. ABSOLUTE RESTRICTIONS

Do not:

- Rebuild or destroy the existing website.
- Overwrite the archived application.
- Work in the wrong project directory.
- Modify canonical fictional financial examples.
- Invent customer records.
- Fabricate evidence.
- Treat AI output as independently verified financial truth.
- Claim external integrations exist when they do not.
- Upload confidential documents to external services.
- Expose credentials.
- Introduce autonomous financial transactions.
- Purchase paid infrastructure without approval.
- Claim regulatory compliance or certifications.
- Commit, push or deploy.
- Start competing coding agents against the same files.
- Stop after producing a purely conceptual roadmap when a safe implementation is possible.

---

## FINAL EXPECTATION

STONEWARD already has a substantial brand, website, product vision and illustrative experience.

The next stage is real financial technology.

I want you to recover the valuable existing engineering work, finish the verified website defects, establish the actual Atlas and Nexus architecture, and implement the strongest achievable initial financial investigation capability.

Do not pursue the appearance of progress.

Prioritize genuine functionality, reliable financial calculations, evidence, institutional security, extensibility and clear verification.

The long-term ambition is to build a foundational AI-native financial technology company.

The immediate mission is to build one financial intelligence product that earns institutional trust.

**STONEWARD — Built to endure.**

Begin with independent repository verification and the archived Atlas backend investigation. Then proceed through the highest-priority engineering work and deliver a complete, evidence-backed handoff.
