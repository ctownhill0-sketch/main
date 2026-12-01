import { DatabaseSync } from "node:sqlite";
import { mkdirSync, chmodSync } from "node:fs";
import path from "node:path";
import { randomUUID } from "node:crypto";
import { fail } from "./domain.mjs";
export const uid = () => randomUUID(),
  now = () => new Date().toISOString();
export function openStore(directory) {
  mkdirSync(directory, { recursive: true, mode: 0o700 });
  chmodSync(directory, 0o700);
  const file = path.join(directory, "domain.sqlite"),
    db = new DatabaseSync(file);
  chmodSync(file, 0o600);
  db.exec(
    "PRAGMA foreign_keys=ON; PRAGMA journal_mode=WAL; PRAGMA busy_timeout=5000;",
  );
  db.exec(`CREATE TABLE IF NOT EXISTS schema_version(version INTEGER PRIMARY KEY CHECK(version=1));
 CREATE TABLE IF NOT EXISTS tenants(id TEXT PRIMARY KEY,name TEXT NOT NULL);
 CREATE TABLE IF NOT EXISTS memberships(tenant_id TEXT,user_id TEXT,role TEXT CHECK(role IN ('owner','admin','analyst','reviewer','viewer')),active INTEGER NOT NULL DEFAULT 1,PRIMARY KEY(tenant_id,user_id),FOREIGN KEY(tenant_id) REFERENCES tenants(id));
 CREATE TABLE IF NOT EXISTS investigations(id TEXT PRIMARY KEY,tenant_id TEXT NOT NULL,title TEXT NOT NULL,lender_id TEXT NOT NULL,currency TEXT NOT NULL,as_of TEXT NOT NULL,created_by TEXT NOT NULL,created_at TEXT NOT NULL,UNIQUE(tenant_id,id),FOREIGN KEY(tenant_id) REFERENCES tenants(id));
 CREATE TABLE IF NOT EXISTS investigation_grants(tenant_id TEXT,investigation_id TEXT,user_id TEXT,PRIMARY KEY(tenant_id,investigation_id,user_id),FOREIGN KEY(tenant_id,investigation_id) REFERENCES investigations(tenant_id,id));
 CREATE TABLE IF NOT EXISTS entities(id TEXT PRIMARY KEY,tenant_id TEXT NOT NULL,investigation_id TEXT NOT NULL,source_key TEXT NOT NULL,roles_json TEXT NOT NULL,legal_name TEXT,state TEXT NOT NULL,source_passage_id TEXT NOT NULL,UNIQUE(tenant_id,investigation_id,source_key),FOREIGN KEY(tenant_id,investigation_id) REFERENCES investigations(tenant_id,id));
 CREATE TABLE IF NOT EXISTS obligations(id TEXT,tenant_id TEXT,investigation_id TEXT,borrower_source_key TEXT NOT NULL,created_by TEXT NOT NULL,created_at TEXT NOT NULL,PRIMARY KEY(tenant_id,investigation_id,id),FOREIGN KEY(tenant_id,investigation_id,borrower_source_key) REFERENCES entities(tenant_id,investigation_id,source_key));
 CREATE TABLE IF NOT EXISTS positions(id TEXT,tenant_id TEXT,investigation_id TEXT,obligation_id TEXT NOT NULL,lender_source_key TEXT NOT NULL,created_by TEXT NOT NULL,created_at TEXT NOT NULL,PRIMARY KEY(tenant_id,investigation_id,id),FOREIGN KEY(tenant_id,investigation_id,obligation_id) REFERENCES obligations(tenant_id,investigation_id,id),FOREIGN KEY(tenant_id,investigation_id,lender_source_key) REFERENCES entities(tenant_id,investigation_id,source_key));
 CREATE TABLE IF NOT EXISTS documents(id TEXT PRIMARY KEY,tenant_id TEXT NOT NULL,investigation_id TEXT NOT NULL,name TEXT NOT NULL,restricted INTEGER NOT NULL,created_by TEXT NOT NULL,created_at TEXT NOT NULL,UNIQUE(tenant_id,investigation_id,id),FOREIGN KEY(tenant_id,investigation_id) REFERENCES investigations(tenant_id,id));
 CREATE TABLE IF NOT EXISTS document_grants(document_id TEXT,user_id TEXT,PRIMARY KEY(document_id,user_id),FOREIGN KEY(document_id) REFERENCES documents(id));
 CREATE TABLE IF NOT EXISTS versions(id TEXT PRIMARY KEY,tenant_id TEXT NOT NULL,investigation_id TEXT NOT NULL,document_id TEXT NOT NULL,version_no INTEGER NOT NULL,sha256 TEXT NOT NULL,mime TEXT NOT NULL,bytes INTEGER NOT NULL,original BLOB NOT NULL,parser TEXT NOT NULL,created_at TEXT NOT NULL,UNIQUE(document_id,version_no),UNIQUE(tenant_id,investigation_id,id),FOREIGN KEY(tenant_id,investigation_id,document_id) REFERENCES documents(tenant_id,investigation_id,id));
 CREATE TABLE IF NOT EXISTS passages(id TEXT PRIMARY KEY,tenant_id TEXT NOT NULL,investigation_id TEXT NOT NULL,document_id TEXT NOT NULL,version_id TEXT NOT NULL,reference TEXT NOT NULL,page INTEGER,text TEXT NOT NULL,hash TEXT NOT NULL,method TEXT NOT NULL,UNIQUE(tenant_id,investigation_id,id),FOREIGN KEY(tenant_id,investigation_id,version_id) REFERENCES versions(tenant_id,investigation_id,id));
 CREATE TABLE IF NOT EXISTS records(id TEXT PRIMARY KEY,tenant_id TEXT NOT NULL,investigation_id TEXT NOT NULL,passage_id TEXT NOT NULL,fact_json TEXT NOT NULL,state TEXT NOT NULL DEFAULT 'unverified',review_json TEXT,revision INTEGER NOT NULL DEFAULT 0,UNIQUE(tenant_id,investigation_id,id),FOREIGN KEY(tenant_id,investigation_id,passage_id) REFERENCES passages(tenant_id,investigation_id,id));
 CREATE TABLE IF NOT EXISTS reviews(id TEXT PRIMARY KEY,tenant_id TEXT NOT NULL,investigation_id TEXT NOT NULL,record_id TEXT NOT NULL,actor_id TEXT NOT NULL,revision INTEGER NOT NULL,decision_json TEXT NOT NULL,created_at TEXT NOT NULL,UNIQUE(record_id,revision),FOREIGN KEY(tenant_id,investigation_id,record_id) REFERENCES records(tenant_id,investigation_id,id));
 CREATE TABLE IF NOT EXISTS runs(id TEXT PRIMARY KEY,tenant_id TEXT NOT NULL,investigation_id TEXT NOT NULL,actor_id TEXT NOT NULL,input_json TEXT NOT NULL,result_json TEXT NOT NULL,result_hash TEXT NOT NULL,created_at TEXT NOT NULL,UNIQUE(tenant_id,investigation_id,id),FOREIGN KEY(tenant_id,investigation_id) REFERENCES investigations(tenant_id,id));
 CREATE TABLE IF NOT EXISTS investigation_context(tenant_id TEXT,investigation_id TEXT,question TEXT NOT NULL,PRIMARY KEY(tenant_id,investigation_id),FOREIGN KEY(tenant_id,investigation_id) REFERENCES investigations(tenant_id,id));
 CREATE TABLE IF NOT EXISTS run_reviews(id TEXT PRIMARY KEY,tenant_id TEXT,investigation_id TEXT,run_id TEXT,actor_id TEXT NOT NULL,result_hash TEXT NOT NULL,decision TEXT NOT NULL,reason TEXT NOT NULL,created_at TEXT NOT NULL,FOREIGN KEY(tenant_id,investigation_id,run_id) REFERENCES runs(tenant_id,investigation_id,id));
 CREATE TABLE IF NOT EXISTS audit_events(id TEXT PRIMARY KEY,tenant_id TEXT NOT NULL,investigation_id TEXT,actor_id TEXT NOT NULL,action TEXT NOT NULL,resource_id TEXT NOT NULL,created_at TEXT NOT NULL);`);
  const existing = db.prepare("SELECT version FROM schema_version").all();
  if (existing.length && existing.some((x) => x.version !== 1))
    throw Error(
      "Unsupported domain schema; no automatic destructive migration.",
    );
  db.prepare("INSERT OR IGNORE INTO schema_version VALUES(1)").run();
  for (const table of [
    "versions",
    "passages",
    "reviews",
    "runs",
    "audit_events",
    "run_reviews",
  ])
    for (const op of ["UPDATE", "DELETE"])
      db.exec(
        `CREATE TRIGGER IF NOT EXISTS ${table}_no_${op.toLowerCase()} BEFORE ${op} ON ${table} BEGIN SELECT RAISE(ABORT,'immutable audit/source record'); END;`,
      );
  return db;
}
export function transaction(db, fn) {
  db.exec("BEGIN IMMEDIATE");
  try {
    const result = fn();
    db.exec("COMMIT");
    return result;
  } catch (e) {
    db.exec("ROLLBACK");
    throw e;
  }
}
export function audit(db, ctx, investigationId, action, resourceId) {
  db.prepare("INSERT INTO audit_events VALUES(?,?,?,?,?,?,?)").run(
    uid(),
    ctx.tenantId,
    investigationId || null,
    ctx.userId,
    action,
    resourceId,
    now(),
  );
}
const writes = {
  create: ["owner", "admin", "analyst"],
  import: ["owner", "admin", "analyst"],
  review: ["owner", "admin", "analyst", "reviewer"],
  calculate: ["owner", "admin", "analyst", "reviewer"],
  grant: ["owner", "admin", "analyst"],
};
export function authorize(db, ctx, action = "read", investigationId = null) {
  if (!ctx?.userId || !ctx.tenantId)
    fail("unauthenticated", "Sign in is required.");
  const m = db
    .prepare(
      "SELECT role FROM memberships WHERE tenant_id=? AND user_id=? AND active=1",
    )
    .get(ctx.tenantId, ctx.userId);
  if (!m) fail("not_found", "Resource not found.");
  if (action !== "read" && !writes[action]?.includes(m.role))
    fail("forbidden", "Your current role does not permit this action.");
  if (investigationId) {
    const inv = db
      .prepare("SELECT * FROM investigations WHERE tenant_id=? AND id=?")
      .get(ctx.tenantId, investigationId);
    if (
      !inv ||
      (inv.created_by !== ctx.userId &&
        !db
          .prepare(
            "SELECT 1 FROM investigation_grants WHERE tenant_id=? AND investigation_id=? AND user_id=?",
          )
          .get(ctx.tenantId, investigationId, ctx.userId))
    )
      fail("not_found", "Resource not found.");
    return inv;
  }
  return m;
}
export function requireDocument(db, ctx, investigationId, documentId) {
  authorize(db, ctx, "read", investigationId);
  const doc = db
    .prepare(
      "SELECT * FROM documents WHERE tenant_id=? AND investigation_id=? AND id=?",
    )
    .get(ctx.tenantId, investigationId, documentId);
  if (
    !doc ||
    (doc.restricted &&
      doc.created_by !== ctx.userId &&
      !db
        .prepare(
          "SELECT 1 FROM document_grants WHERE document_id=? AND user_id=?",
        )
        .get(documentId, ctx.userId))
  )
    fail("not_found", "Resource not found.");
  return doc;
}
