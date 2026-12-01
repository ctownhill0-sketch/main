/** Independent real-HTTP access and review boundaries. Synthetic, freshly provisioned
 * Better Auth accounts and private SQLite files only; no mocked service context. */
import test, { after } from "node:test";
import assert from "node:assert/strict";
import { createHash, randomBytes, randomUUID } from "node:crypto";
import { mkdir, readFile, writeFile } from "node:fs/promises";
import { fileURLToPath } from "node:url";
import path from "node:path";
import { createAtlasServer } from "../src/server.mjs";
import { localClient } from "../src/client.mjs";

const atlasRoot = fileURLToPath(new URL("../", import.meta.url));
const artifactRoot = fileURLToPath(
  new URL(
    "../../artifacts/engineering-takeover-20261125/product-access/",
    import.meta.url,
  ),
);
const startedAt = new Date().toISOString();
const sourceFiles = [
  "src/server.mjs",
  "src/auth.mjs",
  "src/store.mjs",
  "src/service.mjs",
  "src/domain.mjs",
  "src/ingest.mjs",
];
const sourceHashes = async () =>
  Object.fromEntries(
    await Promise.all(
      sourceFiles.map(async (file) => [
        file,
        createHash("sha256")
          .update(await readFile(path.join(atlasRoot, file)))
          .digest("hex"),
      ]),
    ),
  );
const evidence = {
  startedAt,
  syntheticOnly: true,
  transport: "real loopback HTTP",
  authentication: "Better Auth provider sessions",
  environment: {
    node: process.version,
    platform: process.platform,
    arch: process.arch,
  },
  sourceHashesBefore: await sourceHashes(),
  registeredTests: [],
  tests: [],
};
const artifactName =
  "access-" + startedAt.replace(/[:.]/g, "-") + "-" + randomUUID() + ".json";
const header =
  "source_key,borrower_id,lender_id,amount_kind,amount,share,currency,effective_date,obligation_hint\n";
const sourceRow = ({
  key = "synthetic-register",
  amount = "100000.00",
  date = "2026-10-01",
  borrower = "synthetic-elm",
  share = "1.000000",
} = {}) =>
  [
    key,
    borrower,
    "synthetic-fund",
    "outstanding_principal",
    amount,
    share,
    "USD",
    date,
    "synthetic-facility",
  ].join(",") + "\n";
const csv = (options) => header + sourceRow(options);
const definition = {
  title: "Synthetic independent access investigation",
  lenderId: "synthetic-fund",
  currency: "USD",
  asOf: "2026-11-01",
};

after(async () => {
  await mkdir(artifactRoot, { recursive: true });
  const sourceHashesAfter = await sourceHashes();
  await writeFile(
    path.join(artifactRoot, artifactName),
    JSON.stringify(
      {
        ...evidence,
        sourceHashesAfter,
        sourceStable:
          JSON.stringify(evidence.sourceHashesBefore) ===
          JSON.stringify(sourceHashesAfter),
        finishedAt: new Date().toISOString(),
        planned: evidence.registeredTests.length,
        executed: evidence.tests.length,
        complete: evidence.tests.length === evidence.registeredTests.length,
        passed: evidence.tests.filter((t) => t.passed).length,
        failed: evidence.tests.filter((t) => !t.passed).length,
      },
      null,
      2,
    ) + "\n",
  );
});

function check(name, run) {
  evidence.registeredTests.push(name);
  test(name, { timeout: 60000 }, async () => {
    const directory = path.join(
      atlasRoot,
      ".local",
      "test-access-" + randomUUID(),
    );
    let app = await createAtlasServer({ directory, port: 0 });
    const item = {
      name,
      directory: path.relative(atlasRoot, directory),
      passed: false,
    };
    evidence.tests.push(item);
    const control = {
      get app() {
        return app;
      },
      async restart() {
        await app.close();
        app = null;
        app = await createAtlasServer({ directory, port: 0 });
        return app;
      },
    };
    try {
      await run(control);
      item.passed = true;
    } catch (error) {
      item.error = { name: error.name, message: error.message };
      throw error;
    } finally {
      if (app) await app.close();
    }
  });
}

async function actor(app, { tenantId, role = "analyst" } = {}) {
  const email = "synthetic-access-" + randomUUID() + "@example.test";
  const password = randomBytes(30).toString("base64url");
  const identity = await app.identity.provision(app.domain, {
    email,
    password,
    name: "Synthetic access test actor",
    role,
    ...(tenantId
      ? { tenantId }
      : { tenantName: "Synthetic independent access tenant" }),
  });
  const client = localClient(app.origin);
  const signedIn = await client.signIn(email, password);
  assert.equal(signedIn.value.authenticated, true);
  assert.ok(client.cookie, "A real provider cookie must be issued.");
  return { ...identity, email, password, client };
}
const collection = (user) =>
  "/api/tenants/" + user.tenantId + "/investigations";
async function investigation(user) {
  const result = await user.client.call(collection(user), {
    method: "POST",
    body: definition,
    expected: 201,
  });
  return {
    id: result.value.id,
    path: collection(user) + "/" + result.value.id,
  };
}
async function upload(user, inv, options = {}) {
  const { documentId, restricted = true, ...row } = options;
  return (
    await user.client.call(inv.path + "/documents", {
      method: "POST",
      expected: 201,
      body: {
        name: "synthetic-register.csv",
        mime: "text/csv",
        contentBase64: Buffer.from(csv(row)).toString("base64"),
        restricted,
        ...(documentId ? { documentId } : {}),
      },
    })
  ).value;
}
async function grant(user, inv, recipient, documentId, expected = 200) {
  return user.client.call(inv.path + "/grants", {
    method: "POST",
    expected,
    body: { userId: recipient.userId, ...(documentId ? { documentId } : {}) },
  });
}
async function review(user, inv, recordId, overrides = {}, expected = 200) {
  return user.client.call(inv.path + "/records/" + recordId + "/review", {
    method: "POST",
    expected,
    body: {
      expectedRevision: 0,
      decision: "accept",
      reason:
        "Independently reviewed against this explicitly synthetic source.",
      obligationId: "synthetic-obligation",
      positionId: "synthetic-position",
      ...overrides,
    },
  });
}
async function calculate(user, inv, body = {}, expected = 201) {
  return user.client.call(inv.path + "/calculations", {
    method: "POST",
    expected,
    body,
  });
}
async function reviewedCase(user) {
  const inv = await investigation(user);
  const imported = await upload(user, inv);
  await review(user, inv, imported.recordIds[0]);
  const run = (await calculate(user, inv)).value;
  assert.equal(run.countedOnce, "100000.00");
  return { inv, imported, run };
}
const count = (app, table) =>
  app.domain.prepare("SELECT COUNT(*) n FROM " + table).get().n;

check(
  "independent HTTP access: sessionless requests are 401 and another tenant is concealed with 404",
  async ({ app }) => {
    const anonymous = localClient(app.origin);
    await anonymous.call("/api/tenants", { expected: 401 });
    const a = await actor(app);
    const b = await actor(app, { role: "owner" });
    const inv = await investigation(a);
    await anonymous.call(inv.path, { expected: 401 });
    await anonymous.call(collection(a), {
      method: "POST",
      body: definition,
      expected: 401,
    });
    await b.client.call(collection(a), { expected: 404 });
    await b.client.call(inv.path, { expected: 404 });
    await b.client.call(collection(b) + "/" + inv.id, { expected: 404 });
    await b.client.call(collection(a), {
      method: "POST",
      body: definition,
      expected: 404,
    });
    assert.deepEqual(
      (await b.client.call(collection(b))).value.investigations,
      [],
    );
    assert.equal(
      count(app, "investigations"),
      1,
      "Rejected mutations must not create records.",
    );
  },
);

check(
  "independent HTTP access: an investigation grant does not expose restricted evidence, calculations or exports",
  async ({ app }) => {
    const creator = await actor(app);
    const reviewer = await actor(app, {
      tenantId: creator.tenantId,
      role: "reviewer",
    });
    const { inv, imported, run } = await reviewedCase(creator);
    await reviewer.client.call(inv.path, { expected: 404 });
    await grant(creator, inv, reviewer);
    assert.equal(
      (await reviewer.client.call(collection(reviewer))).value.investigations[0]
        .id,
      inv.id,
    );
    await reviewer.client.call(inv.path, { expected: 404 });
    await reviewer.client.call(
      inv.path + "/passages/" + imported.passages[0].id,
      { expected: 404 },
    );
    for (const kind of ["report", "replay"])
      await reviewer.client.call(inv.path + "/runs/" + run.id + "/" + kind, {
        expected: 404,
      });
    await calculate(reviewer, inv, {}, 404);
    await review(
      reviewer,
      inv,
      imported.recordIds[0],
      { expectedRevision: 1 },
      404,
    );
    assert.equal(count(app, "reviews"), 1);
    assert.equal(count(app, "runs"), 1);
    await grant(creator, inv, reviewer, imported.documentId);
    const snapshot = (await reviewer.client.call(inv.path)).value;
    assert.equal(snapshot.records[0].amount, "100000.00");
    assert.equal(
      (
        await reviewer.client.call(
          inv.path + "/passages/" + imported.passages[0].id,
        )
      ).value.text,
      imported.passages[0].text,
    );
    assert.equal(
      (await reviewer.client.call(inv.path + "/runs/" + run.id + "/report"))
        .value.reproduced,
      true,
    );
    assert.equal(
      (await reviewer.client.call(inv.path + "/runs/" + run.id + "/replay"))
        .value.result.countedOnce,
      "100000.00",
    );
    await review(reviewer, inv, imported.recordIds[0], { expectedRevision: 1 });
    assert.equal(
      (await calculate(reviewer, inv)).value.countedOnce,
      "100000.00",
    );
  },
);

check(
  "independent HTTP access: granted viewers can read but every supported write remains forbidden",
  async ({ app }) => {
    const creator = await actor(app);
    const viewer = await actor(app, {
      tenantId: creator.tenantId,
      role: "viewer",
    });
    const { inv, imported, run } = await reviewedCase(creator);
    await grant(creator, inv, viewer, imported.documentId);
    assert.equal((await viewer.client.call(inv.path)).value.records.length, 1);
    assert.equal(
      (await viewer.client.call(inv.path + "/runs/" + run.id + "/report")).value
        .reproduced,
      true,
    );
    const before = Object.fromEntries(
      [
        "investigations",
        "versions",
        "records",
        "reviews",
        "runs",
        "investigation_grants",
      ].map((table) => [table, count(app, table)]),
    );
    await viewer.client.call(collection(viewer), {
      method: "POST",
      body: definition,
      expected: 403,
    });
    await viewer.client.call(inv.path + "/documents", {
      method: "POST",
      body: {
        name: "synthetic-register.csv",
        mime: "text/csv",
        contentBase64: Buffer.from(csv()).toString("base64"),
      },
      expected: 403,
    });
    const record = (await viewer.client.call(inv.path)).value.records[0];
    await viewer.client.call(inv.path + "/claims", {
      method: "POST",
      body: {
        passageId: imported.passages[0].id,
        quote: imported.passages[0].text,
        fact: record.originalFact,
      },
      expected: 403,
    });
    await review(viewer, inv, record.id, { expectedRevision: 1 }, 403);
    await calculate(viewer, inv, {}, 403);
    await grant(viewer, inv, creator, imported.documentId, 403);
    for (const [table, n] of Object.entries(before))
      assert.equal(
        count(app, table),
        n,
        table + " must be unchanged by forbidden viewer writes.",
      );
  },
);

check(
  "independent HTTP access: only an analyst creator can share their own case and foreign-user grants roll back",
  async ({ app }) => {
    const creator = await actor(app);
    const peer = await actor(app, { tenantId: creator.tenantId });
    const reviewer = await actor(app, {
      tenantId: creator.tenantId,
      role: "reviewer",
    });
    const foreign = await actor(app);
    const { inv, imported } = await reviewedCase(creator);
    await grant(creator, inv, peer, imported.documentId);
    assert.equal((await peer.client.call(inv.path)).value.records.length, 1);
    await grant(peer, inv, reviewer, imported.documentId, 403);
    assert.equal(count(app, "investigation_grants"), 1);
    assert.equal(count(app, "document_grants"), 1);
    await grant(creator, inv, foreign, imported.documentId, 404);
    assert.equal(
      count(app, "investigation_grants"),
      1,
      "A failed foreign-user grant must not create an investigation grant.",
    );
    assert.equal(count(app, "document_grants"), 1);
    await grant(creator, inv, reviewer, imported.documentId);
    assert.equal(
      (await reviewer.client.call(inv.path)).value.records.length,
      1,
    );
    await grant(reviewer, inv, peer, imported.documentId, 403);
  },
);

check(
  "independent HTTP access: membership revocation and role downgrade apply to already authenticated sessions",
  async ({ app }) => {
    const creator = await actor(app);
    const reviewer = await actor(app, {
      tenantId: creator.tenantId,
      role: "reviewer",
    });
    const { inv, imported, run } = await reviewedCase(creator);
    await grant(creator, inv, reviewer, imported.documentId);
    const providerCookie = reviewer.client.cookie;
    app.domain
      .prepare("UPDATE memberships SET role=? WHERE tenant_id=? AND user_id=?")
      .run("viewer", reviewer.tenantId, reviewer.userId);
    await reviewer.client.call(inv.path);
    await calculate(reviewer, inv, {}, 403);
    await review(
      reviewer,
      inv,
      imported.recordIds[0],
      { expectedRevision: 1 },
      403,
    );
    app.domain
      .prepare(
        "UPDATE memberships SET active=0 WHERE tenant_id=? AND user_id=?",
      )
      .run(reviewer.tenantId, reviewer.userId);
    assert.deepEqual(
      (await reviewer.client.call("/api/tenants")).value.tenants,
      [],
    );
    await reviewer.client.call(collection(reviewer), { expected: 404 });
    await reviewer.client.call(inv.path, { expected: 404 });
    await reviewer.client.call(
      inv.path + "/passages/" + imported.passages[0].id,
      { expected: 404 },
    );
    await reviewer.client.call(inv.path + "/runs/" + run.id + "/report", {
      expected: 404,
    });
    await calculate(reviewer, inv, {}, 404);
    assert.equal(
      reviewer.client.cookie,
      providerCookie,
      "The negative checks must use the same previously valid session.",
    );
    assert.equal((await creator.client.call(inv.path)).value.records.length, 1);
  },
);

check(
  "independent HTTP access: document grants cannot cross investigations and document revocation blocks an existing session",
  async ({ app }) => {
    const creator = await actor(app);
    const reviewer = await actor(app, {
      tenantId: creator.tenantId,
      role: "reviewer",
    });
    const first = await reviewedCase(creator);
    const second = await reviewedCase(creator);
    await grant(creator, first.inv, reviewer, second.imported.documentId, 404);
    assert.equal(
      count(app, "investigation_grants"),
      0,
      "A wrong-investigation document must roll back the preceding case grant.",
    );
    assert.equal(count(app, "document_grants"), 0);
    await grant(creator, first.inv, reviewer, first.imported.documentId);
    await reviewer.client.call(first.inv.path);
    await reviewer.client.call(
      first.inv.path + "/passages/" + second.imported.passages[0].id,
      { expected: 404 },
    );
    await reviewer.client.call(
      first.inv.path + "/runs/" + second.run.id + "/report",
      { expected: 404 },
    );
    const sameSession = reviewer.client.cookie;
    app.domain
      .prepare("DELETE FROM document_grants WHERE document_id=? AND user_id=?")
      .run(first.imported.documentId, reviewer.userId);
    assert.equal(
      (await reviewer.client.call(collection(reviewer))).value.investigations
        .length,
      1,
    );
    await reviewer.client.call(first.inv.path, { expected: 404 });
    await reviewer.client.call(
      first.inv.path + "/passages/" + first.imported.passages[0].id,
      { expected: 404 },
    );
    for (const kind of ["report", "replay"])
      await reviewer.client.call(
        first.inv.path + "/runs/" + first.run.id + "/" + kind,
        { expected: 404 },
      );
    await calculate(reviewer, first.inv, {}, 404);
    assert.equal(reviewer.client.cookie, sameSession);
  },
);

check(
  "independent HTTP calculations: caller-supplied records, scope, totals and nonobject payloads are rejected",
  async ({ app }) => {
    const creator = await actor(app);
    const { inv, run } = await reviewedCase(creator);
    for (const body of [
      { records: [] },
      { scope: { ...definition, authorizedDocumentIds: ["forged-document"] } },
      { countedOnce: "999999999.00" },
      { input: { records: [] } },
      [],
      true,
      42,
      false,
      null,
      "forged",
    ]) {
      const result = await calculate(creator, inv, body, 422);
      assert.equal(result.value.error, "invalid_payload");
    }
    assert.equal(
      count(app, "runs"),
      1,
      "Rejected caller payloads must not create a run.",
    );
    const report = (
      await creator.client.call(inv.path + "/runs/" + run.id + "/report")
    ).value;
    assert.equal(report.result.countedOnce, "100000.00");
    assert.equal(report.reproduced, true);
  },
);

check(
  "independent HTTP review: stale revisions return 409 and successful decisions append rather than replace history",
  async ({ app }) => {
    const creator = await actor(app);
    const inv = await investigation(creator);
    const imported = await upload(creator, inv);
    const id = imported.recordIds[0];
    await review(creator, inv, id, { decision: "reject" });
    await review(creator, inv, id, {}, 409);
    let snapshot = (await creator.client.call(inv.path)).value;
    assert.equal(snapshot.records[0].revision, 1);
    assert.deepEqual(
      snapshot.records[0].reviewHistory.map((h) => h.decision.decision),
      ["reject"],
    );
    assert.equal(
      snapshot.obligations.length,
      0,
      "The stale acceptance transaction must not create classification identities.",
    );
    await review(creator, inv, id, { expectedRevision: 1 });
    await review(creator, inv, id, {
      expectedRevision: 2,
      decision: "conflicting",
    });
    const conflict = await calculate(creator, inv, {}, 422);
    assert.equal(conflict.value.error, "unresolved_classification");
    await review(creator, inv, id, { expectedRevision: 3 });
    snapshot = (await creator.client.call(inv.path)).value;
    const history = snapshot.records[0].reviewHistory;
    assert.deepEqual(
      history.map((h) => h.revision),
      [1, 2, 3, 4],
    );
    assert.deepEqual(
      history.map((h) => h.decision.decision),
      ["reject", "accept", "conflicting", "accept"],
    );
    assert.ok(history.every((h) => h.actor_id === creator.userId));
    const run = (await calculate(creator, inv)).value;
    const report = (
      await creator.client.call(inv.path + "/runs/" + run.id + "/report")
    ).value;
    assert.equal(report.input.records[0].reviewHistory.length, 4);
    assert.equal(report.result.countedOnce, "100000.00");
  },
);

check(
  "independent HTTP source correction: unsupported numeric/date bases are rejected and a sourced correction preserves history",
  async ({ app }) => {
    const creator = await actor(app);
    const { inv, imported, run } = await reviewedCase(creator);
    const amendment = await upload(creator, inv, {
      documentId: imported.documentId,
      key: "synthetic-correction-basis",
      amount: "90000.00",
      date: "2026-10-15",
    });
    assert.equal(amendment.version, 2);
    const correction = {
      amount: "90000.00",
      effectiveDate: "2026-10-15",
      passageId: amendment.passages[0].id,
      quote: amendment.passages[0].text,
    };
    const otherInvestigation = await investigation(creator);
    const foreignBasis = await upload(creator, otherInvestigation, {
      key: "synthetic-foreign-basis",
      amount: "90000.00",
      date: "2026-10-15",
    });
    await review(
      creator,
      inv,
      imported.recordIds[0],
      {
        expectedRevision: 1,
        correction: {
          ...correction,
          passageId: foreignBasis.passages[0].id,
          quote: foreignBasis.passages[0].text,
        },
      },
      404,
    );
    const numeric = await review(
      creator,
      inv,
      imported.recordIds[0],
      {
        expectedRevision: 1,
        correction: { ...correction, amount: "80000.00" },
      },
      422,
    );
    assert.equal(numeric.value.error, "invalid_quote");
    const date = await review(
      creator,
      inv,
      imported.recordIds[0],
      {
        expectedRevision: 1,
        correction: { ...correction, effectiveDate: "2026-09-01" },
      },
      422,
    );
    assert.equal(date.value.error, "invalid_quote");
    assert.equal(
      count(app, "reviews"),
      1,
      "Rejected corrections must not append decisions.",
    );
    await review(creator, inv, imported.recordIds[0], {
      expectedRevision: 1,
      correction,
    });
    await review(creator, inv, amendment.recordIds[0], {
      decision: "reject",
      reason:
        "Synthetic amendment passage is represented through the explicit sourced correction.",
    });
    const snapshot = (await creator.client.call(inv.path)).value;
    const corrected = snapshot.records.find(
      (r) => r.id === imported.recordIds[0],
    );
    assert.equal(corrected.amount, "90000.00");
    assert.equal(corrected.effectiveDate, "2026-10-15");
    assert.equal(corrected.originalFact.amount, "100000.00");
    assert.equal(corrected.versionId, amendment.versionId);
    assert.equal(corrected.evidence.id, amendment.passages[0].id);
    assert.equal(corrected.sourceEvidence.id, imported.passages[0].id);
    assert.equal(corrected.sourceEvidence.versionId, imported.versionId);
    assert.deepEqual(
      corrected.supportingEvidence.map((e) => e.id).sort(),
      [imported.passages[0].id, amendment.passages[0].id].sort(),
    );
    assert.equal(corrected.reviewHistory.length, 2);
    assert.equal(snapshot.documents.length, 2);
    await review(creator, inv, imported.recordIds[0], {
      expectedRevision: 2,
      reason:
        "Independent subsequent review retains the explicitly sourced correction.",
    });
    const retained = (await creator.client.call(inv.path)).value.records.find(
      (r) => r.id === imported.recordIds[0],
    );
    assert.equal(
      retained.amount,
      "90000.00",
      "A later review must not silently discard a prior sourced correction.",
    );
    assert.equal(retained.evidence.id, amendment.passages[0].id);
    assert.equal(retained.sourceEvidence.id, imported.passages[0].id);
    assert.equal(retained.reviewHistory.length, 3);
    const correctedRun = (await calculate(creator, inv)).value;
    assert.equal(correctedRun.countedOnce, "90000.00");
    const correctedReport = (
      await creator.client.call(
        inv.path + "/runs/" + correctedRun.id + "/report",
      )
    ).value;
    const reportedCorrection = correctedReport.input.records.find(
      (r) => r.id === imported.recordIds[0],
    );
    assert.equal(reportedCorrection.originalFact.amount, "100000.00");
    assert.equal(reportedCorrection.supportingEvidence.length, 2);
    const originalReport = (
      await creator.client.call(inv.path + "/runs/" + run.id + "/report")
    ).value;
    assert.equal(originalReport.reproduced, true);
    assert.equal(originalReport.currentInputMatches, false);
    assert.equal(originalReport.result.countedOnce, "100000.00");
    assert.equal(originalReport.input.records[0].versionId, imported.versionId);
  },
);

check(
  "independent HTTP amendment: an explicitly reviewed newer position supersedes its prior source and durable reports replay",
  async (control) => {
    let app = control.app;
    const creator = await actor(app);
    const { inv, imported, run: originalRun } = await reviewedCase(creator);
    const amendment = await upload(creator, inv, {
      documentId: imported.documentId,
      key: "synthetic-amendment",
      amount: "90000.00",
      date: "2026-10-15",
    });
    await review(creator, inv, amendment.recordIds[0], {
      supersedes: imported.recordIds[0],
    });
    const amendedRun = (await calculate(creator, inv)).value;
    assert.equal(amendedRun.gross, "90000.00");
    assert.equal(amendedRun.duplicateExclusions, "0.00");
    assert.equal(amendedRun.countedOnce, "90000.00");
    assert.equal(
      amendedRun.trace.find((t) => t.recordId === imported.recordIds[0])
        .treatment,
      "superseded-amendment",
    );
    const persistedProviderCookie = creator.client.cookie;
    app = await control.restart();
    const client = localClient(app.origin);
    const persistedSession = await client.call("/api/tenants", {
      headers: { Cookie: persistedProviderCookie },
    });
    assert.equal(
      persistedSession.value.tenants[0].id,
      creator.tenantId,
      "The real provider session must survive the SQLite reopen.",
    );
    await client.signIn(creator.email, creator.password);
    const replay = (
      await client.call(inv.path + "/runs/" + amendedRun.id + "/replay")
    ).value;
    assert.equal(replay.reproduced, true);
    assert.equal(replay.result.resultHash, amendedRun.resultHash);
    assert.equal(replay.result.countedOnce, "90000.00");
    const old = (
      await client.call(inv.path + "/runs/" + originalRun.id + "/report")
    ).value;
    assert.equal(old.reproduced, true);
    assert.equal(old.currentInputMatches, false);
    assert.equal(old.result.countedOnce, "100000.00");
    const snapshot = (await client.call(inv.path)).value;
    assert.equal(snapshot.documents.length, 2);
    assert.equal(snapshot.runs.length, 2);
    assert.equal(snapshot.records.length, 2);
  },
);

check(
  "independent HTTP conflicting evidence: incompatible reviewed balances block calculation until an explicit new review",
  async ({ app }) => {
    const creator = await actor(app);
    const { inv, run } = await reviewedCase(creator);
    const alternative = await upload(creator, inv, {
      key: "synthetic-conflict",
      amount: "95000.00",
    });
    await review(creator, inv, alternative.recordIds[0]);
    const result = await calculate(creator, inv, {}, 422);
    assert.equal(result.value.error, "conflicting_obligation");
    assert.equal(
      count(app, "runs"),
      1,
      "An unresolved conflict must not persist a successful run.",
    );
    await review(creator, inv, alternative.recordIds[0], {
      expectedRevision: 1,
      decision: "reject",
      reason:
        "Synthetic alternative balance rejected after explicit primary-source comparison.",
    });
    await review(
      creator,
      inv,
      alternative.recordIds[0],
      { expectedRevision: 1 },
      409,
    );
    assert.equal(
      (await calculate(creator, inv)).value.countedOnce,
      "100000.00",
    );
    const old = (
      await creator.client.call(inv.path + "/runs/" + run.id + "/report")
    ).value;
    assert.equal(old.reproduced, true);
    assert.equal(old.currentInputMatches, false);
  },
);
