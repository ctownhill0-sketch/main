import { z } from "zod";
import {
  uid,
  now,
  authorize,
  requireDocument,
  audit,
  transaction,
} from "./store.mjs";
import { sha256, canonical, calculateExposure, fail } from "./domain.mjs";
import { factSchema, inputs, parseUpload } from "./ingest.mjs";
const key = inputs.identifier,
  reason = z.string().trim().min(8).max(2000),
  createSchema = z.strictObject({
    title: z.string().trim().min(3).max(160),
    question: z.string().trim().min(8).max(2000).optional(),
    lenderId: key,
    currency: z.enum(["USD", "EUR", "GBP"]),
    asOf: inputs.calendar,
  }),
  uploadSchema = z.strictObject({
    name: z.string(),
    mime: z.enum(["text/csv", "application/pdf"]),
    contentBase64: z.string(),
    restricted: z.boolean().default(true),
    documentId: key.optional(),
  }),
  reviewSchema = z.strictObject({
    expectedRevision: z.number().int().nonnegative(),
    decision: z.enum(["accept", "reject", "conflicting", "missing"]),
    reason,
    obligationId: key.optional(),
    positionId: key.optional(),
    supersedes: key.optional(),
    facilityId: key.nullable().optional(),
    correction: z
      .strictObject({
        amount: z.string().optional(),
        share: z.string().optional(),
        effectiveDate: inputs.calendar.optional(),
        passageId: key,
        quote: z.string().min(1).max(20000),
      })
      .optional(),
  });
const json = (value) => JSON.stringify(value),
  read = (value) => JSON.parse(value);
export function createInvestigation(db, ctx, input) {
  const data = createSchema.parse(input);
  return transaction(db, () => {
    authorize(db, ctx, "create");
    const id = uid();
    db.prepare("INSERT INTO investigations VALUES(?,?,?,?,?,?,?,?)").run(
      id,
      ctx.tenantId,
      data.title,
      data.lenderId,
      data.currency,
      data.asOf,
      ctx.userId,
      now(),
    );
    db.prepare("INSERT INTO investigation_context VALUES(?,?,?)").run(
      ctx.tenantId,
      id,
      data.question || data.title,
    );
    audit(db, ctx, id, "investigation.created", id);
    return { id, ...data };
  });
}
export function listInvestigations(db, ctx) {
  authorize(db, ctx);
  return db
    .prepare(
      "SELECT id,title,currency,as_of FROM investigations i WHERE tenant_id=? AND (created_by=? OR EXISTS(SELECT 1 FROM investigation_grants g WHERE g.tenant_id=i.tenant_id AND g.investigation_id=i.id AND g.user_id=?)) ORDER BY created_at,id LIMIT 100",
    )
    .all(ctx.tenantId, ctx.userId, ctx.userId);
}
function ensureEntity(db, ctx, invId, sourceKey, role, passageId) {
  const old = db
    .prepare(
      "SELECT id,roles_json FROM entities WHERE tenant_id=? AND investigation_id=? AND source_key=?",
    )
    .get(ctx.tenantId, invId, sourceKey);
  if (old) {
    const roles = new Set(read(old.roles_json));
    roles.add(role);
    db.prepare("UPDATE entities SET roles_json=? WHERE id=?").run(
      json([...roles].sort()),
      old.id,
    );
    return old.id;
  }
  const id = uid();
  db.prepare("INSERT INTO entities VALUES(?,?,?,?,?,?,?,?)").run(
    id,
    ctx.tenantId,
    invId,
    sourceKey,
    json([role]),
    null,
    "unverified-source-identifier",
    passageId,
  );
  return id;
}
function insertClaim(db, ctx, invId, passageId, fact) {
  ensureEntity(db, ctx, invId, fact.borrowerId, "borrower", passageId);
  ensureEntity(db, ctx, invId, fact.lenderId, "lender", passageId);
  const id = uid();
  db.prepare(
    "INSERT INTO records(id,tenant_id,investigation_id,passage_id,fact_json) VALUES(?,?,?,?,?)",
  ).run(id, ctx.tenantId, invId, passageId, json(fact));
  return id;
}
/** Parsing precedes the transaction; caller must revalidate the live session after asynchronous parsing. */
export async function prepareImport(input) {
  const data = uploadSchema.parse(input),
    parsed = await parseUpload(data);
  return { data, parsed };
}
export function commitImport(db, ctx, invId, { data, parsed }) {
  return transaction(db, () => {
    authorize(db, ctx, "import", invId);
    const totals = db
        .prepare(
          "SELECT COUNT(*) count,COALESCE(SUM(bytes),0) bytes FROM versions WHERE tenant_id=? AND investigation_id=?",
        )
        .get(ctx.tenantId, invId),
      records = db
        .prepare(
          "SELECT COUNT(*) count FROM records WHERE tenant_id=? AND investigation_id=?",
        )
        .get(ctx.tenantId, invId);
    if (
      totals.count >= 50 ||
      totals.bytes + parsed.bytes.length > 64 * 1024 * 1024 ||
      records.count + parsed.passages.filter((p) => p.fact).length > 2000
    )
      fail("limit_exceeded", "Investigation import budget exceeded.");
    const hash = sha256(parsed.bytes);
    let duplicateOf = null;
    for (const previous of db
      .prepare(
        "SELECT document_id documentId,id versionId FROM versions WHERE tenant_id=? AND investigation_id=? AND sha256=? ORDER BY version_no,id",
      )
      .all(ctx.tenantId, invId, hash)) {
      try {
        requireDocument(db, ctx, invId, previous.documentId);
        duplicateOf = previous;
        break;
      } catch (error) {
        if (error.code !== "not_found") throw error;
      }
    }
    if (duplicateOf && !data.documentId)
      fail(
        "duplicate_file",
        "These exact source bytes already exist in this investigation. Inspect the existing source or deliberately import a new version.",
        [duplicateOf],
      );
    let documentId = data.documentId;
    if (documentId) requireDocument(db, ctx, invId, documentId);
    else {
      documentId = uid();
      db.prepare("INSERT INTO documents VALUES(?,?,?,?,?,?,?)").run(
        documentId,
        ctx.tenantId,
        invId,
        data.name,
        data.restricted ? 1 : 0,
        ctx.userId,
        now(),
      );
    }
    const versionId = uid(),
      number = db
        .prepare(
          "SELECT COALESCE(MAX(version_no),0)+1 n FROM versions WHERE document_id=?",
        )
        .get(documentId).n;
    db.prepare("INSERT INTO versions VALUES(?,?,?,?,?,?,?,?,?,?,?)").run(
      versionId,
      ctx.tenantId,
      invId,
      documentId,
      number,
      hash,
      data.mime,
      parsed.bytes.length,
      parsed.bytes,
      parsed.parser,
      now(),
    );
    const passages = [],
      recordIds = [];
    for (const p of parsed.passages) {
      const id = uid();
      db.prepare("INSERT INTO passages VALUES(?,?,?,?,?,?,?,?,?,?)").run(
        id,
        ctx.tenantId,
        invId,
        documentId,
        versionId,
        p.reference,
        p.page,
        p.text,
        sha256(p.text),
        p.method,
      );
      passages.push({
        id,
        reference: p.reference,
        page: p.page,
        text: p.text,
        hash: sha256(p.text),
        state: "extracted",
      });
      if (p.fact) recordIds.push(insertClaim(db, ctx, invId, id, p.fact));
    }
    audit(db, ctx, invId, "document.imported", versionId);
    return {
      documentId,
      versionId,
      version: number,
      status: "extracted",
      duplicateOf,
      connector: "local-file",
      hash,
      state: "supplied",
      passages,
      recordIds,
    };
  });
}
function passage(db, ctx, invId, id, verifiedVersions = new Map()) {
  const p = db
    .prepare(
      "SELECT p.*,v.sha256 document_hash FROM passages p JOIN versions v ON v.id=p.version_id WHERE p.tenant_id=? AND p.investigation_id=? AND p.id=?",
    )
    .get(ctx.tenantId, invId, id);
  if (!p) fail("not_found", "Resource not found.");
  requireDocument(db, ctx, invId, p.document_id);
  if (!verifiedVersions.has(p.version_id)) {
    const v = db
      .prepare(
        "SELECT original FROM versions WHERE tenant_id=? AND investigation_id=? AND id=?",
      )
      .get(ctx.tenantId, invId, p.version_id);
    if (!v || sha256(Buffer.from(v.original)) !== p.document_hash)
      fail("integrity_failure", "Source integrity check failed.");
    verifiedVersions.set(p.version_id, p.document_hash);
  }
  if (
    verifiedVersions.get(p.version_id) !== p.document_hash ||
    sha256(p.text) !== p.hash
  )
    fail("integrity_failure", "Source integrity check failed.");
  return p;
}
export function proposeClaim(db, ctx, invId, input) {
  const data = z
    .strictObject({
      passageId: key,
      quote: z.string().min(1).max(20000),
      fact: factSchema,
    })
    .parse(input);
  return transaction(db, () => {
    authorize(db, ctx, "import", invId);
    const total = db
      .prepare(
        "SELECT COUNT(*) count FROM records WHERE tenant_id=? AND investigation_id=?",
      )
      .get(ctx.tenantId, invId);
    if (total.count >= 2000)
      fail("limit_exceeded", "Investigation source-record budget exceeded.");
    const p = passage(db, ctx, invId, data.passageId);
    if (!p.text.includes(data.quote))
      fail(
        "invalid_quote",
        "The quote must occur in the actual extracted source passage.",
      );
    for (const value of [data.fact.amount, data.fact.share].filter(
      (v) => v !== null,
    )) {
      const escaped = value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
      if (!new RegExp("(^|[^0-9.])" + escaped + "(?![0-9.])").test(data.quote))
        fail(
          "invalid_quote",
          "The proposed numeric literal must appear in the quoted source.",
        );
    }
    if (
      data.fact.effectiveDate &&
      !new RegExp("(^|[^0-9])" + data.fact.effectiveDate + "(?![0-9])").test(
        data.quote,
      )
    )
      fail(
        "invalid_quote",
        "The proposed effective date must appear in its source quote.",
      );
    const id = insertClaim(db, ctx, invId, p.id, data.fact);
    audit(db, ctx, invId, "claim.proposed", id);
    return { id, state: "unverified" };
  });
}
export function reviewClaim(db, ctx, invId, recordId, input) {
  const data = reviewSchema.parse(input);
  return transaction(db, () => {
    authorize(db, ctx, "review", invId);
    const record = db
      .prepare(
        "SELECT * FROM records WHERE tenant_id=? AND investigation_id=? AND id=?",
      )
      .get(ctx.tenantId, invId, recordId);
    if (!record) fail("not_found", "Resource not found.");
    const recordSource = passage(db, ctx, invId, record.passage_id);
    if (record.revision !== data.expectedRevision)
      fail("stale_revision", "The claim changed; reload before reviewing.");
    const fact = read(record.fact_json),
      previousReview = record.review_json ? read(record.review_json) : null;
    if (!data.correction && previousReview?.correction)
      data.correction = previousReview.correction;
    if (
      data.facilityId === undefined &&
      previousReview?.facilityId !== undefined
    )
      data.facilityId = previousReview.facilityId;
    if (data.facilityId) {
      const escaped = data.facilityId.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
      if (
        !new RegExp(
          "(^|[^A-Za-z0-9_.:-])" + escaped + "(?![A-Za-z0-9_.:-])",
        ).test(recordSource.text)
      )
        fail(
          "invalid_quote",
          "A reviewed facility identifier must be an exact identifier in this record's original source passage.",
        );
    }
    if (data.decision === "accept" && (!data.obligationId || !data.positionId))
      fail(
        "unresolved_classification",
        "Explicit obligation and participation-position identities are required.",
      );
    if (data.correction) {
      const p = passage(db, ctx, invId, data.correction.passageId);
      if (!p.text.includes(data.correction.quote))
        fail("invalid_quote", "Correction quote is absent from its source.");
      for (const v of [data.correction.amount, data.correction.share].filter(
        (v) => v !== undefined,
      )) {
        const escaped = v.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
        if (
          !new RegExp("(^|[^0-9.])" + escaped + "(?![0-9.])").test(
            data.correction.quote,
          )
        )
          fail(
            "invalid_quote",
            "A corrected numeric literal must appear in its source quote.",
          );
      }
      if (
        data.correction.effectiveDate &&
        !new RegExp(
          "(^|[^0-9])" + data.correction.effectiveDate + "(?![0-9])",
        ).test(data.correction.quote)
      )
        fail(
          "invalid_quote",
          "A corrected effective date must appear in its source quote.",
        );
      factSchema.parse({
        ...fact,
        ...Object.fromEntries(
          ["amount", "share", "effectiveDate"]
            .filter((k) => data.correction[k] !== undefined)
            .map((k) => [k, data.correction[k]]),
        ),
      });
    }
    if (data.decision === "accept") {
      const obligation = db
        .prepare(
          "SELECT borrower_source_key FROM obligations WHERE tenant_id=? AND investigation_id=? AND id=?",
        )
        .get(ctx.tenantId, invId, data.obligationId);
      if (obligation && obligation.borrower_source_key !== fact.borrowerId)
        fail(
          "conflicting_obligation",
          "The obligation belongs to a different supplied borrower identifier.",
        );
      if (!obligation)
        db.prepare("INSERT INTO obligations VALUES(?,?,?,?,?,?)").run(
          data.obligationId,
          ctx.tenantId,
          invId,
          fact.borrowerId,
          ctx.userId,
          now(),
        );
      const position = db
        .prepare(
          "SELECT obligation_id,lender_source_key FROM positions WHERE tenant_id=? AND investigation_id=? AND id=?",
        )
        .get(ctx.tenantId, invId, data.positionId);
      if (
        position &&
        (position.obligation_id !== data.obligationId ||
          position.lender_source_key !== fact.lenderId)
      )
        fail(
          "conflicting_position",
          "The position belongs to a different reviewed obligation or holder.",
        );
      if (!position)
        db.prepare("INSERT INTO positions VALUES(?,?,?,?,?,?,?)").run(
          data.positionId,
          ctx.tenantId,
          invId,
          data.obligationId,
          fact.lenderId,
          ctx.userId,
          now(),
        );
    }
    const state = {
        accept: "reviewed",
        reject: "rejected",
        conflicting: "conflicting",
        missing: "missing",
      }[data.decision],
      revision = record.revision + 1,
      review = { ...data, actorId: ctx.userId, revision };
    db.prepare("INSERT INTO reviews VALUES(?,?,?,?,?,?,?,?)").run(
      uid(),
      ctx.tenantId,
      invId,
      recordId,
      ctx.userId,
      revision,
      json(review),
      now(),
    );
    db.prepare(
      "UPDATE records SET state=?,review_json=?,revision=? WHERE id=? AND revision=?",
    ).run(state, json(review), revision, recordId, record.revision);
    audit(db, ctx, invId, "claim.reviewed", recordId);
    return { id: recordId, state, revision };
  });
}
export function loadRecords(db, ctx, invId) {
  authorize(db, ctx, "read", invId);
  const rows = db
    .prepare(
      "SELECT * FROM records WHERE tenant_id=? AND investigation_id=? ORDER BY id LIMIT 2001",
    )
    .all(ctx.tenantId, invId);
  if (rows.length > 2000) fail("limit_exceeded", "Too many source records.");
  const verifiedVersions = new Map();
  return rows.map((r) => {
    const original = read(r.fact_json),
      review = r.review_json ? read(r.review_json) : null,
      source = passage(db, ctx, invId, r.passage_id, verifiedVersions),
      p = review?.correction
        ? passage(db, ctx, invId, review.correction.passageId, verifiedVersions)
        : source,
      corrections = review?.correction
        ? Object.fromEntries(
            ["amount", "share", "effectiveDate"]
              .filter((k) => review.correction[k] !== undefined)
              .map((k) => [k, review.correction[k]]),
          )
        : {};
    return {
      ...original,
      ...corrections,
      id: r.id,
      tenantId: ctx.tenantId,
      investigationId: invId,
      documentId: p.document_id,
      versionId: p.version_id,
      state: r.state,
      obligationId: review?.obligationId || null,
      positionId: review?.positionId || null,
      supersedes: review?.supersedes || null,
      revision: r.revision,
      review: review
        ? { actorId: review.actorId, reason: review.reason }
        : null,
      evidence: {
        id: p.id,
        text: p.text,
        reference: p.reference,
        page: p.page,
        documentHash: p.document_hash,
        passageHash: p.hash,
        method: p.method,
      },
      sourceEvidence: {
        id: source.id,
        documentId: source.document_id,
        versionId: source.version_id,
        text: source.text,
        reference: source.reference,
        page: source.page,
        documentHash: source.document_hash,
        passageHash: source.hash,
        method: source.method,
      },
      supportingEvidence: [
        ...new Map(
          [source, p].map((item) => [
            item.id,
            {
              id: item.id,
              documentId: item.document_id,
              versionId: item.version_id,
              text: item.text,
              reference: item.reference,
              page: item.page,
              documentHash: item.document_hash,
              passageHash: item.hash,
              method: item.method,
            },
          ]),
        ).values(),
      ],
      ...(review?.facilityId ? { facilityId: review.facilityId } : {}),
      originalFact: original,
      reviewHistory: db
        .prepare(
          "SELECT actor_id,revision,decision_json,created_at FROM reviews WHERE tenant_id=? AND investigation_id=? AND record_id=? ORDER BY revision",
        )
        .all(ctx.tenantId, invId, r.id)
        .map((h) => ({
          ...h,
          decision: read(h.decision_json),
          decision_json: undefined,
        })),
    };
  });
}
function visibleDocuments(db, ctx, invId) {
  const docs = db
    .prepare(
      "SELECT id FROM documents WHERE tenant_id=? AND investigation_id=? ORDER BY id",
    )
    .all(ctx.tenantId, invId);
  for (const d of docs) requireDocument(db, ctx, invId, d.id);
  return docs.map((d) => d.id);
}
export function snapshot(db, ctx, invId) {
  const inv = authorize(db, ctx, "read", invId);
  visibleDocuments(db, ctx, invId);
  return {
    investigation: {
      ...inv,
      question:
        db
          .prepare(
            "SELECT question FROM investigation_context WHERE tenant_id=? AND investigation_id=?",
          )
          .get(ctx.tenantId, invId)?.question || inv.title,
    },
    passages: db
      .prepare(
        "SELECT id,document_id documentId,version_id versionId,page,reference,text,hash,method extractionMethod FROM passages WHERE tenant_id=? AND investigation_id=? ORDER BY document_id,version_id,id LIMIT 200",
      )
      .all(ctx.tenantId, invId),
    passageTotal: db
      .prepare(
        "SELECT COUNT(*) n FROM passages WHERE tenant_id=? AND investigation_id=?",
      )
      .get(ctx.tenantId, invId).n,
    activity: db
      .prepare(
        "SELECT id,actor_id,action,resource_id,created_at FROM audit_events WHERE tenant_id=? AND investigation_id=? ORDER BY created_at DESC,id DESC LIMIT 200",
      )
      .all(ctx.tenantId, invId),
    activityTotal: db
      .prepare(
        "SELECT COUNT(*) n FROM audit_events WHERE tenant_id=? AND investigation_id=?",
      )
      .get(ctx.tenantId, invId).n,
    runReviews: db
      .prepare(
        "SELECT id,run_id,actor_id,result_hash,decision,reason,created_at FROM run_reviews WHERE tenant_id=? AND investigation_id=? ORDER BY created_at,id",
      )
      .all(ctx.tenantId, invId),
    entities: db
      .prepare(
        "SELECT id,source_key,roles_json,legal_name,state,source_passage_id FROM entities WHERE tenant_id=? AND investigation_id=? ORDER BY id",
      )
      .all(ctx.tenantId, invId),
    obligations: db
      .prepare(
        "SELECT * FROM obligations WHERE tenant_id=? AND investigation_id=? ORDER BY id",
      )
      .all(ctx.tenantId, invId),
    positions: db
      .prepare(
        "SELECT * FROM positions WHERE tenant_id=? AND investigation_id=? ORDER BY id",
      )
      .all(ctx.tenantId, invId),
    records: loadRecords(db, ctx, invId),
    documents: db
      .prepare(
        "SELECT d.id,d.name,d.restricted,v.id versionId,v.version_no,v.sha256,v.mime,v.bytes,v.parser FROM documents d JOIN versions v ON v.document_id=d.id WHERE d.tenant_id=? AND d.investigation_id=? ORDER BY d.id,v.version_no",
      )
      .all(ctx.tenantId, invId),
    runs: db
      .prepare(
        "SELECT id,result_hash,created_at FROM runs WHERE tenant_id=? AND investigation_id=? ORDER BY created_at,id",
      )
      .all(ctx.tenantId, invId),
  };
}
export function runCalculation(db, ctx, invId) {
  return transaction(db, () => {
    const inv = authorize(db, ctx, "calculate", invId),
      records = loadRecords(db, ctx, invId),
      scope = {
        tenantId: ctx.tenantId,
        investigationId: invId,
        lenderId: inv.lender_id,
        currency: inv.currency,
        asOf: inv.as_of,
        authorizedDocumentIds: visibleDocuments(db, ctx, invId),
      },
      result = calculateExposure(scope, records),
      id = uid();
    db.prepare("INSERT INTO runs VALUES(?,?,?,?,?,?,?,?)").run(
      id,
      ctx.tenantId,
      invId,
      ctx.userId,
      canonical({ scope, records }),
      canonical(result),
      result.resultHash,
      now(),
    );
    audit(db, ctx, invId, "calculation.created", id);
    return { id, ...result };
  });
}
export function exportRun(db, ctx, invId, runId, { replay = false } = {}) {
  authorize(db, ctx, "read", invId);
  const row = db
    .prepare(
      "SELECT * FROM runs WHERE tenant_id=? AND investigation_id=? AND id=?",
    )
    .get(ctx.tenantId, invId, runId);
  if (!row) fail("not_found", "Resource not found.");
  const input = read(row.input_json),
    result = read(row.result_json),
    verifiedVersions = new Map();
  for (const r of input.records) {
    requireDocument(db, ctx, invId, r.documentId);
    passage(db, ctx, invId, r.evidence.id, verifiedVersions);
    for (const e of r.supportingEvidence || [])
      passage(db, ctx, invId, e.id, verifiedVersions);
  }
  const reproduced = calculateExposure(
    { ...input.scope, authorizedDocumentIds: visibleDocuments(db, ctx, invId) },
    input.records,
  );
  if (
    reproduced.resultHash !== row.result_hash ||
    result.resultHash !== row.result_hash ||
    sha256(
      Object.fromEntries(
        Object.entries(result).filter(([k]) => k !== "resultHash"),
      ),
    ) !== result.resultHash ||
    canonical(reproduced) !== canonical(result)
  )
    fail("integrity_failure", "Stored calculation is not reproducible.");
  const current = loadRecords(db, ctx, invId),
    currentInputMatches =
      sha256({ scope: result.scope, records: current }) === result.inputHash;
  return {
    currentInputMatches,
    format: "atlas.investigation-report/1",
    runId,
    createdAt: row.created_at,
    syntheticOnly: true,
    reproduced: reproduced.resultHash === result.resultHash,
    ...(replay ? { result: reproduced } : { input, result }),
    boundary:
      "Immutable historical snapshot; later input changes are not applied. Local reviewed synthetic inputs only; no AI, FX, risk estimate, advice, external validation or operational transaction.",
  };
}
export function grantAccess(db, ctx, invId, input) {
  const data = z
    .strictObject({ userId: key, documentId: key.optional() })
    .parse(input);
  return transaction(db, () => {
    const inv = authorize(db, ctx, "grant", invId),
      role = db
        .prepare(
          "SELECT role FROM memberships WHERE tenant_id=? AND user_id=? AND active=1",
        )
        .get(ctx.tenantId, ctx.userId)?.role;
    if (role === "analyst" && inv.created_by !== ctx.userId)
      fail(
        "forbidden",
        "Only the creator or an authorized administrator may share an investigation.",
      );
    if (
      !db
        .prepare(
          "SELECT 1 FROM memberships WHERE tenant_id=? AND user_id=? AND active=1",
        )
        .get(ctx.tenantId, data.userId)
    )
      fail("not_found", "Resource not found.");
    db.prepare("INSERT OR IGNORE INTO investigation_grants VALUES(?,?,?)").run(
      ctx.tenantId,
      invId,
      data.userId,
    );
    if (data.documentId) {
      requireDocument(db, ctx, invId, data.documentId);
      db.prepare("INSERT OR IGNORE INTO document_grants VALUES(?,?)").run(
        data.documentId,
        data.userId,
      );
    }
    audit(db, ctx, invId, "access.granted", data.documentId || invId);
    return { granted: true };
  });
}
/**
 * `verifiedVersions` may be shared across calls within ONE request so each
 * original file is hashed once. Document access is still checked per passage.
 * Never keep it across requests: it is an integrity memo, not a permission cache.
 */
export function getPassage(db, ctx, invId, id, verifiedVersions = new Map()) {
  const p = passage(db, ctx, invId, id, verifiedVersions);
  return {
    id: p.id,
    documentId: p.document_id,
    versionId: p.version_id,
    page: p.page,
    reference: p.reference,
    text: p.text,
    hash: p.hash,
    documentHash: p.document_hash,
    extractionMethod: p.method,
    state: "extracted",
  };
}

/** Current permissions and exact source integrity apply to original downloads too. */
export function downloadOriginal(db, ctx, invId, docId, versionId) {
  requireDocument(db, ctx, invId, docId);
  const v = db
    .prepare(
      "SELECT v.original,v.mime,v.sha256,d.name FROM versions v JOIN documents d ON d.id=v.document_id WHERE v.tenant_id=? AND v.investigation_id=? AND v.document_id=? AND v.id=?",
    )
    .get(ctx.tenantId, invId, docId, versionId);
  if (!v) fail("not_found", "Resource not found.");
  const bytes = Buffer.from(v.original);
  if (sha256(bytes) !== v.sha256)
    fail("integrity_failure", "Source integrity check failed.");
  audit(db, ctx, invId, "document.downloaded", versionId);
  return { bytes, mime: v.mime, name: v.name };
}
export function reviewRun(db, ctx, invId, runId, input) {
  const data = z
    .strictObject({
      resultHash: z.string().regex(/^[a-f0-9]{64}$/),
      decision: z.enum(["reviewed", "hold", "further-review"]),
      reason,
    })
    .parse(input);
  return transaction(db, () => {
    authorize(db, ctx, "review", invId);
    const report = exportRun(db, ctx, invId, runId);
    if (report.result.resultHash !== data.resultHash)
      fail(
        "stale_revision",
        "Reload the calculation before recording a review.",
      );
    if (data.decision === "reviewed" && !report.currentInputMatches)
      fail(
        "stale_revision",
        "Current source/review inputs differ; calculate again before marking reviewed.",
      );
    const id = uid();
    db.prepare("INSERT INTO run_reviews VALUES(?,?,?,?,?,?,?,?,?)").run(
      id,
      ctx.tenantId,
      invId,
      runId,
      ctx.userId,
      data.resultHash,
      data.decision,
      data.reason,
      now(),
    );
    audit(db, ctx, invId, "calculation.reviewed", runId);
    return {
      id,
      runId,
      ...data,
      boundary: "Analytical review only; no financial approval or transaction.",
    };
  });
}
export function listPassages(
  db,
  ctx,
  invId,
  documentId,
  { offset = 0, versionId } = {},
) {
  requireDocument(db, ctx, invId, documentId);
  if (!Number.isInteger(offset) || offset < 0 || offset > 5000)
    fail("invalid_payload", "Invalid source page offset.");
  if (versionId !== undefined) {
    key.parse(versionId);
    if (
      !db
        .prepare(
          "SELECT 1 FROM versions WHERE tenant_id=? AND investigation_id=? AND document_id=? AND id=?",
        )
        .get(ctx.tenantId, invId, documentId, versionId)
    )
      fail("not_found", "Resource not found.");
  }
  const filter = versionId === undefined ? "" : " AND version_id=?",
    params = [
      ctx.tenantId,
      invId,
      documentId,
      ...(versionId === undefined ? [] : [versionId]),
    ];
  const values = db
    .prepare(
      "SELECT id FROM passages WHERE tenant_id=? AND investigation_id=? AND document_id=?" +
        filter +
        " ORDER BY version_id,id LIMIT 100 OFFSET ?",
    )
    .all(...params, offset);
  const pageVersions = new Map(); // this request only
  return {
    passages: values.map((p) => getPassage(db, ctx, invId, p.id, pageVersions)),
    offset,
    total: db
      .prepare(
        "SELECT COUNT(*) n FROM passages WHERE tenant_id=? AND investigation_id=? AND document_id=?" +
          filter,
      )
      .get(...params).n,
  };
}
