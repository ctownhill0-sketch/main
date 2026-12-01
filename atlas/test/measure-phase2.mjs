/** Opt-in local synthetic measurement, with real HTTP/auth/storage and no performance pass threshold. */
import assert from "node:assert/strict";
import { randomUUID, randomBytes } from "node:crypto";
import { mkdir, writeFile } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";
import playwright from "playwright";
import { createAtlasServer } from "../src/server.mjs";
import { localClient } from "../src/client.mjs";

const repo = fileURLToPath(new URL("../../", import.meta.url));
const out = path.resolve(
  repo,
  process.argv[2] ||
    "artifacts/atlas-phase2-20261128/performance-" + randomUUID(),
);
await mkdir(out, { recursive: false });
const records = 2000,
  directory = path.resolve(repo, "atlas/.local/measure-phase2-" + randomUUID());
const app = await createAtlasServer({ directory, port: 0 }),
  c = localClient(app.origin);
const email = randomUUID() + "@example.test",
  password = randomBytes(30).toString("base64url");
const report = {
  date: "2026-11-28",
  syntheticOnly: true,
  records,
  node: process.version,
  platform: process.platform,
  arch: process.arch,
  samples: [],
  memory: [],
  browser: null,
  errors: [],
  boundary:
    "Single local process, warm filesystem, no concurrency or deployment SLA. RSS is Node process only, not browser subprocesses. All 2000 rows are authorized synthetic CSV source, individually reviewed through HTTP. No external requests.",
};
const memory = (stage) =>
  report.memory.push({ stage, ...process.memoryUsage() });
async function sample(name, fn) {
  const started = performance.now();
  const result = await fn();
  report.samples.push({
    name,
    durationMs: Number((performance.now() - started).toFixed(3)),
  });
  return result;
}
let browser;
try {
  memory("server-started");
  const actor = await app.identity.provision(app.domain, {
    email,
    password,
    name: "Synthetic measurement analyst",
    tenantName: "Synthetic measurement fund",
    role: "owner",
  });
  await c.signIn(email, password);
  const base = "/api/tenants/" + actor.tenantId + "/investigations";
  const inv = (
    await c.call(base, {
      method: "POST",
      expected: 201,
      body: {
        title: "Synthetic 2000-record measurement",
        question:
          "What is the exact principal of two thousand distinct synthetic obligations?",
        lenderId: "synthetic-fund",
        currency: "USD",
        asOf: "2026-11-01",
      },
    })
  ).value;
  const at = base + "/" + inv.id;
  const csv =
    "source_key,borrower_id,lender_id,amount_kind,amount,share,currency,effective_date,obligation_hint\n" +
    Array.from(
      { length: records },
      (_, i) =>
        `benchmark-${i},borrower-${i % 20},synthetic-fund,outstanding_principal,1000.00,1.000000,USD,2026-10-01,facility-${i}`,
    ).join("\n") +
    "\n";
  await sample("actual CSV parsing + persisted import HTTP", () =>
    c.call(at + "/documents", {
      method: "POST",
      expected: 201,
      body: {
        name: "synthetic-2000.csv",
        mime: "text/csv",
        contentBase64: Buffer.from(csv).toString("base64"),
      },
    }),
  );
  memory("after-import");
  const snap = (await c.call(at)).value;
  assert.equal(snap.records.length, records);
  await sample("2000 sequential real review HTTP requests", async () => {
    for (const [i, r] of snap.records.entries())
      await c.call(at + "/records/" + r.id + "/review", {
        method: "POST",
        expected: 200,
        body: {
          expectedRevision: 0,
          decision: "accept",
          obligationId: "measure-obligation-" + i,
          positionId: "measure-position-" + i,
          facilityId: r.obligationHint,
          reason:
            "Explicit synthetic measurement review of distinct source IDs and funded principal.",
        },
      });
  });
  memory("after-reviews");
  const run = (
    await sample(
      "actual deterministic calculation + immutable persistence HTTP",
      () =>
        c.call(at + "/calculations", {
          method: "POST",
          expected: 201,
          body: {},
        }),
    )
  ).value;
  assert.equal(run.countedOnce, "2000000.00");
  assert.equal(run.duplicateExclusions, "0.00");
  report.result = {
    gross: run.gross,
    duplicateExclusions: run.duplicateExclusions,
    countedOnce: run.countedOnce,
    resultHash: run.resultHash,
  };
  for (let i = 0; i < 3; i++) {
    await sample("authorized command snapshot HTTP " + (i + 1), () =>
      c.call(at + "/command"),
    );
    await sample("literal scoped search HTTP " + (i + 1), () =>
      c.call("/api/tenants/" + actor.tenantId + "/search?q=benchmark-1999"),
    );
    await sample("verified report export HTTP " + (i + 1), () =>
      c.call(at + "/runs/" + run.id + "/report"),
    );
  }
  browser = await playwright.chromium.launch();
  const context = await browser.newContext({
      viewport: { width: 1440, height: 1000 },
    }),
    page = await context.newPage();
  const errors = [];
  page.on("pageerror", (e) => errors.push(e.message));
  page.on("console", (m) => {
    if (m.type() === "error") errors.push(m.text());
  });
  await page.goto(app.origin + "/login");
  await page.locator("[name=email]").fill(email);
  await page.locator("[name=password]").fill(password);
  await page.locator("[data-login-form] button[type=submit]").click();
  await page.locator("#workspace-main h1").waitFor();
  const start = performance.now();
  await page.goto(
    app.origin + "/app/command?tenant=" + actor.tenantId + "&inv=" + inv.id,
  );
  await page.locator("[data-command-records] tbody tr").first().waitFor();
  await page.locator(".loading-block").waitFor({ state: "hidden" });
  await page.evaluate(() => document.fonts.ready);
  report.browser = {
    engine: "chromium",
    version: browser.version(),
    viewport: 1440,
    commandNavigationToReadyMs: Number((performance.now() - start).toFixed(3)),
    ...(await page.evaluate(() => ({
      domNodes: document.getElementsByTagName("*").length,
      renderedSourceRows: document.querySelectorAll(
        "[data-command-records] tbody tr",
      ).length,
      overflow:
        document.documentElement.scrollWidth -
        document.documentElement.clientWidth,
      resources: performance.getEntriesByType("resource").map((r) => ({
        path: new URL(r.name).pathname,
        durationMs: Number(r.duration.toFixed(2)),
        transferSize: r.transferSize,
      })),
    }))),
    errors,
  };
  assert.equal(report.browser.overflow, 0);
  assert.deepEqual(errors, []);
  await page.screenshot({
    path: path.join(out, "chromium-1440-large-command.png"),
  });
  const filterStart = performance.now();
  await page.locator("[data-command-query]").fill("benchmark-1999");
  await page.waitForFunction(
    () =>
      document.querySelectorAll("[data-command-records] tbody tr").length === 1,
  );
  report.browser.filterToSingleRecordMs = Number(
    (performance.now() - filterStart).toFixed(3),
  );
  await page.screenshot({
    path: path.join(out, "chromium-1440-filtered-command.png"),
  });
  memory("after-browser-navigation");
  report.diagnostics = app.diagnostics();
  assert.equal(report.diagnostics.length, 200);
  assert.ok(
    report.diagnostics.every(
      (r) =>
        Object.keys(r).sort().join(",") ===
        "durationMs,kind,method,requestId,status",
    ),
  );
} catch (error) {
  report.errors.push({ message: error.message, stack: error.stack });
  process.exitCode = 1;
} finally {
  if (browser) await browser.close();
  await app.close();
  memory("closed");
  report.complete = report.errors.length === 0;
  await writeFile(
    path.join(out, "report.json"),
    JSON.stringify(report, null, 2) + "\n",
  );
  console.log(
    JSON.stringify(
      {
        out,
        complete: report.complete,
        samples: report.samples,
        memory: report.memory,
        result: report.result,
        browser: report.browser,
        errors: report.errors,
      },
      null,
      2,
    ),
  );
}
