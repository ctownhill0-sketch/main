import test from "node:test";
import assert from "node:assert/strict";
import { randomUUID, createHash } from "node:crypto";
import { mkdir, readFile, writeFile, stat, symlink } from "node:fs/promises";
import path from "node:path";
import { DatabaseSync } from "node:sqlite";
import { fileURLToPath } from "node:url";
import {
  acquireWorkspaceLock,
  createBackup,
  verifyBackup,
  restoreBackup,
} from "../src/backup.mjs";
import { createAtlasServer } from "../src/server.mjs";
import { localClient } from "../src/client.mjs";
const privateRoot = fileURLToPath(new URL("../.local/", import.meta.url));
const bytesHash = async (file) =>
  createHash("sha256")
    .update(await readFile(file))
    .digest("hex");
async function dirs() {
  const parent = path.join(privateRoot, "recovery-" + randomUUID());
  await mkdir(parent, { recursive: true, mode: 0o700 });
  return {
    parent,
    source: path.join(parent, "source"),
    backup: path.join(parent, "backup"),
    restored: path.join(parent, "restored"),
  };
}
test("Exclusive workspace locks are owner-only, reject live/stale locks and release only their own lifecycle", async () => {
  const { source } = await dirs(),
    release = acquireWorkspaceLock(source);
  assert.equal(
    (await stat(path.join(source, ".atlas-process-lock"))).mode & 0o077,
    0,
  );
  assert.throws(
    () => acquireWorkspaceLock(source),
    (e) => e.code === "workspace_busy",
  );
  release();
  release();
  const again = acquireWorkspaceLock(source);
  again();
  await mkdir(path.join(source, ".atlas-process-lock"), { mode: 0o700 });
  assert.throws(
    () => acquireWorkspaceLock(source),
    (e) => e.code === "workspace_busy",
  );
});
test("Actual cold SQLite backup/restoration retains auth sessions, evidence, reviewed result and replay without source changes", async () => {
  const d = await dirs();
  let app = await createAtlasServer({ directory: d.source, port: 0 });
  try {
    const password = randomUUID() + "Aa1!",
      user = await app.identity.provision(app.domain, {
        email: "recovery@example.test",
        name: "Synthetic recovery operator",
        password,
        tenantName: "Synthetic recovery fund",
        role: "owner",
      });
    const c = localClient(app.origin);
    await c.signIn("recovery@example.test", password);
    const base = "/api/tenants/" + user.tenantId + "/investigations";
    const inv = (
      await c.call(base, {
        method: "POST",
        expected: 201,
        body: {
          title: "Synthetic backup investigation",
          lenderId: "synthetic-fund",
          currency: "USD",
          asOf: "2026-11-01",
        },
      })
    ).value;
    const at = base + "/" + inv.id,
      fixture = await readFile(
        new URL("../fixtures/principal-register.csv", import.meta.url),
      );
    await c.call(at + "/documents", {
      method: "POST",
      expected: 201,
      body: {
        name: "principal-register.csv",
        mime: "text/csv",
        contentBase64: fixture.toString("base64"),
      },
    });
    const snapshot = (await c.call(at)).value;
    for (const r of snapshot.records) {
      const n = r.sourceKey.endsWith("-a")
        ? 1
        : r.sourceKey.endsWith("-b")
          ? 2
          : 3;
      await c.call(at + "/records/" + r.id + "/review", {
        method: "POST",
        body: {
          expectedRevision: 0,
          decision: "accept",
          reason: "Reviewed against this separate synthetic recovery fixture.",
          obligationId: "recovery-obligation-" + n,
          positionId: "recovery-position-" + n,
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
    assert.equal(run.countedOnce, "110000.00");
    // The integrated server lifecycle must hold the same lock as the backup CLI.
    await assert.rejects(
      createBackup({
        sourceDirectory: d.source,
        destinationDirectory: d.backup,
      }),
      (e) => e.code === "workspace_busy",
    );
    const cookie = c.cookie;
    await app.close();
    app = null;
    const before = Object.fromEntries(
      await Promise.all(
        ["auth.sqlite", "domain.sqlite", "auth-secret"].map(async (n) => [
          n,
          await bytesHash(path.join(d.source, n)),
        ]),
      ),
    );
    const copied = await createBackup({
      sourceDirectory: d.source,
      destinationDirectory: d.backup,
    });
    assert.equal(copied.verified, true);
    assert.equal(copied.encrypted, false);
    assert.equal((await verifyBackup(d.backup)).files.length, 3);
    for (const [name, hash] of Object.entries(before))
      assert.equal(await bytesHash(path.join(d.source, name)), hash);
    await restoreBackup({
      backupDirectory: d.backup,
      destinationDirectory: d.restored,
    });
    for (const n of ["auth.sqlite", "domain.sqlite", "auth-secret"])
      assert.equal((await stat(path.join(d.restored, n))).mode & 0o077, 0);
    app = await createAtlasServer({ directory: d.restored, port: 0 });
    const response = await fetch(
      app.origin + at + "/runs/" + run.id + "/replay",
      { headers: { Cookie: cookie } },
    );
    assert.equal(response.status, 200);
    const replay = await response.json();
    assert.equal(replay.reproduced, true);
    assert.equal(replay.result.resultHash, run.resultHash);
    assert.equal(replay.result.countedOnce, "110000.00");
    const restoredSnapshot = await fetch(app.origin + at, {
      headers: { Cookie: cookie },
    }).then((r) => r.json());
    assert.equal(restoredSnapshot.records.length, 4);
    assert.ok(
      restoredSnapshot.records.every(
        (r) => r.evidence.text && r.reviewHistory.length === 1,
      ),
    );
  } finally {
    if (app) await app.close();
  }
});
test("Backup/restore refuses overwrite, symlink inputs, corrupted manifests and changed bytes", async () => {
  const d = await dirs();
  let app = await createAtlasServer({ directory: d.source, port: 0 });
  await app.close();
  app = null;
  await createBackup({
    sourceDirectory: d.source,
    destinationDirectory: d.backup,
  });
  await assert.rejects(
    createBackup({ sourceDirectory: d.source, destinationDirectory: d.backup }),
    (e) => e.code === "destination_exists",
  );
  await mkdir(d.restored, { mode: 0o700 });
  await assert.rejects(
    restoreBackup({
      backupDirectory: d.backup,
      destinationDirectory: d.restored,
    }),
    (e) => e.code === "destination_exists",
  );
  const alias = path.join(d.parent, "symlink-backup");
  await symlink(d.backup, alias);
  await assert.rejects(
    restoreBackup({
      backupDirectory: alias,
      destinationDirectory: path.join(d.parent, "not-created-one"),
    }),
    (e) => e.code === "unsafe_path",
  );
  const manifest = JSON.parse(
    await readFile(path.join(d.backup, "manifest.json"), "utf8"),
  );
  manifest.files[0].name = "../outside.sqlite";
  await writeFile(
    path.join(d.backup, "manifest.json"),
    JSON.stringify(manifest),
    { mode: 0o600 },
  );
  await assert.rejects(
    verifyBackup(d.backup),
    (e) => e.code === "invalid_manifest",
  );
  manifest.files[0].name = "auth.sqlite";
  await writeFile(
    path.join(d.backup, "manifest.json"),
    JSON.stringify(manifest),
    { mode: 0o600 },
  );
  await writeFile(
    path.join(d.backup, "auth-secret"),
    "synthetic-tampered-secret-value-that-is-at-least-forty-characters",
    { mode: 0o600 },
  );
  await assert.rejects(
    restoreBackup({
      backupDirectory: d.backup,
      destinationDirectory: path.join(d.parent, "not-created-two"),
    }),
    (e) => e.code === "integrity_failure",
  );
  // A maliciously relabeled but valid SQLite file is not a supported Atlas backup.
  const secret = await readFile(path.join(d.source, "auth-secret"));
  await writeFile(path.join(d.backup, "auth-secret"), secret, { mode: 0o600 });
  const dbFile = path.join(d.backup, "domain.sqlite"),
    db = new DatabaseSync(dbFile);
  db.exec("DROP TABLE schema_version");
  db.close();
  manifest.files.find((f) => f.name === "domain.sqlite").sha256 =
    await bytesHash(dbFile);
  manifest.files.find((f) => f.name === "domain.sqlite").bytes = (
    await stat(dbFile)
  ).size;
  await writeFile(
    path.join(d.backup, "manifest.json"),
    JSON.stringify(manifest),
    { mode: 0o600 },
  );
  await assert.rejects(
    verifyBackup(d.backup),
    (e) => e.code === "database_schema",
  );
});
