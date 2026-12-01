/** Independent synthetic expectations from the archived-audit/domain review.
 * No marketing example, archived database or confidential document is used. */
import test from "node:test";
import assert from "node:assert/strict";
import {
  calculateExposure,
  DomainError,
  sha256,
  moneyMinor,
  weightedMinor,
} from "../src/domain.mjs";

const scope = (changes = {}) => ({
  tenantId: "tenant-a",
  investigationId: "investigation-a",
  lenderId: "lender-a",
  currency: "USD",
  asOf: "2026-06-30",
  authorizedDocumentIds: ["document-a", "document-b"],
  ...changes,
});
function fact(changes = {}) {
  const text =
    "Synthetic source record: independently authored principal and participation for a domain test.";
  return {
    id: "representation-a",
    tenantId: "tenant-a",
    investigationId: "investigation-a",
    borrowerId: "borrower-a",
    lenderId: "lender-a",
    documentId: "document-a",
    versionId: "document-a-v1",
    amountKind: "outstanding_principal",
    amount: "250000.00",
    currency: "USD",
    share: "1",
    effectiveDate: "2026-01-01",
    state: "reviewed",
    obligationId: "obligation-a",
    positionId: "position-a",
    revision: 1,
    review: {
      actorId: "reviewer-a",
      reason:
        "Accepted this synthetic fact and its explicit identity classification.",
    },
    evidence: {
      text,
      passageHash: sha256(text),
      documentHash: sha256("independent synthetic source bytes"),
      reference: "row:1:principal",
      method: "csv-parse",
    },
    ...changes,
  };
}
const fails = (fn, code) =>
  assert.throws(
    fn,
    (e) => e instanceof DomainError && e.code === code,
    `Expected domain error ${code}`,
  );

test("independent duplicate appearances preserve 200000 gross, 100000 excluded and 100000 unique", () => {
  const a = fact({ share: "0.4" }),
    b = fact({
      id: "representation-b",
      documentId: "document-b",
      versionId: "document-b-v1",
      share: "0.4",
    });
  const result = calculateExposure(scope(), [b, a]);
  assert.equal(result.gross, "200000.00");
  assert.equal(result.duplicateExclusions, "100000.00");
  assert.equal(result.countedOnce, "100000.00");
  assert.equal(result.positions, 1);
  assert.equal(result.obligations, 1);
  assert.equal(
    result.trace.filter((t) => t.treatment === "counted-once").length,
    1,
  );
  assert.equal(
    result.trace.filter((t) => t.treatment === "duplicate-representation")
      .length,
    1,
  );
});
test("same borrower and amount across distinct obligations are never inferred duplicates", () => {
  const a = fact({ amount: "1500000.00", facilityId: "facility-a" }),
    b = fact({
      id: "representation-b",
      amount: "1500000.00",
      facilityId: "facility-b",
      obligationId: "obligation-b",
      positionId: "position-b",
    });
  const r = calculateExposure(scope(), [a, b]);
  assert.equal(r.countedOnce, "3000000.00");
  assert.equal(r.gross, "3000000.00");
  assert.equal(r.duplicateExclusions, "0.00");
  assert.equal(r.obligations, 2);
});
test("distinct reviewed partial positions count separately while a repeated position counts once", () => {
  const a = fact({ amount: "80000.00", share: "0.25" }),
    copy = fact({
      id: "representation-copy",
      amount: "80000.00",
      share: "0.25",
    }),
    b = fact({
      id: "representation-b",
      amount: "80000.00",
      share: "0.5",
      positionId: "position-b",
    });
  const r = calculateExposure(scope(), [copy, b, a]);
  assert.equal(r.gross, "80000.00");
  assert.equal(r.duplicateExclusions, "20000.00");
  assert.equal(r.countedOnce, "60000.00");
  assert.equal(r.positions, 2);
});
test("reviewed position allocations cannot exceed the whole obligation", () =>
  fails(
    () =>
      calculateExposure(scope(), [
        fact({ share: "0.75" }),
        fact({
          id: "representation-b",
          positionId: "position-b",
          share: "0.5",
        }),
      ]),
    "overallocated_participation",
  ));
test("a position cannot silently change its participation", () =>
  fails(
    () =>
      calculateExposure(scope(), [
        fact({ share: "0.4" }),
        fact({ id: "representation-b", share: "0.5" }),
      ]),
    "conflicting_position",
  ));
test("shared economic identity with contradictory principal blocks rather than chooses the first source", () =>
  fails(
    () =>
      calculateExposure(scope(), [
        fact(),
        fact({ id: "representation-b", amount: "249999.99" }),
      ]),
    "conflicting_obligation",
  ));
test("explicit amendment uses the as-of view rather than adding prior and amended balances", () => {
  const old = fact({ amount: "200000.00" }),
    amended = fact({
      id: "representation-amended",
      amount: "150000.00",
      effectiveDate: "2026-05-01",
      supersedes: old.id,
    });
  const before = calculateExposure(scope({ asOf: "2026-04-30" }), [
    amended,
    old,
  ]);
  assert.equal(before.countedOnce, "200000.00");
  assert.equal(
    before.trace.find((t) => t.recordId === amended.id).treatment,
    "future-effective",
  );
  const after = calculateExposure(scope({ asOf: "2026-05-01" }), [
    amended,
    old,
  ]);
  assert.equal(after.countedOnce, "150000.00");
  assert.equal(after.gross, "150000.00");
  assert.equal(after.duplicateExclusions, "0.00");
  assert.equal(
    after.trace.find((t) => t.recordId === old.id).treatment,
    "superseded-amendment",
  );
});
test("same-date and branched supersession cannot fabricate an amendment order", () => {
  fails(
    () =>
      calculateExposure(scope(), [
        fact(),
        fact({
          id: "representation-b",
          supersedes: "representation-a",
          effectiveDate: "2026-01-01",
        }),
      ]),
    "invalid_amendment",
  );
  fails(
    () =>
      calculateExposure(scope(), [
        fact(),
        fact({
          id: "representation-b",
          supersedes: "representation-a",
          effectiveDate: "2026-02-01",
        }),
        fact({
          id: "representation-c",
          supersedes: "representation-a",
          effectiveDate: "2026-03-01",
        }),
      ]),
    "invalid_amendment",
  );
});
test("missing principal and missing participation are not treated as zero", () => {
  for (const change of [{ amount: null }, { share: null }])
    fails(() => calculateExposure(scope(), [fact(change)]), "missing_balance");
});
test("a reviewed zero balance remains a genuine distinct value", () => {
  const r = calculateExposure(scope(), [fact({ amount: "0.00" })]);
  assert.equal(r.countedOnce, "0.00");
  assert.equal(r.positions, 1);
});
test("all relevant unverified, missing and conflicting classifications block the result", () => {
  for (const state of [
    "supplied",
    "extracted",
    "unverified",
    "conflicting",
    "missing",
  ])
    fails(
      () => calculateExposure(scope(), [fact({ state })]),
      "unresolved_classification",
    );
});
test("rejected material needs a real recorded review rather than disappearing by caller flag", () =>
  fails(
    () =>
      calculateExposure(scope(), [
        fact(),
        fact({
          id: "representation-rejected",
          state: "rejected",
          review: undefined,
        }),
      ]),
    "missing_review",
  ));
test("whitespace reviewer identity or explanation is not an explicit acceptance", () => {
  for (const [review, code] of [
    [{ actorId: " ", reason: "accepted" }, "invalid_identifier"],
    [{ actorId: "reviewer-a", reason: " " }, "missing_review"],
  ])
    fails(() => calculateExposure(scope(), [fact({ review })]), code);
});
test("tenant, investigation and document authority are enforced before financial scope filtering", () => {
  for (const change of [
    { tenantId: "tenant-b" },
    { investigationId: "investigation-b" },
    { documentId: "document-denied" },
    { documentId: "document-denied", effectiveDate: "2027-01-01" },
  ])
    fails(
      () => calculateExposure(scope(), [fact(change)]),
      "unauthorized_record",
    );
});
test("currency is explicit and no implicit conversion sums incompatible inputs", () => {
  fails(
    () => calculateExposure(scope(), [fact({ currency: "EUR" })]),
    "mixed_currency",
  );
  fails(
    () => calculateExposure(scope({ currency: "ZZZ" }), [fact()]),
    "unsupported_currency",
  );
});
test("invalid decimal amounts, calendar dates, duplicate representation IDs and null records fail closed", () => {
  for (const amount of ["-1", "1e6", "1.001", "NaN", ""])
    fails(
      () => calculateExposure(scope(), [fact({ amount })]),
      "invalid_amount",
    );
  fails(
    () => calculateExposure(scope({ asOf: "2026-02-30" }), [fact()]),
    "invalid_date",
  );
  fails(
    () => calculateExposure(scope(), [fact(), fact()]),
    "duplicate_record_id",
  );
  assert.throws(
    () => calculateExposure(scope(), [null]),
    (e) => e instanceof DomainError,
  );
});
test("tampered passage content and malformed source locators cannot support a finding", () => {
  const a = fact();
  fails(
    () =>
      calculateExposure(scope(), [
        fact({
          evidence: {
            ...a.evidence,
            text: "changed without a new passage hash",
          },
        }),
      ]),
    "invalid_evidence",
  );
  for (const reference of ["", [], {}])
    fails(
      () =>
        calculateExposure(scope(), [
          fact({ evidence: { ...a.evidence, reference } }),
        ]),
      "invalid_evidence",
    );
});
test("ties round to even per position using integer arithmetic", () => {
  for (const [balance, expected] of [
    [1n, 0n],
    [3n, 2n],
    [5n, 2n],
    [7n, 4n],
  ])
    assert.equal(weightedMinor(balance, 500000n), expected);
  assert.equal(moneyMinor("0.01"), 1n);
});
test("amounts beyond JavaScript safe integer retain exact cents in an independent expected sum", () => {
  const a = fact({ amount: "9007199254740993.01" }),
    b = fact({
      id: "representation-b",
      obligationId: "obligation-b",
      positionId: "position-b",
      amount: "9007199254740993.01",
    });
  const r = calculateExposure(scope(), [b, a]);
  assert.equal(r.countedOnce, "18014398509481986.02");
  assert.equal(r.gross, "18014398509481986.02");
});
test("permutations replay identically with codepoint-stable source ordering and without mutation", () => {
  const a = fact({ id: "A" }),
    b = fact({ id: "a" }),
    before = JSON.stringify([a, b]);
  const first = calculateExposure(scope(), [a, b]),
    second = calculateExposure(scope(), [b, a]);
  assert.equal(first.resultHash, second.resultHash);
  assert.equal(first.inputHash, second.inputHash);
  assert.deepEqual(
    first.trace.map((t) => t.recordId),
    ["A", "a"],
  );
  assert.equal(JSON.stringify([a, b]), before);
});

test("funded-principal engine cannot silently relabel commitment or other amount kinds", () => {
  for (const amountKind of ["commitment", "guarantee", "valuation"])
    assert.throws(
      () => calculateExposure(scope(), [fact({ amountKind })]),
      (e) => e instanceof DomainError,
    );
});
