/**
 * Nexus core — the first shared STONEWARD ontology.
 *
 * A small, dependency-free vocabulary and graph contract that every product can
 * build on. Atlas is the first (and currently only) producer: it projects a
 * verified, replayable investigation run into this shape (atlas/src/nexus-projection.mjs).
 *
 * Deliberate limits, matching docs/NEXUS_FINANCIAL_ONTOLOGY.md:
 * - Identity is a stable opaque source identifier scoped to one tenant. Names and
 *   amounts are attributes, never identity keys. Nothing here merges two nodes.
 * - An economic obligation is distinct from the source representations that
 *   describe it; only an explicit reviewed `represents` edge links them.
 * - Roles (borrower, holder) are edge types, not entity kinds.
 * - Time is explicit: an edge or node may carry `validFrom`/`validTo` effective
 *   dates. `graphAsOf` reconstructs history from those dates alone.
 * - Money stays a decimal string. Nexus performs no arithmetic.
 */
import { createHash } from "node:crypto";

export const NEXUS_CORE_VERSION = "nexus.core/1";
export const NEXUS_GRAPH_FORMAT = "nexus.graph/1";
/** The private-credit profile implemented by the Atlas funded-principal engine. */
export const PRIVATE_CREDIT_PROFILE = "nexus.private-credit/1";

export class NexusError extends Error {
  constructor(code, message, details = []) {
    super(message);
    this.name = "NexusError";
    this.code = code;
    this.details = details;
  }
}
const fail = (code, message, details) => {
  throw new NexusError(code, message, details);
};

/** Node kinds. `identity` says what the stable key denotes; it never says "verified". */
export const NODE_KINDS = Object.freeze({
  "legal-entity": "A source-supplied entity identifier. Unverified as a legal identity unless a later reviewed decision says otherwise.",
  facility: "A reviewed financing arrangement grouping; membership never collapses obligations.",
  "economic-obligation": "The underlying obligation an investigation intends to count, as assigned by explicit review.",
  "holder-position": "One holder's reviewed participation slice in one obligation.",
  "source-representation": "One imported appearance of an asserted amount or relationship, with its own effective date.",
  "evidence-passage": "A hash-preserved primary-source passage or structured record locator.",
  "document-version": "One immutable supplied version of a source document.",
  "source-document": "The logical supplied document across its versions.",
  "review-decision": "An append-only human decision on one revision of a representation.",
  "calculation-run": "An immutable, replayable deterministic calculation.",
  investigation: "The scoped analytical question and authorization boundary.",
});

/** Edge types with their only permitted endpoint kinds. */
export const EDGE_TYPES = Object.freeze({
  "obligor-of": { from: "legal-entity", to: "economic-obligation", meaning: "The entity is the reviewed borrower of the obligation." },
  holds: { from: "legal-entity", to: "holder-position", meaning: "The entity holds the participation position." },
  "position-in": { from: "holder-position", to: "economic-obligation", meaning: "The position is a slice of the obligation." },
  "within-facility": { from: "economic-obligation", to: "facility", meaning: "Reviewed, source-literal facility classification." },
  represents: { from: "source-representation", to: "holder-position", meaning: "Explicit reviewed classification of a representation; effective until superseded." },
  "evidenced-by": { from: "source-representation", to: "evidence-passage", meaning: "The primary passage behind the representation." },
  "passage-in": { from: "evidence-passage", to: "document-version", meaning: "Where the passage was extracted." },
  "version-of": { from: "document-version", to: "source-document", meaning: "Immutable version lineage." },
  "reviewed-in": { from: "source-representation", to: "review-decision", meaning: "The decision that accepted or rejected this revision." },
  supersedes: { from: "source-representation", to: "source-representation", meaning: "Explicit reviewed amendment; the older record is kept, not erased." },
  "computed-from": { from: "calculation-run", to: "source-representation", meaning: "Input to the run, with the engine's treatment." },
  "scoped-to": { from: "calculation-run", to: "investigation", meaning: "Authorization and question boundary." },
  // Additive to nexus.core/1 (1 Dec 2026). Graphs without such decisions are unchanged.
  "identity-decision": { from: "legal-entity", to: "legal-entity", meaning: "The latest recorded human decision on whether two supplied identifiers denote one entity. Never merges the nodes." },
});
export const IDENTITY_DECISIONS = Object.freeze(["same-entity", "distinct", "unresolved"]);

const ID_PART = /^[A-Za-z0-9][A-Za-z0-9_.:@-]{0,159}$/;
const DATE = /^\d{4}-\d{2}-\d{2}$/;
const part = (value, what) => {
  if (typeof value !== "string" || !ID_PART.test(value))
    fail("invalid_identifier", `A stable ${what} identifier is required.`, [{ value }]);
  return value;
};
const effective = (value, what) => {
  if (value === undefined || value === null) return null;
  if (typeof value !== "string" || !DATE.test(value) || new Date(value + "T00:00:00Z").toISOString().slice(0, 10) !== value)
    fail("invalid_date", `${what} must be a real ISO calendar date.`, [{ value }]);
  return value;
};

/** Stable, tenant-scoped node identifier: nx:<kind>/<tenant>/<local>. IDs never contain "/". */
export function nodeId(kind, tenantId, localId) {
  if (!NODE_KINDS[kind]) fail("unknown_kind", "Unknown Nexus node kind.", [{ kind }]);
  return `nx:${kind}/${part(tenantId, "tenant")}/${part(localId, kind)}`;
}
export function parseNodeId(id) {
  const m = typeof id === "string" && /^nx:([a-z-]+)\/([^/]+)\/([^/]+)$/.exec(id);
  if (!m || !NODE_KINDS[m[1]] || !ID_PART.test(m[2]) || !ID_PART.test(m[3]))
    fail("invalid_node_id", "Not a Nexus node identifier.", [{ id }]);
  return { kind: m[1], tenantId: m[2], localId: m[3] };
}

const compare = (a, b) => (a < b ? -1 : a > b ? 1 : 0);
function normalize(v) {
  if (Array.isArray(v)) return v.map(normalize);
  if (v && typeof v === "object")
    return Object.fromEntries(Object.keys(v).sort().map((k) => [k, normalize(v[k])]));
  return v;
}
export const canonicalJson = (value) => JSON.stringify(normalize(value));
const hash = (value) => createHash("sha256").update(canonicalJson(value)).digest("hex");
const lineageKey = (l) => canonicalJson(l);
const mergeLineage = (a = [], b = []) =>
  [...new Map([...a, ...b].map((l) => [lineageKey(l), l])).values()].sort((x, y) => compare(lineageKey(x), lineageKey(y)));

/**
 * Graph builder for one tenant. Adding the same node twice is allowed only with
 * identical kind and attributes (its lineage is unioned); anything else is a
 * conflict, because silently picking one would be an implicit merge.
 */
export function createGraph({ tenantId, profile }) {
  part(tenantId, "tenant");
  if (profile !== PRIVATE_CREDIT_PROFILE) fail("unknown_profile", "Unsupported Nexus profile.", [{ profile }]);
  const nodes = new Map(), edges = new Map();
  const api = {
    tenantId,
    profile,
    node(kind, localId, { attributes = {}, lineage = [], validFrom = null, validTo = null } = {}) {
      const id = nodeId(kind, tenantId, localId),
        value = { id, kind, attributes: normalize(attributes), validFrom: effective(validFrom, "validFrom"), validTo: effective(validTo, "validTo") },
        prior = nodes.get(id);
      if (prior) {
        const { lineage: _, ...same } = prior;
        if (canonicalJson(same) !== canonicalJson(value))
          fail("conflicting_node", "The same Nexus identity was asserted with different facts.", [{ id }]);
        prior.lineage = mergeLineage(prior.lineage, lineage);
      } else nodes.set(id, { ...value, lineage: mergeLineage([], lineage) });
      return id;
    },
    edge(type, from, to, { attributes = {}, lineage = [], validFrom = null, validTo = null } = {}) {
      const spec = EDGE_TYPES[type];
      if (!spec) fail("unknown_edge_type", "Unknown Nexus edge type.", [{ type }]);
      const id = `${type}|${from}|${to}`,
        value = { id, type, from, to, attributes: normalize(attributes), validFrom: effective(validFrom, "validFrom"), validTo: effective(validTo, "validTo") },
        prior = edges.get(id);
      if (prior) {
        const { lineage: _, ...same } = prior;
        if (canonicalJson(same) !== canonicalJson(value))
          fail("conflicting_edge", "The same Nexus relationship was asserted with different facts.", [{ id }]);
        prior.lineage = mergeLineage(prior.lineage, lineage);
      } else edges.set(id, { ...value, lineage: mergeLineage([], lineage) });
      return id;
    },
    toJSON() {
      return sealGraph({
        format: NEXUS_GRAPH_FORMAT,
        core: NEXUS_CORE_VERSION,
        profile,
        tenantId,
        nodes: [...nodes.values()],
        edges: [...edges.values()],
      });
    },
  };
  return api;
}

function sealGraph(graph) {
  const body = {
    ...graph,
    nodes: [...graph.nodes].sort((a, b) => compare(a.id, b.id)),
    edges: [...graph.edges].sort((a, b) => compare(a.id, b.id)),
  };
  delete body.graphHash;
  const issues = validateGraph(body);
  if (issues.length) fail("invalid_graph", "The Nexus graph violates the core contract.", issues);
  return { ...body, graphHash: hash(body) };
}

/** Returns a list of contract violations; empty means valid. */
export function validateGraph(graph) {
  const issues = [];
  if (graph?.format !== NEXUS_GRAPH_FORMAT || graph.core !== NEXUS_CORE_VERSION)
    return [{ code: "unknown_format" }];
  const nodes = new Map();
  for (const n of graph.nodes || []) {
    let parsed;
    try {
      parsed = parseNodeId(n.id);
    } catch {
      issues.push({ code: "invalid_node_id", id: n.id });
      continue;
    }
    if (parsed.kind !== n.kind) issues.push({ code: "kind_mismatch", id: n.id });
    if (parsed.tenantId !== graph.tenantId) issues.push({ code: "cross_tenant_node", id: n.id });
    if (nodes.has(n.id)) issues.push({ code: "duplicate_node", id: n.id });
    if (n.validFrom && n.validTo && n.validTo <= n.validFrom) issues.push({ code: "invalid_interval", id: n.id });
    nodes.set(n.id, n);
  }
  const seen = new Set();
  for (const e of graph.edges || []) {
    const spec = EDGE_TYPES[e.type];
    if (!spec) {
      issues.push({ code: "unknown_edge_type", id: e.id });
      continue;
    }
    if (seen.has(e.id)) issues.push({ code: "duplicate_edge", id: e.id });
    seen.add(e.id);
    const from = nodes.get(e.from), to = nodes.get(e.to);
    if (!from || !to) issues.push({ code: "dangling_edge", id: e.id });
    else if (from.kind !== spec.from || to.kind !== spec.to) issues.push({ code: "endpoint_kind", id: e.id });
    if (e.from === e.to) issues.push({ code: "self_edge", id: e.id });
    if (e.validFrom && e.validTo && e.validTo <= e.validFrom) issues.push({ code: "invalid_interval", id: e.id });
  }
  // Identity decisions are undirected: one edge per pair, stored with the lexically smaller ID first.
  const pairs = new Set();
  for (const e of graph.edges || []) {
    if (e.type !== "identity-decision") continue;
    if (!IDENTITY_DECISIONS.includes(e.attributes?.decision)) issues.push({ code: "invalid_identity_decision", id: e.id });
    if (!(e.from < e.to)) issues.push({ code: "identity_decision_order", id: e.id });
    const pair = [e.from, e.to].sort().join("|");
    if (pairs.has(pair)) issues.push({ code: "duplicate_identity_decision", id: e.id });
    pairs.add(pair);
  }
  // An obligation has at most one reviewed borrower at any time: a second one is a conflict to resolve, not a merge.
  const obligors = new Map();
  for (const e of graph.edges || []) if (e.type === "obligor-of") obligors.set(e.to, [...(obligors.get(e.to) || []), e.from]);
  for (const [obligation, list] of obligors) if (list.length > 1) issues.push({ code: "multiple_obligors", id: obligation });
  return issues;
}

const activeAt = (item, date) => (!item.validFrom || item.validFrom <= date) && (!item.validTo || date < item.validTo);

/**
 * Historical reconstruction from effective dates alone: keep what was in force on
 * `date`. Edges whose endpoints are not in force are dropped as well.
 */
export function graphAsOf(graph, date) {
  effective(date, "as-of date");
  if (validateGraph(graph).length) fail("invalid_graph", "Only a valid Nexus graph can be reconstructed.");
  const nodes = graph.nodes.filter((n) => activeAt(n, date)),
    ids = new Set(nodes.map((n) => n.id)),
    edges = graph.edges.filter((e) => activeAt(e, date) && ids.has(e.from) && ids.has(e.to));
  const { graphHash: _, ...rest } = graph;
  return sealGraph({ ...rest, asOf: date, nodes, edges });
}

/** Direct neighbourhood of a node: what it is, where it came from, what depends on it. */
export function neighbourhood(graph, id) {
  const node = graph.nodes.find((n) => n.id === id);
  if (!node) fail("unknown_node", "No such node in this graph.", [{ id }]);
  return {
    node,
    outgoing: graph.edges.filter((e) => e.from === id),
    incoming: graph.edges.filter((e) => e.to === id),
  };
}
