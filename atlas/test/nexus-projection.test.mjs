/** Atlas -> shared Nexus core. Independently authored synthetic fixtures only. */
import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { calculateExposure, canonical, DomainError, ONTOLOGY_VERSION } from "../src/domain.mjs";
import { materializeEvaluationCase } from "../src/evaluate.mjs";
import { buildReportingDateHistory } from "../src/intelligence.mjs";
import { projectRunToNexus } from "../src/nexus-projection.mjs";
import { validateGraph, parseNodeId, PRIVATE_CREDIT_PROFILE } from "../../nexus/ontology.mjs";

const dataset = JSON.parse(readFileSync(new URL("../fixtures/phase2-financial-evaluation.json", import.meta.url), "utf8"));
const report = (input) => ({ format: "atlas.investigation-report/1", reproduced: true, syntheticOnly: true, input, result: calculateExposure(input.scope, input.records) });
const fromCase = (id) => report(materializeEvaluationCase(dataset, dataset.cases.find((c) => c.id === id)));
const local = (id) => parseNodeId(id).localId;
const fails = (fn, code) => assert.throws(fn, (e) => e instanceof DomainError && e.code === code, "Expected " + code);

test("Atlas's ontology version is the shared Nexus private-credit profile", () => {
  assert.equal(ONTOLOGY_VERSION, PRIVATE_CREDIT_PROFILE);
});

test("a duplicate representation and an equal-amount independent obligation stay distinct in Nexus", () => {
  const run = fromCase("duplicate-partial-with-independent-borrower"), before = canonical(run);
  const { graph, reconciles, counts } = projectRunToNexus(run);
  assert.equal(reconciles, true);
  assert.deepEqual(validateGraph(graph), []);
  assert.equal(counts.byKind["economic-obligation"], 2, "same 84000 amount does not merge obligations");
  assert.equal(counts.byKind["source-representation"], 3);
  // Two representations point at one reviewed position; it is not duplicated as a node.
  const rep = graph.edges.filter((e) => e.type === "represents" && local(e.to) === "synthetic-position-elm-a").map((e) => local(e.from)).sort();
  assert.deepEqual(rep, ["partial-a", "partial-a-copy"]);
  const treatments = Object.fromEntries(graph.edges.filter((e) => e.type === "computed-from").map((e) => [local(e.to), e.attributes.treatment]));
  assert.deepEqual(treatments, { "partial-a": "counted-once", "partial-a-copy": "duplicate-representation", "partial-b": "counted-once" });
  assert.equal(graph.nodes.filter((n) => n.kind === "legal-entity").every((n) => n.attributes.identityStatus === "supplied-unverified"), true);
  assert.deepEqual(graph.edges.filter((e) => e.type === "within-facility").map((e) => [local(e.from), local(e.to)]), [
    ["synthetic-obligation-cedar-b", "synthetic-facility-b"],
    ["synthetic-obligation-elm-a", "synthetic-facility-a"],
  ]);
  // Every representation reaches its passage, version and document.
  for (const r of run.input.records) {
    const ev = graph.edges.find((e) => e.type === "evidenced-by" && local(e.from) === r.id);
    assert.equal(local(ev.to), r.evidence.id);
  }
  assert.equal(canonical(run), before, "projection is read-only");
  assert.equal(canonical(projectRunToNexus(run)), canonical(projectRunToNexus(run)), "deterministic");
});

test("Nexus as-of reconstruction agrees with the engine's reporting-date history", () => {
  const input = materializeEvaluationCase(dataset, {
    id: "nexus-history",
    records: [
      { id: "n-elm-jan", sourceText: "SYNTHETIC agreement: Elm USD 84000.00; Ridge participation 0.375; effective 2026-01-01.", share: "0.375" },
      { id: "n-cedar-mar", sourceText: "SYNTHETIC schedule: Cedar USD 84000.00; Ridge participation 0.125; effective 2026-03-01.", share: "0.125", effectiveDate: "2026-03-01", borrowerId: "synthetic-borrower-cedar", obligationId: "synthetic-obligation-cedar-b", positionId: "synthetic-position-cedar-b" },
      { id: "n-elm-jun", sourceText: "SYNTHETIC amendment: Elm USD 80000.00; Ridge participation 0.375; effective 2026-06-01.", share: "0.375", amount: "80000.00", effectiveDate: "2026-06-01", supersedes: "n-elm-jan" },
    ],
  });
  const run = report(input), history = buildReportingDateHistory(run);
  for (const point of history.points) {
    const { graph } = projectRunToNexus(run, { asOf: point.asOf });
    assert.equal(graph.asOf, point.asOf);
    assert.equal(graph.nodes.filter((n) => n.kind === "holder-position").length, point.positions, point.asOf);
    const inForce = graph.edges.filter((e) => e.type === "represents").map((e) => local(e.from)).sort();
    const counted = point.asOf === "2026-01-01" ? ["n-elm-jan"] : point.asOf === "2026-03-01" ? ["n-cedar-mar", "n-elm-jan"] : ["n-cedar-mar", "n-elm-jun"];
    assert.deepEqual(inForce, counted, point.asOf);
  }
  const full = projectRunToNexus(run).graph;
  assert.deepEqual(full.edges.filter((e) => e.type === "supersedes").map((e) => [local(e.from), local(e.to)]), [["n-elm-jun", "n-elm-jan"]]);
  fails(() => projectRunToNexus(run, { asOf: "2026-13-01" }), "invalid_date");
  const tampered = report(input);
  tampered.result.countedOnce = "1.00";
  fails(() => projectRunToNexus(tampered), "integrity_failure");
});
