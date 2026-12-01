/** Real Phase II browser actions over the harness's authenticated session and server. No mocks. */
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { sha256, calculateExposure } from "../src/domain.mjs";

export async function exercisePhase2({
  page,
  origin,
  tenantId,
  invId,
  apiRoot,
  checked,
  screenshot,
  engine,
}) {
  const mainRoot = apiRoot,
    tenantRoot = "/api/tenants/" + encodeURIComponent(tenantId),
    marker = "phase2-" + engine + "-finding",
    note =
      "Synthetic " +
      marker +
      ": inspected the quoted source and its reviewed counted-once position; no independent external verification is implied.";
  const pending = (path, method = "GET") => {
    const value = page.waitForResponse((response) => {
      const url = new URL(response.url());
      return (
        url.origin === origin &&
        url.pathname === path &&
        response.request().method() === method
      );
    });
    value.catch(() => {});
    return value;
  };
  async function ready() {
    await page.locator("#workspace-main h1").waitFor();
    await page.locator(".loading-block").waitFor({ state: "hidden" });
    await page.evaluate(() => document.fonts.ready);
  }
  async function visit(id = invId) {
    await page.goto(
      origin +
        "/app/command?tenant=" +
        encodeURIComponent(tenantId) +
        "&inv=" +
        encodeURIComponent(id),
    );
    await ready();
    assert.equal(new URL(page.url()).searchParams.get("inv"), id);
  }
  async function request(
    path,
    { method = "GET", body, status = method === "POST" ? 201 : 200 } = {},
  ) {
    const response =
      method === "POST"
        ? await page.request.post(origin + path, {
            headers: { Origin: origin },
            data: body,
          })
        : await page.request.get(origin + path);
    assert.equal(
      response.status(),
      status,
      method + " " + path + " returned " + response.status(),
    );
    return response.json();
  }
  // Inline forms rerender after load; unlike modal forms, they are not expected to disappear.
  async function submit(form, endpoint, scopeRoot) {
    const posted = pending(endpoint, "POST"),
      loaded = pending(scopeRoot + "/entity-candidates");
    await page.locator(form).locator("button[type=submit]").click();
    const response = await posted;
    assert.equal(
      response.status(),
      201,
      endpoint + " returned " + response.status(),
    );
    const value = await response.json();
    assert.equal((await loaded).status(), 200);
    await ready();
    return value;
  }
  async function openDisclosure(text) {
    const summary = page.locator("summary").filter({ hasText: text }).first();
    if (!(await summary.evaluate((element) => element.parentElement.open)))
      await summary.click();
  }
  const capture = async (name) => screenshot(page, engine + "-phase2-" + name);

  const original = await request(mainRoot + "/command"),
    run = original.runs.at(-1);
  assert.ok(
    run,
    "Phase II actions require the harness's actual reviewed calculation.",
  );
  const baseline = await request(mainRoot + "/runs/" + run.id + "/report");
  assert.equal(baseline.result.countedOnce, "110000.00");
  assert.equal(baseline.currentInputMatches, true);
  const source = original.records.find(
    (record) => record.sourceKey === "register-a",
  );
  assert.ok(source, "The synthetic source register must contain register-a.");

  await visit();
  await page.locator('[data-command-basis="included"]').click();
  assert.match(
    await page.locator("[data-selection-count]").innerText(),
    /3 records selected/,
  );
  assert.match(
    await page.locator("[data-command-source]").innerText(),
    /Saved calculation input/,
  );
  assert.ok(
    (await page.locator("[data-command-source] .source-preview").innerText())
      .length > 20,
  );
  await page.locator("[data-analysis-group]").selectOption("obligations");
  await page.locator("button.amount-link[data-command-group]").first().click();
  assert.match(
    await page.locator("[data-command-source]").innerText(),
    /Actual source passage/,
  );
  assert.equal(
    await page.locator('[data-command-basis="included"]').innerText(),
    "USD 110,000.00",
  );
  checked(
    engine +
      " command amounts reveal actual calculation dependencies and source panel",
    { file: await capture("financial-source") },
  );

  await page.locator('[data-action="clear-inspection"]').click();
  await page
    .locator('[data-command-record="' + source.id + '"]')
    .first()
    .click();
  assert.equal(
    (
      await page.locator("[data-command-source] .source-preview").innerText()
    ).trim(),
    source.evidence.text.trim(),
  );
  await page.locator('[data-action="cite-focused"]').click();
  await page
    .locator("[data-finding-form] [name=kind]")
    .selectOption("observation");
  await page.locator("[data-finding-form] [name=text]").fill(note);
  const finding = await submit(
    "[data-finding-form]",
    mainRoot + "/findings",
    mainRoot,
  );
  assert.equal(finding.basis, "human-authored");
  assert.equal(finding.independentlyVerified, false);
  assert.deepEqual(finding.recordIds, [source.id]);
  assert.ok(finding.passageIds.includes(source.evidence.id));
  await page
    .locator(".finding-list")
    .getByText(note, { exact: true })
    .waitFor();
  await page.reload();
  await ready();
  const found = (await request(mainRoot + "/command")).findings.find(
    (item) => item.id === finding.id,
  );
  assert.equal(found.text, note);
  assert.deepEqual(found.recordIds, [source.id]);
  checked(
    engine + " cited analyst finding persists after actual browser reload",
    { findingId: finding.id },
  );

  await page
    .locator('[data-command-record="' + source.id + '"]')
    .first()
    .click();
  await page.locator('[data-select-record="' + source.id + '"]').check();
  await page.locator("[data-command-query]").fill(source.sourceKey);
  await page.locator('[data-action="save-view"]').click();
  await page
    .locator("[data-saved-state-form] [name=name]")
    .fill(engine + " cited source inspection");
  const saved = await submit(
    "[data-saved-state-form]",
    mainRoot + "/saved-states",
    mainRoot,
  );
  assert.deepEqual(saved.state.recordIds, [source.id]);
  assert.equal(saved.state.query, source.sourceKey);
  await page.locator('[data-action="clear-inspection"]').click();
  assert.match(
    await page.locator("[data-selection-count]").innerText(),
    /^0 records selected/,
  );
  await page.locator("[data-saved-view-select]").selectOption(saved.id);
  assert.equal(
    await page.locator("[data-command-query]").inputValue(),
    source.sourceKey,
  );
  assert.equal(
    await page.locator('[data-select-record="' + source.id + '"]').isChecked(),
    true,
  );
  assert.match(
    await page.locator("[data-selection-count]").innerText(),
    /^1 records selected/,
  );
  assert.equal(
    (await request(mainRoot + "/command")).savedStates.some(
      (item) => item.id === saved.id,
    ),
    true,
  );
  checked(
    engine +
      " personal inspection view restores its real saved filter and cited selection",
    { file: await capture("saved-cited-view") },
  );

  await page.locator('[data-action="global-search"]').click();
  await page.locator("[data-global-search-form] [name=query]").fill(marker);
  const searched = pending(tenantRoot + "/search");
  await page.locator("[data-global-search-form] button[type=submit]").click();
  const searchedResponse = await searched;
  assert.equal(searchedResponse.status(), 200);
  const results = await searchedResponse.json();
  assert.ok(
    results.matches.some(
      (match) =>
        match.kind === "finding" &&
        match.investigationId === invId &&
        match.id === finding.id,
    ),
  );
  const searchResult = page
    .locator(
      '[data-global-search-results] [data-search-investigation="' +
        invId +
        '"][data-search-kind="finding"]',
    )
    .first();
  await searchResult.waitFor();
  checked(
    engine + " global search returns the actual authorized persisted finding",
    { file: await capture("authorized-search") },
  );
  await searchResult.click();
  await ready();
  assert.equal(new URL(page.url()).pathname, "/app/command");
  assert.equal(new URL(page.url()).searchParams.get("inv"), invId);
  await page
    .locator(".finding-list")
    .getByText(note, { exact: true })
    .waitFor();

  await openDisclosure("Analyst workflows");
  await page.locator("[data-workflow-form] [name=role]").selectOption("risk");
  const job = await submit(
    "[data-workflow-form]",
    mainRoot + "/workflows",
    mainRoot,
  );
  assert.equal(job.status, "completed");
  assert.equal(job.execution.kind, "deterministic");
  assert.equal(job.execution.providerConnected, false);
  assert.equal(job.execution.externalRequests, 0);
  assert.equal(job.humanReviewRequired, true);
  assert.ok(
    job.evidenceReferences.some(
      (reference) => reference.id === source.evidence.id,
    ),
  );
  assert.ok(job.output.tasks.length > 0);
  await page.locator(".workflow-output").waitFor();
  const storedJob = await request(mainRoot + "/workflows/" + job.id);
  assert.equal(storedJob.outputHash, job.outputHash);
  assert.equal(sha256(storedJob.output), storedJob.outputHash);
  checked(
    engine +
      " governed deterministic workflow executes and persists its actual cited output",
    { jobId: job.id, file: await capture("workflow-output") },
  );

  await openDisclosure("Hypothetical principal scenario");
  await page
    .locator("[data-scenario-form] [name=obligationId]")
    .selectOption("obligation-1");
  await page
    .locator("[data-scenario-form] [name=balanceMultiplier]")
    .fill("0.900000");
  await page
    .locator("[data-scenario-form] [name=reason]")
    .fill(
      "Synthetic " +
        engine +
        " hypothetical ten-percent principal reduction; not an observed balance or a loss prediction.",
    );
  const scenario = await submit(
    "[data-scenario-form]",
    mainRoot + "/runs/" + run.id + "/scenarios",
    mainRoot,
  );
  assert.equal(scenario.observed.countedOnce, "110000.00");
  assert.equal(scenario.assumed.countedOnce, "104000.00");
  assert.equal(scenario.delta.countedOnce, "-6000.00");
  assert.equal(scenario.assumption.observed, false);
  assert.equal(scenario.assumed.observed, false);
  await page
    .locator(".scenario-output")
    .getByText("USD 104,000.00", { exact: true })
    .waitFor();
  assert.equal(
    await page.locator('[data-command-basis="included"]').innerText(),
    "USD 110,000.00",
  );
  const unchanged = await request(mainRoot + "/runs/" + run.id + "/report");
  assert.equal(unchanged.result.resultHash, baseline.result.resultHash);
  assert.equal(unchanged.currentInputMatches, true);
  assert.deepEqual(unchanged.input, baseline.input);
  await page.reload();
  await ready();
  await openDisclosure("Hypothetical principal scenario");
  const scenarioOpened = pending(mainRoot + "/scenarios/" + scenario.id);
  await page.locator('[data-open-scenario="' + scenario.id + '"]').click();
  const persistedScenario = await (await scenarioOpened).json();
  assert.equal(persistedScenario.reproduced, true);
  await page
    .locator(".scenario-output")
    .getByText("USD 104,000.00", { exact: true })
    .waitFor();
  checked(
    engine +
      " saved principal scenario reopens at104000 while observed110000 remains unchanged",
    { scenarioId: scenario.id, file: await capture("separate-hypothetical") },
  );

  // Reporting-date history and Nexus relationships load on request from the same run.
  const historyLoaded = pending(mainRoot + "/runs/" + run.id + "/history");
  await page.locator("[data-load-timeline]").click();
  const history = await (await historyLoaded).json();
  assert.equal(history.finalMatchesRun, true);
  const timelineRows = page.locator(".timeline-table tbody tr");
  await timelineRows.first().waitFor();
  assert.equal(await timelineRows.count(), history.points.length);
  const lastPoint = history.points.at(-1);
  assert.equal(lastPoint.countedOnce, "110000.00");
  assert.equal(
    (await timelineRows.last().locator("td").nth(1).innerText()).trim(),
    "USD 110,000.00",
  );
  const nexusLoaded = pending(mainRoot + "/runs/" + run.id + "/nexus");
  await page.locator("[data-load-nexus]").click();
  const nexus = await (await nexusLoaded).json();
  assert.equal(nexus.reconciles, true);
  const obligationCount = nexus.graph.nodes.filter((n) => n.kind === "economic-obligation").length;
  assert.ok(obligationCount > 0);
  await page.locator(".nexus-obligation").first().waitFor();
  assert.equal(await page.locator(".nexus-obligation").count(), obligationCount);
  const nexusAllFile = await capture("nexus-all-dates");
  // Every reviewed representation link opens its source record in the inspector.
  const representation = page.locator(".nexus-representations [data-command-record]").first();
  const representedId = await representation.getAttribute("data-command-record");
  await representation.click();
  await page.locator('.command-record-table tr.source-active [data-command-record="' + representedId + '"]').first().waitFor({ state: "attached" });
  // The day before the earliest effective date, nothing is in force, and the UI says so.
  const earliest = [...history.points.map((p) => p.asOf)].sort()[0];
  const dayBefore = new Date(Date.parse(earliest + "T00:00:00Z") - 86400000).toISOString().slice(0, 10);
  await page.locator("[data-nexus-asof]").fill(dayBefore);
  const nexusBefore = pending(mainRoot + "/runs/" + run.id + "/nexus");
  await page.locator(".nexus-asof [data-load-nexus]").first().click();
  const emptyView = await (await nexusBefore).json();
  assert.equal(emptyView.graph.asOf, dayBefore);
  assert.equal(emptyView.graph.nodes.filter((n) => n.kind === "economic-obligation").length, 0);
  await page.getByText("No reviewed obligation is in force on this date.", { exact: true }).waitFor();
  checked(
    engine +
      " reporting-date history and Nexus relationships render the stored run, link to sources and rebuild as of a date",
    { points: history.points.length, obligations: obligationCount, files: [nexusAllFile, await capture("history-and-nexus")] },
  );

  const downloaded = page.waitForEvent("download"),
    bundled = pending(mainRoot + "/bundles", "POST"),
    bundleLoaded = pending(mainRoot + "/entity-candidates");
  await page.locator('[data-action="create-bundle"]').click();
  const bundleResponse = await bundled;
  assert.equal(bundleResponse.status(), 201);
  const createdBundle = await bundleResponse.json(),
    download = await downloaded,
    downloadedPath = await download.path();
  assert.ok(downloadedPath);
  const bundle = JSON.parse(await readFile(downloadedPath, "utf8"));
  assert.equal(bundle.id, createdBundle.id);
  assert.equal(bundle.format, "atlas.investigation-bundle/1");
  assert.equal(bundle.verified, true);
  assert.equal(bundle.reproduced, true);
  assert.equal(bundle.currentInputMatches, true);
  assert.equal(bundle.core.result.countedOnce, "110000.00");
  assert.equal(bundle.core.result.resultHash, baseline.result.resultHash);
  assert.equal(bundle.analysis.totals.countedOnce, "110000.00");
  assert.ok(
    bundle.findings.some(
      (item) =>
        item.id === finding.id && item.passageIds.includes(source.evidence.id),
    ),
  );
  const {
    id,
    actorId,
    createdAt,
    hash,
    verified,
    reproduced,
    currentInputMatches,
    findingEvidenceVerified,
    ...bundleBody
  } = bundle;
  assert.equal(sha256(bundleBody), hash);
  assert.equal(
    calculateExposure(bundle.core.input.scope, bundle.core.input.records)
      .resultHash,
    baseline.result.resultHash,
  );
  assert.equal((await bundleLoaded).status(), 200);
  await ready();
  checked(
    engine +
      " real investigation bundle download preserves cited findings and reproducible hashes",
    { bundleId: bundle.id },
  );

  // Separate unreviewed auxiliary data exercises comparisons and identity ambiguity without staling the main run.
  const csv = (
      await readFile(
        new URL("../fixtures/principal-register.csv", import.meta.url),
        "utf8",
      )
    ).replaceAll("synthetic-pine", "SYNTHETIC-ELM"),
    auxiliary = await request(tenantRoot + "/investigations", {
      method: "POST",
      body: {
        title: "Synthetic " + engine + " version and identity inspection",
        question:
          "Which exact source passages changed, and do case-only identifiers establish a common identity?",
        lenderId: "synthetic-fund",
        currency: "USD",
        asOf: "2026-11-01",
      },
    }),
    auxRoot = tenantRoot + "/investigations/" + auxiliary.id,
    before = await request(auxRoot + "/documents", {
      method: "POST",
      body: {
        name: "synthetic-" + engine + "-version-register.csv",
        mime: "text/csv",
        contentBase64: Buffer.from(csv).toString("base64"),
      },
    }),
    after = await request(auxRoot + "/documents", {
      method: "POST",
      body: {
        name: "synthetic-" + engine + "-version-register.csv",
        mime: "text/csv",
        documentId: before.documentId,
        contentBase64: Buffer.from(
          csv.replaceAll("120000.00", "122000.00"),
        ).toString("base64"),
      },
    });
  await visit(auxiliary.id);
  await openDisclosure("Compare document versions");
  await page
    .locator("[data-compare-form] [name=before]")
    .selectOption(before.versionId);
  await page
    .locator("[data-compare-form] [name=after]")
    .selectOption(after.versionId);
  const compared = pending(
    auxRoot + "/documents/" + before.documentId + "/compare",
  );
  await page.locator("[data-compare-form] button[type=submit]").click();
  const comparisonResponse = await compared;
  assert.equal(comparisonResponse.status(), 200);
  const comparison = await comparisonResponse.json();
  assert.equal(comparison.summary.changed, 2);
  assert.equal(comparison.summary.unchanged, 2);
  await page.locator(".comparison-output").waitFor();
  const firstChange = page.locator(".comparison-change").first();
  assert.match(await firstChange.innerText(), /120000\.00/);
  assert.match(await firstChange.innerText(), /122000\.00/);
  const inspected = pending(
    auxRoot +
      "/passages/" +
      comparison.changes.find((change) => change.kind === "changed").after.id,
  );
  await firstChange.getByText("Inspect after source", { exact: true }).click();
  assert.equal((await inspected).status(), 200);
  await page
    .locator("[data-command-source] .source-preview")
    .filter({ hasText: "122000.00" })
    .waitFor();
  checked(
    engine +
      " actual version comparison finds changed rows and opens the exact after-source passage",
    { file: await capture("version-comparison") },
  );

  const entityBefore = await request(auxRoot + "/command"),
    candidates = await request(auxRoot + "/entity-candidates");
  assert.equal(candidates.candidates.length, 1);
  assert.equal(candidates.automaticMerges, false);
  await openDisclosure("Source-identity review");
  await page
    .locator("[data-entity-resolution-form] [name=decision]")
    .selectOption("unresolved");
  await page
    .locator("[data-entity-resolution-form] [name=reason]")
    .fill(
      "Synthetic " +
        engine +
        " inspection: ASCII case similarity does not establish verified common legal identity; retain unresolved source identifiers.",
    );
  const relation = await submit(
      "[data-entity-resolution-form]",
      auxRoot + "/entity-resolutions",
      auxRoot,
    ),
    entityAfter = await request(auxRoot + "/command");
  assert.equal(relation.automaticMerge, false);
  assert.equal(relation.changesFinancialIdentity, false);
  assert.equal(relation.decision, "unresolved");
  assert.equal(entityAfter.entities.length, entityBefore.entities.length);
  assert.equal(entityAfter.obligations.length, 0);
  assert.equal(entityAfter.positions.length, 0);
  assert.deepEqual(
    entityAfter.records.map((record) => [
      record.id,
      record.obligationId,
      record.positionId,
      record.state,
    ]),
    entityBefore.records.map((record) => [
      record.id,
      record.obligationId,
      record.positionId,
      record.state,
    ]),
  );
  assert.ok(
    entityAfter.entityResolutions.some((item) => item.id === relation.id),
  );
  await openDisclosure("Source-identity review");
  checked(
    engine +
      " case-only entity candidate stores a human unresolved decision without any identity merge",
    { file: await capture("entity-ambiguity") },
  );

  await visit();
  const final = await request(mainRoot + "/runs/" + run.id + "/report");
  assert.equal(final.currentInputMatches, true);
  assert.equal(final.result.resultHash, baseline.result.resultHash);
  assert.equal(final.result.countedOnce, "110000.00");
  return {
    findingId: finding.id,
    savedStateId: saved.id,
    workflowId: job.id,
    scenarioId: scenario.id,
    bundleId: bundle.id,
    auxiliaryInvestigationId: auxiliary.id,
  };
}
