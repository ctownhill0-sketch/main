/** Narrow persistent investigation services. Every entry point rechecks current scope. */
import { z } from "zod";
import {
  uid,
  now,
  authorize,
  requireDocument,
  audit,
  transaction,
} from "./store.mjs";
import { snapshot, exportRun, getPassage } from "./service.mjs";
import { canonical, sha256, fail } from "./domain.mjs";
import {
  buildFinancialAnalysis,
  buildReportingDateHistory,
  buildScenario,
  buildEntityCandidates,
} from "./intelligence.mjs";
import { projectRunToNexus } from "./nexus-projection.mjs";
import { compareDocumentVersions } from "./document-intelligence.mjs";
import {
  runDeterministicWorkflow,
  workflowJobSchema,
  WORKFLOW_ROLES,
  TOOL_VERSIONS,
} from "./workflow-engine.mjs";
const key = z.string().regex(/^[A-Za-z0-9][A-Za-z0-9_.:-]{0,119}$/),
  keys = z.array(key).max(50),
  reason = z.string().trim().min(8).max(3000),
  read = JSON.parse;
const hash = z.string().regex(/^[a-f0-9]{64}$/),
  sorted = (values) => [...new Set(values)].sort(),
  findingKinds = z.enum(["observation", "question", "resolution"]);
const tables = [
  "atlas_findings",
  "atlas_saved_states",
  "atlas_workflow_jobs",
  "atlas_entity_resolutions",
  "atlas_scenarios",
  "atlas_bundles",
];
export function initializePhase2(db) {
  for (const table of tables) {
    db.exec(
      `CREATE TABLE IF NOT EXISTS ${table}(id TEXT PRIMARY KEY,tenant_id TEXT NOT NULL,investigation_id TEXT NOT NULL,actor_id TEXT NOT NULL,payload_json TEXT NOT NULL,created_at TEXT NOT NULL,FOREIGN KEY(tenant_id,investigation_id) REFERENCES investigations(tenant_id,id)); CREATE INDEX IF NOT EXISTS ${table}_scope ON ${table}(tenant_id,investigation_id,created_at);`,
    );
    for (const op of ["UPDATE", "DELETE"])
      db.exec(
        `CREATE TRIGGER IF NOT EXISTS ${table}_${op.toLowerCase()}_immutable BEFORE ${op} ON ${table} BEGIN SELECT RAISE(ABORT,'immutable investigation history'); END;`,
      );
  }
  db.exec(
    "CREATE INDEX IF NOT EXISTS atlas_source_hash ON versions(tenant_id,investigation_id,sha256);",
  );
}
const context = (db, ctx, invId) => snapshot(db, ctx, invId);
function save(
  db,
  ctx,
  invId,
  table,
  payload,
  { limit = 200, action = table } = {},
) {
  if (!tables.includes(table)) throw Error("Unsupported history table");
  const n = db
    .prepare(
      `SELECT COUNT(*) n FROM ${table} WHERE tenant_id=? AND investigation_id=?`,
    )
    .get(ctx.tenantId, invId).n;
  if (n >= limit)
    fail(
      "limit_exceeded",
      "This investigation reached its local history budget.",
    );
  const id = uid(),
    createdAt = now();
  db.prepare(`INSERT INTO ${table} VALUES(?,?,?,?,?,?)`).run(
    id,
    ctx.tenantId,
    invId,
    ctx.userId,
    canonical(payload),
    createdAt,
  );
  audit(db, ctx, invId, action, id);
  return { id, ...payload, actorId: ctx.userId, createdAt };
}
function rows(db, ctx, invId, table, { personal = false, limit = 200 } = {}) {
  if (!tables.includes(table)) throw Error("Unsupported history table");
  return db
    .prepare(
      `SELECT * FROM ${table} WHERE tenant_id=? AND investigation_id=?${personal ? " AND actor_id=?" : ""} ORDER BY created_at,id LIMIT ?`,
    )
    .all(ctx.tenantId, invId, ...(personal ? [ctx.userId] : []), limit)
    .map((r) => ({
      id: r.id,
      ...read(r.payload_json),
      actorId: r.actor_id,
      createdAt: r.created_at,
    }));
}
function storedEntry(db, ctx, invId, table, id) {
  if (!tables.includes(table)) throw Error("Unsupported history table");
  const r = db
    .prepare(
      `SELECT * FROM ${table} WHERE tenant_id=? AND investigation_id=? AND id=?`,
    )
    .get(ctx.tenantId, invId, id);
  if (!r) fail("not_found", "Resource not found.");
  return {
    id: r.id,
    ...read(r.payload_json),
    actorId: r.actor_id,
    createdAt: r.created_at,
  };
}
function entry(db, ctx, invId, table, id) {
  context(db, ctx, invId);
  return storedEntry(db, ctx, invId, table, id);
}

function evidenceReference(passage) {
  return {
    id: passage.id,
    documentId: passage.documentId,
    versionId: passage.versionId,
    reference: passage.reference,
    page: passage.page,
    passageHash: passage.hash,
    documentHash: passage.documentHash,
  };
}
// Each passage cache is created inside one service call; its companion version memo
// lets every original file be hashed once per call. Access is still checked per passage.
const versionMemos = new WeakMap();
function verifiedPassage(db, ctx, invId, id, cache) {
  if (!versionMemos.has(cache)) versionMemos.set(cache, new Map());
  if (!cache.has(id)) cache.set(id, getPassage(db, ctx, invId, id, versionMemos.get(cache)));
  return cache.get(id);
}
/** A stored output hash is checked before its task text can supply provenance. */
function verifiedWorkflow(db, ctx, invId, job, passageCache) {
  if (job.status === "failed") return job;
  const { id, actorId, createdAt, ...payload } = job,
    parsed = workflowJobSchema.safeParse(payload);
  if (
    !parsed.success ||
    sha256(job.output) !== job.outputHash ||
    job.output.investigationId !== invId ||
    job.output.role !== job.role ||
    job.roleVersion !== WORKFLOW_ROLES[job.role]?.version ||
    canonical(job.toolVersions) !== canonical(TOOL_VERSIONS) ||
    job.evidenceCoverage.includedPassages !== job.evidenceReferences.length ||
    job.evidenceCoverage.availablePassages < job.evidenceCoverage.includedPassages ||
    job.evidenceCoverage.complete !== (job.evidenceCoverage.availablePassages === job.evidenceCoverage.includedPassages)
  )
    fail("integrity_failure", "Stored workflow output integrity failed.");
  const evidence = new Map();
  for (const ref of job.evidenceReferences) {
    if (evidence.has(ref.id))
      fail("integrity_failure", "Stored workflow evidence is inconsistent.");
    const actual = evidenceReference(
      verifiedPassage(db, ctx, invId, ref.id, passageCache),
    );
    if (canonical(actual) !== canonical(ref))
      fail("integrity_failure", "Stored workflow source lineage differs from its actual passage.");
    evidence.set(ref.id, ref);
  }
  const taskIds = new Set();
  for (const task of job.output.tasks) {
    if (taskIds.has(task.id) || task.evidenceIds.some((id) => !evidence.has(id)))
      fail("integrity_failure", "Stored workflow task references are inconsistent.");
    taskIds.add(task.id);
  }
  return job;
}
function workflowBasis(db, ctx, invId, job, snap, passageCache) {
  verifiedWorkflow(db, ctx, invId, job, passageCache);
  if (job.status === "failed")
    return {
      ...job,
      currentInputMatches: false,
      outputIntegrityVerified: false,
      reproducedOnCurrentBasis: false,
    };
  const current = runDeterministicWorkflow(job.role, snap),
    currentInputMatches = current.inputHash === job.inputHash,
    sameOutput = current.outputHash === job.outputHash &&
      canonical(current.output) === canonical(job.output);
  if (currentInputMatches && !sameOutput)
    fail("integrity_failure", "Stored workflow output does not reproduce on its matching current input.");
  return {
    ...job,
    currentInputMatches,
    outputIntegrityVerified: true,
    reproducedOnCurrentBasis: currentInputMatches && sameOutput,
  };
}
function references(db, ctx, invId, snap, { recordIds = [], passageIds = [] }) {
  if (recordIds.some((id) => !snap.records.some((r) => r.id === id)))
    fail("not_found", "Resource not found.");
  const versions = new Map();
  for (const id of passageIds) getPassage(db, ctx, invId, id, versions);
}
export function commandSnapshot(db, ctx, invId) {
  const data = context(db, ctx, invId),
    latest = data.runs.at(-1);
  let analysis = null,
    analysisCurrentInputMatches = null,
    analysisError = null;
  if (latest)
    try {
      const report = exportRun(db, ctx, invId, latest.id);
      analysis = buildFinancialAnalysis(report);
      analysisCurrentInputMatches = report.currentInputMatches;
    } catch (error) {
      analysisError = {
        code: error.code || "analysis_unavailable",
        message:
          "The saved result cannot currently support a verified analysis. Inspect its source and review basis.",
      };
    }
  return {
    ...data,
    findings: rows(db, ctx, invId, "atlas_findings", { limit: 500 }),
    savedStates: rows(db, ctx, invId, "atlas_saved_states", {
      personal: true,
      limit: 100,
    }).map((x) => ({ ...x, userId: x.actorId })),
    workflowJobs: rows(db, ctx, invId, "atlas_workflow_jobs").map((j) => ({
      id: j.id,
      role: j.role,
      status: j.status,
      inputHash: j.inputHash,
      outputHash: j.outputHash,
      taskCount: j.output?.tasks?.length || 0,
      createdAt: j.createdAt,
      error: j.error,
    })),
    entityResolutions: rows(db, ctx, invId, "atlas_entity_resolutions"),
    scenarios: rows(db, ctx, invId, "atlas_scenarios", { limit: 100 }).map(
      (s) => ({
        id: s.id,
        baseRunId: s.baseRunId,
        observed: s.observed,
        assumed: s.assumed,
        delta: s.delta,
        assumption: s.assumption,
        scenarioHash: s.scenarioHash,
        createdAt: s.createdAt,
      }),
    ),
    bundles: rows(db, ctx, invId, "atlas_bundles", { limit: 100 }).map((b) => ({
      id: b.id,
      baseRunId: b.baseRunId,
      hash: b.hash,
      createdAt: b.createdAt,
    })),
    analysis,
    analysisCurrentInputMatches,
    analysisError,
  };
}
export function addFinding(db, ctx, invId, input) {
  const data = z
    .strictObject({
      kind: findingKinds,
      text: reason,
      recordIds: keys.default([]),
      passageIds: keys.default([]),
    })
    .parse(input);
  return transaction(db, () => {
    authorize(db, ctx, "review", invId);
    const snap = context(db, ctx, invId);
    references(db, ctx, invId, snap, data);
    return save(
      db,
      ctx,
      invId,
      "atlas_findings",
      { ...data, basis: "human-authored", independentlyVerified: false },
      { limit: 500, action: "finding.recorded" },
    );
  });
}
export function saveInvestigationState(db, ctx, invId, input) {
  const data = z
    .strictObject({
      name: z.string().trim().min(3).max(100),
      state: z.strictObject({
        section: z.enum([
          "command",
          "overview",
          "documents",
          "entities",
          "obligations",
          "exposure",
          "evidence",
          "review",
          "reports",
          "activity",
          "settings",
        ]),
        recordIds: keys.default([]),
        documentIds: keys.default([]),
        focusRecordId: key.optional(),
        query: z.string().max(120).optional(),
      }),
    })
    .parse(input);
  return transaction(db, () => {
    const snap = context(db, ctx, invId);
    references(db, ctx, invId, snap, {
      recordIds: [
        ...data.state.recordIds,
        ...(data.state.focusRecordId ? [data.state.focusRecordId] : []),
      ],
    });
    for (const id of data.state.documentIds)
      requireDocument(db, ctx, invId, id);
    return save(
      db,
      ctx,
      invId,
      "atlas_saved_states",
      {
        ...data,
        boundary:
          "Personal navigation/inspection selection. The financial calculation still uses its authoritative full investigation scope.",
      },
      { limit: 100, action: "investigation.view-saved" },
    );
  });
}
export function runWorkflow(db, ctx, invId, input) {
  const data = z
    .strictObject({ role: z.enum(["credit", "document", "risk"]) })
    .parse(input);
  authorize(db, ctx, "review", invId);
  const snap = context(db, ctx, invId);
  let result, error;
  try {
    result = runDeterministicWorkflow(data.role, snap);
  } catch (e) {
    error = e;
    result = {
      format: "atlas.workflow-job/1",
      role: data.role,
      status: "failed",
      error: {
        code: e.code || "workflow_failed",
        message:
          "Deterministic workflow could not validate its scoped source basis.",
      },
      providerConnected: false,
    };
  }
  const job = transaction(db, () => {
    authorize(db, ctx, "review", invId);
    return save(db, ctx, invId, "atlas_workflow_jobs", result, {
      action: error ? "workflow.failed" : "workflow.completed",
    });
  });
  if (error)
    fail(
      "workflow_failed",
      "The deterministic workflow failed. Inspect its persisted failure record.",
      [{ jobId: job.id }],
    );
  return job;
}
export function getWorkflow(db, ctx, invId, id) {
  const snap = context(db, ctx, invId),
    job = storedEntry(db, ctx, invId, "atlas_workflow_jobs", id);
  return workflowBasis(db, ctx, invId, job, snap, new Map());
}

/** A human note may cite a selected part of a current deterministic task; it never accepts a source claim. */
export function addWorkflowFinding(db, ctx, invId, jobId, input) {
  const data = z.strictObject({
    taskId: z.string().min(1).max(220),
    expectedInputHash: hash,
    expectedOutputHash: hash,
    kind: findingKinds,
    text: reason,
    recordIds: keys,
    passageIds: keys,
    runId: key.optional(),
  }).parse(input);
  return transaction(db, () => {
    authorize(db, ctx, "review", invId);
    const snap = context(db, ctx, invId),
      passageCache = new Map(),
      job = workflowBasis(
        db, ctx, invId,
        storedEntry(db, ctx, invId, "atlas_workflow_jobs", jobId),
        snap, passageCache,
      ),
      task = job.output?.tasks.find((task) => task.id === data.taskId);
    if (!task) fail("not_found", "Resource not found.");
    if (
      data.expectedInputHash !== job.inputHash ||
      data.expectedOutputHash !== job.outputHash ||
      !job.currentInputMatches || !job.reproducedOnCurrentBasis
    )
      fail("stale_snapshot", "Source or review inputs changed. Run the workflow again before recording a task finding.");
    const recordIds = sorted(data.recordIds),
      passageIds = new Set(data.passageIds),
      taskRecords = new Set(task.recordIds),
      taskPassages = new Set(task.evidenceIds),
      selectedRecords = recordIds.map((id) => {
        const record = snap.records.find((record) => record.id === id);
        if (!taskRecords.has(id) || !record)
          fail("not_found", "Resource not found.");
        return record;
      });
    if ([...passageIds].some((id) => !taskPassages.has(id)))
      fail("not_found", "Resource not found.");
    for (const record of selectedRecords)
      for (const evidence of [record.evidence, record.sourceEvidence, ...(record.supportingEvidence || [])].filter(Boolean)) {
        if (!taskPassages.has(evidence.id))
          fail("integrity_failure", "Selected record source evidence is outside its workflow task.");
        passageIds.add(evidence.id);
      }
    if (passageIds.size > 50)
      fail("limit_exceeded", "A task finding can cite at most 50 source passages. Select a smaller explicit part of the task.");
    if (!passageIds.size)
      fail("missing_evidence", "Inspect and select at least one actual source passage before recording a task finding.");
    const citedPassageIds = sorted(passageIds),
      evidenceReferences = citedPassageIds.map((id) => evidenceReference(
        verifiedPassage(db, ctx, invId, id, passageCache),
      ));
    let calculation = null;
    if (data.runId) {
      const report = exportRun(db, ctx, invId, data.runId);
      if (!report.reproduced || !report.currentInputMatches)
        fail("stale_revision", "Calculate the current accepted inputs before attaching this calculation to a finding.");
      calculation = {
        runId: data.runId,
        resultHash: report.result.resultHash,
        inputHash: report.result.inputHash,
        engineVersion: report.result.engineVersion,
      };
    }
    const provenance = {
      kind: "deterministic-task-review",
      jobId: job.id,
      taskId: task.id,
      role: job.role,
      inputHash: job.inputHash,
      outputHash: job.outputHash,
      roleVersion: job.roleVersion,
      engineVersion: job.engineVersion,
      toolVersions: job.toolVersions,
      recordRevisions: selectedRecords.map((record) => ({
        recordId: record.id, revision: record.revision, state: record.state,
      })),
      evidenceReferences,
      coverage: {
        taskRecordCount: taskRecords.size,
        taskPassageCount: taskPassages.size,
        citedRecordCount: recordIds.length,
        citedPassageCount: citedPassageIds.length,
        complete: recordIds.length === taskRecords.size && citedPassageIds.length === taskPassages.size,
      },
      calculation,
    };
    return save(db, ctx, invId, "atlas_findings", {
      kind: data.kind, text: data.text, recordIds, passageIds: citedPassageIds,
      basis: "human-authored", independentlyVerified: false, provenance,
    }, { limit: 500, action: "finding.task-reviewed" });
  });
}
export function entityCandidates(db, ctx, invId) {
  return buildEntityCandidates(context(db, ctx, invId).entities);
}
export function resolveEntities(db, ctx, invId, input) {
  const data = z
    .strictObject({
      leftEntityId: key,
      rightEntityId: key,
      decision: z.enum(["same-entity", "distinct", "unresolved"]),
      reason,
      passageIds: keys.min(1),
    })
    .parse(input);
  return transaction(db, () => {
    authorize(db, ctx, "review", invId);
    const snap = context(db, ctx, invId),
      left = snap.entities.find((e) => e.id === data.leftEntityId),
      right = snap.entities.find((e) => e.id === data.rightEntityId);
    if (!left || !right || left.id === right.id)
      fail("not_found", "Two distinct scoped entity identifiers are required.");
    references(db, ctx, invId, snap, data);
    if (
      ![left.source_passage_id, right.source_passage_id].every((id) =>
        data.passageIds.includes(id),
      )
    )
      fail(
        "missing_evidence",
        "Inspect and cite both supplied identifiers before recording their relationship.",
      );
    return save(
      db,
      ctx,
      invId,
      "atlas_entity_resolutions",
      { ...data, automaticMerge: false, changesFinancialIdentity: false },
      { action: "entity.relationship-reviewed" },
    );
  });
}
export function financialAnalysis(db, ctx, invId, runId) {
  return buildFinancialAnalysis(exportRun(db, ctx, invId, runId));
}
/** Shared Nexus graph of a stored run (optionally as of an effective date); exportRun rechecks current access. */
export function nexusGraph(db, ctx, invId, runId, { asOf } = {}) {
  const report = exportRun(db, ctx, invId, runId),
    keys = new Map(context(db, ctx, invId).entities.map((e) => [e.id, e.source_key])),
    identityDecisions = rows(db, ctx, invId, "atlas_entity_resolutions").flatMap((r) =>
      keys.has(r.leftEntityId) && keys.has(r.rightEntityId)
        ? [{ leftSourceKey: keys.get(r.leftEntityId), rightSourceKey: keys.get(r.rightEntityId), decision: r.decision, decisionId: r.id, recordedAt: r.createdAt }]
        : [],
    );
  return projectRunToNexus(report, { ...(asOf ? { asOf } : {}), identityDecisions });
}
/** Reconstruction of a stored run at each of its effective dates; exportRun rechecks current access. */
export function reportingDateHistory(db, ctx, invId, runId) {
  return buildReportingDateHistory(exportRun(db, ctx, invId, runId));
}
export function createScenario(db, ctx, invId, runId, input) {
  return transaction(db, () => {
    authorize(db, ctx, "calculate", invId);
    const report = exportRun(db, ctx, invId, runId),
      value = buildScenario(report, input);
    return save(
      db,
      ctx,
      invId,
      "atlas_scenarios",
      { ...value, baseRunId: runId },
      { limit: 100, action: "scenario.calculated" },
    );
  });
}
export function getScenario(db, ctx, invId, id) {
  const value = entry(db, ctx, invId, "atlas_scenarios", id),
    base = exportRun(db, ctx, invId, value.baseRunId),
    verified = buildScenario(base, {
      baseHash: value.baseResultHash,
      asOf: value.scope.asOf,
      currency: value.scope.currency,
      obligationId: value.assumption.obligationId,
      balanceMultiplier: value.assumption.balanceMultiplier,
      reason: value.assumption.reason,
    });
  const { id: scenarioId, actorId, createdAt, baseRunId, ...stored } = value;
  if (
    verified.scenarioHash !== value.scenarioHash ||
    canonical(stored) !== canonical(verified)
  )
    fail("integrity_failure", "Scenario reproduction failed.");
  return {
    ...value,
    reproduced: true,
    currentBaseInputMatches: base.currentInputMatches,
  };
}
export function compareVersions(db, ctx, invId, documentId, { before, after }) {
  key.parse(before);
  key.parse(after);
  requireDocument(db, ctx, invId, documentId);
  const version = (id) => {
    const v = db
      .prepare(
        "SELECT id,sha256,original FROM versions WHERE tenant_id=? AND investigation_id=? AND document_id=? AND id=?",
      )
      .get(ctx.tenantId, invId, documentId, id);
    if (!v) fail("not_found", "Resource not found.");
    if (sha256(Buffer.from(v.original)) !== v.sha256)
      fail("integrity_failure", "Source integrity check failed.");
    return {
      id: v.id,
      sha256: v.sha256,
      passages: db
        .prepare(
          "SELECT id,reference,page,text,hash,document_id documentId,version_id versionId FROM passages WHERE tenant_id=? AND investigation_id=? AND document_id=? AND version_id=? ORDER BY reference,id",
        )
        .all(ctx.tenantId, invId, documentId, id),
    };
  };
  return compareDocumentVersions({
    before: version(before),
    after: version(after),
  });
}

const citationReferenceSchema = z.strictObject({
  id: key, documentId: key, versionId: key,
  reference: z.string().min(1).max(120),
  page: z.number().int().positive().nullable(),
  passageHash: hash, documentHash: hash,
});
const taskProvenanceSchema = z.strictObject({
  kind: z.literal("deterministic-task-review"),
  jobId: key, taskId: z.string().min(1).max(220),
  role: z.enum(["credit", "document", "risk"]),
  inputHash: hash, outputHash: hash,
  roleVersion: z.string(), engineVersion: z.string(),
  toolVersions: z.record(z.string(), z.string()),
  recordRevisions: z.array(z.strictObject({
    recordId: key, revision: z.number().int().nonnegative(),
    state: z.enum(["unverified", "reviewed", "rejected", "missing", "conflicting"]),
  })).max(50),
  evidenceReferences: z.array(citationReferenceSchema).min(1).max(50),
  coverage: z.strictObject({
    taskRecordCount: z.number().int().nonnegative(),
    taskPassageCount: z.number().int().nonnegative(),
    citedRecordCount: z.number().int().nonnegative(),
    citedPassageCount: z.number().int().positive(),
    complete: z.boolean(),
  }),
  calculation: z.strictObject({
    runId: key, resultHash: hash, inputHash: hash, engineVersion: z.string(),
  }).nullable(),
});

/** Exact source closure is additive to bundle v1; old stored bundles keep their original shape and hash. */
function buildFindingEvidence(db, ctx, invId, findings, records) {
  if (!Array.isArray(findings) || findings.length > 500)
    fail("integrity_failure", "Finding history is invalid.");
  const recordMap = new Map(records.map((record) => [record.id, record])),
    passageCache = new Map(), workflowCache = new Map(), runCache = new Map(),
    taskSnapshots = new Map(), findingReferences = [], seenFindings = new Set();
  const getSource = (id) => verifiedPassage(db, ctx, invId, id, passageCache);
  for (const finding of findings) {
    const parsed = z.object({ id: key, recordIds: keys, passageIds: keys }).safeParse(finding);
    if (!parsed.success || seenFindings.has(finding.id))
      fail("integrity_failure", "Finding source references are invalid.");
    seenFindings.add(finding.id);
    const recordIds = sorted(finding.recordIds),
      passageIds = new Set(finding.passageIds);
    if (recordIds.some((id) => !recordMap.has(id)))
      fail("integrity_failure", "A finding record is absent from its calculation basis.");
    let citationBasis = "record-evidence-at-bundle-creation";
    if (Object.hasOwn(finding, "provenance")) {
      const parsedProvenance = taskProvenanceSchema.safeParse(finding.provenance);
      if (!parsedProvenance.success)
        fail("integrity_failure", "Stored finding task provenance is invalid.");
      const provenance = parsedProvenance.data;
      if (!workflowCache.has(provenance.jobId))
        workflowCache.set(provenance.jobId, verifiedWorkflow(
          db, ctx, invId,
          storedEntry(db, ctx, invId, "atlas_workflow_jobs", provenance.jobId),
          passageCache,
        ));
      const job = workflowCache.get(provenance.jobId),
        task = job.output?.tasks.find((task) => task.id === provenance.taskId);
      if (!task || job.status !== "completed")
        fail("integrity_failure", "Stored finding task is unavailable.");
      for (const field of ["role", "inputHash", "outputHash", "roleVersion", "engineVersion", "toolVersions"])
        if (canonical(provenance[field]) !== canonical(job[field]))
          fail("integrity_failure", "Stored finding differs from its originating workflow.");
      if (
        recordIds.some((id) => !task.recordIds.includes(id)) ||
        [...passageIds].some((id) => !task.evidenceIds.includes(id)) ||
        canonical(sorted(provenance.recordRevisions.map((r) => r.recordId))) !== canonical(recordIds) ||
        provenance.recordRevisions.length !== recordIds.length
      )
        fail("integrity_failure", "Stored finding citations differ from its task selection.");
      for (const revision of provenance.recordRevisions) {
        const record = recordMap.get(revision.recordId);
        const review = record.reviewHistory?.find((r) => r.revision === revision.revision);
        const expectedState = revision.revision === 0 ? "unverified" : {
          accept: "reviewed", reject: "rejected", missing: "missing", conflicting: "conflicting",
        }[review?.decision?.decision];
        if (!expectedState || expectedState !== revision.state)
          fail("integrity_failure", "Stored finding review revision is absent from its preserved record history.");
      }
      const actualReferences = sorted(passageIds).map((id) => evidenceReference(getSource(id))),
        expectedCoverage = {
          taskRecordCount: new Set(task.recordIds).size,
          taskPassageCount: new Set(task.evidenceIds).size,
          citedRecordCount: recordIds.length,
          citedPassageCount: passageIds.size,
          complete: recordIds.length === new Set(task.recordIds).size && passageIds.size === new Set(task.evidenceIds).size,
        };
      if (
        canonical(provenance.evidenceReferences) !== canonical(actualReferences) ||
        canonical(provenance.coverage) !== canonical(expectedCoverage)
      )
        fail("integrity_failure", "Stored finding evidence or coverage does not reproduce.");
      if (provenance.calculation) {
        const { runId } = provenance.calculation;
        if (!runCache.has(runId)) runCache.set(runId, exportRun(db, ctx, invId, runId));
        const report = runCache.get(runId), expected = {
          runId, resultHash: report.result.resultHash,
          inputHash: report.result.inputHash, engineVersion: report.result.engineVersion,
        };
        if (!report.reproduced || canonical(provenance.calculation) !== canonical(expected))
          fail("integrity_failure", "Stored finding calculation reference does not reproduce.");
      }
      const taskKey = job.id + "/" + task.id;
      taskSnapshots.set(taskKey, {
        jobId: job.id, taskId: task.id, role: job.role,
        inputHash: job.inputHash, outputHash: job.outputHash,
        roleVersion: job.roleVersion, engineVersion: job.engineVersion,
        toolVersions: job.toolVersions, task,
      });
      citationBasis = "pinned-task-review-evidence";
    } else {
      for (const id of recordIds) {
        const record = recordMap.get(id);
        for (const evidence of [record.evidence, record.sourceEvidence, ...(record.supportingEvidence || [])].filter(Boolean))
          passageIds.add(evidence.id);
      }
    }
    for (const id of passageIds) getSource(id);
    if (passageCache.size > 5000)
      fail("limit_exceeded", "The finding evidence closure exceeds the source passage budget.");
    findingReferences.push({
      findingId: finding.id, recordIds, passageIds: sorted(passageIds), citationBasis,
    });
  }
  // Workflow validation can touch other job passages; export only passages actually cited by findings.
  const citedIds = sorted(findingReferences.flatMap((finding) => finding.passageIds));
  return {
    format: "atlas.finding-evidence/1",
    passages: citedIds.map((id) => passageCache.get(id)),
    findings: findingReferences,
    workflowTasks: [...taskSnapshots.entries()].sort(([a], [b]) => a < b ? -1 : a > b ? 1 : 0).map(([, value]) => value),
    boundary:
      "Actual cited source passages and immutable task context. Task text and human findings are interpretations, not supporting source evidence or financial acceptance. Legacy manual record citations use the calculation's record evidence at bundle creation; task-review citations retain their pinned passage and review metadata.",
  };
}

export function createBundle(db, ctx, invId, input) {
  const data = z.strictObject({ runId: key }).parse(input);
  return transaction(db, () => {
    authorize(db, ctx, "review", invId);
    const snap = context(db, ctx, invId),
      report = exportRun(db, ctx, invId, data.runId);
    if (!report.currentInputMatches)
      fail(
        "stale_revision",
        "Calculate the current accepted inputs before creating a new investigation bundle.",
      );
    const { currentInputMatches, ...core } = report,
      findings = rows(db, ctx, invId, "atlas_findings", { limit: 500 });
    const body = {
      format: "atlas.investigation-bundle/1",
      syntheticOnly: true,
      baseRunId: data.runId,
      investigation: {
        id: snap.investigation.id,
        title: snap.investigation.title,
        question: snap.investigation.question,
      },
      core,
      analysis: buildFinancialAnalysis(report),
      findings,
      findingEvidence: buildFindingEvidence(db, ctx, invId, findings, report.input.records),
      entityResolutions: rows(db, ctx, invId, "atlas_entity_resolutions"),
      boundary:
        "Historical synthetic evidence and deterministic calculation with human-authored notes. Findings and entity relationships are not independent external verification. No AI, prediction, regulatory opinion or financial action.",
    };
    return save(
      db,
      ctx,
      invId,
      "atlas_bundles",
      { ...body, hash: sha256(body) },
      { limit: 100, action: "investigation.bundle-created" },
    );
  });
}
export function getBundle(db, ctx, invId, id) {
  const value = entry(db, ctx, invId, "atlas_bundles", id),
    { id: ignored, actorId, createdAt, hash, ...body } = value;
  if (sha256(body) !== hash)
    fail("integrity_failure", "Investigation bundle integrity failed.");
  const core = exportRun(db, ctx, invId, value.baseRunId);
  const { currentInputMatches, ...reproducedCore } = core;
  if (
    canonical(reproducedCore) !== canonical(value.core) ||
    canonical(buildFinancialAnalysis(core)) !== canonical(value.analysis)
  )
    fail("integrity_failure", "Investigation bundle does not reproduce.");
  if (Object.hasOwn(value, "findingEvidence")) {
    const findingEvidence = buildFindingEvidence(
      db, ctx, invId, value.findings, value.core.input.records,
    );
    if (canonical(findingEvidence) !== canonical(value.findingEvidence))
      fail("integrity_failure", "Investigation finding evidence does not reproduce.");
  }
  return {
    ...value,
    verified: true,
    reproduced: true,
    ...(Object.hasOwn(value, "findingEvidence") ? { findingEvidenceVerified: true } : {}),
    currentInputMatches: core.currentInputMatches,
  };
}
/** Literal bounded search over currently accessible investigation scopes; no client role flags. */
export function searchAuthorized(db, ctx, query) {
  authorize(db, ctx);
  const q = z.string().trim().min(2).max(120).parse(query),
    matches = [];
  const clause = `i.tenant_id=? AND (i.created_by=? OR EXISTS(SELECT 1 FROM investigation_grants g WHERE g.tenant_id=i.tenant_id AND g.investigation_id=i.id AND g.user_id=?)) AND NOT EXISTS(SELECT 1 FROM documents d WHERE d.tenant_id=i.tenant_id AND d.investigation_id=i.id AND d.restricted=1 AND d.created_by<>? AND NOT EXISTS(SELECT 1 FROM document_grants dg WHERE dg.document_id=d.id AND dg.user_id=?))`,
    args = [ctx.tenantId, ctx.userId, ctx.userId, ctx.userId, ctx.userId];
  const add = (type, rows) => {
    for (const r of rows)
      matches.push({
        kind: type,
        investigationId: r.inv,
        id: r.id,
        title: r.title,
        snippet: String(r.snippet || "").slice(0, 180),
        ...(type === "record" ? { recordId: r.id } : {}),
        ...(type === "passage" ? { passageId: r.id } : {}),
        ...(r.documentId ? { documentId: r.documentId } : {}),
      });
  };
  add(
    "investigation",
    db
      .prepare(
        `SELECT i.id,i.id inv,i.title,c.question snippet FROM investigations i LEFT JOIN investigation_context c ON c.tenant_id=i.tenant_id AND c.investigation_id=i.id WHERE ${clause} AND (instr(lower(i.title),lower(?))>0 OR instr(lower(c.question),lower(?))>0) ORDER BY i.created_at,i.id LIMIT 51`,
      )
      .all(...args, q, q),
  );
  add(
    "record",
    db
      .prepare(
        `SELECT r.id,i.id inv,json_extract(r.fact_json,'$.sourceKey') title,r.state||' · '||json_extract(r.fact_json,'$.borrowerId') snippet FROM records r JOIN investigations i ON i.tenant_id=r.tenant_id AND i.id=r.investigation_id WHERE ${clause} AND instr(lower(coalesce(json_extract(r.fact_json,'$.sourceKey'),'')||' '||coalesce(json_extract(r.fact_json,'$.borrowerId'),'')||' '||coalesce(json_extract(r.fact_json,'$.lenderId'),'')||' '||coalesce(json_extract(r.fact_json,'$.obligationHint'),'')||' '||coalesce(json_extract(r.fact_json,'$.amount'),'')||' '||coalesce(json_extract(r.fact_json,'$.currency'),'')||' '||coalesce(json_extract(r.review_json,'$.obligationId'),'')||' '||coalesce(json_extract(r.review_json,'$.positionId'),'')||' '||coalesce(json_extract(r.review_json,'$.facilityId'),'')||' '||r.state),lower(?))>0 ORDER BY r.id LIMIT 51`,
      )
      .all(...args, q),
  );
  add(
    "document",
    db
      .prepare(
        `SELECT d.id,i.id inv,d.name title,'Supplied document' snippet,d.id documentId FROM documents d JOIN investigations i ON i.tenant_id=d.tenant_id AND i.id=d.investigation_id WHERE ${clause} AND instr(lower(d.name),lower(?))>0 ORDER BY d.id LIMIT 51`,
      )
      .all(...args, q),
  );
  add(
    "passage",
    db
      .prepare(
        `SELECT p.id,i.id inv,d.name||' · '||p.reference title,p.text snippet,p.document_id documentId FROM passages p JOIN investigations i ON i.tenant_id=p.tenant_id AND i.id=p.investigation_id JOIN documents d ON d.id=p.document_id WHERE ${clause} AND instr(lower(p.text),lower(?))>0 ORDER BY p.id LIMIT 51`,
      )
      .all(...args, q),
  );
  add(
    "finding",
    db
      .prepare(
        `SELECT f.id,i.id inv,substr(json_extract(f.payload_json,'$.text'),1,80) title,json_extract(f.payload_json,'$.text') snippet FROM atlas_findings f JOIN investigations i ON i.tenant_id=f.tenant_id AND i.id=f.investigation_id WHERE ${clause} AND instr(lower(json_extract(f.payload_json,'$.text')),lower(?))>0 ORDER BY f.created_at,f.id LIMIT 51`,
      )
      .all(...args, q),
  );
  return {
    matches: matches.slice(0, 50),
    hasMore: matches.length > 50,
    query: q,
    boundary:
      "Current authorized sources only; inaccessible investigations are omitted conservatively. Search does not verify source claims.",
  };
}
