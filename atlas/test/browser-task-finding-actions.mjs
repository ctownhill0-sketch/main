/** Real authenticated task-review actions. Offline failure is a browser network condition;
 * the delayed scope-race response is forwarded unchanged from the actual server. */
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { sha256 } from "../src/domain.mjs";

export async function exerciseTaskFindings({
  page,
  origin,
  tenantId,
  invId,
  apiRoot,
  checked,
  screenshot,
  engine,
  expectFailure,
}) {
  const tenantRoot = "/api/tenants/" + encodeURIComponent(tenantId),
    form = page.locator("[data-workflow-finding-form]"),
    submit = form.locator("[data-record-task-finding]"),
    text =
      "Synthetic " +
      engine +
      " task review: the cited source representations require human interpretation; this note does not independently verify them.",
    capture = (name) => screenshot(page, engine + "-task-finding-" + name);
  const pending = (path, method = "GET") => {
    const promise = page.waitForResponse(
      (r) => r.url() === origin + path && r.request().method() === method,
    );
    promise.catch(() => {});
    return promise;
  };
  async function ready() {
    await page.locator("#workspace-main h1").waitFor();
    await page.locator(".loading-block").waitFor({ state: "hidden" });
    await page.evaluate(() => document.fonts.ready);
  }
  // Creating POSTs return 201; updating an existing claim review returns 200.
  async function request(path, body, expected = body === undefined ? 200 : 201) {
    const response =
      body === undefined
        ? await page.request.get(origin + path)
        : await page.request.post(origin + path, {
            headers: { Origin: origin },
            data: body,
          });
    assert.equal(response.status(), expected, path);
    return response.json();
  }
  async function openWorkflows() {
    const summary = page
      .locator("summary")
      .filter({ hasText: "Analyst workflows" })
      .first();
    if (!(await summary.evaluate((s) => s.parentElement.open)))
      await summary.click();
  }
  async function runWorkflow(root = apiRoot, role = "credit") {
    await openWorkflows();
    await page.locator("[data-workflow-form] [name=role]").selectOption(role);
    const posted = pending(root + "/workflows", "POST"),
      loaded = pending(root + "/entity-candidates");
    await page.locator("[data-workflow-form] button[type=submit]").click();
    const response = await posted;
    assert.equal(response.status(), 201);
    const created = await response.json();
    assert.equal((await loaded).status(), 200);
    await ready();
    const job = await request(root + "/workflows/" + created.id);
    assert.equal(job.currentInputMatches, true);
    assert.equal(job.outputIntegrityVerified, true);
    assert.equal(job.reproducedOnCurrentBasis, true);
    return job;
  }
  async function openTask(job, task) {
    await page
      .locator(
        '[data-task-finding="' +
          task.id +
          '"][data-task-finding-job="' +
          job.id +
          '"]',
      )
      .click();
    await form.waitFor();
  }
  async function record(root, job) {
    const posted = pending(root + "/workflows/" + job.id + "/findings", "POST"),
      loaded = pending(root + "/entity-candidates");
    await submit.click();
    const response = await posted;
    assert.equal(response.status(), 201);
    const finding = await response.json();
    assert.equal((await loaded).status(), 200);
    await form.waitFor({ state: "hidden" });
    await ready();
    return finding;
  }

  await page.goto(origin + "/app/command?tenant=" + tenantId + "&inv=" + invId);
  await ready();
  const before = await request(apiRoot + "/command"),
    run = before.runs.at(-1),
    report = await request(apiRoot + "/runs/" + run.id + "/report"),
    job = await runWorkflow(),
    task =
      job.output.tasks.find(
        (t) => t.kind === "compare-representations" && t.evidenceIds.length,
      ) || job.output.tasks.find((t) => t.evidenceIds.length);
  assert.equal(report.currentInputMatches, true);
  assert.ok(task);
  await openTask(job, task);
  await form.locator("[name=text]").fill(text);
  assert.equal(
    await form.locator("[name=attachCalculation]").isChecked(),
    false,
  );
  assert.match(await form.innerText(), /human note|human finding/i);
  assert.match(
    await form.locator("[data-task-citation-summary]").innerText(),
    /Complete task-reference coverage/,
  );

  // Refreshing status must preserve an unsaved, source-selected draft.
  const refreshed = pending(apiRoot + "/workflows/" + job.id);
  await page
    .locator('[data-workflow-basis] [data-open-workflow="' + job.id + '"]')
    .click();
  assert.equal((await refreshed).status(), 200);
  await page
    .locator("[data-workflow-basis]")
    .getByText("Current source and review basis", { exact: true })
    .waitFor();
  assert.equal(await form.locator("[name=text]").inputValue(), text);
  checked(
    engine +
      " workflow status refresh preserves the unsaved task-finding draft",
  );

  expectFailure({
    url: origin + apiRoot + "/workflows/" + job.id,
    network: true,
    reason:
      "Deliberate offline workflow-status refresh; retain draft and block unverified recording",
  });
  expectFailure({
    url: origin + tenantRoot + "/investigations",
    network: true,
    reason:
      "Deliberate offline workspace refresh; recover the same unsaved draft after authorization refresh",
  });
  await page.context().setOffline(true);
  try {
    const statusFailed = page.waitForEvent("requestfailed", {
      predicate: (r) => r.url() === origin + apiRoot + "/workflows/" + job.id,
    });
    await page.locator("[data-workflow-basis] [data-open-workflow]").click();
    await statusFailed;
    await page
      .locator("[data-workflow-basis]")
      .getByText("Workflow verification unavailable", { exact: true })
      .waitFor();
    assert.equal(await form.locator("[name=text]").inputValue(), text);
    assert.equal(await submit.isDisabled(), true);
    const workspaceFailed = page.waitForEvent("requestfailed", {
      predicate: (r) => r.url() === origin + tenantRoot + "/investigations",
    });
    await page.locator('[data-action="refresh"]').first().click();
    await workspaceFailed;
    await ready();
  } finally {
    await page.context().setOffline(false);
  }
  const recovered = pending(apiRoot + "/workflows/" + job.id);
  await page.locator('[data-action="refresh"]').first().click();
  assert.equal((await recovered).status(), 200);
  await ready();
  assert.equal(await form.locator("[name=text]").inputValue(), text);
  assert.equal(await submit.isEnabled(), true);
  checked(
    engine +
      " offline status and workspace refresh preserve the human draft while requiring reverified inputs",
  );

  // An empty citation set is blocked even if a form submission is requested directly.
  // `:checked` locators re-resolve after every uncheck, so always take the first
  // remaining match; iterating a precomputed .all() list skips past the end.
  for (const name of ["recordIds", "passageIds"]) {
    const remaining = form.locator(`[name=${name}]:checked`);
    for (let guard = 0; (await remaining.count()) > 0; guard++) {
      assert.ok(guard < 100, "citation checkboxes did not clear");
      await remaining.first().uncheck();
    }
  }
  assert.equal(await submit.isDisabled(), true);
  await form.evaluate((element) => element.requestSubmit());
  await form
    .locator(".form-errors")
    .filter({ hasText: "Select an actual task source" })
    .waitFor();
  assert.equal(await submit.isDisabled(), true);
  assert.equal(await form.locator("[name=text]").inputValue(), text);
  assert.equal(
    (await request(apiRoot + "/command")).findings.length,
    before.findings.length,
  );
  checked(
    engine +
      " missing task citations keep submit disabled and preserve the human draft",
  );
  for (const input of await form.locator("[name=recordIds]").all())
    await input.check();
  for (const input of await form
    .locator("[name=passageIds]:not(:disabled)")
    .all())
    await input.check();
  assert.equal(await submit.isEnabled(), true);

  const endpoint = apiRoot + "/workflows/" + job.id + "/findings";
  expectFailure({
    url: origin + endpoint,
    network: true,
    reason: "Deliberate browser offline task-note recovery check",
  });
  const failed = page.waitForEvent("requestfailed", {
    predicate: (r) => r.url() === origin + endpoint,
  });
  await page.context().setOffline(true);
  try {
    await submit.click();
    await failed;
    await page.waitForFunction(() =>
      Boolean(
        document
          .querySelector("[data-workflow-finding-form] .form-errors")
          ?.textContent.trim(),
      ),
    );
    assert.equal(
      await form.locator("[data-task-finding-fields]").isEnabled(),
      true,
    );
    assert.equal(await submit.isEnabled(), true);
    assert.equal(await form.locator("[name=text]").inputValue(), text);
  } finally {
    await page.context().setOffline(false);
  }
  assert.equal(
    (await request(apiRoot + "/command")).findings.length,
    before.findings.length,
  );
  checked(
    engine +
      " actual browser offline failure retains the cited draft and restores usable controls",
  );
  await form.locator("[name=attachCalculation]").check();
  checked(
    engine +
      " task-finding citations and optional saved-calculation choice are explicit",
    { file: await capture("draft") },
  );
  const finding = await record(apiRoot, job),
    after = await request(apiRoot + "/command");
  assert.equal(finding.text, text);
  assert.equal(finding.basis, "human-authored");
  assert.equal(finding.independentlyVerified, false);
  assert.equal(finding.provenance.jobId, job.id);
  assert.equal(finding.provenance.taskId, task.id);
  assert.equal(finding.provenance.inputHash, job.inputHash);
  assert.equal(finding.provenance.outputHash, job.outputHash);
  assert.equal(finding.provenance.coverage.complete, true);
  assert.equal(finding.provenance.calculation.runId, run.id);
  assert.equal(
    finding.provenance.calculation.resultHash,
    report.result.resultHash,
  );
  assert.ok(
    finding.provenance.evidenceReferences.every(
      (p) => p.passageHash && p.documentHash && p.versionId,
    ),
  );
  assert.deepEqual(after.records, before.records);
  assert.equal(after.runs.length, before.runs.length);
  assert.equal(
    (await request(apiRoot + "/runs/" + run.id + "/report"))
      .currentInputMatches,
    true,
  );
  await page.reload();
  await ready();
  await page
    .locator(".finding-list")
    .getByText(text, { exact: true })
    .waitFor();
  const findingRow = page
    .locator(".finding-list > li")
    .filter({ hasText: text });
  await findingRow.locator(".finding-provenance summary").click();
  assert.match(
    await findingRow.innerText(),
    /Human-authored note from a deterministic task/,
  );
  checked(
    engine +
      " real task finding persists exact source lineage and optional calculation without changing financial records",
    { findingId: finding.id, file: await capture("saved-lineage") },
  );

  const downloaded = page.waitForEvent("download"),
    bundled = pending(apiRoot + "/bundles", "POST"),
    bundleLoaded = pending(apiRoot + "/entity-candidates");
  await page.locator('[data-action="create-bundle"]').click();
  assert.equal((await bundled).status(), 201);
  const bundle = JSON.parse(
    await readFile(await (await downloaded).path(), "utf8"),
  );
  assert.equal(bundle.findingEvidenceVerified, true);
  assert.equal(bundle.core.result.countedOnce, "110000.00");
  assert.ok(
    bundle.findingEvidence.workflowTasks.some(
      (t) => t.jobId === job.id && t.taskId === task.id,
    ),
  );
  for (const id of finding.passageIds) {
    const p = bundle.findingEvidence.passages.find((value) => value.id === id);
    assert.ok(p?.text && p.versionId && p.documentHash);
    assert.equal(sha256(p.text), p.hash);
  }
  assert.equal((await bundleLoaded).status(), 200);
  await ready();
  checked(
    engine +
      " downloaded bundle embeds the human finding's actual passages, hashes and workflow task",
  );

  await openWorkflows();
  const reopened = pending(apiRoot + "/workflows/" + job.id);
  await page
    .locator('.workflow-history [data-open-workflow="' + job.id + '"]')
    .click();
  assert.equal((await reopened).status(), 200);
  await openTask(job, task);
  const staleText =
    "Synthetic " +
    engine +
    " unsaved historical-basis review must survive a stale response.";
  await form.locator("[name=text]").fill(staleText);
  const recordToReview = after.records.find((r) =>
    task.recordIds.includes(r.id),
  );
  assert.ok(recordToReview);
  await request(apiRoot + "/records/" + recordToReview.id + "/review", {
    expectedRevision: recordToReview.revision,
    decision: "accept",
    obligationId: recordToReview.obligationId,
    positionId: recordToReview.positionId,
    ...(recordToReview.facilityId
      ? { facilityId: recordToReview.facilityId }
      : {}),
    reason:
      "A second explicit synthetic review preserves the financial values but changes the source review revision for the stale-task check.",
  }, 200);
  expectFailure({
    url: origin + endpoint,
    status: 409,
    reason: "Actual source-review revision changed after task draft opened",
  });
  const rejected = pending(endpoint, "POST");
  await submit.click();
  const rejection = await rejected;
  assert.equal(rejection.status(), 409);
  assert.equal((await rejection.json()).error, "stale_snapshot");
  await page
    .locator("[data-workflow-basis]")
    .getByText("Historical workflow basis", { exact: true })
    .waitFor();
  assert.equal(await form.locator("[name=text]").inputValue(), staleText);
  assert.equal(await submit.isDisabled(), true);
  const historical = pending(apiRoot + "/workflows/" + job.id);
  await page.locator("[data-workflow-basis] [data-open-workflow]").click();
  assert.equal((await historical).status(), 200);
  await page
    .locator("[data-workflow-basis]")
    .getByText("Historical workflow basis", { exact: true })
    .waitFor();
  assert.equal(await form.locator("[name=text]").inputValue(), staleText);
  assert.equal(await submit.isDisabled(), true);
  assert.equal(
    (await request(apiRoot + "/command")).findings.length,
    after.findings.length,
  );
  checked(
    engine +
      " actual stale_snapshot409 retains the draft and requires a fresh workflow",
    { file: await capture("historical-draft") },
  );
  await form.locator('[data-action="discard-task-finding"]').click();
  await form.waitFor({ state: "hidden" });
  const calculated = pending(apiRoot + "/calculations", "POST"),
    calculationLoaded = pending(apiRoot + "/entity-candidates");
  await page.locator("[data-run-calculation]").click();
  assert.equal((await (await calculated).json()).countedOnce, "110000.00");
  assert.equal((await calculationLoaded).status(), 200);
  await ready();
  const freshJob = await runWorkflow(),
    freshTask = freshJob.output.tasks.find((t) => t.evidenceIds.length);
  await openTask(freshJob, freshTask);

  const csv = await readFile(
      new URL("../fixtures/principal-register.csv", import.meta.url),
      "utf8",
    ),
    auxiliary = await request(tenantRoot + "/investigations", {
      title: "Synthetic " + engine + " bounded task citation inspection",
      question:
        "Which selected source subset supports this bounded human finding?",
      lenderId: "synthetic-fund",
      currency: "USD",
      asOf: "2026-11-01",
    }),
    auxiliaryRoot = tenantRoot + "/investigations/" + auxiliary.id,
    largeCsv =
      csv.split("\n")[0] +
      "\n" +
      Array.from(
        { length: 51 },
        (_, i) =>
          `bounded-row-${i},synthetic-elm,synthetic-fund,outstanding_principal,1000.00,1.000000,USD,2026-10-01,shared-synthetic-facility`,
      ).join("\n") +
      "\n";
  await request(auxiliaryRoot + "/documents", {
    name: "synthetic-bounded-citations.csv",
    mime: "text/csv",
    contentBase64: Buffer.from(largeCsv).toString("base64"),
  });

  // Forward an actual successful response after the user changes case; never fabricate API data.
  const raceEndpoint = apiRoot + "/workflows/" + freshJob.id + "/findings",
    raceText =
      "Synthetic " +
      engine +
      " delayed old-scope human finding must remain confined to its original investigation.";
  let release, received;
  const released = new Promise((resolve) => {
      release = resolve;
    }),
    arrived = new Promise((resolve) => {
      received = resolve;
    });
  const delayActualResponse = async (route) => {
    const response = await route.fetch();
    assert.equal(response.status(), 201);
    received();
    await released;
    await route.fulfill({ response });
  };
  await page.route(origin + raceEndpoint, delayActualResponse);
  try {
    await form.locator("[name=text]").fill(raceText);
    await submit.click();
    await arrived;
    await page.locator('[data-action="refresh"]').first().click();
    await ready();
    const switched = pending(auxiliaryRoot + "/command");
    await page.locator("[data-case-select]").selectOption(auxiliary.id);
    assert.equal((await switched).status(), 200);
    await ready();
    const finished = pending(raceEndpoint, "POST");
    release();
    assert.equal((await finished).status(), 201);
    assert.equal(new URL(page.url()).searchParams.get("inv"), auxiliary.id);
    assert.equal(await page.getByText(raceText, { exact: true }).count(), 0);
    assert.equal(await form.count(), 0);
    assert.equal(
      (await request(auxiliaryRoot + "/command")).findings.length,
      0,
    );
    assert.equal(
      (await request(apiRoot + "/command")).findings.some(
        (f) => f.text === raceText,
      ),
      true,
    );
  } finally {
    release();
    await page.unroute(origin + raceEndpoint, delayActualResponse);
  }
  checked(
    engine +
      " delayed real task-note response stays in the authorized original case after scope changes",
  );

  const largeJob = await runWorkflow(auxiliaryRoot),
    largeTask = largeJob.output.tasks.find((t) => t.recordIds.length === 51);
  assert.ok(largeTask);
  await openTask(largeJob, largeTask);
  await form
    .locator("[name=text]")
    .fill(
      "Synthetic " +
        engine +
        " partial source inspection covers only the explicitly selected row, not all task references.",
    );
  assert.match(
    await form.locator("[data-task-citation-summary]").innerText(),
    /0 of 51 task records/,
  );
  assert.equal(await form.locator("[name=recordIds]").count(), 0);
  assert.equal(await submit.isDisabled(), true);
  const selectedId = largeTask.recordIds[0];
  await page.locator('[data-select-record="' + selectedId + '"]').check();
  await form.locator('[data-action="task-finding-inspection"]').click();
  assert.match(
    await form.locator("[data-task-citation-summary]").innerText(),
    /1 of 51 task records.*Selected subset/,
  );
  assert.equal(await form.locator("[name=recordIds]:checked").count(), 1);
  assert.equal(await submit.isEnabled(), true);
  const partial = await record(auxiliaryRoot, largeJob);
  assert.equal(partial.provenance.coverage.complete, false);
  assert.equal(partial.provenance.coverage.citedRecordCount, 1);
  assert.equal(partial.provenance.coverage.taskRecordCount, 51);
  assert.equal(partial.provenance.calculation, null);
  assert.ok(
    (await request(auxiliaryRoot + "/command")).records.every(
      (r) => r.state === "unverified",
    ),
  );
  checked(
    engine +
      " 51-source task requires an explicit bounded subset and records honest partial coverage",
  );

  await page.goto(origin + "/app/command?tenant=" + tenantId + "&inv=" + invId);
  await ready();
  const final = await request(apiRoot + "/command"),
    latest = final.runs.at(-1),
    finalReport = await request(apiRoot + "/runs/" + latest.id + "/report");
  assert.equal(finalReport.currentInputMatches, true);
  assert.equal(finalReport.result.countedOnce, "110000.00");
  return {
    findingId: finding.id,
    jobId: job.id,
    partialFindingId: partial.id,
    auxiliaryInvestigationId: auxiliary.id,
  };
}
