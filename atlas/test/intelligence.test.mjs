/** Independently authored Phase II financial expectations; no marketing data or production claim. */
import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { calculateExposure, DomainError, moneyMinor, canonical, sha256 } from "../src/domain.mjs";
import { buildFinancialAnalysis, buildScenario, buildEntityCandidates, buildReportingDateHistory } from "../src/intelligence.mjs";
import { evaluateFinancialDataset, materializeEvaluationCase } from "../src/evaluate.mjs";

const dataset = JSON.parse(readFileSync(new URL("../fixtures/phase2-financial-evaluation.json", import.meta.url), "utf8"));
const caseById = (id) => dataset.cases.find((item) => item.id === id);
function reportFor(id = "duplicate-partial-with-independent-borrower", change) {
  const input = materializeEvaluationCase(dataset, caseById(id));
  if (change) change(input);
  return { format: "atlas.investigation-report/1", reproduced: true, syntheticOnly: true, input, result: calculateExposure(input.scope, input.records) };
}
const fails = (fn, code) => assert.throws(fn, (e) => e instanceof DomainError && e.code === code, "Expected " + code);
const scenarioInput = (report, change = {}) => ({
  baseHash: report.result.resultHash,
  asOf: report.result.scope.asOf,
  currency: report.result.scope.currency,
  obligationId: "synthetic-obligation-elm-a",
  balanceMultiplier: "1.25",
  reason: "Synthetic hypothetical principal sensitivity; not an observed source fact.",
  ...change,
});
const reseal = (report) => {
  report.result = calculateExposure(report.input.scope, report.input.records);
  return report;
};

for (const item of dataset.cases) {
  test("independent evaluation: " + item.id, () => {
    const input = materializeEvaluationCase(dataset, item);
    if (item.expected.error) return fails(() => calculateExposure(input.scope, input.records), item.expected.error);
    const report = { format: "atlas.investigation-report/1", reproduced: true, syntheticOnly: true, input, result: calculateExposure(input.scope, input.records) };
    for (const [key, expected] of Object.entries(item.expected)) assert.equal(report.result[key], expected);
    assert.equal(buildFinancialAnalysis(report).totals.countedOnce, item.expected.countedOnce);
  });
}

test("evaluation CLI core reports actual finite case counts and detects an intentionally wrong expectation", () => {
  const result = evaluateFinancialDataset(dataset);
  assert.equal(result.caseCount, 13);
  assert.equal(result.passed, 13);
  assert.equal(result.failed, 0);
  const changed = structuredClone(dataset);
  changed.cases[0].expected.countedOnce = "1.00";
  const bad = evaluateFinancialDataset(changed);
  assert.equal(bad.failed, 1);
  assert.equal(bad.cases[0].status, "failed");
  assert.equal("accuracy" in result, false);
});

test("analysis sums exact counted-once contributions and traces every duplicate to sources and review", () => {
  const report = reportFor(), before = canonical(report), analysis = buildFinancialAnalysis(report);
  assert.deepEqual(analysis.totals, { gross: "73500.00", duplicateExclusions: "31500.00", countedOnce: "42000.00" });
  assert.deepEqual(analysis.denominator, { amount: "42000.00", currency: "USD", basis: "selected-holder-counted-once" });
  assert.equal(analysis.included.length, 2);
  assert.equal(analysis.excluded.length, 1);
  const excluded = analysis.excluded[0];
  assert.equal(excluded.recordId, "partial-a-copy");
  assert.equal(excluded.treatment, "duplicate-representation");
  assert.equal(excluded.basisRecordId, "partial-a");
  assert.equal(excluded.review.actorId, "synthetic-reviewer");
  assert.equal(excluded.evidence[0].documentId, "phase2-doc-confirmation");
  assert.equal(excluded.evidence[0].interpretation, "baseline-source-reference");
  assert.equal(excluded.evidenceIds[0], "duplicate-partial-with-independent-borrower:source:2");
  for (const groups of Object.values(analysis.grouping)) {
    assert.equal(groups.reduce((sum, g) => sum + moneyMinor(g.countedOnce), 0n), 4200000n);
    assert.equal(groups.flatMap((g) => g.includedRecordIds).length, 2);
    assert.equal(groups.flatMap((g) => g.excludedRecordIds).length, 1);
  }
  assert.equal(analysis.grouping.borrowers.find((g) => g.id === "synthetic-borrower-elm").concentrationBps, "7500");
  assert.equal(analysis.grouping.borrowers.find((g) => g.id === "synthetic-borrower-cedar").concentrationPercent, "25.00");
  assert.equal(analysis.grouping.facilities.find((g) => g.id === "synthetic-facility-a").countedOnce, "31500.00");
  assert.equal(canonical(report), before);
  const { analysisHash, ...basis } = analysis;
  assert.equal(analysisHash, sha256(basis));
});

test("matching amounts and borrower source IDs remain distinct reviewed obligations and facilities", () => {
  const analysis = buildFinancialAnalysis(reportFor("equal-amount-distinct-obligations"));
  assert.equal(analysis.grouping.borrowers.length, 1);
  assert.equal(analysis.grouping.obligations.length, 2);
  assert.equal(analysis.grouping.facilities.length, 2);
  assert.deepEqual(analysis.grouping.obligations.map((g) => g.countedOnce), ["84000.00", "84000.00"]);
  assert.equal(analysis.excluded.length, 0);
});

test("facility hints are inert; incomplete reviewed facility assignments stay unassigned", () => {
  const report = reportFor(undefined, ({ records }) => {
    delete records[0].facilityId;
    records[0].obligationHint = "pretend-this-is-a-facility";
  });
  const analysis = buildFinancialAnalysis(report), unassigned = analysis.grouping.facilities.find((g) => g.id === null);
  assert.equal(unassigned.countedOnce, "31500.00");
  assert.equal(analysis.included.find((r) => r.recordId === "partial-a").facilityStatus, "incomplete");
  assert.equal(analysis.grouping.facilities.some((g) => g.id === "pretend-this-is-a-facility"), false);
  delete report.input.records[1].facilityId;
  const missing = buildFinancialAnalysis(reseal(report));
  assert.equal(missing.included.find((r) => r.recordId === "partial-a").facilityStatus, "unassigned");
});

test("conflicting explicit reviewed facility assignments block instead of selecting a convenient representation", () => {
  const report = reportFor(undefined, ({ records }) => { records[1].facilityId = "synthetic-facility-conflicting"; });
  fails(() => buildFinancialAnalysis(report), "conflicting_facility");
});

test("concentration uses exact minor-unit ratios and ties to even, with null for a zero denominator", () => {
  for (const [amount, bps] of [["0.01", "0"], ["0.03", "2"]]) {
    const report = reportFor("equal-amount-distinct-obligations", ({ records }) => {
      records[0].amount = amount;
      records[1].amount = amount === "0.01" ? "199.99" : "199.97";
    });
    assert.equal(buildFinancialAnalysis(report).grouping.obligations[0].concentrationBps, bps);
  }
  const zero = reportFor("equal-amount-distinct-obligations", ({ records }) => records.forEach((r) => { r.amount = "0.00"; }));
  const analysis = buildFinancialAnalysis(zero);
  assert.equal(analysis.totals.countedOnce, "0.00");
  assert.equal(analysis.grouping.borrowers[0].concentrationPercent, null);
  assert.equal(analysis.grouping.borrowers[0].concentrationBps, null);
});

test("analysis retains exact cents well beyond the JavaScript safe-integer limit", () => {
  const report = reportFor("equal-amount-distinct-obligations", ({ records }) => records.forEach((r) => { r.amount = "9007199254740993.01"; }));
  const analysis = buildFinancialAnalysis(report);
  assert.equal(analysis.totals.countedOnce, "18014398509481986.02");
  assert.equal(analysis.grouping.obligations[0].concentrationPercent, "50.00");
});

test("analysis preserves explicit exclusion reasons for amendments, future records, holder scope and reviewer rejection", () => {
  const amendment = buildFinancialAnalysis(reportFor("explicit-amended-obligation"));
  assert.equal(amendment.excluded[0].treatment, "superseded-amendment");
  assert.equal(amendment.excluded[0].supersededBy, "amend-new");
  const future = buildFinancialAnalysis(reportFor("future-effective-exclusion"));
  assert.equal(future.excluded[0].effectiveDate, "2026-07-01");
  const others = reportFor("equal-amount-distinct-obligations", ({ records }) => {
    records.push({ ...structuredClone(records[0]), id: "outside-holder", lenderId: "synthetic-holder-other" });
    records.push({ ...structuredClone(records[0]), id: "rejected", state: "rejected", review: { actorId: "synthetic-reviewer", reason: "Rejected explicitly for this synthetic example." } });
  });
  const analysis = buildFinancialAnalysis(others);
  assert.deepEqual(analysis.excluded.map((r) => r.treatment), ["outside-holder-scope", "reviewer-rejected"]);
  assert.equal(analysis.grouping.holders.find((g) => g.id === "synthetic-holder-other").countedOnce, "0.00");
});

test("analysis rejects altered totals, trace, engine version and nonhistorical report envelopes", () => {
  for (const mutate of [
    (r) => { r.result.countedOnce = "1.00"; },
    (r) => { r.result.trace[0].contribution = "1.00"; },
    (r) => { r.result.engineVersion = "invented-version"; },
    (r) => { r.input.records[0].amount = "1.00"; },
  ]) {
    const report = reportFor(); mutate(report);
    assert.throws(() => buildFinancialAnalysis(report), DomainError);
  }
  for (const report of [null, {}, { ...reportFor(), reproduced: false }, { ...reportFor(), syntheticOnly: false }, { ...reportFor(), input: undefined }])
    fails(() => buildFinancialAnalysis(report), "invalid_report");
});

test("analysis rechecks explicit input authority and evidence; it does not trust report flags", () => {
  const report = reportFor();
  report.input.scope.authorizedDocumentIds = ["phase2-doc-schedule"];
  fails(() => buildFinancialAnalysis(report), "unauthorized_record");
  const alteredPassage = reportFor(); alteredPassage.input.records[0].evidence.text = "Unhashed changed passage.";
  fails(() => buildFinancialAnalysis(alteredPassage), "invalid_evidence");
});

test("scenario multiplies every active duplicate representation but counts its reviewed position once", () => {
  const report = reportFor(), before = canonical(report), scenario = buildScenario(report, scenarioInput(report));
  assert.deepEqual(scenario.observed, { resultHash: report.result.resultHash, gross: "73500.00", duplicateExclusions: "31500.00", countedOnce: "42000.00" });
  assert.equal(scenario.assumed.gross, "89250.00");
  assert.equal(scenario.assumed.duplicateExclusions, "39375.00");
  assert.equal(scenario.assumed.countedOnce, "49875.00");
  assert.deepEqual(scenario.delta, { gross: "15750.00", duplicateExclusions: "7875.00", countedOnce: "7875.00" });
  assert.equal(scenario.changes.length, 2);
  assert.equal(scenario.changes[0].assumedAmount, "105000.00");
  assert.equal(scenario.assumption.observed, false);
  assert.equal(scenario.assumed.observed, false);
  assert.equal(canonical(report), before);
  assert.notEqual(scenario.hypothetical.input.records, report.input.records);
  for (const source of report.input.records) {
    const hypothetical = scenario.hypothetical.input.records.find((r) => r.id === source.id);
    assert.deepEqual(hypothetical.evidence, source.evidence);
    assert.deepEqual(hypothetical.review, source.review);
    assert.equal(hypothetical.revision, source.revision);
    if (source.obligationId === scenario.assumption.obligationId) {
      assert.equal(hypothetical.scenarioAssumption.kind, "hypothetical-outstanding-principal");
      assert.match(hypothetical.scenarioAssumption.sourceReferencesSupport, /not the assumed amount/);
    } else assert.deepEqual(hypothetical, source);
  }
  const { scenarioHash, ...basis } = scenario;
  assert.equal(scenarioHash, sha256(basis));
  assert.equal(calculateExposure(scenario.hypothetical.input.scope, scenario.hypothetical.input.records).resultHash, scenario.hypothetical.result.resultHash);
});

test("zero and doubled principal scenarios are deterministic assumptions with exact signed deltas", () => {
  const report = reportFor();
  const zero = buildScenario(report, scenarioInput(report, { balanceMultiplier: "0" }));
  assert.equal(zero.assumed.countedOnce, "10500.00");
  assert.equal(zero.delta.countedOnce, "-31500.00");
  const doubled = buildScenario(report, scenarioInput(report, { balanceMultiplier: "2.000000" }));
  assert.equal(doubled.assumed.countedOnce, "73500.00");
  assert.equal(doubled.delta.countedOnce, "31500.00");
  assert.deepEqual(doubled, buildScenario(report, scenarioInput(report, { balanceMultiplier: "2.000000" })));
  const permuted = structuredClone(report);
  permuted.input.records.reverse();
  assert.deepEqual(doubled, buildScenario(permuted, scenarioInput(permuted, { balanceMultiplier: "2.000000" })));
});

test("scenario rounds hypothetical principal to even cents before applying the reviewed participation", () => {
  const report = reportFor("equal-amount-distinct-obligations", ({ records }) => { records[0].amount = "1.01"; });
  const scenario = buildScenario(report, scenarioInput(report, { balanceMultiplier: "0.5" }));
  assert.equal(scenario.changes[0].assumedAmount, "0.50");
  assert.equal(scenario.delta.countedOnce, "-0.51");
});

test("scenario leaves superseded records and historical evidence unchanged", () => {
  const report = reportFor("explicit-amended-obligation"), scenario = buildScenario(report, scenarioInput(report));
  assert.equal(scenario.changes.length, 1);
  assert.equal(scenario.changes[0].recordId, "amend-new");
  assert.equal(scenario.assumed.countedOnce, "37500.00");
  assert.deepEqual(scenario.hypothetical.input.records.find((r) => r.id === "amend-old"), report.input.records.find((r) => r.id === "amend-old"));
});

test("scenario rejects stale basis, scope changes, unsupported obligation and unbounded/implicit assumptions", () => {
  const report = reportFor();
  fails(() => buildScenario(report, scenarioInput(report, { baseHash: "0".repeat(64) })), "stale_scenario_basis");
  fails(() => buildScenario(report, scenarioInput(report, { currency: "EUR" })), "scenario_scope_mismatch");
  fails(() => buildScenario(report, scenarioInput(report, { asOf: "2026-05-31" })), "scenario_scope_mismatch");
  fails(() => buildScenario(report, scenarioInput(report, { asOf: "2026-02-30" })), "invalid_date");
  fails(() => buildScenario(report, scenarioInput(report, { obligationId: "absent-obligation" })), "scenario_obligation_not_in_scope");
  fails(() => buildScenario(report, scenarioInput(report, { interestRate: "0.05" })), "invalid_scenario");
  fails(() => buildScenario(report, scenarioInput(report, { reason: " " })), "invalid_scenario");
  for (const balanceMultiplier of [1, undefined, "-1", "2.1", "3", "1.0000001", "1e0", "NaN", ".5", "01"])
    fails(() => buildScenario(report, scenarioInput(report, { balanceMultiplier })), "invalid_multiplier");
});

const entity = (id, sourceKey, name = "Same Display Name") => ({ id, source_key: sourceKey, source_passage_id: "source:" + id, legal_name: name, state: "unverified-source-identifier", roles_json: '["borrower"]' });
test("entity suggestions normalize only ASCII letter case and never use names, punctuation or amounts", () => {
  const entities = [entity("a", "ELM-001"), entity("b", "elm-001"), entity("c", "ELM001"), entity("d", "different-key")], before = canonical(entities);
  const result = buildEntityCandidates(entities);
  assert.equal(result.automaticMerges, false);
  assert.equal(result.candidates.length, 1);
  assert.deepEqual(result.candidates[0].entityIds, ["a", "b"]);
  assert.deepEqual(result.candidates[0].evidenceIds, ["source:a", "source:b"]);
  assert.equal(result.candidates[0].status, "unreviewed-candidate");
  assert.equal(canonical(entities), before);
  assert.deepEqual(result, buildEntityCandidates([...entities].reverse()));
  assert.equal(buildEntityCandidates([entity("a", "key-a", "Elm"), entity("b", "key-b", "elm")]).candidates.length, 0);
});

test("entity candidate IDs bind source identifiers and evidence inspection remains separate from financial identity", () => {
  const first = buildEntityCandidates([entity("a", "ELM"), entity("b", "elm")]).candidates[0];
  const changed = buildEntityCandidates([entity("a", "Elm"), entity("b", "elm")]).candidates[0];
  assert.notEqual(first.candidateId, changed.candidateId);
  assert.match(first.reason, /may distinguish case/);
  assert.equal("obligationId" in first, false);
  for (const entities of [null, [entity("a", "elm"), entity("a", "ELM")], [entity("a", " ELM")]])
    assert.throws(() => buildEntityCandidates(entities), DomainError);
});

// Reporting-date history. Expected values are hand-computed from the source text:
// Jan 84000 x .375 = 31500; Mar adds Cedar 84000 x .125 = 10500 -> 42000;
// Jun amendment 80000 x .375 = 30000 replaces 31500 -> 40500; Jul is after as-of.
function historyReport() {
  const input = materializeEvaluationCase(dataset, {
    id: "reporting-date-history",
    records: [
      { id: "h-elm-jan", sourceText: "SYNTHETIC agreement: Elm outstanding USD 84000.00; Ridge participation 0.375; effective 2026-01-01.", share: "0.375" },
      { id: "h-cedar-mar", sourceText: "SYNTHETIC schedule: Cedar distinct obligation USD 84000.00; Ridge participation 0.125; effective 2026-03-01.", share: "0.125", effectiveDate: "2026-03-01", borrowerId: "synthetic-borrower-cedar", obligationId: "synthetic-obligation-cedar-b", positionId: "synthetic-position-cedar-b" },
      { id: "h-elm-jun", sourceText: "SYNTHETIC amendment: Elm outstanding USD 80000.00 replaces January balance; Ridge participation 0.375; effective 2026-06-01.", share: "0.375", amount: "80000.00", effectiveDate: "2026-06-01", supersedes: "h-elm-jan" },
      { id: "h-oak-jul", sourceText: "SYNTHETIC schedule: Oak distinct obligation USD 9000.00; Ridge participation 1; effective 2026-07-01.", amount: "9000.00", effectiveDate: "2026-07-01", borrowerId: "synthetic-borrower-oak", obligationId: "synthetic-obligation-oak", positionId: "synthetic-position-oak" },
    ],
  });
  return { format: "atlas.investigation-report/1", reproduced: true, syntheticOnly: true, input, result: calculateExposure(input.scope, input.records) };
}

test("reporting-date history reconstructs each effective date, applies the amendment and ends at the run result", () => {
  const report = historyReport(), before = canonical(report);
  const history = buildReportingDateHistory(report);
  assert.equal(report.result.countedOnce, "40500.00");
  assert.deepEqual(
    history.points.map((p) => [p.asOf, p.status, p.countedOnce, p.countedOnceChange]),
    [
      ["2026-01-01", "calculated", "31500.00", null],
      ["2026-03-01", "calculated", "42000.00", "10500.00"],
      ["2026-06-01", "calculated", "40500.00", "-1500.00"],
    ],
  );
  assert.deepEqual(history.points[2].changes, [
    { recordId: "h-elm-jan", from: "counted-once", to: "superseded-amendment" },
    { recordId: "h-elm-jun", from: "future-effective", to: "counted-once" },
  ]);
  assert.equal(history.points.every((p) => p.duplicateExclusions === "0.00"), true);
  assert.equal(history.finalMatchesRun, true);
  assert.equal(history.baseResultHash, report.result.resultHash);
  assert.equal(canonical(report), before, "history never mutates the stored run");
  const { historyHash, ...body } = history;
  assert.equal(historyHash, sha256(body));
  assert.equal(canonical(buildReportingDateHistory(report)), canonical(history), "deterministic");
});

test("reporting-date history reports a blocked date instead of a zero, and rejects a tampered run", () => {
  const report = historyReport();
  // A record for another holder is outside the holder scope and adds no reporting date.
  report.input.records.push({ ...structuredClone(report.input.records[1]), id: "h-other-holder", lenderId: "synthetic-holder-other", effectiveDate: "2026-02-01" });
  reseal(report);
  assert.deepEqual(buildReportingDateHistory(report).points.map((p) => p.asOf), ["2026-01-01", "2026-03-01", "2026-06-01"]);
  // January positions over-allocate the obligation (0.6 + 0.6); a reviewed June amendment
  // reduces the second to 0.4. The run calculates; January is blocked, not zero.
  const input = materializeEvaluationCase(dataset, {
    id: "blocked-history",
    records: [
      { id: "b-first", sourceText: "SYNTHETIC: Elm USD 10000.00; Ridge position one participation 0.6; effective 2026-01-01.", amount: "10000.00", share: "0.6" },
      { id: "b-second", sourceText: "SYNTHETIC: Elm USD 10000.00; Ridge position two participation 0.6; effective 2026-01-01.", amount: "10000.00", share: "0.6", positionId: "synthetic-position-elm-b" },
      { id: "b-second-fix", sourceText: "SYNTHETIC amendment: Ridge position two participation 0.4; effective 2026-06-01.", amount: "10000.00", share: "0.4", positionId: "synthetic-position-elm-b", effectiveDate: "2026-06-01", supersedes: "b-second" },
    ],
  });
  const blocked = buildReportingDateHistory({ format: "atlas.investigation-report/1", reproduced: true, syntheticOnly: true, input, result: calculateExposure(input.scope, input.records) });
  assert.deepEqual(blocked.points.map((p) => [p.asOf, p.status, p.code || p.countedOnce]), [
    ["2026-01-01", "blocked", "overallocated_participation"],
    ["2026-06-01", "calculated", "10000.00"],
  ]);
  assert.equal(blocked.points[1].countedOnceChange, null, "no change is claimed against a blocked date");
  assert.equal(blocked.finalMatchesRun, true);
  const tampered = historyReport();
  tampered.result.countedOnce = "1.00";
  fails(() => buildReportingDateHistory(tampered), "integrity_failure");
});
