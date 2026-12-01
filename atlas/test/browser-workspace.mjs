/** Real-browser acceptance over real Better Auth, HTTP, SQLite and source bytes. No API mocks. */
import playwright from "playwright";
import assert from "node:assert/strict";
import { randomUUID, randomBytes } from "node:crypto";
import { readFile, mkdir, writeFile } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { createAtlasServer } from "../src/server.mjs";
import { exercisePhase2 } from "./browser-phase2-actions.mjs";
import { exerciseTaskFindings } from "./browser-task-finding-actions.mjs";
const repo = fileURLToPath(new URL("../../", import.meta.url));
const arg = (key, fallback) => {
  const i = process.argv.indexOf(key);
  return i < 0 ? fallback : process.argv[i + 1];
};
const out = path.resolve(
  repo,
  arg("--out", "artifacts/atlas-application-20261127/browser-" + randomUUID()),
);
await mkdir(out, { recursive: false });
const directory = path.resolve(repo, "atlas/.local/browser-" + randomUUID()),
  app = await createAtlasServer({ directory, port: 0 });
const email = "browser-analyst@example.test",
  password = randomBytes(30).toString("base64url");
const user = await app.identity.provision(app.domain, {
  email,
  password,
  name: "Synthetic analyst",
  tenantName: "Synthetic development fund",
  role: "owner",
});
const sections = [
  "overview",
  "command",
  "investigations",
  "documents",
  "entities",
  "obligations",
  "exposure",
  "evidence",
  "review",
  "reports",
  "activity",
  "settings",
];
const report = {
  date: "2026-11-28",
  syntheticOnly: true,
  origin: app.origin,
  engines: [],
  checks: [],
  views: [],
  errors: [],
  unavailable: [],
  sourceMutations: "actual authorized synthetic HTTP only",
};
let activeBrowser, activePage, caseId, apiRoot;
const redact = (s) => String(s).replaceAll(password, "[redacted]");
const captureActive = new WeakSet();
function captureWarning(p, message) {
  if (
    captureActive.has(p) &&
    /^Refused to apply a stylesheet because its hash, its nonce, or 'unsafe-inline'/.test(
      message,
    )
  ) {
    (report.driverCaptureWarnings ||= []).push({
      message,
      source:
        "Playwright WebKit screenshot animation-sync stylesheet; exact body{} mutation verified by screenshot audit",
    });
    return true;
  }
  return false;
}

function waitResponse(p, predicate) {
  const promise = p.waitForResponse(predicate);
  promise.catch(() => {});
  return promise;
}
function checked(name, details = {}) {
  report.checks.push({ name, passed: true, ...details });
  console.log("PASS", name);
}
async function ready(p) {
  await p.locator("#workspace-main h1").waitFor();
  await p.locator(".loading-block").waitFor({ state: "hidden" });
  await p.evaluate(() => document.fonts.ready);
}
async function visit(p, section) {
  await p.goto(
    app.origin +
      "/app/" +
      section +
      "?tenant=" +
      user.tenantId +
      (caseId ? "&inv=" + caseId : ""),
  );
  await ready(p);
}
async function submit(p, form, suffix) {
  const pending = waitResponse(
    p,
    (r) => r.url().includes(suffix) && r.request().method() === "POST",
  );
  await p.locator(form).locator("button[type=submit]").click();
  const res = await pending;
  assert.ok(res.ok(), suffix + " status " + res.status());
  await p.locator(form).waitFor({ state: "hidden" });
  await ready(p);
  return res.json();
}
async function screenshot(p, name) {
  const file = path.join(out, name + ".png");
  // Full-page captures start at the document top so fixed navigation keeps its
  // actual initial-viewport position instead of appearing midway down a stitch.
  await p.evaluate(() => window.scrollTo(0, 0));
  await p.evaluate(() => {
    window.__screenshotAudit = [];
    window.__screenshotObserver = new MutationObserver((ms) =>
      ms.forEach((m) =>
        m.addedNodes.forEach((n) => {
          if (n.nodeName === "STYLE")
            window.__screenshotAudit.push(n.textContent);
        }),
      ),
    );
    window.__screenshotObserver.observe(document.head, { childList: true });
  });
  captureActive.add(p);
  try {
    await p.screenshot({ path: file, fullPage: true, caret: "initial" });
    const injected = await p.evaluate(() => {
      window.__screenshotObserver.disconnect();
      return window.__screenshotAudit;
    });
    assert.ok(
      injected.every((text) => text === "body {}"),
      "Unexpected injected screenshot stylesheet",
    );
    if (injected.length)
      (report.screenshotInjectionAudits ||= []).push({
        file: path.relative(repo, file),
        styles: injected,
        cspBypassed: false,
      });
  } finally {
    captureActive.delete(p);
  }
  return path.relative(repo, file);
}
async function capture(p, engine, width, section) {
  const overflow = await p.evaluate(
    () =>
      document.documentElement.scrollWidth -
      document.documentElement.clientWidth,
  );
  assert.ok(
    overflow <= 1,
    engine + " " + section + "@" + width + " document overflow " + overflow,
  );
  const broken = await p.evaluate(
    () =>
      [...document.images].filter((i) => i.complete && i.naturalWidth === 0)
        .length,
  );
  assert.equal(broken, 0);
  const selectHeights = await p
    .locator("select:visible")
    .evaluateAll((es) => es.map((e) => e.getBoundingClientRect().height));
  assert.ok(
    selectHeights.every((h) => h >= 44),
    engine + " native select target below44px at" + width,
  );
  const file = await screenshot(p, engine + "-" + width + "-" + section);
  report.views.push({ engine, width, section, overflow, file });
}
try {
  const engines = arg("--engines", "chromium,webkit,firefox").split(","),
    widths = arg("--widths", "1440,1024,768,390,375").split(",").map(Number);
  for (const engine of engines) {
    try {
      activeBrowser = await playwright[engine].launch();
    } catch (error) {
      report.unavailable.push({
        engine,
        error: redact(error.message.split("\n")[0]),
      });
      console.log("UNAVAILABLE", engine);
      continue;
    }
    const context = await activeBrowser.newContext({
      viewport: { width: 1440, height: 1000 },
      acceptDownloads: true,
      timezoneId: "America/New_York",
    });
    const p = (activePage = await context.newPage());
    p.setDefaultTimeout(10000);
    const expectedHttpFailures = new Set(),
      expectedActionFailures = [],
      pageErrors = [];
    p.on("pageerror", (e) => pageErrors.push(redact(e.message)));
    p.on("console", (m) => {
      if (m.type() === "error") {
        if (captureWarning(p, m.text())) return;
        const location = m.location().url;
        const planned = expectedActionFailures.find(
          (failure) =>
            failure.url === location &&
            (failure.network
              ? /Failed to load resource:.*(?:ERR_INTERNET_DISCONNECTED|Internet connection appears to be offline|network connection was lost|network is offline|Load failed|WebKit encountered an internal error)/i.test(
                  m.text(),
                )
              : new RegExp("status of " + failure.status + "\\b").test(
                  m.text(),
                )),
        );
        if (planned) {
          (report.expectedActionErrors ||= []).push({
            ...planned,
            message: m.text(),
          });
          return;
        }
        if (
          expectedHttpFailures.has(location) &&
          /status of 422/.test(m.text())
        ) {
          (report.expectedHttpErrors ||= []).push({
            url: location,
            status: 422,
            reason: "Planned unresolved-classification assertion",
          });
          return;
        }
        // Matched only for planned offline requests above; anything else still fails, with its URL.
        pageErrors.push(redact(m.text() + (location ? " @ " + location : "")));
      }
    });
    await p.goto(app.origin + "/app/overview");
    await p.locator("[data-login-form]").waitFor();
    assert.match(new URL(p.url()).pathname, /login/);
    await screenshot(p, engine + "-1440-login");
    await p.locator("[name=email]").fill(email);
    await p.locator("[name=password]").fill(password);
    await p.locator("[data-login-form] button[type=submit]").click();
    await ready(p);
    checked(engine + " real browser login and protected redirect");
    if (!caseId) {
      await p.locator("[data-action=create]").first().click();
      const form = p.locator("[data-create-form]");
      await form.waitFor();
      for (const [key, value] of Object.entries({
        title: "Synthetic principal reconciliation",
        question:
          "Which funded principal is counted once for the synthetic fund?",
        lenderId: "synthetic-fund",
        asOf: "2026-11-01",
      }))
        await form.locator("[name=" + key + "]").fill(value);
      await form.locator("[name=currency]").selectOption("USD");
      await screenshot(p, "chromium-create-investigation");
      const created = await submit(p, "[data-create-form]", "/investigations");
      caseId = created.id;
      apiRoot = "/api/tenants/" + user.tenantId + "/investigations/" + caseId;
      checked("Browser creates a persistent question and scope");
      await visit(p, "documents");
      await p.locator("[data-action=upload]").first().click();
      await p
        .locator("[data-upload-form] input[type=file]")
        .setInputFiles(
          path.join(repo, "atlas/fixtures/principal-register.csv"),
        );
      await submit(p, "[data-upload-form]", "/documents");
      checked(
        "Browser uploads actual synthetic CSV and displays extracted versions",
      );
      await visit(p, "exposure");
      expectedHttpFailures.add(app.origin + apiRoot + "/calculations");
      const blocked = waitResponse(
        p,
        (r) =>
          r.url().endsWith("/calculations") && r.request().method() === "POST",
      );
      await p.locator("[data-run-calculation]").click();
      assert.equal((await blocked).status(), 422);
      await p.locator("[role=alert]").waitFor();
      checked("Browser calculation blocks unresolved classifications");
      let snapshot = await (await p.request.get(app.origin + apiRoot)).json();
      assert.equal(snapshot.records.length, 4);
      for (const record of snapshot.records) {
        await visit(p, "review");
        await p.locator('[data-review-record="' + record.id + '"]').click();
        const f = p.locator("[data-review-form]");
        await f.waitFor();
        const n = record.sourceKey.endsWith("-a")
          ? 1
          : record.sourceKey.endsWith("-b")
            ? 2
            : 3;
        await f.locator("[name=decision]").selectOption("accept");
        await f.locator("[name=obligationId]").fill("obligation-" + n);
        await f.locator("[name=positionId]").fill("position-" + n);
        if (record.obligationHint)
          await f.locator("[name=facilityId]").fill(record.obligationHint);
        await f
          .locator("[name=reason]")
          .fill(
            "Human synthetic test decision after inspecting the actual quoted source row.",
          );
        if (record === snapshot.records[0])
          await screenshot(p, "chromium-review-decision");
        await submit(p, "[data-review-form]", "/review");
      }
      checked(
        "Four explicit browser review decisions persist economic identities",
      );
      await visit(p, "exposure");
      const calculated = waitResponse(
        p,
        (r) =>
          r.url().endsWith("/calculations") && r.request().method() === "POST",
      );
      await p.locator("[data-run-calculation]").click();
      const result = await (await calculated).json();
      assert.equal(result.gross, "170000.00");
      assert.equal(result.duplicateExclusions, "60000.00");
      assert.equal(result.countedOnce, "110000.00");
      await p.getByText("110,000.00", { exact: true }).first().waitFor();
      checked("Browser actual engine reconciles170000−60000=110000", {
        resultHash: result.resultHash,
      });
      await p.locator("[data-inspect-record]").first().click();
      await p.locator("dialog[open]").waitFor();
      await screenshot(p, "chromium-source-inspector");
      assert.match(await p.locator("dialog").innerText(), /row:|120000|40000/);
      await p.keyboard.press("Escape");
      await p.locator("dialog[open]").waitFor({ state: "hidden" });
      checked("Actual evidence inspector opens and closes with keyboard");
      await visit(p, "reports");
      const downloaded = p.waitForEvent("download");
      await p.locator("[data-export]").first().click();
      const dl = await downloaded;
      const bytes = await readFile(await dl.path());
      const output = JSON.parse(bytes);
      assert.equal(output.result.countedOnce, "110000.00");
      assert.equal(output.reproduced, true);
      checked("Browser downloads actual immutable evidence report");
      const replayed = waitResponse(p, (r) => r.url().endsWith("/replay"));
      await p.locator("[data-replay]").first().click();
      const replay = await (await replayed).json();
      assert.equal(replay.result.resultHash, result.resultHash);
      await p.locator("dialog[open]").waitFor();
      await screenshot(p, "chromium-historical-replay");
      await p.keyboard.press("Escape");
      await p.locator("dialog[open]").waitFor({ state: "hidden" });
      checked("Browser replays saved calculation without hard-coded totals");
      const assessment = p.locator("[data-run-review-form]");
      await assessment.locator("[name=decision]").selectOption("reviewed");
      await assessment
        .locator("[name=reason]")
        .fill(
          "Reviewed the actual counting trace and source basis in this synthetic browser test.",
        );
      const assessed = waitResponse(
        p,
        (r) => r.url().endsWith("/review") && r.request().method() === "POST",
      );
      await assessment.locator("button[type=submit]").click();
      assert.equal((await assessed).status(), 201);
      await ready(p);
      assert.equal(
        (await (await p.request.get(app.origin + apiRoot)).json()).runReviews
          .length,
        1,
      );
      checked(
        "Browser analytical result assessment persists against its exact hash",
      );
      // A second independent case proves ordinary PDF upload and manual source-backed proposal.
      const mainCaseId = caseId,
        mainApiRoot = apiRoot;
      await visit(p, "investigations");
      await p.locator("[data-action=create]").first().click();
      const pf = p.locator("[data-create-form]");
      for (const [key, value] of Object.entries({
        title: "Synthetic PDF terms investigation",
        question:
          "What funded principal is supported by this synthetic PDF passage?",
        lenderId: "synthetic-fund",
        asOf: "2026-11-01",
      }))
        await pf.locator("[name=" + key + "]").fill(value);
      await pf.locator("[name=currency]").selectOption("USD");
      const pdfCase = await submit(p, "[data-create-form]", "/investigations");
      caseId = pdfCase.id;
      apiRoot = "/api/tenants/" + user.tenantId + "/investigations/" + caseId;
      await visit(p, "documents");
      await p.locator("[data-action=upload]").first().click();
      await p
        .locator("[data-upload-form] input[type=file]")
        .setInputFiles(path.join(repo, "atlas/fixtures/synthetic-terms.pdf"));
      await submit(p, "[data-upload-form]", "/documents");
      await p.locator("[data-document]").first().click();
      await p.locator("dialog[open]").waitFor();
      assert.match(await p.locator("dialog").innerText(), /50000.00 USD/);
      await screenshot(p, "chromium-pdf-source");
      await p.keyboard.press("Escape");
      await visit(p, "evidence");
      await p.locator("[data-propose-passage]").first().click();
      const cf = p.locator("[data-claim-form]");
      await cf.waitFor();
      for (const [key, value] of Object.entries({
        sourceKey: "pdf-browser-claim",
        borrowerId: "synthetic-birch",
        lenderId: "synthetic-fund",
        amount: "50000.00",
        share: "0.250000",
        effectiveDate: "2026-10-01",
      }))
        await cf.locator("[name=" + key + "]").fill(value);
      await cf.locator("[name=currency]").selectOption("USD");
      await submit(p, "[data-claim-form]", "/claims");
      const pdfSnapshot = await (
        await p.request.get(app.origin + apiRoot)
      ).json();
      assert.equal(pdfSnapshot.records.length, 1);
      assert.equal(pdfSnapshot.records[0].state, "unverified");
      await p.locator("[data-review-record]").first().click();
      const rf = p.locator("[data-review-form]");
      await rf.locator("[name=decision]").selectOption("accept");
      await rf.locator("[name=obligationId]").fill("pdf-obligation");
      await rf.locator("[name=positionId]").fill("pdf-position");
      await rf
        .locator("[name=reason]")
        .fill(
          "Reviewed quoted principal, participation and effective date in the actual synthetic PDF.",
        );
      await submit(p, "[data-review-form]", "/review");
      await visit(p, "exposure");
      const pdfComputed = waitResponse(
        p,
        (r) =>
          r.url().endsWith("/calculations") && r.request().method() === "POST",
      );
      await p.locator("[data-run-calculation]").click();
      assert.equal((await (await pdfComputed).json()).countedOnce, "12500.00");
      await p.getByText("12,500.00", { exact: true }).first().waitFor();
      checked(
        "Browser ordinary PDF source → quoted unverified fact → explicit review → actual12500.00result",
      );
      caseId = mainCaseId;
      apiRoot = mainApiRoot;

      await visit(p, "evidence");
      await p.locator("[data-search=evidence]").fill("no-such-source-phrase");
      assert.match(
        await p.locator("[data-filter-body]").innerText(),
        /No source passages/,
      );
      checked("Evidence search has real empty results");
      await p.reload();
      await ready(p);
      assert.equal(new URL(p.url()).searchParams.get("inv"), caseId);
      checked("Investigation reopens after browser reload");
    }
    await exercisePhase2({
      page: p,
      origin: app.origin,
      tenantId: user.tenantId,
      invId: caseId,
      apiRoot,
      checked,
      screenshot,
      engine,
    });
    await exerciseTaskFindings({
      page: p,
      origin: app.origin,
      tenantId: user.tenantId,
      invId: caseId,
      apiRoot,
      checked,
      screenshot,
      engine,
      expectFailure: (failure) => expectedActionFailures.push(failure),
    });
    const storage = await context.storageState();
    for (const width of widths) {
      const c = await activeBrowser.newContext({
        viewport: { width, height: width < 800 ? 900 : 1000 },
        storageState: storage,
        isMobile: width < 600,
        hasTouch: width < 600,
        reducedMotion: width === 375 ? "reduce" : "no-preference",
        timezoneId: "America/New_York",
        acceptDownloads: true,
      });
      const page = (activePage = await c.newPage());
      page.on("response", (r) => {
        if (r.status() >= 400)
          (report.httpErrors ||= []).push({ url: r.url(), status: r.status() });
      });
      page.setDefaultTimeout(10000);
      const failures = [];
      page.on("pageerror", (e) => failures.push(redact(e.message)));
      page.on("console", (m) => {
        if (m.type() === "error" && !captureWarning(page, m.text()))
          failures.push(redact(m.text()));
      });
      for (const section of sections) {
        await visit(page, section);
        await capture(page, engine, width, section);
      }
      if (width === 390) {
        await visit(page, "command");
        assert.equal(
          await page.locator(".command-source").isVisible(),
          false,
          "Empty source inspector should not precede mobile financial analysis",
        );
        const region = page.locator(
          '[aria-label="Financial analysis table, scroll horizontally"]',
        );
        await region.focus();
        await page.keyboard.press("ArrowRight");
        await page.waitForFunction(
          (el) => el.scrollLeft > 0,
          await region.elementHandle(),
        );
        assert.equal(
          await page.locator(".table-scroll-hint").first().isVisible(),
          true,
        );
        await page.locator('[data-command-basis="included"]').click();
        await page.locator("[data-command-source] .source-preview").waitFor();
        assert.equal(await page.locator(".command-source").isVisible(), true);
        assert.equal(
          await page.evaluate(() => document.activeElement.id),
          "command-source-title",
        );
        const facts = page.locator(".source-facts");
        await facts.locator("summary").focus();
        await page.keyboard.press("Enter");
        assert.equal(await facts.evaluate((el) => el.open), true);
        await screenshot(page, engine + "-390-command-source");
        await page.locator('[data-action="return-analysis"]').click();
        assert.equal(
          await page.evaluate(() => document.activeElement.id),
          "command-analysis-title",
        );
        const disclosure = page
          .locator("summary")
          .filter({ hasText: "Hypothetical principal scenario" })
          .first();
        await disclosure.click();
        const loaded = waitResponse(page, (r) =>
          /\/scenarios\/[^/]+$/.test(new URL(r.url()).pathname),
        );
        await page.locator("[data-open-scenario]").last().click();
        assert.equal((await loaded).status(), 200);
        await page.locator(".scenario-output").waitFor();
        assert.match(
          await page.locator(".scenario-output").innerText(),
          /Saved hypothetical result/,
        );
        assert.match(
          await page.locator(".scenario-output").innerText(),
          /104,000.00/,
        );
        assert.equal(
          await page.locator('[data-command-basis="included"]').innerText(),
          "USD 110,000.00",
        );
        await screenshot(page, engine + "-390-saved-scenario");
        checked(
          engine +
            " mobile command keyboard scroll, source focus/return and saved scenario",
        );
      }
      if (width !== 1440) {
        const anonymous = await activeBrowser.newContext({
            viewport: { width, height: 900 },
            timezoneId: "America/New_York",
          }),
          loginPage = await anonymous.newPage();
        await loginPage.goto(app.origin + "/login");
        await loginPage.locator("[data-login-form]").waitFor();
        await loginPage.evaluate(() => document.fonts.ready);
        const loginFile = await screenshot(
          loginPage,
          engine + "-" + width + "-login",
        );
        (report.loginViews ||= []).push({ engine, width, file: loginFile });
        await anonymous.close();
      }
      if (width < 600) {
        await page.locator("[data-action=menu]").click();
        assert.equal(
          await page
            .locator("[data-action=menu]")
            .getAttribute("aria-expanded"),
          "true",
        );
        await page.locator("[data-nav=documents]").click();
        await ready(page);
        assert.equal(
          await page
            .locator("[data-action=menu]")
            .getAttribute("aria-expanded"),
          "false",
        );
        checked(engine + " mobile navigation " + width);
      }
      assert.deepEqual(failures, [], engine + " browser errors at" + width);
      await c.close();
    }
    assert.deepEqual(pageErrors, [], engine + " main workflow browser errors");
    await visit(p, "settings");
    const signout = waitResponse(p, (r) => r.url().endsWith("/sign-out"));
    await p.locator("[data-action=signout]").first().click();
    assert.ok((await signout).ok());
    await p.locator("[data-login-form]").waitFor();
    await p.goto(app.origin + "/app/reports");
    await p.locator("[data-login-form]").waitFor();
    checked(
      engine + " real signout protects subsequent application navigation",
    );
    report.engines.push({
      engine,
      version: activeBrowser.version(),
      complete: true,
    });
    await context.close();
    await activeBrowser.close();
    activeBrowser = null;
  }
  assert.ok(
    ["chromium", "webkit"].every((name) =>
      report.engines.some((e) => e.engine === name && e.complete),
    ),
    "Chromium and WebKit acceptance required",
  );
} catch (error) {
  report.errors.push({
    message: redact(error.message),
    stack: redact(error.stack),
  });
  if (activePage && !activePage.isClosed())
    await screenshot(activePage, "failure").catch(() => {});
  console.error("FAIL", redact(error.message));
  process.exitCode = 1;
} finally {
  if (activeBrowser) await activeBrowser.close().catch(() => {});
  await app.close();
  report.passed = report.checks.filter((x) => x.passed).length;
  report.complete =
    !report.errors.length &&
    ["chromium", "webkit"].every((name) =>
      report.engines.some((e) => e.engine === name && e.complete),
    );
  await writeFile(
    path.join(out, "report.json"),
    JSON.stringify(report, null, 2) + "\n",
  );
  console.log(
    JSON.stringify({
      out,
      passed: report.passed,
      views: report.views.length,
      errors: report.errors.length,
      unavailable: report.unavailable,
      complete: report.complete,
    }),
  );
}
