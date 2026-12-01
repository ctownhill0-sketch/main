/** Governed deterministic jobs over already authorized snapshots. No provider or record mutation. */
import { performance } from "node:perf_hooks";
import { z } from "zod";
import { buildAnalystTasks, analystWorkflowSchema } from "./analysts.mjs";
import { sha256, fail } from "./domain.mjs";

const identifier = z.string().regex(/^[A-Za-z0-9][A-Za-z0-9_.:-]{0,119}$/);
const hash = z.string().regex(/^[a-f0-9]{64}$/);
const roleSchema = z.enum(["credit", "document", "risk"]);
export const WORKFLOW_VERSION = "atlas.workflow-engine/1.0.0";
export const TOOL_VERSIONS = Object.freeze({
  "build-analyst-tasks": "atlas.analyst-workflow/1",
  "validate-evidence-scope": "atlas.evidence-scope/1",
});
export const WORKFLOW_ROLES = Object.freeze(
  Object.fromEntries(
    ["credit", "document", "risk"].map((role) => [
      role,
      Object.freeze({
        version: "atlas." + role + "-analyst/1",
        requiredPermission: "read",
        authorizedTools: Object.freeze(Object.keys(TOOL_VERSIONS)),
        humanReviewRequired: true,
      }),
    ]),
  ),
);

function evidenceBasis(snapshot) {
  if (
    !snapshot?.investigation ||
    !Array.isArray(snapshot.documents) ||
    !Array.isArray(snapshot.records) ||
    snapshot.records.length > 2000 ||
    snapshot.documents.length > 50 ||
    (snapshot.passages !== undefined &&
      (!Array.isArray(snapshot.passages) || snapshot.passages.length > 5000)) ||
    (snapshot.passageTotal !== undefined &&
      (!Number.isSafeInteger(snapshot.passageTotal) ||
        snapshot.passageTotal < 0))
  )
    fail(
      "invalid_snapshot",
      "An authorized bounded investigation snapshot is required.",
    );
  const inv = snapshot.investigation,
    versions = new Map(),
    passages = new Map();
  identifier.parse(inv.id);
  identifier.parse(inv.tenant_id);
  const checkScope = (v) => {
    if (
      (v.investigationId !== undefined && v.investigationId !== inv.id) ||
      (v.investigation_id !== undefined && v.investigation_id !== inv.id) ||
      (v.tenantId !== undefined && v.tenantId !== inv.tenant_id) ||
      (v.tenant_id !== undefined && v.tenant_id !== inv.tenant_id)
    )
      fail(
        "invalid_snapshot",
        "Source metadata belongs to a different authorized scope.",
      );
  };
  for (const doc of snapshot.documents) {
    identifier.parse(doc.id);
    identifier.parse(doc.versionId);
    checkScope(doc);
    if (versions.has(doc.versionId))
      fail("invalid_snapshot", "Source version identifiers must be unique.");
    if (doc.sha256 !== undefined) hash.parse(doc.sha256);
    versions.set(doc.versionId, doc);
  }
  const push = (p, record) => {
    if (!p) return;
    identifier.parse(p.id);
    checkScope(p);
    if (
      typeof p.text !== "string" ||
      p.text.length > 20000 ||
      typeof p.reference !== "string" ||
      !p.reference ||
      p.reference.length > 120
    )
      fail(
        "invalid_snapshot",
        "Evidence requires bounded actual source text and a source reference.",
      );
    const documentId = p.documentId || record?.documentId,
      versionId = p.versionId || record?.versionId,
      doc = versions.get(versionId),
      passageHash = sha256(p.text);
    if (!doc || doc.id !== documentId)
      fail(
        "invalid_snapshot",
        "Evidence must belong to a known document version.",
      );
    for (const supplied of [p.hash, p.passageHash])
      if (supplied !== undefined && supplied !== passageHash)
        fail(
          "integrity_failure",
          "Evidence text differs from its declared passage hash.",
        );
    if (
      p.documentHash !== undefined &&
      doc.sha256 !== undefined &&
      p.documentHash !== doc.sha256
    )
      fail(
        "integrity_failure",
        "Evidence declares a different source version hash.",
      );
    const normalized = {
        id: p.id,
        documentId,
        versionId,
        reference: p.reference,
        page: p.page ?? null,
        passageHash,
        text: p.text,
        documentHash: doc.sha256 || p.documentHash || null,
      },
      old = passages.get(p.id);
    if (old && sha256(old) !== sha256(normalized))
      fail(
        "invalid_snapshot",
        "One evidence identifier has conflicting source content or lineage.",
      );
    passages.set(p.id, normalized);
    if (passages.size > 5000)
      fail("invalid_snapshot", "Snapshot evidence budget exceeded.");
  };
  for (const r of snapshot.records) {
    checkScope(r);
    const doc = versions.get(r.versionId);
    if (!doc || doc.id !== r.documentId)
      fail(
        "invalid_snapshot",
        "A record must identify a known source document version.",
      );
    if (
      r.supportingEvidence !== undefined &&
      !Array.isArray(r.supportingEvidence)
    )
      fail("invalid_snapshot", "Supporting evidence must be an array.");
    push(r.evidence, r);
    push(r.sourceEvidence, r);
    for (const p of r.supportingEvidence || []) push(p, r);
  }
  for (const p of snapshot.passages || []) push(p);
  return [...passages.values()].sort((a, b) =>
    a.id < b.id ? -1 : a.id > b.id ? 1 : 0,
  );
}

const evidenceReferenceSchema = z.strictObject({
  id: identifier,
  documentId: identifier,
  versionId: identifier,
  reference: z.string().min(1).max(120),
  page: z.number().int().positive().nullable(),
  passageHash: hash,
  documentHash: hash.nullable(),
});
export const workflowJobSchema = z.strictObject({
  format: z.literal("atlas.workflow-job/1"),
  status: z.literal("completed"),
  role: roleSchema,
  roleVersion: z.string(),
  engineVersion: z.literal(WORKFLOW_VERSION),
  inputHash: hash,
  outputHash: hash,
  humanReviewRequired: z.literal(true),
  toolVersions: z.record(z.string(), z.string()),
  execution: z.strictObject({
    kind: z.literal("deterministic"),
    providerConnected: z.literal(false),
    model: z.null(),
    modelVersion: z.null(),
    usage: z.null(),
    startedAt: z.iso.datetime(),
    completedAt: z.iso.datetime(),
    durationMs: z.number().nonnegative(),
    attempts: z.literal(1),
    externalRequests: z.literal(0),
  }),
  evidenceReferences: z.array(evidenceReferenceSchema).max(5000),
  evidenceCoverage: z.strictObject({
    includedPassages: z.number().int().nonnegative(),
    availablePassages: z.number().int().nonnegative(),
    complete: z.boolean(),
  }),
  output: analystWorkflowSchema,
});

/** Permission enforcement, persistence and failed-job audit records belong to the calling service. */
export function runDeterministicWorkflow(role, snapshot, options = {}) {
  roleSchema.parse(role);
  const settings = z
      .strictObject({ expectedInputHash: hash.optional() })
      .parse(options),
    startedAt = new Date().toISOString(),
    start = performance.now(),
    evidence = evidenceBasis(snapshot),
    output = buildAnalystTasks(role, snapshot),
    inputHash = sha256({
      role,
      roleVersion: WORKFLOW_ROLES[role].version,
      investigation: snapshot.investigation,
      documents: [...snapshot.documents].sort((a, b) =>
        a.versionId < b.versionId ? -1 : a.versionId > b.versionId ? 1 : 0,
      ),
      records: [...snapshot.records].sort((a, b) =>
        a.id < b.id ? -1 : a.id > b.id ? 1 : 0,
      ),
      passages: evidence,
    });
  if (
    settings.expectedInputHash !== undefined &&
    settings.expectedInputHash !== inputHash
  )
    fail(
      "stale_snapshot",
      "The workflow input no longer matches the expected snapshot.",
    );
  const knownEvidence = new Set(evidence.map((p) => p.id));
  if (
    output.tasks.some((task) =>
      task.evidenceIds.some((id) => !knownEvidence.has(id)),
    )
  )
    fail(
      "invalid_workflow_output",
      "A task references evidence outside its supplied snapshot.",
    );
  const availablePassages = Math.max(
    evidence.length,
    snapshot.passageTotal || 0,
  );
  if (!Number.isSafeInteger(availablePassages) || availablePassages < 0)
    fail("invalid_snapshot", "Invalid source evidence total.");
  return workflowJobSchema.parse({
    format: "atlas.workflow-job/1",
    status: "completed",
    role,
    roleVersion: WORKFLOW_ROLES[role].version,
    engineVersion: WORKFLOW_VERSION,
    inputHash,
    outputHash: sha256(output),
    humanReviewRequired: true,
    toolVersions: TOOL_VERSIONS,
    execution: {
      kind: "deterministic",
      providerConnected: false,
      model: null,
      modelVersion: null,
      usage: null,
      startedAt,
      completedAt: new Date().toISOString(),
      durationMs: performance.now() - start,
      attempts: 1,
      externalRequests: 0,
    },
    evidenceReferences: evidence.map(({ text, ...reference }) => reference),
    evidenceCoverage: {
      includedPassages: evidence.length,
      availablePassages,
      complete: evidence.length === availablePassages,
    },
    output,
  });
}
