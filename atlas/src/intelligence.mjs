/** Bounded deterministic interpretation of an exported Atlas run. No model, FX or identity merge. */
import {
  canonical,
  sha256,
  calculateExposure,
  ENGINE_VERSION,
  moneyMinor,
  money,
  weightedMinor,
  date,
  fail,
  DomainError,
} from "./domain.mjs";

export const FINANCIAL_ANALYSIS_VERSION = "atlas.financial-analysis/1.0.0";
export const SCENARIO_VERSION = "atlas.principal-multiplier/1.0.0";
export const HISTORY_VERSION = "atlas.reporting-date-history/1.0.0";
const compare = (a, b) => (a < b ? -1 : a > b ? 1 : 0);
const sorted = (items) => [...new Set(items)].sort(compare);
const identifier = (value) => {
  if (
    typeof value !== "string" ||
    !/^[A-Za-z0-9][A-Za-z0-9_.:-]{0,119}$/.test(value)
  )
    fail("invalid_identifier", "A stable identifier is required.");
  return value;
};
const withHash = (value, field) => ({ ...value, [field]: sha256(value) });

/** The caller must obtain this report through exportRun, which rechecks current access. */
function verifiedBasis(report) {
  if (
    report?.format !== "atlas.investigation-report/1" ||
    report.reproduced !== true ||
    report.syntheticOnly !== true ||
    !report.input?.scope ||
    !Array.isArray(report.input.records) ||
    !report.result
  )
    fail(
      "invalid_report",
      "A reproduced synthetic investigation export with its historical input is required.",
    );
  const result = calculateExposure(report.input.scope, report.input.records);
  if (canonical(result) !== canonical(report.result))
    fail(
      "integrity_failure",
      "Analysis requires an exactly reproducible historical report.",
    );
  for (const record of report.input.records) {
    identifier(record.evidence.id);
    if (record.facilityId !== undefined && record.facilityId !== null)
      identifier(record.facilityId);
  }
  return {
    result,
    records: new Map(report.input.records.map((r) => [r.id, r])),
  };
}

function references(record) {
  const items = [
    record.evidence,
    record.sourceEvidence,
    ...(record.supportingEvidence || []),
  ].filter(Boolean);
  return [
    ...new Map(
      items.map((e) => {
        identifier(e.id);
        return [
          e.id,
          {
            evidenceId: e.id,
            documentId: e.documentId || record.documentId,
            versionId: e.versionId || record.versionId,
            documentHash: e.documentHash,
            passageHash: e.passageHash,
            sourceReference: e.reference,
            interpretation: "baseline-source-reference",
          },
        ];
      }),
    ).values(),
  ].sort((a, b) => compare(a.evidenceId, b.evidenceId));
}

// This ratio rounds only the displayed basis points. Money never passes through Number.
function basisPoints(numerator, denominator) {
  if (denominator === 0n) return null;
  const n = numerator * 10000n,
    q = n / denominator,
    r = n % denominator;
  return (
    q +
    (r * 2n > denominator || (r * 2n === denominator && q % 2n === 1n)
      ? 1n
      : 0n)
  ).toString();
}
function percent(bps) {
  if (bps === null) return null;
  const n = BigInt(bps);
  return n / 100n + "." + String(n % 100n).padStart(2, "0");
}

function facilities(result, records) {
  const assignments = new Map();
  for (const t of result.trace.filter((t) =>
    ["counted-once", "duplicate-representation"].includes(t.treatment),
  )) {
    const r = records.get(t.recordId);
    if (!assignments.has(r.obligationId)) assignments.set(r.obligationId, []);
    assignments.get(r.obligationId).push(r.facilityId || null);
  }
  return new Map(
    [...assignments].map(([obligationId, ids]) => {
      const known = sorted(ids.filter(Boolean));
      if (known.length > 1)
        fail(
          "conflicting_facility",
          "Active reviewed representations disagree about their facility classification.",
          [{ obligationId }],
        );
      return [
        obligationId,
        {
          facilityId: ids.every(Boolean) ? known[0] : null,
          facilityStatus:
            known.length === 0
              ? "unassigned"
              : ids.every(Boolean)
                ? "reviewed"
                : "incomplete",
        },
      ];
    }),
  );
}

const reasons = Object.freeze({
  "duplicate-representation":
    "Same explicitly reviewed position already counted once.",
  "future-effective": "Effective date is after the historical as-of date.",
  "outside-holder-scope": "Source holder differs from the selected holder.",
  "reviewer-rejected": "A reviewer explicitly rejected this representation.",
  "superseded-amendment":
    "An explicitly reviewed later amendment supersedes this representation.",
});

export function buildFinancialAnalysis(report) {
  const { result, records } = verifiedBasis(report),
    facility = facilities(result, records),
    denominator = moneyMinor(result.countedOnce);
  const entries = result.trace.map((trace) => {
    const r = records.get(trace.recordId),
      refs = references(r);
    return {
      ...trace,
      borrowerId: r.borrowerId,
      lenderId: r.lenderId,
      obligationId: r.obligationId || null,
      positionId: r.positionId || null,
      ...(facility.get(r.obligationId) || {
        facilityId: null,
        facilityStatus: "unassigned",
      }),
      effectiveDate: r.effectiveDate,
      reviewState: r.state,
      review: r.review ? { ...r.review, revision: r.revision } : null,
      evidenceIds: refs.map((e) => e.evidenceId),
      evidence: refs,
      reason:
        reasons[trace.treatment] ||
        "First representation of an explicitly reviewed position.",
    };
  });
  const included = entries.filter((e) => e.treatment === "counted-once"),
    excluded = entries.filter((e) => e.treatment !== "counted-once");
  const group = (key) => {
    const groups = new Map();
    for (const entry of entries) {
      const id = entry[key],
        mapKey = id === null ? "null" : "id:" + id;
      if (!groups.has(mapKey))
        groups.set(mapKey, { id, included: [], excluded: [] });
      groups
        .get(mapKey)
        [entry.treatment === "counted-once" ? "included" : "excluded"].push(
          entry,
        );
    }
    return [...groups.values()]
      .sort((a, b) => compare(a.id || "", b.id || ""))
      .map((g) => {
        const amount = g.included.reduce(
            (n, e) => n + moneyMinor(e.contribution),
            0n,
          ),
          all = [...g.included, ...g.excluded],
          bps = basisPoints(amount, denominator);
        return {
          id: g.id,
          countedOnce: money(amount),
          concentrationBps: bps,
          concentrationPercent: percent(bps),
          ratio: { numerator: money(amount), denominator: result.countedOnce },
          includedRecordIds: g.included.map((e) => e.recordId).sort(compare),
          excludedRecordIds: g.excluded.map((e) => e.recordId).sort(compare),
          recordIds: sorted(all.map((e) => e.recordId)),
          evidenceIds: sorted(all.flatMap((e) => e.evidenceIds)),
          documentIds: sorted(
            all.flatMap((e) => e.evidence.map((ref) => ref.documentId)),
          ),
          positionIds: sorted(all.map((e) => e.positionId).filter(Boolean)),
        };
      });
  };
  return withHash(
    {
      format: "atlas.financial-analysis/1",
      version: FINANCIAL_ANALYSIS_VERSION,
      calculationVersion: result.engineVersion,
      baseResultHash: result.resultHash,
      baseInputHash: result.inputHash,
      scope: { ...result.scope },
      measure: result.measure,
      totals: {
        gross: result.gross,
        duplicateExclusions: result.duplicateExclusions,
        countedOnce: result.countedOnce,
      },
      denominator: {
        amount: result.countedOnce,
        currency: result.scope.currency,
        basis: "selected-holder-counted-once",
      },
      grouping: {
        borrowers: group("borrowerId"),
        obligations: group("obligationId"),
        holders: group("lenderId"),
        facilities: group("facilityId"),
      },
      included,
      excluded,
      rounding: {
        principal: result.rounding,
        concentration:
          "nearest integer basis point; ties to even; percentage equals basis points / 100; independently rounded groups may not total 100.00%",
        zeroDenominator:
          "null concentration; no ratio is defined for zero counted-once exposure",
      },
      limitations: [
        "Concentration is relative to this selected holder's counted-once outstanding principal, not total fund assets, commitment, NAV, risk or loss.",
        "Borrowers and holders retain source identifiers. Facility grouping requires matching explicit reviewed facility identifiers on every active representation; missing classifications remain unassigned.",
        "Historical scope and classifications are preserved. Caller must use exportRun to recheck current document access. Hash comparison does not establish source authenticity.",
        "Synthetic local inputs only. No FX, external verification, risk prediction or financial advice.",
      ],
    },
    "analysisHash",
  );
}

function scenarioInput(input, result) {
  const keys = [
    "baseHash",
    "asOf",
    "currency",
    "obligationId",
    "balanceMultiplier",
    "reason",
  ];
  if (
    !input ||
    typeof input !== "object" ||
    Array.isArray(input) ||
    Object.keys(input).some((k) => !keys.includes(k))
  )
    fail(
      "invalid_scenario",
      "An explicit principal-multiplier assumption is required.",
    );
  if (
    input.baseHash !== result.resultHash ||
    !/^[a-f0-9]{64}$/.test(input.baseHash || "")
  )
    fail(
      "stale_scenario_basis",
      "The scenario must reference the exact historical result hash.",
    );
  date(input.asOf);
  if (
    input.asOf !== result.scope.asOf ||
    input.currency !== result.scope.currency
  )
    fail(
      "scenario_scope_mismatch",
      "Scenario as-of date and currency must match the historical result exactly.",
    );
  identifier(input.obligationId);
  if (
    typeof input.balanceMultiplier !== "string" ||
    !/^(?:[01](?:\.\d{1,6})?|2(?:\.0{1,6})?)$/.test(input.balanceMultiplier)
  )
    fail(
      "invalid_multiplier",
      "The hypothetical multiplier must be a decimal string from zero to two with at most six fractional digits.",
    );
  if (
    typeof input.reason !== "string" ||
    input.reason.trim().length < 8 ||
    input.reason.length > 2000
  )
    fail(
      "invalid_scenario",
      "A substantive explanation of the hypothetical assumption is required.",
    );
  const [whole, fraction = ""] = input.balanceMultiplier.split(".");
  return BigInt(whole) * 1000000n + BigInt(fraction.padEnd(6, "0"));
}

export function buildScenario(report, input) {
  const { result, records } = verifiedBasis(report),
    multiplier = scenarioInput(input, result),
    active = result.trace.filter(
      (t) =>
        ["counted-once", "duplicate-representation"].includes(t.treatment) &&
        t.obligationId === input.obligationId,
    );
  if (!active.length)
    fail(
      "scenario_obligation_not_in_scope",
      "A scenario needs an active explicitly reviewed obligation in the historical result.",
    );
  const activeIds = new Set(active.map((t) => t.recordId)),
    assumedRecords = structuredClone(report.input.records).sort((a, b) =>
      compare(a.id, b.id),
    ),
    assumedScope = structuredClone(report.input.scope),
    changes = [];
  for (const record of assumedRecords) {
    if (!activeIds.has(record.id)) continue;
    const original = records.get(record.id),
      assumedAmount = money(
        weightedMinor(moneyMinor(original.amount), multiplier),
      );
    record.amount = assumedAmount;
    record.scenarioAssumption = {
      kind: "hypothetical-outstanding-principal",
      observedAmount: original.amount,
      assumedAmount,
      balanceMultiplier: input.balanceMultiplier,
      baseResultHash: result.resultHash,
      sourceReferencesSupport:
        "baseline-observed-input-only; not the assumed amount",
      inheritedReviewAppliesTo:
        "baseline classification only; hypothetical amount is not a reviewed source fact",
    };
    changes.push({
      recordId: record.id,
      observedAmount: original.amount,
      assumedAmount,
      evidence: references(original),
      reviewRevision: original.revision,
    });
  }
  changes.sort((a, b) => compare(a.recordId, b.recordId));
  const hypothetical = calculateExposure(assumedScope, assumedRecords),
    delta = {};
  for (const key of ["gross", "duplicateExclusions", "countedOnce"])
    delta[key] = money(moneyMinor(hypothetical[key]) - moneyMinor(result[key]));
  return withHash(
    {
      format: "atlas.principal-scenario/1",
      scenarioVersion: SCENARIO_VERSION,
      calculationVersion: ENGINE_VERSION,
      syntheticOnly: true,
      baseResultHash: result.resultHash,
      baseInputHash: result.inputHash,
      scope: { ...result.scope },
      assumption: {
        ...input,
        kind: "hypothetical-outstanding-principal",
        observed: false,
      },
      observed: {
        resultHash: result.resultHash,
        gross: result.gross,
        duplicateExclusions: result.duplicateExclusions,
        countedOnce: result.countedOnce,
      },
      assumed: {
        observed: false,
        resultHash: hypothetical.resultHash,
        gross: hypothetical.gross,
        duplicateExclusions: hypothetical.duplicateExclusions,
        countedOnce: hypothetical.countedOnce,
      },
      delta,
      changes,
      hypothetical: {
        input: { scope: assumedScope, records: assumedRecords },
        result: hypothetical,
      },
      rounding:
        "multiply baseline principal in minor units, nearest minor unit with ties to even; then apply the versioned funded-principal engine's per-position participation rounding",
      boundary:
        "Deterministic hypothetical comparison only. Historical source facts, evidence and reviews are unchanged. Inherited classifications and source references describe the baseline, not evidence or acceptance of an assumed amount. No market, default, recovery, liquidity, FX or loss prediction.",
    },
    "scenarioHash",
  );
}

/** Conservative review suggestions only. Case changes in the same source identifier never merge entities. */
export function buildEntityCandidates(entities) {
  if (!Array.isArray(entities) || entities.length > 4000)
    fail(
      "invalid_entities",
      "A bounded authorized source-entity set is required.",
    );
  const seen = new Set(),
    groups = new Map();
  for (const entity of entities) {
    if (!entity || typeof entity !== "object")
      fail("invalid_entities", "Structured source entities are required.");
    identifier(entity.id);
    identifier(entity.source_key);
    identifier(entity.source_passage_id);
    if (seen.has(entity.id))
      fail("invalid_entities", "Entity identifiers must be unique.");
    seen.add(entity.id);
    const normalizedKey = entity.source_key.replace(/[A-Z]/g, (c) =>
      c.toLowerCase(),
    );
    if (!groups.has(normalizedKey)) groups.set(normalizedKey, []);
    groups.get(normalizedKey).push(entity);
  }
  const candidates = [...groups]
    .filter(([, rows]) => rows.length > 1)
    .sort(([a], [b]) => compare(a, b))
    .map(([normalizedKey, rows]) => {
      rows.sort((a, b) => compare(a.id, b.id));
      const entityIds = rows.map((e) => e.id),
        sourceKeys = rows.map((e) => e.source_key);
      return {
        candidateId: sha256({
          method: "ascii-case-only-source-identifier/1",
          normalizedKey,
          entityIds,
          sourceKeys,
        }),
        normalizedKey,
        entityIds,
        sourceKeys,
        evidenceIds: sorted(rows.map((e) => e.source_passage_id)),
        status: "unreviewed-candidate",
        reason:
          "Source identifiers differ only by ASCII letter case or match exactly. Source systems may distinguish case; inspect evidence before recording a relationship.",
      };
    });
  return {
    format: "atlas.entity-candidates/1",
    method: "ascii-case-only-source-identifier/1",
    automaticMerges: false,
    candidates,
    boundary:
      "Candidates suggest manual source-identity review only. Names, amounts, facilities, punctuation removal and fuzzy matching are not used. Recording a relationship never changes obligation or participation identities or financial arithmetic.",
  };
}

/**
 * Reconstruct the stored run at every distinct effective date of the selected
 * holder's records up to the run's own as-of date. Each point is a full
 * calculateExposure over the SAME historical input with only `asOf` moved, so
 * later-effective records and amendments apply exactly as the engine rules
 * say. Nothing is interpolated, carried forward or read from current state. A
 * date whose inputs do not calculate is reported as blocked, never as zero.
 */
export function buildReportingDateHistory(report) {
  const { result, records } = verifiedBasis(report),
    scope = report.input.scope,
    dates = sorted(
      [...records.values()]
        .filter((r) => r.lenderId === scope.lenderId && r.effectiveDate <= scope.asOf)
        .map((r) => r.effectiveDate),
    );
  if (dates.length > 400)
    fail("history_too_large", "At most 400 reporting dates are reconstructed per run.");
  const treatments = (trace) =>
    new Map(trace.map((t) => [t.recordId, t.treatment]));
  let previous = null;
  const points = dates.map((asOf) => {
    let point;
    try {
      const at = calculateExposure({ ...scope, asOf }, report.input.records),
        now = treatments(at.trace),
        before = previous ? treatments(previous.trace) : new Map(),
        changes = sorted([...now.keys(), ...before.keys()])
          .filter((id) => now.get(id) !== before.get(id))
          .map((recordId) => ({
            recordId,
            from: before.get(recordId) || null,
            to: now.get(recordId) || null,
          }));
      point = {
        asOf,
        status: "calculated",
        gross: at.gross,
        duplicateExclusions: at.duplicateExclusions,
        countedOnce: at.countedOnce,
        obligations: at.obligations,
        positions: at.positions,
        countedOnceChange: previous
          ? money(moneyMinor(at.countedOnce) - moneyMinor(previous.countedOnce))
          : null,
        changes,
        resultHash: at.resultHash,
      };
      previous = at;
    } catch (error) {
      if (!(error instanceof DomainError)) throw error;
      point = { asOf, status: "blocked", code: error.code, message: error.message };
    }
    return point;
  });
  const last = points.at(-1),
    body = {
      version: HISTORY_VERSION,
      engineVersion: ENGINE_VERSION,
      measure: result.measure,
      scope: result.scope,
      baseResultHash: result.resultHash,
      basis:
        "Each point recalculates the stored run input with only the as-of date changed; reviewed supersession and future-effective rules apply unchanged.",
      points,
      finalMatchesRun:
        last?.status === "calculated" &&
        last.gross === result.gross &&
        last.countedOnce === result.countedOnce &&
        last.duplicateExclusions === result.duplicateExclusions,
      limitations: [
        "Only effective dates present in the stored input are reconstructed; no balances are interpolated between them.",
        "A point reflects the reviews captured in the stored run, not later review decisions.",
        "Measure is reviewed outstanding funded principal for one holder in one currency; no FX, commitment or accrual.",
      ],
    };
  return withHash(body, "historyHash");
}
