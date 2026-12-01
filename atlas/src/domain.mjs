/** Nexus v1 funded-principal engine. No website fixture, AI, FX, netting or name-based deduplication. */
import { createHash } from "node:crypto";
// The ontology identity is owned by the shared Nexus core; the value (and every result hash) is unchanged.
export { PRIVATE_CREDIT_PROFILE as ONTOLOGY_VERSION } from "../../nexus/ontology.mjs";
import { PRIVATE_CREDIT_PROFILE as ONTOLOGY_VERSION } from "../../nexus/ontology.mjs";
export const ENGINE_VERSION = "atlas.funded-principal/1.0.0";
export class DomainError extends Error {
  constructor(code, message, details = []) {
    super(message);
    this.name = "DomainError";
    this.code = code;
    this.details = details;
  }
}
export const fail = (code, message, details = []) => {
  throw new DomainError(code, message, details);
};
export const canonical = (value) => JSON.stringify(normalize(value));
function normalize(v) {
  if (Array.isArray(v)) return v.map(normalize);
  if (v && typeof v === "object")
    return Object.fromEntries(
      Object.keys(v)
        .sort()
        .map((k) => [k, normalize(v[k])]),
    );
  return v;
}
export const sha256 = (value) =>
  createHash("sha256")
    .update(
      typeof value === "string" || Buffer.isBuffer(value)
        ? value
        : canonical(value),
    )
    .digest("hex");
export function moneyMinor(value) {
  if (typeof value !== "string" || !/^\d{1,20}(?:\.\d{1,2})?$/.test(value))
    fail(
      "invalid_amount",
      "Amounts must be nonnegative decimal strings with at most two fractional digits.",
    );
  const [a, b = ""] = value.split(".");
  return BigInt(a) * 100n + BigInt(b.padEnd(2, "0"));
}
export const money = (value) => {
  const n = BigInt(value),
    sign = n < 0n ? "-" : "";
  const a = n < 0n ? -n : n;
  return sign + a / 100n + "." + String(a % 100n).padStart(2, "0");
};
export function shareUnits(value) {
  if (
    typeof value !== "string" ||
    !/^(?:0(?:\.\d{1,6})?|1(?:\.0{1,6})?)$/.test(value)
  )
    fail(
      "invalid_share",
      "Participation must be an explicit decimal string between zero and one, with at most six fractional digits.",
    );
  const [a, b = ""] = value.split("."),
    n = BigInt(a) * 1000000n + BigInt(b.padEnd(6, "0"));
  if (n <= 0n) fail("invalid_share", "A positive participation is required.");
  return n;
}
export function weightedMinor(balance, share) {
  const numerator = balance * share,
    q = numerator / 1000000n,
    r = numerator % 1000000n;
  return q + (r > 500000n || (r === 500000n && q % 2n === 1n) ? 1n : 0n);
}
export function date(value) {
  if (
    typeof value !== "string" ||
    !/^\d{4}-\d{2}-\d{2}$/.test(value) ||
    !Number.isFinite(Date.parse(value)) ||
    new Date(value + "T00:00:00Z").toISOString().slice(0, 10) !== value
  )
    fail("invalid_date", "A real ISO calendar date is required.");
  return value;
}
const id = (value) => {
  if (
    typeof value !== "string" ||
    !/^[A-Za-z0-9][A-Za-z0-9_.:-]{0,119}$/.test(value)
  )
    fail("invalid_identifier", "A stable identifier is required.");
  return value;
};
const currency = (value) => {
  if (!["USD", "EUR", "GBP"].includes(value))
    fail(
      "unsupported_currency",
      "V1 supports USD, EUR or GBP in separate runs; no FX conversion.",
    );
  return value;
};
export function validateFact(r) {
  if (!r || typeof r !== "object" || Array.isArray(r))
    fail("invalid_record", "A structured source representation is required.");
  if (r.amountKind !== "outstanding_principal")
    fail(
      "unsupported_measure",
      "Only outstanding funded principal is supported.",
    );
  for (const key of [
    "id",
    "tenantId",
    "investigationId",
    "borrowerId",
    "lenderId",
    "documentId",
    "versionId",
  ])
    id(r[key]);
  if (r.amount !== null) moneyMinor(r.amount);
  currency(r.currency);
  date(r.effectiveDate);
  if (r.share !== null) shareUnits(r.share);
  if (
    ![
      "supplied",
      "extracted",
      "unverified",
      "reviewed",
      "conflicting",
      "missing",
      "rejected",
    ].includes(r.state)
  )
    fail("invalid_state", "Invalid evidence/claim state.");
  if (
    !r.evidence ||
    typeof r.evidence.text !== "string" ||
    !r.evidence.text.trim().length ||
    r.evidence.text.length > 20000 ||
    sha256(r.evidence.text) !== r.evidence.passageHash ||
    !/^[a-f0-9]{64}$/.test(r.evidence.documentHash) ||
    typeof r.evidence.reference !== "string" ||
    !/^(?:row|page|record):[A-Za-z0-9_.:-]{1,120}$/.test(
      r.evidence.reference,
    ) ||
    !["csv-parse", "pdfjs-text", "manual-source-passage"].includes(
      r.evidence.method,
    )
  )
    fail(
      "invalid_evidence",
      "A hash-preserved primary-source passage and extraction method are required.",
    );
  if (["reviewed", "rejected"].includes(r.state)) {
    if (
      typeof r.review?.actorId !== "string" ||
      typeof r.review?.reason !== "string" ||
      r.review.reason.trim().length < 8 ||
      r.review.reason.length > 2000 ||
      !Number.isSafeInteger(r.revision) ||
      r.revision < 1
    )
      fail(
        "missing_review",
        "A reviewer identity, substantive reason and revision are required.",
      );
    id(r.review.actorId);
  }
  if (r.state === "reviewed") {
    for (const key of ["obligationId", "positionId"]) id(r[key]);
    if (
      !r.review?.actorId ||
      !r.review?.reason ||
      !Number.isSafeInteger(r.revision) ||
      r.revision < 1
    )
      fail(
        "missing_review",
        "Accepted claims need a recorded reviewer decision.",
      );
  }
  if (r.supersedes) id(r.supersedes);
  return r;
}
/** Identity is reviewer-assigned obligation AND participation position, never inferred from amounts/names. */
export function calculateExposure(scope, rawRecords) {
  if (
    !scope ||
    typeof scope !== "object" ||
    !Array.isArray(scope.authorizedDocumentIds)
  )
    fail("invalid_scope", "An explicit authorized scope is required.");
  scope.authorizedDocumentIds.forEach(id);
  for (const key of ["tenantId", "investigationId", "lenderId"]) id(scope[key]);
  date(scope.asOf);
  currency(scope.currency);
  if (
    !Array.isArray(rawRecords) ||
    rawRecords.length === 0 ||
    rawRecords.length > 2000
  )
    fail("invalid_scope", "A bounded nonempty record set is required.");
  const allowed = new Set(scope.authorizedDocumentIds || []),
    records = rawRecords
      .map(validateFact)
      .sort((a, b) => (a.id < b.id ? -1 : a.id > b.id ? 1 : 0)),
    seen = new Set();
  for (const r of records) {
    if (seen.has(r.id))
      fail(
        "duplicate_record_id",
        "A source representation may occur only once.",
      );
    seen.add(r.id);
    if (
      r.tenantId !== scope.tenantId ||
      r.investigationId !== scope.investigationId ||
      !allowed.has(r.documentId)
    )
      fail(
        "unauthorized_record",
        "The calculation includes an unauthorized source.",
      );
  }
  const trace = [],
    candidates = [];
  for (const r of records) {
    if (r.effectiveDate > scope.asOf) {
      trace.push({
        recordId: r.id,
        treatment: "future-effective",
        effectiveDate: r.effectiveDate,
      });
      continue;
    }
    if (r.lenderId !== scope.lenderId) {
      trace.push({ recordId: r.id, treatment: "outside-holder-scope" });
      continue;
    }
    if (r.state === "rejected") {
      trace.push({
        recordId: r.id,
        treatment: "reviewer-rejected",
        reason: r.review?.reason,
      });
      continue;
    }
    if (r.state !== "reviewed")
      fail(
        "unresolved_classification",
        "Every relevant claim requires explicit review.",
        [{ recordId: r.id, state: r.state }],
      );
    if (r.amount === null || r.share === null)
      fail(
        "missing_balance",
        "Missing principal or participation cannot be treated as zero.",
        [{ recordId: r.id }],
      );
    if (r.currency !== scope.currency)
      fail(
        "mixed_currency",
        "Mixed currencies require separate investigations/runs; no conversion is available.",
      );
    candidates.push(r);
  }
  const byId = new Map(candidates.map((r) => [r.id, r])),
    superseded = new Map();
  for (const r of candidates)
    if (r.supersedes) {
      const old = byId.get(r.supersedes);
      if (
        !old ||
        old.obligationId !== r.obligationId ||
        old.positionId !== r.positionId ||
        old.borrowerId !== r.borrowerId ||
        r.effectiveDate <= old.effectiveDate ||
        superseded.has(old.id)
      )
        fail(
          "invalid_amendment",
          "An amendment requires one explicitly reviewed older record of the same position.",
        );
      superseded.set(old.id, r.id);
    }
  const active = candidates.filter((r) => !superseded.has(r.id));
  for (const [old, next] of superseded)
    trace.push({
      recordId: old,
      treatment: "superseded-amendment",
      supersededBy: next,
    });
  if (!active.length)
    fail("empty_result", "No reviewed effective records remain in this scope.");
  const positions = new Map(),
    obligations = new Map();
  let gross = 0n,
    counted = 0n;
  for (const r of active) {
    const loanKey = canonical({
        borrowerId: r.borrowerId,
        currency: r.currency,
        amount: money(moneyMinor(r.amount)),
      }),
      loan = obligations.get(r.obligationId);
    if (loan && loan !== loanKey)
      fail(
        "conflicting_obligation",
        "Reviewed sources disagree about a shared obligation balance or borrower.",
        [{ obligationId: r.obligationId }],
      );
    obligations.set(r.obligationId, loanKey);
    const key = canonical({
        obligationId: r.obligationId,
        lenderId: r.lenderId,
        share: shareUnits(r.share).toString(),
      }),
      prior = positions.get(r.positionId),
      contribution = weightedMinor(moneyMinor(r.amount), shareUnits(r.share));
    if (prior && prior.key !== key)
      fail(
        "conflicting_position",
        "A reviewed position has conflicting obligation or participation facts.",
        [{ positionId: r.positionId }],
      );
    gross += contribution;
    if (!prior) {
      positions.set(r.positionId, { key, record: r, contribution });
      counted += contribution;
    }
    trace.push({
      recordId: r.id,
      obligationId: r.obligationId,
      positionId: r.positionId,
      treatment: prior ? "duplicate-representation" : "counted-once",
      basisRecordId: prior?.record.id || r.id,
      principal: r.amount,
      participation: r.share,
      contribution: money(contribution),
      documentId: r.documentId,
      versionId: r.versionId,
      documentHash: r.evidence.documentHash,
      passageHash: r.evidence.passageHash,
      sourceReference: r.evidence.reference,
      reviewRevision: r.revision,
    });
  }
  for (const obligationId of obligations.keys()) {
    const total = [...positions.values()]
      .filter((p) => p.record.obligationId === obligationId)
      .reduce((n, p) => n + shareUnits(p.record.share), 0n);
    if (total > 1000000n)
      fail(
        "overallocated_participation",
        "Reviewed distinct positions exceed the whole obligation.",
      );
  }
  const publicScope = {
      tenantId: scope.tenantId,
      investigationId: scope.investigationId,
      lenderId: scope.lenderId,
      currency: scope.currency,
      asOf: scope.asOf,
    },
    inputs = { scope: publicScope, records },
    inputHash = sha256(inputs),
    result = {
      ontologyVersion: ONTOLOGY_VERSION,
      engineVersion: ENGINE_VERSION,
      measure: "reviewed-funded-principal",
      rounding: "nearest minor unit; ties to even, per position",
      scope: publicScope,
      gross: money(gross),
      duplicateExclusions: money(gross - counted),
      countedOnce: money(counted),
      obligations: obligations.size,
      positions: positions.size,
      inputHash,
      trace: trace.sort((a, b) =>
        a.recordId < b.recordId ? -1 : a.recordId > b.recordId ? 1 : 0,
      ),
    };
  return { ...result, resultHash: sha256(result) };
}
