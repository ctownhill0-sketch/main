/** Independent cold Phase II recovery and bounded diagnostics checks.
 * Uses new synthetic private directories only; never reopens a live workspace. */
import test from "node:test";
import assert from "node:assert/strict";
import { createHash, randomUUID } from "node:crypto";
import { mkdir, readFile } from "node:fs/promises";
import { fileURLToPath } from "node:url";
import path from "node:path";
import { createAtlasServer } from "../src/server.mjs";
import { localClient } from "../src/client.mjs";
import { createBackup, restoreBackup, verifyBackup } from "../src/backup.mjs";
import { runDeterministicWorkflow } from "../src/workflow-engine.mjs";
import { sha256 } from "../src/domain.mjs";

const privateRoot = fileURLToPath(new URL("../.local/", import.meta.url));
const fixture = await readFile(
  new URL("../fixtures/principal-register.csv", import.meta.url),
);
async function freshPaths() {
  const parent = path.join(
    privateRoot,
    "test-phase2-review-recovery-" + randomUUID(),
  );
  await mkdir(parent, { recursive: true, mode: 0o700 });
  return Object.fromEntries(
    ["source", "backup", "restored"].map((name) => [
      name,
      path.join(parent, name),
    ]),
  );
}
const fileHash = async (file) =>
  createHash("sha256")
    .update(await readFile(file))
    .digest("hex");
async function provision(app) {
  const email = "synthetic-phase2-recovery-" + randomUUID() + "@example.test",
    password = randomUUID() + "Aa1!";
  const actor = await app.identity.provision(app.domain, {
    email,
    password,
    name: "Synthetic Phase II recovery operator",
    tenantName: "Synthetic Phase II recovery fund",
    role: "owner",
  });
  const client = localClient(app.origin);
  await client.signIn(email, password);
  return { ...actor, email, password, client };
}
function checkDatabase(db) {
  assert.deepEqual(
    db
      .prepare("PRAGMA integrity_check")
      .all()
      .map((r) => Object.values(r)[0]),
    ["ok"],
  );
  assert.equal(db.prepare("PRAGMA foreign_key_check").all().length, 0);
}

test("Phase II cold backup restore preserves cited history, personal state, workflows, scenarios and bundles", async () => {
  const directories = await freshPaths();
  let app = await createAtlasServer({ directory: directories.source, port: 0 });
  try {
    const actor = await provision(app),
      c = actor.client;
    const base = `/api/tenants/${actor.tenantId}/investigations`;
    const inv = (
      await c.call(base, {
        method: "POST",
        expected: 201,
        body: {
          title: "Synthetic Phase II cold recovery investigation",
          question:
            "Which reviewed synthetic funded principal survives a verified cold restore?",
          lenderId: "synthetic-fund",
          currency: "USD",
          asOf: "2026-11-01",
        },
      })
    ).value;
    const at = `${base}/${inv.id}`;
    const source = (
      await c.call(at + "/documents", {
        method: "POST",
        expected: 201,
        body: {
          name: "synthetic-phase2-recovery.csv",
          mime: "text/csv",
          contentBase64: fixture.toString("base64"),
        },
      })
    ).value;
    const extracted = (await c.call(at)).value;
    for (const r of extracted.records) {
      const n = r.sourceKey.endsWith("-a")
        ? 1
        : r.sourceKey.endsWith("-b")
          ? 2
          : 3;
      await c.call(`${at}/records/${r.id}/review`, {
        method: "POST",
        body: {
          expectedRevision: 0,
          decision: "accept",
          reason:
            "Reviewed explicit synthetic obligation, position and literal facility source classification.",
          obligationId: "phase2-recovery-obligation-" + n,
          positionId: "phase2-recovery-position-" + n,
          facilityId: r.obligationHint,
        },
      });
    }
    const run = (
      await c.call(at + "/calculations", {
        method: "POST",
        expected: 201,
        body: {},
      })
    ).value;
    assert.equal(run.gross, "170000.00");
    assert.equal(run.duplicateExclusions, "60000.00");
    assert.equal(run.countedOnce, "110000.00");
    const reviewed = (await c.call(at)).value;
    assert.ok(
      reviewed.records.every(
        (r) => r.facilityId === r.obligationHint && r.revision === 1,
      ),
    );
    const citedRecord = reviewed.records[0];
    const finding = (
      await c.call(at + "/findings", {
        method: "POST",
        expected: 201,
        body: {
          kind: "observation",
          text: "Synthetic accepted principal includes an explicitly cited source row and reviewed facility classification.",
          recordIds: [citedRecord.id],
          passageIds: [citedRecord.evidence.id],
        },
      })
    ).value;
    const view = (
      await c.call(at + "/saved-states", {
        method: "POST",
        expected: 201,
        body: {
          name: "Personal restored source inspection",
          state: {
            section: "command",
            documentIds: [source.documentId],
            recordIds: [citedRecord.id],
            focusRecordId: citedRecord.id,
            query: "synthetic recovery personal query",
          },
        },
      })
    ).value;
    const borrowers = reviewed.entities.filter((e) =>
      JSON.parse(e.roles_json).includes("borrower"),
    );
    assert.equal(borrowers.length, 2);
    const relationship = (
      await c.call(at + "/entity-resolutions", {
        method: "POST",
        expected: 201,
        body: {
          leftEntityId: borrowers[0].id,
          rightEntityId: borrowers[1].id,
          decision: "distinct",
          reason:
            "Both synthetic borrower identifiers remain explicitly distinct after source inspection.",
          passageIds: borrowers.map((e) => e.source_passage_id),
        },
      })
    ).value;
    const job = (
      await c.call(at + "/workflows", {
        method: "POST",
        expected: 201,
        body: { role: "credit" },
      })
    ).value;
    const scenario = (
      await c.call(`${at}/runs/${run.id}/scenarios`, {
        method: "POST",
        expected: 201,
        body: {
          baseHash: run.resultHash,
          asOf: "2026-11-01",
          currency: "USD",
          obligationId: "phase2-recovery-obligation-1",
          balanceMultiplier: "0.8",
          reason:
            "A synthetic twenty percent decrease in the first principal assumption.",
        },
      })
    ).value;
    assert.equal(scenario.assumed.countedOnce, "98000.00");
    const bundle = (
      await c.call(at + "/bundles", {
        method: "POST",
        expected: 201,
        body: { runId: run.id },
      })
    ).value;
    const before = (await c.call(at + "/command")).value;
    checkDatabase(app.domain);
    checkDatabase(app.identity.db);
    const originalOrigin = app.origin;
    await app.close();
    app = null;
    const sourceHashes = Object.fromEntries(
      await Promise.all(
        ["auth.sqlite", "domain.sqlite"].map(async (name) => [
          name,
          await fileHash(path.join(directories.source, name)),
        ]),
      ),
    );
    const backup = await createBackup({
      sourceDirectory: directories.source,
      destinationDirectory: directories.backup,
    });
    assert.equal(backup.verified, true);
    assert.equal((await verifyBackup(directories.backup)).files.length, 3);
    const restore = await restoreBackup({
      backupDirectory: directories.backup,
      destinationDirectory: directories.restored,
    });
    assert.equal(restore.verified, true);
    for (const [name, hash] of Object.entries(sourceHashes))
      assert.equal(
        await fileHash(path.join(directories.source, name)),
        hash,
        "Cold recovery must preserve original source bytes.",
      );
    app = await createAtlasServer({ directory: directories.restored, port: 0 });
    assert.notEqual(
      app.origin,
      originalOrigin,
      "Restoration should use a new actual server origin.",
    );
    const restoredClient = localClient(app.origin);
    await restoredClient.signIn(actor.email, actor.password);
    const session = (await restoredClient.call("/api/auth/get-session")).value;
    assert.equal(session.user.id, actor.userId);
    const after = (await restoredClient.call(at + "/command")).value;
    for (const name of [
      "records",
      "documents",
      "entities",
      "obligations",
      "positions",
      "findings",
      "savedStates",
      "entityResolutions",
      "workflowJobs",
      "scenarios",
      "bundles",
    ])
      assert.deepEqual(
        after[name],
        before[name],
        `Restored ${name} must retain its persisted exact history.`,
      );
    assert.equal(after.findings[0].id, finding.id);
    assert.equal(after.savedStates[0].id, view.id);
    assert.equal(after.entityResolutions[0].id, relationship.id);
    assert.equal(after.analysis.totals.countedOnce, "110000.00");
    assert.equal(after.analysisCurrentInputMatches, true);
    const restoredJob = (await restoredClient.call(`${at}/workflows/${job.id}`))
      .value;
    const { currentInputMatches, outputIntegrityVerified, reproducedOnCurrentBasis, ...storedJob } = restoredJob;
    assert.equal(currentInputMatches, true);
    assert.equal(outputIntegrityVerified, true);
    assert.equal(reproducedOnCurrentBasis, true);
    assert.deepEqual(storedJob, job);
    assert.equal(sha256(restoredJob.output), job.outputHash);
    const rebuiltJob = runDeterministicWorkflow("credit", after);
    assert.equal(rebuiltJob.inputHash, job.inputHash);
    assert.equal(rebuiltJob.outputHash, job.outputHash);
    const restoredScenario = (
      await restoredClient.call(`${at}/scenarios/${scenario.id}`)
    ).value;
    assert.equal(restoredScenario.reproduced, true);
    assert.equal(restoredScenario.currentBaseInputMatches, true);
    assert.equal(restoredScenario.scenarioHash, scenario.scenarioHash);
    assert.equal(restoredScenario.observed.countedOnce, "110000.00");
    assert.equal(restoredScenario.assumed.countedOnce, "98000.00");
    const restoredBundle = (
      await restoredClient.call(`${at}/bundles/${bundle.id}`)
    ).value;
    assert.equal(restoredBundle.verified, true);
    assert.equal(restoredBundle.reproduced, true);
    assert.equal(restoredBundle.currentInputMatches, true);
    assert.equal(restoredBundle.hash, bundle.hash);
    assert.deepEqual(restoredBundle.findings, [finding]);
    assert.deepEqual(restoredBundle.entityResolutions, [relationship]);
    const replay = (await restoredClient.call(`${at}/runs/${run.id}/replay`))
      .value;
    assert.equal(replay.reproduced, true);
    assert.equal(replay.result.resultHash, run.resultHash);
    assert.equal(replay.result.countedOnce, "110000.00");
    checkDatabase(app.domain);
    checkDatabase(app.identity.db);
    for (const [name, hash] of Object.entries(sourceHashes))
      assert.equal(await fileHash(path.join(directories.source, name)), hash);
  } finally {
    if (app) await app.close();
  }
});

test("Phase II diagnostics retain at most 200 minimal samples and return actual request ID and timing headers", async () => {
  const directories = await freshPaths(),
    app = await createAtlasServer({ directory: directories.source, port: 0 });
  try {
    const actor = await provision(app),
      marker = "synthetic-private-query-" + randomUUID();
    const first = await actor.client.call(
      `/api/tenants/${actor.tenantId}/search?q=${encodeURIComponent(marker)}`,
    );
    const requestId = first.headers.get("x-request-id");
    assert.match(requestId, /^[a-f0-9]{8}(?:-[a-f0-9]{4}){3}-[a-f0-9]{12}$/);
    assert.match(first.headers.get("server-timing"), /^app;dur=\d+\.\d{2}$/);
    const initial = app.diagnostics();
    assert.ok(
      initial.some(
        (s) =>
          s.requestId === requestId &&
          s.kind === "scoped-api" &&
          s.status === 200,
      ),
    );
    for (let start = 0; start < 210; start += 30) {
      const results = await Promise.allSettled(
        Array.from({ length: 30 }, (_, i) =>
          actor.client.call(
            `/health?private-query=${encodeURIComponent(marker)}&sample=${start + i}`,
          ),
        ),
      );
      for (const result of results) {
        assert.equal(result.status, "fulfilled");
        assert.equal(result.value.status, 200);
        assert.match(
          result.value.headers.get("x-request-id"),
          /^[a-f0-9]{8}(?:-[a-f0-9]{4}){3}-[a-f0-9]{12}$/,
        );
        assert.match(
          result.value.headers.get("server-timing"),
          /^app;dur=\d+\.\d{2}$/,
        );
      }
    }
    const samples = app.diagnostics();
    assert.equal(samples.length, 200);
    assert.ok(!samples.some((s) => s.requestId === requestId));
    assert.equal(new Set(samples.map((s) => s.requestId)).size, 200);
    for (const sample of samples) {
      assert.deepEqual(Object.keys(sample).sort(), [
        "durationMs",
        "kind",
        "method",
        "requestId",
        "status",
      ]);
      assert.equal(sample.kind, "application");
      assert.equal(sample.method, "GET");
      assert.equal(sample.status, 200);
      assert.ok(Number.isFinite(sample.durationMs) && sample.durationMs >= 0);
    }
    const serialized = JSON.stringify(samples);
    for (const sensitive of [
      actor.email,
      actor.password,
      actor.client.cookie,
      actor.userId,
      actor.tenantId,
      marker,
      "/health",
      "private-query",
      "Cookie",
      "password",
      "token",
    ])
      assert.ok(
        !serialized.includes(sensitive),
        "Diagnostics must contain only the declared minimal sample fields.",
      );
    samples[0].kind = marker;
    assert.equal(
      app.diagnostics()[0].kind,
      "application",
      "Diagnostic callers must receive copies.",
    );
  } finally {
    await app.close();
  }
});
