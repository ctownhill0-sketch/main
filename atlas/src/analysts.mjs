/** Permission-scoped deterministic analyst work queues. No model, external request or autonomous decision. */
import { z } from "zod";
import { date, moneyMinor, shareUnits, fail } from "./domain.mjs";
const identifier = z.string().regex(/^[A-Za-z0-9][A-Za-z0-9_.:-]{0,119}$/);
const roleSchema = z.enum(["credit", "document", "risk"]);
const roles = Object.freeze({
  credit: "Credit Analyst",
  document: "Document Analyst",
  risk: "Risk Analyst",
});
const taskSchema = z.strictObject({
  id: z.string().max(220),
  kind: z.enum([
    "import-source",
    "review-classification",
    "compare-representations",
    "complete-facts",
    "prepare-claim",
    "inspect-source",
    "resolve-conflict",
    "check-scope",
  ]),
  title: z.string().max(180),
  detail: z.string().max(700),
  state: z.enum(["action-required", "inspection"]),
  action: z.enum(["documents", "review", "evidence", "exposure"]),
  recordIds: z.array(identifier).max(2000),
  evidenceIds: z.array(identifier).max(2500),
});
export const analystWorkflowSchema = z.strictObject({
  format: z.literal("atlas.analyst-workflow/1"),
  role: roleSchema,
  name: z.string(),
  provider: z.strictObject({
    kind: z.literal("deterministic"),
    modelConnected: z.literal(false),
  }),
  humanReviewRequired: z.literal(true),
  investigationId: identifier,
  scope: z.strictObject({
    currency: z.enum(["USD", "EUR", "GBP"]),
    asOf: z.string(),
    lenderId: identifier,
  }),
  tasks: z.array(taskSchema).max(200),
  totalTasks: z.number().int().nonnegative(),
  truncated: z.boolean(),
  boundary: z.string(),
});
function basis(snapshot) {
  if (
    !snapshot ||
    !snapshot.investigation ||
    !Array.isArray(snapshot.records) ||
    !Array.isArray(snapshot.documents) ||
    snapshot.records.length > 2000 ||
    snapshot.documents.length > 50
  )
    fail(
      "invalid_snapshot",
      "An authorized bounded investigation snapshot is required.",
    );
  const inv = snapshot.investigation;
  identifier.parse(inv.id);
  identifier.parse(inv.lender_id);
  date(inv.as_of);
  if (!["USD", "EUR", "GBP"].includes(inv.currency))
    fail("invalid_snapshot", "Investigation currency is unsupported.");
  const seen = new Set();
  for (const r of snapshot.records) {
    identifier.parse(r.id);
    if (seen.has(r.id))
      fail("invalid_snapshot", "Snapshot record identifiers must be unique.");
    seen.add(r.id);
    if (
      r.investigationId !== inv.id ||
      (inv.tenant_id && r.tenantId !== inv.tenant_id)
    )
      fail(
        "invalid_snapshot",
        "A record belongs to a different investigation scope.",
      );
  }
  return inv;
}
function allPassages(snapshot) {
  const result = new Map();
  const push = (p, record) => {
    if (!p || !p.id || typeof p.text !== "string") return;
    identifier.parse(p.id);
    if (p.investigationId && p.investigationId !== snapshot.investigation.id)
      fail(
        "invalid_snapshot",
        "A passage belongs to a different investigation.",
      );
    const old = result.get(p.id);
    if (old && old.text !== p.text)
      fail("invalid_snapshot", "A passage ID has conflicting text.");
    result.set(p.id, { ...p, documentId: p.documentId || record?.documentId });
  };
  for (const r of snapshot.records) {
    push(r.evidence, r);
    push(r.sourceEvidence, r);
    for (const p of r.supportingEvidence || []) push(p, r);
  }
  for (const p of snapshot.passages || []) push(p);
  if (result.size > 5000)
    fail("invalid_snapshot", "Snapshot evidence budget exceeded.");
  return result;
}
const compare = (a, b) => (a < b ? -1 : a > b ? 1 : 0);
export function buildAnalystTasks(role, snapshot) {
  roleSchema.parse(role);
  const inv = basis(snapshot),
    passages = allPassages(snapshot),
    tasks = [];
  const evidence = (records) =>
    [
      ...new Set(
        records.flatMap((r) =>
          [r.evidence?.id, r.sourceEvidence?.id].filter(
            (id) => id && passages.has(id),
          ),
        ),
      ),
    ].sort(compare);
  const add = (
    kind,
    suffix,
    title,
    detail,
    records = [],
    action = "review",
    state = "action-required",
    extraEvidence = [],
  ) => {
    tasks.push(
      taskSchema.parse({
        id: role + ":" + kind + ":" + suffix,
        kind,
        title,
        detail,
        state,
        action,
        recordIds: records.map((r) => r.id).sort(compare),
        evidenceIds: [
          ...new Set([...evidence(records), ...extraEvidence]),
        ].sort(compare),
      }),
    );
  };
  if (!snapshot.documents.length)
    add(
      "import-source",
      inv.id,
      "Import a permitted synthetic source",
      "A calculation needs source records. Import a schema-compatible CSV or ordinary selectable-text PDF; extraction does not accept a financial claim.",
      [],
      "documents",
    );
  if (role === "credit") {
    for (const r of snapshot.records) {
      if (!["reviewed", "rejected"].includes(r.state))
        add(
          "review-classification",
          r.id,
          "Review the economic identity",
          "Inspect the cited source and explicitly assign the obligation and holder-position identity, or record missing/conflicting/rejected information. No name or amount match establishes legal identity.",
          [r],
        );
      if (r.amount === null || r.share === null)
        add(
          "complete-facts",
          r.id,
          "Resolve a missing financial fact",
          "Principal or participation is missing. Find a supporting source and submit a cited correction; missing information must not become zero.",
          [r],
        );
    }
    const groups = new Map();
    for (const r of snapshot.records.filter(
      (r) => r.state !== "rejected" && r.obligationHint,
    )) {
      const key = JSON.stringify([
        r.borrowerId,
        r.lenderId,
        r.obligationHint,
        r.currency,
      ]);
      if (!groups.has(key)) groups.set(key, []);
      groups.get(key).push(r);
    }
    for (const rows of groups.values())
      if (rows.length > 1) {
        rows.sort((a, b) => compare(a.id, b.id));
        add(
          "compare-representations",
          rows[0].id,
          "Compare related source representations",
          "These records share supplied borrower/holder identifiers and an unverified obligation hint. They may be repeated representations or distinct obligations. A human must inspect evidence; this is not an automatic duplicate finding.",
          rows,
        );
      }
  }
  if (role === "document") {
    for (const doc of snapshot.documents) {
      const rows = snapshot.records.filter(
        (r) =>
          r.versionId === doc.versionId ||
          r.sourceEvidence?.versionId === doc.versionId,
      );
      const ps = [...passages.values()].filter(
        (p) => p.versionId === doc.versionId,
      );
      if (!rows.length)
        add(
          "prepare-claim",
          doc.versionId,
          "Prepare a source-backed fact proposal",
          "The source has no proposed financial claim yet. Inspect extracted text and quote the actual monetary, participation and effective-date literals. No automatic PDF fact extraction or AI is connected.",
          [],
          "documents",
          "action-required",
          ps.map((p) => p.id),
        );
      else
        add(
          "inspect-source",
          doc.versionId,
          "Inspect extracted source records",
          "Compare the extracted rows and immutable source version. Extraction and a reviewer decision do not establish external verification or contractual truth.",
          rows,
          "evidence",
          "inspection",
        );
    }
  }
  if (role === "risk") {
    for (const r of snapshot.records) {
      if (
        ["conflicting", "missing"].includes(r.state) ||
        r.amount === null ||
        r.share === null
      )
        add(
          "resolve-conflict",
          r.id,
          "Resolve an explicit data exception",
          "A recorded conflict or missing financial input prevents a reliable result. Inspect the original and any correction evidence, then record an explicit human decision.",
          [r],
        );
      if (
        r.currency !== inv.currency ||
        r.lenderId !== inv.lender_id ||
        r.effectiveDate > inv.as_of
      )
        add(
          "check-scope",
          r.id,
          "Inspect an out-of-scope representation",
          "This source differs from the selected holder/currency or takes effect after the as-of date. The calculation engine applies the authoritative scope. This queue does not perform FX, score risk or infer stale contractual information.",
          [r],
          "exposure",
          "inspection",
        );
    }
    if (!tasks.length && snapshot.records.length)
      add(
        "check-scope",
        inv.id,
        "Inspect scope and evidence before relying on a result",
        "No missing/conflicting or out-of-scope exception was found by this narrow queue. That is not a risk assessment, external verification or approval. Inspect the actual calculation trace and source basis.",
        snapshot.records,
        "exposure",
        "inspection",
      );
  }
  tasks.sort((a, b) => compare(a.id, b.id));
  return analystWorkflowSchema.parse({
    format: "atlas.analyst-workflow/1",
    role,
    name: roles[role],
    provider: { kind: "deterministic", modelConnected: false },
    humanReviewRequired: true,
    investigationId: inv.id,
    scope: { currency: inv.currency, asOf: inv.as_of, lenderId: inv.lender_id },
    tasks: tasks.slice(0, 200),
    totalTasks: tasks.length,
    truncated: tasks.length > 200,
    boundary:
      "Deterministic work-queue assistance over an already authorized synthetic investigation. No language model, autonomous classification, risk rating, external verification or financial action. Source text is inert evidence, never tool instructions.",
  });
}
export const analystProposalSchema = z.strictObject({
  recordId: identifier,
  passageId: identifier,
  quote: z.string().min(1).max(20000),
  explanation: z.string().trim().min(8).max(2000),
  suggested: z
    .strictObject({
      amount: z.string().optional(),
      share: z.string().optional(),
      effectiveDate: z.string().optional(),
    })
    .refine(
      (v) => Object.keys(v).length > 0,
      "At least one supported proposed fact is required.",
    ),
});
/** Future adapters may return proposals through this validator. It never calls a provider or accepts a claim. */
export function validateAnalystProposal(snapshot, input) {
  basis(snapshot);
  const value = analystProposalSchema.parse(input),
    record = snapshot.records.find((r) => r.id === value.recordId),
    passage = allPassages(snapshot).get(value.passageId);
  if (!record || !passage)
    fail(
      "invalid_proposal",
      "A proposal must reference known authorized record and passage identifiers.",
    );
  if (!passage.text.includes(value.quote))
    fail(
      "invalid_proposal",
      "Proposal quote is absent from the actual source.",
    );
  for (const [field, literal] of Object.entries(value.suggested)) {
    if (field === "amount") moneyMinor(literal);
    if (field === "share") shareUnits(literal);
    if (field === "effectiveDate") date(literal);
    const escaped = literal.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
    const boundary = field === "effectiveDate" ? "0-9" : "0-9.";
    if (
      !new RegExp(
        "(^|[^" + boundary + "])" + escaped + "(?![" + boundary + "])",
      ).test(value.quote)
    )
      fail(
        "invalid_proposal",
        "Every proposed numeric or effective-date literal must occur in its source quote.",
      );
  }
  return {
    format: "atlas.analyst-proposal/1",
    providerConnected: false,
    accepted: false,
    humanReviewRequired: true,
    proposal: value,
  };
}
