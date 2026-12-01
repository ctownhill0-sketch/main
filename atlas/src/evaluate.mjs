/** Executes authored synthetic cases; reports observed case counts, never an inferred accuracy percentage. */
import { readFileSync } from "node:fs";
import { pathToFileURL } from "node:url";
import { canonical, calculateExposure, sha256, fail } from "./domain.mjs";
import { buildFinancialAnalysis } from "./intelligence.mjs";

export function materializeEvaluationCase(dataset, item) {
  if (
    dataset?.format !== "atlas.financial-evaluation-dataset/1" ||
    dataset.syntheticOnly !== true ||
    !Array.isArray(item?.records)
  )
    fail(
      "invalid_evaluation",
      "An explicitly synthetic financial evaluation case is required.",
    );
  const records = item.records.map((row, index) => {
    const { sourceText, ...facts } = row,
      record = {
        ...structuredClone(dataset.defaults),
        ...structuredClone(facts),
        tenantId: dataset.scope.tenantId,
        investigationId: dataset.scope.investigationId,
      };
    record.evidence =
      sourceText === null
        ? null
        : {
            id: item.id + ":source:" + (index + 1),
            text: sourceText,
            documentHash: sha256({
              syntheticOnly: true,
              documentId: record.documentId,
              caseId: item.id,
              sourceRows: item.records
                .filter(
                  (r) =>
                    (r.documentId || dataset.defaults.documentId) ===
                    record.documentId,
                )
                .map((r) => r.sourceText),
            }),
            passageHash: sha256(sourceText),
            reference: "row:" + (index + 1),
            method: "manual-source-passage",
          };
    return record;
  });
  return { scope: structuredClone(dataset.scope), records };
}

export function evaluateFinancialDataset(dataset) {
  if (
    !Array.isArray(dataset?.cases) ||
    dataset.cases.length === 0 ||
    dataset.cases.length > 100
  )
    fail(
      "invalid_evaluation",
      "A bounded nonempty evaluation dataset is required.",
    );
  const cases = dataset.cases.map((item) => {
    let actual;
    try {
      const input = materializeEvaluationCase(dataset, item),
        result = calculateExposure(input.scope, input.records);
      buildFinancialAnalysis({
        format: "atlas.investigation-report/1",
        reproduced: true,
        syntheticOnly: true,
        input,
        result,
      });
      actual = Object.fromEntries(
        [
          "gross",
          "duplicateExclusions",
          "countedOnce",
          "obligations",
          "positions",
        ].map((key) => [key, result[key]]),
      );
    } catch (error) {
      actual = { error: error.code || "unexpected_error" };
    }
    return {
      id: item.id,
      status:
        canonical(actual) === canonical(item.expected) ? "passed" : "failed",
      expected: item.expected,
      actual,
    };
  });
  return {
    format: "atlas.financial-evaluation/1",
    syntheticOnly: true,
    datasetVersion: dataset.version,
    caseCount: cases.length,
    passed: cases.filter((c) => c.status === "passed").length,
    failed: cases.filter((c) => c.status === "failed").length,
    cases,
    boundary:
      "Observed results for this small authored synthetic dataset only. Case counts are not production accuracy, external validation or a financial benchmark.",
  };
}

if (
  process.argv[1] &&
  import.meta.url === pathToFileURL(process.argv[1]).href
) {
  const dataset = JSON.parse(
      readFileSync(
        new URL(
          "../fixtures/phase2-financial-evaluation.json",
          import.meta.url,
        ),
        "utf8",
      ),
    ),
    result = evaluateFinancialDataset(dataset);
  process.stdout.write(JSON.stringify(result, null, 2) + "\n");
  if (result.failed) process.exitCode = 1;
}
