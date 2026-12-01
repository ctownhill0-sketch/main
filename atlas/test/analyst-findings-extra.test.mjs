/** Additional source-boundary regressions; real HTTP and new isolated synthetic stores only. */
import test from "node:test";
import assert from "node:assert/strict";
import http from "node:http";
import { readFile } from "node:fs/promises";
import { randomUUID } from "node:crypto";
import { fileURLToPath } from "node:url";
import { createAtlasServer } from "../src/server.mjs";
import { localClient } from "../src/client.mjs";
import { sha256 } from "../src/domain.mjs";

const csv = await readFile(new URL("../fixtures/principal-register.csv", import.meta.url));
const rows = csv.toString().trim().split("\n"),
  oneRow = Buffer.from(rows[0] + "\n" + rows[1] + "\n");

async function using(fn) {
  const app = await createAtlasServer({
    directory: fileURLToPath(new URL("../.local/analyst-review-extra-" + randomUUID(), import.meta.url)),
    port: 0,
  });
  try { await fn(app); } finally { await app.close(); }
}
async function actor(app, { tenantId, role = "owner" } = {}) {
  const email = randomUUID() + "@example.test", password = randomUUID() + "Aa1!",
    identity = await app.identity.provision(app.domain, {
      email, password, name: "Synthetic finding boundary reviewer", role,
      ...(tenantId ? { tenantId } : { tenantName: "Synthetic evidence boundary organization" }),
    }), c = localClient(app.origin);
  await c.signIn(email, password);
  return { ...identity, c };
}
async function seed(a, { reviewed = false } = {}) {
  const base = "/api/tenants/" + a.tenantId + "/investigations",
    inv = (await a.c.call(base, {
      method: "POST", expected: 201,
      body: { title: "Synthetic source-boundary investigation", lenderId: "synthetic-fund", currency: "USD", asOf: "2026-11-01" },
    })).value, at = base + "/" + inv.id,
    imported = (await a.c.call(at + "/documents", {
      method: "POST", expected: 201,
      body: { name: "synthetic-boundary.csv", mime: "text/csv", contentBase64: oneRow.toString("base64") },
    })).value;
  let run = null;
  if (reviewed) {
    const record = (await a.c.call(at)).value.records[0];
    await a.c.call(at + "/records/" + record.id + "/review", {
      method: "POST",
      body: {
        expectedRevision: 0, decision: "accept", obligationId: "synthetic-boundary-obligation", positionId: "synthetic-boundary-position",
        reason: "A human explicitly reviewed the actual synthetic source row and its classification.",
      },
    });
    run = (await a.c.call(at + "/calculations", { method: "POST", expected: 201, body: {} })).value;
  }
  return { at, inv, imported, run };
}
async function workflow(a, x, role) {
  const job = (await a.c.call(x.at + "/workflows", { method: "POST", expected: 201, body: { role } })).value;
  return (await a.c.call(x.at + "/workflows/" + job.id)).value;
}
function note(job, task, extra = {}) {
  return {
    taskId: task.id, expectedInputHash: job.inputHash, expectedOutputHash: job.outputHash,
    kind: "question", text: "Inspect the actual synthetic source before relying on this human analytical note.",
    recordIds: task.recordIds, passageIds: task.evidenceIds, ...extra,
  };
}

async function postDuringRevocation(app, member, path, body, revoke) {
  const payload = JSON.stringify(body);
  let request;
  const response = new Promise((resolve, reject) => {
    request = http.request(app.origin + path, {
      method: "POST",
      headers: {
        Origin: app.origin, Cookie: member.c.cookie,
        "Content-Type": "application/json", "Content-Length": Buffer.byteLength(payload),
      },
    }, (res) => {
      const chunks = [];
      res.on("data", (chunk) => chunks.push(chunk));
      res.on("end", () => resolve({ status: res.statusCode, value: JSON.parse(Buffer.concat(chunks).toString()) }));
      res.on("error", reject);
    });
    request.on("error", reject);
    request.setTimeout(12000, () => request.destroy(Error("Synthetic delayed request timed out")));
    request.flushHeaders();
    request.write(payload.slice(0, 1));
  });
  try {
    // The server receives a partial body before authority changes, matching the existing real-HTTP revocation tests.
    await new Promise((resolve) => setTimeout(resolve, 150));
    revoke();
    request.end(payload.slice(1));
    return await response;
  } finally { request.destroy(); }
}

test("Task-finding POST rechecks a restricted-document grant revoked during a real partial request body", () => using(async (app) => {
  const owner = await actor(app), member = await actor(app, { tenantId: owner.tenantId, role: "reviewer" }),
    x = await seed(owner), job = await workflow(owner, x, "credit"),
    task = job.output.tasks.find((task) => task.recordIds.length && task.evidenceIds.length);
  assert.ok(task);
  await owner.c.call(x.at + "/grants", {
    method: "POST", body: { userId: member.userId, documentId: x.imported.documentId },
  });
  assert.equal((await member.c.call(x.at + "/workflows/" + job.id)).value.currentInputMatches, true);
  const rejected = await postDuringRevocation(app, member, x.at + "/workflows/" + job.id + "/findings", note(job, task), () => {
    const changed = app.domain.prepare("DELETE FROM document_grants WHERE document_id=? AND user_id=?")
      .run(x.imported.documentId, member.userId);
    assert.equal(Number(changed.changes), 1);
  });
  assert.equal(rejected.status, 404);
  assert.equal(rejected.value.error, "not_found");
  assert.equal((await owner.c.call(x.at + "/command")).value.findings.length, 0);
  assert.ok((await owner.c.call(x.at)).value.records.every((record) => record.state === "unverified" && record.revision === 0));
}));

test("A PDF-only workflow source verifies original file bytes even when no financial record cites the PDF", () => using(async (app) => {
  const owner = await actor(app), x = await seed(owner),
    pdf = await readFile(new URL("../fixtures/synthetic-terms.pdf", import.meta.url)),
    imported = (await owner.c.call(x.at + "/documents", {
      method: "POST", expected: 201,
      body: { name: "synthetic-standalone-evidence.pdf", mime: "application/pdf", contentBase64: pdf.toString("base64") },
    })).value, job = await workflow(owner, x, "document"),
    task = job.output.tasks.find((task) => task.kind === "prepare-claim" && task.evidenceIds.includes(imported.passages[0].id));
  assert.ok(task);
  assert.equal(task.recordIds.length, 0);
  const before = (await owner.c.call(x.at)).value;
  assert.equal(before.records.some((record) => record.versionId === imported.versionId), false);
  // Privileged corruption is confined to this disposable test store; source immutability is intentionally bypassed.
  app.domain.exec("DROP TRIGGER versions_no_update");
  app.domain.prepare("UPDATE versions SET original=? WHERE id=?")
    .run(Buffer.from("%PDF- corrupted synthetic bytes"), imported.versionId);
  // A record-only integrity check would miss this corruption because the PDF supplies no financial record.
  assert.equal((await owner.c.call(x.at)).value.records.length, before.records.length);
  const rejected = await owner.c.call(x.at + "/workflows/" + job.id, { expected: 422 });
  assert.equal(rejected.value.error, "integrity_failure");
  assert.equal((await owner.c.call(x.at + "/workflows/" + job.id + "/findings", {
    method: "POST", expected: 422, body: note(job, task),
  })).value.error, "integrity_failure");
  assert.equal(app.domain.prepare("SELECT COUNT(*) n FROM atlas_findings").get().n, 0);
}));

test("Reopening a finding bundle rejects substituted passage text even after passage and outer hashes are recomputed", () => using(async (app) => {
  const owner = await actor(app), x = await seed(owner, { reviewed: true }),
    job = await workflow(owner, x, "document"), task = job.output.tasks.find((task) => task.recordIds.length);
  await owner.c.call(x.at + "/workflows/" + job.id + "/findings", {
    method: "POST", expected: 201, body: note(job, task, { runId: x.run.id }),
  });
  const bundle = (await owner.c.call(x.at + "/bundles", {
    method: "POST", expected: 201, body: { runId: x.run.id },
  })).value;
  assert.equal((await owner.c.call(x.at + "/bundles/" + bundle.id)).value.findingEvidenceVerified, true);
  const stored = JSON.parse(app.domain.prepare("SELECT payload_json FROM atlas_bundles WHERE id=?").get(bundle.id).payload_json);
  assert.ok(stored.findingEvidence.passages.length);
  stored.findingEvidence.passages[0].text = "A fabricated substitute is not the actual synthetic source passage.";
  stored.findingEvidence.passages[0].hash = sha256(stored.findingEvidence.passages[0].text);
  const { hash: oldHash, ...body } = stored;
  stored.hash = sha256(body);
  assert.notEqual(stored.hash, oldHash);
  app.domain.exec("DROP TRIGGER atlas_bundles_update_immutable");
  app.domain.prepare("UPDATE atlas_bundles SET payload_json=? WHERE id=?").run(JSON.stringify(stored), bundle.id);
  const rejected = await owner.c.call(x.at + "/bundles/" + bundle.id, { expected: 422 });
  assert.equal(rejected.value.error, "integrity_failure");
  assert.equal((await owner.c.call(x.at + "/runs/" + x.run.id + "/report")).value.result.countedOnce, x.run.countedOnce);
}));
