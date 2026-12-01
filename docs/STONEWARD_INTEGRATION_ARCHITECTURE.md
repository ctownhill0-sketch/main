# Stoneward integration architecture

28 November 2026. Atlas has a functioning local manual CSV/PDF import path. No Microsoft Graph, SharePoint, S&P Global, PitchBook, Codat, nCino, Snowflake, Databricks, Addepar, Box, Docusign or enterprise identity integration is implemented by this phase. These names identify potential future sources, not partners or connected services.

## Working local reference connector

`atlas/src/connector-interface.mjs` exports `LOCAL_CONNECTOR` and `prepareLocalFileImport(input)`. The latter delegates directly to the existing `prepareImport` service and actual CSV/PDF parser. It preserves the parser's `{data,parsed}` result and adds `connector` metadata in format `atlas.connector-import/1`.

The metadata records the connector/version, `state:"prepared"`, the real source file name/MIME/byte count/SHA-256, actual parser/version and passage count, `networkRequests:0`, `synchronization:"manual-import-only"` and `provenance:"operator-supplied-file"`. It explicitly reports `authorization:"not-evaluated-by-parser"` and `licensing:"source-rights-not-verified"`. A parser must not attest to permissions or licensing it did not evaluate.

The caller must authorize the current tenant/investigation/source scope before parsing, revalidate the live session after asynchronous parsing and call `commitImport` under its existing authorization and transaction boundaries. The connector wrapper itself neither opens a persistent connection nor writes documents, claims, import history or review decisions. Persistent history belongs to the service's document/version/import and audit records. An exported module is not an alternate authenticated endpoint.

The inherited upload controls remain authoritative: bounded canonical base64, plain CSV/PDF names, consistent MIME/signature, UTF-8 CSV with fixed headers, record/field/size budgets, rejection of formula/control payloads and duplicate source keys, bounded selectable-text PDF extraction in a child process, PDF active-content rejection and explicit errors for unsupported/textless documents. OCR, XLSX and external synchronization are unimplemented.

## Connector specification for future adapters

| Concern | Required contract | Current local behavior |
| --- | --- | --- |
| Authentication | Server-managed credential reference, provider identity and explicit connection owner; credentials never enter a source record or browser response | Existing application session only; no third-party credential |
| Permission scopes | Exact tenant, investigation, source collection and operation scopes; deny ungranted reads/writes | The calling service checks membership, investigation and restricted-document access |
| Tenant isolation | Bind every connection, cursor, job, source version and audit event to a tenant; cross-tenant IDs fail closed | Existing scoped document/import service remains authoritative |
| Data mapping | Versioned source-to-domain mapping with original source references and unsupported-field errors | Existing CSV fact schema and actual PDF page text; no semantic PDF fact invention |
| Provenance | Provider/source IDs, retrieval time, content hash, original version/ETag, parser/mapping version and licensing classification | Operator-supplied immutable source bytes, SHA-256 and actual parser metadata |
| Import history | Persist actor, scope, source version, status/error, duplicate/version decision and mapping version | Application import/version/audit records; the wrapper reports preparation only |
| Synchronization | Explicit mode, checkpoint, idempotency key, deletion/tombstone semantics and conflict policy | Manual uploads only; no background polling, cursor or remote deletion |
| Revocation | Stop new work, cancel or quarantine pending work, revoke credentials and recheck access before commit/read | Recheck current application authorization before committing parsed files and reading stored results |
| Error handling | Stable error codes, source-free safe messages, bounded retryable failures and partial-import policy | Existing validation/parser errors; successful preparation does not partially commit |
| Rate limits | Provider-specific concurrency, request budgets, backoff and retry ceilings | Existing file/parser/import budgets; no remote request rate |
| Licensing | Record entitlement/approved usage, retention, redistribution and downstream-model restrictions; deny unsupported use | Operator supplies authorized synthetic files; source rights are not automatically verified |
| Retention | Explicit source/document/job retention and deletion ownership; preserve necessary audit evidence by policy | Existing private local state; no new retention/deletion service |

Future adapters should return a prepared normalized source bundle plus provenance and mapping versions, then use the same authorized service commit path as local imports. An adapter must not write domain tables directly, automatically accept proposed facts or invoke external models. Authorization and source licensing must be evaluated again when a destination or downstream use changes.

## Source version and duplicate handling

File identity means equality of original source byte hashes within the authorized investigation. It does not establish economic obligation identity. Document versions remain immutable; a new version must be an explicit controlled operation, with source lineage preserved. Repeated records can describe one obligation, or distinct obligations can have identical values; those financial identities require explicit human review.

`compareDocumentVersions` in `atlas/src/document-intelligence.mjs` compares exact extracted row/page references and returns actual before/after text and hashes. The calling service must authorize both versions and verify original-file integrity before invoking it. A positional change is not an amendment interpretation. Matching original-byte hashes can coexist with differing extraction output; the comparison reports both facts independently.

## Operational boundaries and next steps

No external API, subscription, provider SDK, secret lookup or network transmission is added by the connector interface. The existing separate local identity/domain stores, file restrictions and private backup workflow remain in force. Local plaintext state and local HTTP development sessions are not a production institutional data boundary.

The local connector test uses the actual synthetic CSV fixture, checks real source hash/parser/passages and metadata, and verifies that invalid names/MIME types retain the existing parser rejection. Provider-unavailability tests confirm no implicit request through the disabled provider facade. The owned document/workflow suites passed 13/13 tests in their initial completed run; final application tests and restart checks are recorded in the phase implementation/evaluation reports.

The next external integration should be selected from an approved design partner's actual workflow, licensing and security constraints. Implement one connector against a bounded authorized test account with negative tenant/scope/revocation tests and durable synchronization history before presenting it as connected. Vendor logos and partnership claims remain absent until supported by real authorization.
