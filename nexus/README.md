# Nexus core (`nexus.core/1`)

The first shared STONEWARD ontology. It is one dependency-free module, `ontology.mjs`, that every product can import. Atlas is its first and currently only producer.

- **Node kinds:** legal entity, facility, economic obligation, holder position, source representation, evidence passage, document version, source document, review decision, calculation run, investigation.
- **Edge types:** each one has fixed endpoint kinds, for example `represents` (representation → position), `obligor-of` (entity → obligation), `supersedes`, `evidenced-by` and `computed-from`. Roles are edges, not entity kinds.
- **Stable IDs:** `nx:<kind>/<tenant>/<source-id>`. They are tenant-scoped and never derived from names or amounts.
- **Identity decisions:** `identity-decision` (entity ↔ entity, one undirected edge per pair) carries the latest recorded human decision: `same-entity`, `distinct` or `unresolved`. Both identifiers stay separate nodes.
- **No implicit merges:** re-asserting an identity with different facts throws `conflicting_node` or `conflicting_edge`. An obligation with two reviewed borrowers is invalid.
- **Time:** `validFrom`/`validTo` effective dates. `graphAsOf(graph, date)` reconstructs history from those dates alone.
- **Determinism:** graphs are sorted, validated and sealed with a SHA-256 `graphHash`. Nexus performs no arithmetic.

The private-credit profile string `nexus.private-credit/1` is defined here, and Atlas's `ONTOLOGY_VERSION` re-exports it. Its value is unchanged, so existing result hashes are unchanged.

Atlas projects a reproduced run with `atlas/src/nexus-projection.mjs`. The projection is served read-only at `GET /api/tenants/:t/investigations/:i/runs/:run/nexus[?asOf=YYYY-MM-DD]`, with the same access check as `/analysis`. It also includes the investigation's current entity-relationship decisions. These are labeled as current rather than part of the run snapshot, so adding a decision changes `graphHash` but never the run or its totals. It refuses to return a graph whose counted-once `computed-from` contributions do not reconcile to the run.

Tests: `node --test nexus/test/` (also part of `npm test`) and `atlas/test/nexus-projection.test.mjs`.

Out of scope for now: commitments, guarantees, collateral, ownership, verified legal identity, cross-tenant links, persistence of the graph and any public API. See `docs/NEXUS_FINANCIAL_ONTOLOGY.md`.
