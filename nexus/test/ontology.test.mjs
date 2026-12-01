import test from "node:test";
import assert from "node:assert/strict";
import {
  createGraph,
  graphAsOf,
  nodeId,
  parseNodeId,
  validateGraph,
  neighbourhood,
  NexusError,
  PRIVATE_CREDIT_PROFILE,
  EDGE_TYPES,
  NODE_KINDS,
} from "../ontology.mjs";

const fails = (fn, code) => assert.throws(fn, (e) => e instanceof NexusError && e.code === code, "Expected " + code);
const small = () => {
  const g = createGraph({ tenantId: "t1", profile: PRIVATE_CREDIT_PROFILE });
  const ob = g.node("economic-obligation", "ob-1", { validFrom: "2026-01-01" }),
    pos = g.node("holder-position", "pos-1", { validFrom: "2026-01-01" }),
    jan = g.node("source-representation", "rep-jan", { validFrom: "2026-01-01", attributes: { amount: "100.00" } }),
    jun = g.node("source-representation", "rep-jun", { validFrom: "2026-06-01", attributes: { amount: "90.00" } });
  g.edge("position-in", pos, ob);
  g.edge("represents", jan, pos, { validFrom: "2026-01-01", validTo: "2026-06-01" });
  g.edge("represents", jun, pos, { validFrom: "2026-06-01" });
  g.edge("supersedes", jun, jan);
  return g;
};

test("node identifiers are stable, tenant-scoped and round-trip", () => {
  const id = nodeId("legal-entity", "tenant-a", "borrower:Elm");
  assert.equal(id, "nx:legal-entity/tenant-a/borrower:Elm");
  assert.deepEqual(parseNodeId(id), { kind: "legal-entity", tenantId: "tenant-a", localId: "borrower:Elm" });
  fails(() => nodeId("person", "t", "x"), "unknown_kind");
  fails(() => nodeId("legal-entity", "t", "a/b"), "invalid_identifier");
  fails(() => parseNodeId("nx:legal-entity/t"), "invalid_node_id");
});

test("every edge type names only declared node kinds", () => {
  for (const spec of Object.values(EDGE_TYPES)) {
    assert.ok(NODE_KINDS[spec.from], spec.from);
    assert.ok(NODE_KINDS[spec.to], spec.to);
  }
});

test("a graph is sorted, hashed and deterministic regardless of insertion order", () => {
  const a = small().toJSON();
  const g = createGraph({ tenantId: "t1", profile: PRIVATE_CREDIT_PROFILE });
  const jun = g.node("source-representation", "rep-jun", { validFrom: "2026-06-01", attributes: { amount: "90.00" } }),
    jan = g.node("source-representation", "rep-jan", { validFrom: "2026-01-01", attributes: { amount: "100.00" } }),
    pos = g.node("holder-position", "pos-1", { validFrom: "2026-01-01" }),
    ob = g.node("economic-obligation", "ob-1", { validFrom: "2026-01-01" });
  g.edge("supersedes", jun, jan);
  g.edge("represents", jun, pos, { validFrom: "2026-06-01" });
  g.edge("represents", jan, pos, { validFrom: "2026-01-01", validTo: "2026-06-01" });
  g.edge("position-in", pos, ob);
  assert.equal(g.toJSON().graphHash, a.graphHash);
  assert.deepEqual(validateGraph(a), []);
});

test("re-asserting an identity with different facts is a conflict, never a silent merge", () => {
  const g = small();
  g.node("source-representation", "rep-jan", { validFrom: "2026-01-01", attributes: { amount: "100.00" }, lineage: [{ recordId: "x" }] });
  fails(() => g.node("source-representation", "rep-jan", { validFrom: "2026-01-01", attributes: { amount: "101.00" } }), "conflicting_node");
  const ob = nodeId("economic-obligation", "t1", "ob-1"), pos = nodeId("holder-position", "t1", "pos-1");
  fails(() => g.edge("position-in", pos, ob, { attributes: { participation: "0.5" } }), "conflicting_edge");
});

test("edge endpoints are type-checked and an obligation cannot have two reviewed borrowers", () => {
  const g = small(), ob = nodeId("economic-obligation", "t1", "ob-1"), pos = nodeId("holder-position", "t1", "pos-1");
  g.edge("position-in", ob, pos); // wrong direction
  fails(() => g.toJSON(), "invalid_graph");
  const h = small();
  h.edge("obligor-of", h.node("legal-entity", "elm"), ob);
  h.edge("obligor-of", h.node("legal-entity", "cedar"), ob);
  try {
    h.toJSON();
    assert.fail("expected invalid graph");
  } catch (e) {
    assert.deepEqual(e.details, [{ code: "multiple_obligors", id: ob }]);
  }
  fails(() => createGraph({ tenantId: "t1", profile: "nexus.everything/1" }), "unknown_profile");
});

test("graphAsOf reconstructs which representation was in force on each date", () => {
  const graph = small().toJSON();
  const represents = (date) =>
    graphAsOf(graph, date).edges.filter((e) => e.type === "represents").map((e) => parseNodeId(e.from).localId);
  assert.deepEqual(represents("2025-12-31"), []);
  assert.deepEqual(represents("2026-01-01"), ["rep-jan"]);
  assert.deepEqual(represents("2026-05-31"), ["rep-jan"]);
  assert.deepEqual(represents("2026-06-01"), ["rep-jun"]);
  const may = graphAsOf(graph, "2026-05-31");
  assert.equal(may.asOf, "2026-05-31");
  assert.equal(may.nodes.some((n) => n.id.endsWith("/rep-jun")), false, "a node not yet effective is absent");
  assert.equal(may.edges.some((e) => e.type === "supersedes"), false, "no dangling edge to a future node");
  fails(() => graphAsOf(graph, "2026-02-30"), "invalid_date");
});

test("tampering with a sealed graph is detected by validation", () => {
  const graph = structuredClone(small().toJSON());
  graph.nodes[0].id = "nx:economic-obligation/other-tenant/ob-1";
  assert.ok(validateGraph(graph).some((i) => i.code === "cross_tenant_node"));
  const g2 = structuredClone(small().toJSON());
  g2.edges.push({ ...g2.edges[0], id: "x", to: "nx:facility/t1/missing" });
  assert.ok(validateGraph(g2).some((i) => i.code === "dangling_edge"));
  const n = neighbourhood(small().toJSON(), nodeId("holder-position", "t1", "pos-1"));
  assert.equal(n.incoming.filter((e) => e.type === "represents").length, 2);
  assert.equal(n.outgoing.length, 1);
});

test("identity decisions are undirected, one per pair, validated, and never merge nodes", () => {
  const g = small(), elm = g.node("legal-entity", "elm"), elmCase = g.node("legal-entity", "ELM");
  const [from, to] = [elm, elmCase].sort();
  g.edge("identity-decision", from, to, { attributes: { decision: "same-entity" } });
  const graph = g.toJSON();
  assert.deepEqual(validateGraph(graph), []);
  assert.equal(graph.nodes.filter((n) => n.kind === "legal-entity").length, 2, "both identifiers remain separate nodes");
  const reversed = small();
  reversed.node("legal-entity", "elm");
  reversed.node("legal-entity", "ELM");
  reversed.edge("identity-decision", to, from, { attributes: { decision: "same-entity" } });
  fails(() => reversed.toJSON(), "invalid_graph");
  const bad = small();
  bad.node("legal-entity", "elm");
  bad.node("legal-entity", "ELM");
  bad.edge("identity-decision", from, to, { attributes: { decision: "merged" } });
  fails(() => bad.toJSON(), "invalid_graph");
});
