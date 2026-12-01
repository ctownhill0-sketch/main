/** Independent Phase II HTTP checks. Every identity and database is freshly synthetic.
 * Deliberate integrity corruption below occurs only in this test's private database.
 * No running demo, previous workspace, external archive or credentials are read. */
import test from "node:test";
import assert from "node:assert/strict";
import { randomUUID } from "node:crypto";
import { fileURLToPath } from "node:url";
import path from "node:path";
import http from "node:http";
import { createAtlasServer } from "../src/server.mjs";
import { localClient } from "../src/client.mjs";

const root = fileURLToPath(new URL("../../", import.meta.url));
const definition = {
  title: "Synthetic ReviewNeedle principal investigation",
  question: "Which supplied synthetic principal is represented once?",
  lenderId: "synthetic-review-fund",
  currency: "USD",
  asOf: "2026-11-01",
};
const csv = (hint = "facility-one") =>
  Buffer.from(
    [
      "source_key,borrower_id,lender_id,amount_kind,amount,share,currency,effective_date,obligation_hint",
      `source-a,Synthetic-Elm,synthetic-review-fund,outstanding_principal,100000.00,0.500000,USD,2026-10-01,${hint}`,
      `source-a-copy,Synthetic-Elm,synthetic-review-fund,outstanding_principal,100000.00,0.500000,USD,2026-10-01,${hint}`,
      "source-b,synthetic-elm,synthetic-review-fund,outstanding_principal,25000.00,1.000000,USD,2026-10-01,facility-two",
      "",
    ].join("\n"),
  );
const base = (a) => `/api/tenants/${a.tenantId}/investigations`;
const search = (a, q) =>
  `/api/tenants/${a.tenantId}/search?q=${encodeURIComponent(q)}`;
async function withApp(run) {
  const directory = path.join(
    root,
    "atlas/.local/test-phase2-review-" + randomUUID(),
  );
  const app = await createAtlasServer({ directory, port: 0 });
  try {
    await run(app);
  } finally {
    await app.close();
  }
}
async function actor(app, { tenantId, role = "owner" } = {}) {
  const email = "phase2-review-" + randomUUID() + "@example.test";
  const password = randomUUID() + "Aa1!";
  const identity = await app.identity.provision(app.domain, {
    email,
    password,
    name: "Synthetic Phase II review",
    role,
    ...(tenantId
      ? { tenantId }
      : { tenantName: "Synthetic Phase II review tenant" }),
  });
  const c = localClient(app.origin);
  await c.signIn(email, password);
  return { ...identity, c };
}
async function investigation(
  a,
  {
    title = definition.title,
    bytes = csv(),
    restricted = true,
    name = "synthetic-ReviewNeedle.csv",
  } = {},
) {
  const inv = (
    await a.c.call(base(a), {
      method: "POST",
      expected: 201,
      body: { ...definition, title },
    })
  ).value;
  const at = `${base(a)}/${inv.id}`;
  const upload = (
    await a.c.call(at + "/documents", {
      method: "POST",
      expected: 201,
      body: {
        name,
        mime: "text/csv",
        contentBase64: bytes.toString("base64"),
        restricted,
      },
    })
  ).value;
  return { inv, at, upload, bytes };
}
async function grant(a, x, member, { document = true } = {}) {
  await a.c.call(x.at + "/grants", {
    method: "POST",
    body: {
      userId: member.userId,
      ...(document ? { documentId: x.upload.documentId } : {}),
    },
  });
}
async function calculate(a, x) {
  const snap = (await a.c.call(x.at)).value;
  for (const r of snap.records) {
    const part = r.sourceKey.startsWith("source-a") ? "a" : "b";
    await a.c.call(`${x.at}/records/${r.id}/review`, {
      method: "POST",
      body: {
        expectedRevision: r.revision,
        decision: "accept",
        reason: "Inspected the exact synthetic source row and identity.",
        obligationId: "review-obligation-" + part,
        positionId: "review-position-" + part,
      },
    });
  }
  const run = (
    await a.c.call(x.at + "/calculations", {
      method: "POST",
      expected: 201,
      body: {},
    })
  ).value;
  assert.equal(run.countedOnce, "75000.00");
  return { snap: (await a.c.call(x.at)).value, run };
}
const assumption = (run) => ({
  baseHash: run.resultHash,
  asOf: definition.asOf,
  currency: "USD",
  obligationId: "review-obligation-a",
  balanceMultiplier: "0.8",
  reason: "Synthetic assumption of a twenty percent principal decrease.",
});
async function materials(a, x) {
  const { snap, run } = await calculate(a, x);
  const finding = (
    await a.c.call(x.at + "/findings", {
      method: "POST",
      expected: 201,
      body: {
        kind: "observation",
        text: "Synthetic human ReviewNeedle finding before the immutable bundle.",
        recordIds: [snap.records[0].id],
        passageIds: [snap.records[0].evidence.id],
      },
    })
  ).value;
  const job = (
    await a.c.call(x.at + "/workflows", {
      method: "POST",
      expected: 201,
      body: { role: "credit" },
    })
  ).value;
  const scenario = (
    await a.c.call(`${x.at}/runs/${run.id}/scenarios`, {
      method: "POST",
      expected: 201,
      body: assumption(run),
    })
  ).value;
  const bundle = (
    await a.c.call(x.at + "/bundles", {
      method: "POST",
      expected: 201,
      body: { runId: run.id },
    })
  ).value;
  return { snap, run, finding, job, scenario, bundle };
}
async function delayedFinding(app, a, x, revoke) {
  const payload = JSON.stringify({
    kind: "observation",
    text: "A partial HTTP body must recheck current authority before recording this finding.",
  });
  let request;
  const response = new Promise((resolve, reject) => {
    request = http.request(
      app.origin + x.at + "/findings",
      {
        method: "POST",
        headers: {
          Origin: app.origin,
          Cookie: a.c.cookie,
          "Content-Type": "application/json",
          "Content-Length": Buffer.byteLength(payload),
        },
      },
      (res) => {
        const chunks = [];
        res.on("data", (chunk) => chunks.push(chunk));
        res.on("end", () =>
          resolve({
            status: res.statusCode,
            value: JSON.parse(Buffer.concat(chunks).toString()),
          }),
        );
      },
    );
    request.on("error", reject);
    request.flushHeaders();
    request.write(payload.slice(0, 1));
  });
  try {
    await new Promise((resolve) => setTimeout(resolve, 150));
    await revoke();
    request.end(payload.slice(1));
    return await response;
  } finally {
    request.destroy();
  }
}

test("Phase II literal search filters foreign tenants, ungranted cases and unreadable documents", () =>
  withApp(async (app) => {
    const owner = await actor(app),
      member = await actor(app, { tenantId: owner.tenantId, role: "analyst" }),
      foreign = await actor(app);
    const readable = await investigation(owner, {
      title: "Synthetic ReviewNeedle readable literal%_marker",
      restricted: false,
    });
    const unreadable = await investigation(owner, {
      title: "Synthetic ReviewNeedle forbidden-document",
    });
    const hidden = await investigation(owner, {
      title: "Synthetic ReviewNeedle ungranted-case",
    });
    const crossTenant = await investigation(foreign, {
      title: "Synthetic ReviewNeedle foreign-tenant",
    });
    await grant(owner, readable, member, { document: false });
    await grant(owner, unreadable, member, { document: false });
    await owner.c.call(unreadable.at + "/findings", {
      method: "POST",
      expected: 201,
      body: {
        kind: "question",
        text: "Synthetic ReviewNeedle hidden human source note.",
      },
    });
    const result = (await member.c.call(search(member, "ReviewNeedle"))).value;
    assert.ok(result.matches.length > 0);
    assert.ok(
      result.matches.every((r) => r.investigationId === readable.inv.id),
    );
    const serialized = JSON.stringify(result);
    for (const x of [unreadable, hidden, crossTenant]) {
      assert.ok(!serialized.includes(x.inv.id));
      assert.ok(!serialized.includes(x.upload.documentId));
    }
    assert.equal(
      (await member.c.call(search(member, "%_"))).value.matches.length,
      1,
      "Percent/underscore are literal characters, not SQL wildcards.",
    );
    for (const query of [
      "' OR 1=1 --",
      "ungranted-case",
      "forbidden-document",
      "foreign-tenant",
      "hidden human source note",
    ])
      assert.deepEqual(
        (await member.c.call(search(member, query))).value.matches,
        [],
      );
    await member.c.call(
      `/api/tenants/${foreign.tenantId}/search?q=ReviewNeedle`,
      { expected: 404 },
    );
    app.domain
      .prepare(
        "DELETE FROM investigation_grants WHERE tenant_id=? AND investigation_id=? AND user_id=?",
      )
      .run(owner.tenantId, readable.inv.id, member.userId);
    assert.deepEqual(
      (await member.c.call(search(member, "ReviewNeedle"))).value.matches,
      [],
    );
  }));

test("Phase II saved states stay personal and viewer role cannot mutate financial history", () =>
  withApp(async (app) => {
    const owner = await actor(app),
      viewer = await actor(app, { tenantId: owner.tenantId, role: "viewer" }),
      x = await investigation(owner);
    const m = await materials(owner, x);
    await grant(owner, x, viewer);
    const ownerState = (
      await owner.c.call(x.at + "/saved-states", {
        method: "POST",
        expected: 201,
        body: {
          name: "Owner private state",
          state: { section: "command", query: "owner-only private query" },
        },
      })
    ).value;
    const viewerState = (
      await viewer.c.call(x.at + "/saved-states", {
        method: "POST",
        expected: 201,
        body: {
          name: "Viewer personal state",
          state: {
            section: "evidence",
            recordIds: [m.snap.records[0].id],
            documentIds: [x.upload.documentId],
            query: "viewer-only private query",
          },
        },
      })
    ).value;
    assert.deepEqual(
      (await owner.c.call(x.at + "/command")).value.savedStates.map(
        (s) => s.id,
      ),
      [ownerState.id],
    );
    const view = (await viewer.c.call(x.at + "/command")).value;
    assert.deepEqual(
      view.savedStates.map((s) => s.id),
      [viewerState.id],
    );
    assert.ok(!JSON.stringify(view).includes("owner-only private query"));
    const [left, right] = m.snap.entities.filter((e) =>
      /elm/i.test(e.source_key),
    );
    const denied = [
      [
        "/findings",
        { kind: "observation", text: "Viewer mutation must remain forbidden." },
      ],
      [
        "/entity-resolutions",
        {
          leftEntityId: left.id,
          rightEntityId: right.id,
          decision: "distinct",
          reason: "Viewer must not record a relationship.",
          passageIds: [left.source_passage_id, right.source_passage_id],
        },
      ],
      ["/workflows", { role: "credit" }],
      [`/runs/${m.run.id}/scenarios`, assumption(m.run)],
      ["/bundles", { runId: m.run.id }],
    ];
    for (const [tail, body] of denied)
      await viewer.c.call(x.at + tail, { method: "POST", expected: 403, body });
    const after = (await owner.c.call(x.at + "/command")).value;
    assert.equal(after.findings.length, 1);
    assert.equal(after.entityResolutions.length, 0);
    assert.equal(after.workflowJobs.length, 1);
    assert.equal(after.scenarios.length, 1);
    assert.equal(after.bundles.length, 1);
  }));

test("Phase II findings, saved states and entity decisions reject wrong-case source references", () =>
  withApp(async (app) => {
    const owner = await actor(app),
      x = await investigation(owner),
      other = await investigation(owner);
    const sx = (await owner.c.call(x.at)).value,
      sy = (await owner.c.call(other.at)).value;
    const [left, right] = sx.entities.filter((e) => /elm/i.test(e.source_key));
    for (const body of [
      {
        kind: "observation",
        text: "Foreign record references must be rejected.",
        recordIds: [sy.records[0].id],
      },
      {
        kind: "observation",
        text: "Foreign passage references must be rejected.",
        passageIds: [sy.passages[0].id],
      },
    ])
      await owner.c.call(x.at + "/findings", {
        method: "POST",
        expected: 404,
        body,
      });
    await owner.c.call(x.at + "/saved-states", {
      method: "POST",
      expected: 404,
      body: {
        name: "Wrong source state",
        state: { section: "documents", documentIds: [other.upload.documentId] },
      },
    });
    await owner.c.call(x.at + "/saved-states", {
      method: "POST",
      expected: 404,
      body: {
        name: "Wrong focused record",
        state: { section: "evidence", focusRecordId: sy.records[0].id },
      },
    });
    await owner.c.call(x.at + "/entity-resolutions", {
      method: "POST",
      expected: 404,
      body: {
        leftEntityId: left.id,
        rightEntityId: right.id,
        decision: "distinct",
        reason: "A foreign source cannot support a scoped relationship.",
        passageIds: [left.source_passage_id, sy.passages[0].id],
      },
    });
    const command = (await owner.c.call(x.at + "/command")).value;
    assert.equal(command.findings.length, 0);
    assert.equal(command.savedStates.length, 0);
    assert.equal(command.entityResolutions.length, 0);
  }));

test("Phase II case-similar entities remain separate and relationships require both actual source IDs", () =>
  withApp(async (app) => {
    const owner = await actor(app),
      x = await investigation(owner);
    const { snap, run } = await calculate(owner, x);
    const candidates = (await owner.c.call(x.at + "/entity-candidates")).value;
    assert.equal(candidates.automaticMerges, false);
    assert.equal(candidates.candidates.length, 1);
    const [left, right] = snap.entities.filter((e) =>
      /elm/i.test(e.source_key),
    );
    const body = {
      leftEntityId: left.id,
      rightEntityId: right.id,
      decision: "same-entity",
      reason:
        "Human reviewed both source identifiers; financial identity is unchanged.",
      passageIds: [left.source_passage_id],
    };
    const missing = await owner.c.call(x.at + "/entity-resolutions", {
      method: "POST",
      expected: 422,
      body,
    });
    assert.equal(missing.value.error, "missing_evidence");
    const resolution = (
      await owner.c.call(x.at + "/entity-resolutions", {
        method: "POST",
        expected: 201,
        body: {
          ...body,
          passageIds: [left.source_passage_id, right.source_passage_id],
        },
      })
    ).value;
    assert.equal(resolution.automaticMerge, false);
    assert.equal(resolution.changesFinancialIdentity, false);
    const after = (await owner.c.call(x.at + "/command")).value;
    assert.deepEqual(after.entities, snap.entities);
    assert.deepEqual(after.obligations, snap.obligations);
    assert.deepEqual(after.positions, snap.positions);
    const replay = (await owner.c.call(`${x.at}/runs/${run.id}/report`)).value;
    assert.equal(replay.result.resultHash, run.resultHash);
    assert.equal(replay.currentInputMatches, true);
    // Nexus shows the recorded decision as a relationship between two still-separate identifiers.
    const nexus = (await owner.c.call(`${x.at}/runs/${run.id}/nexus`)).value;
    const decisions = nexus.graph.edges.filter((e) => e.type === "identity-decision");
    assert.equal(decisions.length, 1);
    assert.equal(decisions[0].attributes.decision, body.decision);
    assert.equal(decisions[0].attributes.decisionId, resolution.id);
    assert.equal(nexus.identityDecisions.pairs, 1);
    const pairKeys = [left.source_key, right.source_key];
    for (const key of pairKeys)
      assert.ok(nexus.graph.nodes.some((n) => n.kind === "legal-entity" && n.id.endsWith("/" + key)), key);
    assert.equal(nexus.reconciles, true);
  }));

test("Phase II current document and membership revocation denies every saved or new derived export", () =>
  withApp(async (app) => {
    const owner = await actor(app),
      member = await actor(app, { tenantId: owner.tenantId, role: "analyst" }),
      x = await investigation(owner);
    const m = await materials(owner, x);
    await grant(owner, x, member);
    const getTails = [
      "/command",
      "/entity-candidates",
      `/runs/${m.run.id}/analysis`,
      `/runs/${m.run.id}/history`,
      `/runs/${m.run.id}/nexus`,
      `/workflows/${m.job.id}`,
      `/scenarios/${m.scenario.id}`,
      `/bundles/${m.bundle.id}`,
      `/documents/${x.upload.documentId}/compare?before=${x.upload.versionId}&after=${x.upload.versionId}`,
    ];
    for (const tail of getTails) await member.c.call(x.at + tail);
    const history = (await member.c.call(`${x.at}/runs/${m.run.id}/history`)).value;
    assert.equal(history.finalMatchesRun, true);
    assert.equal(history.baseResultHash, m.run.resultHash);
    const nexus = (await member.c.call(`${x.at}/runs/${m.run.id}/nexus`)).value;
    assert.equal(nexus.reconciles, true);
    assert.equal(nexus.graph.tenantId, owner.tenantId);
    await member.c.call(`${x.at}/runs/${m.run.id}/nexus?asOf=not-a-date`, { expected: 422 });
    const postTails = [
      ["/workflows", { role: "risk" }],
      [`/runs/${m.run.id}/scenarios`, assumption(m.run)],
      ["/bundles", { runId: m.run.id }],
    ];
    const denied = async () => {
      for (const tail of getTails)
        await member.c.call(x.at + tail, { expected: 404 });
      for (const [tail, body] of postTails)
        await member.c.call(x.at + tail, {
          method: "POST",
          expected: 404,
          body,
        });
      assert.deepEqual(
        (await member.c.call(search(member, "ReviewNeedle"))).value.matches,
        [],
      );
    };
    app.domain
      .prepare("DELETE FROM document_grants WHERE document_id=? AND user_id=?")
      .run(x.upload.documentId, member.userId);
    await denied();
    await grant(owner, x, member);
    app.domain
      .prepare(
        "UPDATE memberships SET active=0 WHERE tenant_id=? AND user_id=?",
      )
      .run(member.tenantId, member.userId);
    for (const tail of getTails)
      await member.c.call(x.at + tail, { expected: 404 });
    for (const [tail, body] of postTails)
      await member.c.call(x.at + tail, { method: "POST", expected: 404, body });
    await member.c.call(search(member, "ReviewNeedle"), { expected: 404 });
  }));

test("Phase II duplicate file lookup never reveals an unreadable existing document", () =>
  withApp(async (app) => {
    const owner = await actor(app),
      member = await actor(app, { tenantId: owner.tenantId, role: "analyst" }),
      x = await investigation(owner);
    await grant(owner, x, member, { document: false });
    const body = {
      name: "synthetic-known-bytes.csv",
      mime: "text/csv",
      contentBase64: x.bytes.toString("base64"),
    };
    const imported = (
      await member.c.call(x.at + "/documents", {
        method: "POST",
        expected: 201,
        body,
      })
    ).value;
    assert.equal(imported.duplicateOf, null);
    assert.notEqual(imported.documentId, x.upload.documentId);
    assert.ok(!JSON.stringify(imported).includes(x.upload.documentId));
    assert.ok(!JSON.stringify(imported).includes(x.upload.versionId));
    const duplicate = (
      await member.c.call(x.at + "/documents", {
        method: "POST",
        expected: 409,
        body,
      })
    ).value;
    assert.equal(duplicate.error, "duplicate_file");
    assert.equal(duplicate.details[0].documentId, imported.documentId);
    assert.ok(!JSON.stringify(duplicate).includes(x.upload.documentId));
  }));

test("Phase II in-flight findings recheck document grants, membership and role after a real delayed body", () =>
  withApp(async (app) => {
    const owner = await actor(app),
      member = await actor(app, { tenantId: owner.tenantId, role: "analyst" }),
      x = await investigation(owner);
    await grant(owner, x, member);
    const revokedDocument = await delayedFinding(app, member, x, () =>
      app.domain
        .prepare(
          "DELETE FROM document_grants WHERE document_id=? AND user_id=?",
        )
        .run(x.upload.documentId, member.userId),
    );
    assert.equal(revokedDocument.status, 404);
    await grant(owner, x, member);
    const downgradedRole = await delayedFinding(app, member, x, () =>
      app.domain
        .prepare(
          "UPDATE memberships SET role=? WHERE tenant_id=? AND user_id=?",
        )
        .run("viewer", member.tenantId, member.userId),
    );
    assert.equal(downgradedRole.status, 403);
    app.domain
      .prepare("UPDATE memberships SET role=? WHERE tenant_id=? AND user_id=?")
      .run("analyst", member.tenantId, member.userId);
    const revokedMembership = await delayedFinding(app, member, x, () =>
      app.domain
        .prepare(
          "UPDATE memberships SET active=0 WHERE tenant_id=? AND user_id=?",
        )
        .run(member.tenantId, member.userId),
    );
    assert.equal(revokedMembership.status, 404);
    assert.equal(
      (await owner.c.call(x.at + "/command")).value.findings.length,
      0,
    );
  }));

test("Phase II facility classification requires a literal complete identifier in the actual source", () =>
  withApp(async (app) => {
    const owner = await actor(app),
      x = await investigation(owner, { bytes: csv("facilityXone") });
    const record = (await owner.c.call(x.at)).value.records.find(
      (r) => r.sourceKey === "source-a",
    );
    const body = {
      expectedRevision: 0,
      decision: "accept",
      obligationId: "review-obligation-a",
      positionId: "review-position-a",
      reason:
        "Facility classifications must cite an actual complete source identifier.",
    };
    for (const facilityId of [
      "invented-facility",
      "facility",
      "Xone",
      "facility.one",
    ]) {
      const response = await owner.c.call(
        `${x.at}/records/${record.id}/review`,
        { method: "POST", expected: 422, body: { ...body, facilityId } },
      );
      assert.equal(response.value.error, "invalid_quote");
    }
    await owner.c.call(`${x.at}/records/${record.id}/review`, {
      method: "POST",
      body: { ...body, facilityId: "facilityXone" },
    });
    const after = (await owner.c.call(x.at)).value.records.find(
      (r) => r.id === record.id,
    );
    assert.equal(after.facilityId, "facilityXone");
  }));

test("Phase II scenario input is hash and scope bound and replay detects stored output tampering", () =>
  withApp(async (app) => {
    const owner = await actor(app),
      x = await investigation(owner),
      { run } = await calculate(owner, x);
    const at = `${x.at}/runs/${run.id}/scenarios`;
    const payload = assumption(run);
    for (const body of [
      { ...payload, baseHash: "0".repeat(64) },
      { ...payload, currency: "EUR" },
      { ...payload, asOf: "2026-11-02" },
      { ...payload, obligationId: "foreign-obligation" },
      { ...payload, amount: "1.00" },
    ])
      await owner.c.call(at, { method: "POST", expected: 422, body });
    const scenario = (
      await owner.c.call(at, { method: "POST", expected: 201, body: payload })
    ).value;
    const before = (await owner.c.call(`${x.at}/scenarios/${scenario.id}`))
      .value;
    assert.equal(before.reproduced, true);
    assert.equal(before.delta.countedOnce, "-10000.00");
    assert.throws(
      () =>
        app.domain
          .prepare("UPDATE atlas_scenarios SET payload_json=? WHERE id=?")
          .run("{}", scenario.id),
      /immutable/,
    );
    const stored = JSON.parse(
      app.domain
        .prepare("SELECT payload_json FROM atlas_scenarios WHERE id=?")
        .get(scenario.id).payload_json,
    );
    stored.assumed.countedOnce = "99999999.00";
    app.domain.exec("DROP TRIGGER atlas_scenarios_update_immutable");
    app.domain
      .prepare("UPDATE atlas_scenarios SET payload_json=? WHERE id=?")
      .run(JSON.stringify(stored), scenario.id);
    const after = await owner.c.call(`${x.at}/scenarios/${scenario.id}`, {
      expected: null,
    });
    assert.equal(
      after.status,
      422,
      "A corrupted stored assumed total must not be returned with reproduced:true.",
    );
    assert.equal(after.value.error, "integrity_failure");
  }));

test("Phase II bundle snapshots include human findings, retain their original hash and fail on corruption", () =>
  withApp(async (app) => {
    const owner = await actor(app),
      x = await investigation(owner),
      m = await materials(owner, x);
    assert.equal(m.bundle.findings.length, 1);
    assert.equal(m.bundle.findings[0].id, m.finding.id);
    assert.equal(m.bundle.findings[0].basis, "human-authored");
    await owner.c.call(x.at + "/findings", {
      method: "POST",
      expected: 201,
      body: {
        kind: "question",
        text: "A later finding must not rewrite the prior bundle's source snapshot.",
      },
    });
    const bundle = (await owner.c.call(`${x.at}/bundles/${m.bundle.id}`)).value;
    assert.equal(bundle.verified, true);
    assert.equal(bundle.reproduced, true);
    assert.equal(bundle.hash, m.bundle.hash);
    assert.equal(bundle.findings.length, 1);
    assert.equal(
      (await owner.c.call(x.at + "/command")).value.findings.length,
      2,
    );
    assert.throws(
      () =>
        app.domain
          .prepare("UPDATE atlas_bundles SET payload_json=? WHERE id=?")
          .run("{}", m.bundle.id),
      /immutable/,
    );
    const stored = JSON.parse(
      app.domain
        .prepare("SELECT payload_json FROM atlas_bundles WHERE id=?")
        .get(m.bundle.id).payload_json,
    );
    stored.findings[0].text =
      "Altered historical synthetic finding must invalidate the hash.";
    app.domain.exec("DROP TRIGGER atlas_bundles_update_immutable");
    app.domain
      .prepare("UPDATE atlas_bundles SET payload_json=? WHERE id=?")
      .run(JSON.stringify(stored), m.bundle.id);
    const response = await owner.c.call(`${x.at}/bundles/${m.bundle.id}`, {
      expected: 422,
    });
    assert.equal(response.value.error, "integrity_failure");
  }));

test("Phase II document comparison fails safely for wrong document, case, missing or corrupt versions", () =>
  withApp(async (app) => {
    const owner = await actor(app),
      x = await investigation(owner),
      other = await investigation(owner);
    const second = (
      await owner.c.call(x.at + "/documents", {
        method: "POST",
        expected: 201,
        body: {
          name: "synthetic-second.csv",
          mime: "text/csv",
          contentBase64: csv("changed-facility").toString("base64"),
        },
      })
    ).value;
    const compare = (before, after) =>
      `${x.at}/documents/${x.upload.documentId}/compare?before=${encodeURIComponent(before)}&after=${encodeURIComponent(after)}`;
    const same = (
      await owner.c.call(compare(x.upload.versionId, x.upload.versionId))
    ).value;
    assert.equal(same.identicalFile, true);
    assert.equal(same.summary.unchanged, 3);
    for (const id of [
      other.upload.versionId,
      second.versionId,
      "missing-version",
    ])
      await owner.c.call(compare(x.upload.versionId, id), { expected: 404 });
    await owner.c.call(compare(x.upload.versionId, "' OR 1=1 --"), {
      expected: 400,
    });
    app.domain.exec("DROP TRIGGER passages_no_update");
    app.domain
      .prepare("UPDATE passages SET text=? WHERE id=?")
      .run("Synthetic corrupted extracted text", x.upload.passages[0].id);
    const response = await owner.c.call(
      compare(x.upload.versionId, x.upload.versionId),
      { expected: 422 },
    );
    assert.equal(response.value.error, "integrity_failure");
  }));
