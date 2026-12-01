/**
 * Opt-in local measurement of saved-task source verification (no pass threshold).
 * Imports one synthetic CSV of N rows, runs a stored Document workflow, then times
 * reopening it. Reopening re-verifies every cited passage against its original file.
 * Usage: node atlas/test/measure-workflow-sources.mjs [rows=2000]
 */
import assert from "node:assert/strict";
import { randomUUID, randomBytes } from "node:crypto";
import { rm } from "node:fs/promises";
import { fileURLToPath } from "node:url";
import { createAtlasServer } from "../src/server.mjs";
import { localClient } from "../src/client.mjs";

const rows = Number(process.argv[2] || 2000);
const directory = fileURLToPath(new URL("../.local/test-measure-workflow-" + randomUUID(), import.meta.url));
const app = await createAtlasServer({ directory, port: 0 }),
  c = localClient(app.origin),
  email = randomUUID() + "@example.test",
  password = randomBytes(30).toString("base64url");
const time = async (fn) => {
  const start = performance.now();
  const value = await fn();
  return { value, ms: Math.round((performance.now() - start) * 10) / 10 };
};
try {
  const actor = await app.identity.provision(app.domain, { email, password, name: "Synthetic measurement analyst", tenantName: "Synthetic measurement fund", role: "owner" });
  await c.signIn(email, password);
  const base = "/api/tenants/" + actor.tenantId + "/investigations";
  const inv = (await c.call(base, { method: "POST", expected: 201, body: { title: "Synthetic workflow source measurement", question: "How long does re-verifying a saved task's sources take?", lenderId: "synthetic-fund", currency: "USD", asOf: "2026-11-01" } })).value;
  const at = base + "/" + inv.id;
  const csv = "source_key,borrower_id,lender_id,amount_kind,amount,share,currency,effective_date,obligation_hint\n" +
    Array.from({ length: rows }, (_, i) => `measure-${i},borrower-${i % 20},synthetic-fund,outstanding_principal,1000.00,1.000000,USD,2026-10-01,facility-${i}`).join("\n") + "\n";
  await c.call(at + "/documents", { method: "POST", expected: 201, body: { name: "synthetic-measure.csv", mime: "text/csv", contentBase64: Buffer.from(csv).toString("base64") } });
  const run = await time(() => c.call(at + "/workflows", { method: "POST", expected: 201, body: { role: "document" } }));
  const job = run.value.value;
  assert.equal(job.status, "completed");
  const reopen = [];
  for (let i = 0; i < 3; i++) reopen.push((await time(() => c.call(at + "/workflows/" + job.id))).ms);
  console.log(JSON.stringify({ rows, csvBytes: Buffer.byteLength(csv), createWorkflowMs: run.ms, reopenWorkflowMs: reopen, node: process.version }, null, 2));
} finally {
  await app.close();
  await rm(directory, { recursive: true, force: true });
}
