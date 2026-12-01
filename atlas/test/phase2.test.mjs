import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { randomUUID } from "node:crypto";
import { fileURLToPath } from "node:url";
import { createAtlasServer } from "../src/server.mjs";
import { localClient } from "../src/client.mjs";
const fixture = await readFile(
  new URL("../fixtures/principal-register.csv", import.meta.url),
);
async function actor(app, { tenantId, role = "owner" } = {}) {
  const email = randomUUID() + "@example.test",
    password = randomUUID() + "Aa1!",
    identity = await app.identity.provision(app.domain, {
      email,
      password,
      name: "Synthetic PhaseII analyst",
      role,
      ...(tenantId ? { tenantId } : { tenantName: "Synthetic phaseII fund" }),
    }),
    c = localClient(app.origin);
  await c.signIn(email, password);
  return { ...identity, c };
}
async function create(
  a,
  {
    title = "Synthetic phaseII question",
    source = fixture,
    reviewed = true,
  } = {},
) {
  const base = "/api/tenants/" + a.tenantId + "/investigations",
    i = (
      await a.c.call(base, {
        method: "POST",
        expected: 201,
        body: {
          title,
          lenderId: "synthetic-fund",
          currency: "USD",
          asOf: "2026-11-01",
        },
      })
    ).value,
    at = base + "/" + i.id;
  const imported = (
    await a.c.call(at + "/documents", {
      method: "POST",
      expected: 201,
      body: {
        name: "synthetic-register.csv",
        mime: "text/csv",
        contentBase64: source.toString("base64"),
      },
    })
  ).value;
  const snap = (await a.c.call(at)).value;
  if (reviewed)
    for (const r of snap.records) {
      const n = r.sourceKey.endsWith("-a")
        ? 1
        : r.sourceKey.endsWith("-b")
          ? 2
          : 3;
      await a.c.call(at + "/records/" + r.id + "/review", {
        method: "POST",
        body: {
          expectedRevision: 0,
          decision: "accept",
          reason:
            "Explicit synthetic QA classification using the actual source row.",
          obligationId: "obligation-" + n,
          positionId: "position-" + n,
          facilityId: r.obligationHint,
        },
      });
    }
  const run = reviewed
    ? (
        await a.c.call(at + "/calculations", {
          method: "POST",
          expected: 201,
          body: {},
        })
      ).value
    : null;
  return { ...i, at, imported, run };
}
async function using(run) {
  const dir = fileURLToPath(
      new URL("../.local/test-phase2-" + randomUUID(), import.meta.url),
    ),
    app = await createAtlasServer({ directory: dir, port: 0 });
  try {
    await run(app);
  } finally {
    await app.close();
  }
}
test("Integrated command state stores cited findings, personal selections and governed deterministic workflow history", () =>
  using(async (app) => {
    const a = await actor(app),
      other = await actor(app, { tenantId: a.tenantId, role: "reviewer" }),
      x = await create(a);
    let s = (await a.c.call(x.at + "/command")).value;
    assert.equal(s.analysis.totals.countedOnce, "110000.00");
    assert.equal(s.analysis.grouping.facilities.length, 3);
    assert.equal(s.analysisCurrentInputMatches, true);
    const r = s.records[0];
    await a.c.call(x.at + "/findings", {
      method: "POST",
      expected: 201,
      body: {
        kind: "question",
        text: "Inspect source-backed facility classification before relying on the concentration view.",
        recordIds: [r.id],
        passageIds: [r.evidence.id],
      },
    });
    await a.c.call(x.at + "/saved-states", {
      method: "POST",
      expected: 201,
      body: {
        name: "Facility source inspection",
        state: {
          section: "command",
          recordIds: [r.id],
          documentIds: [r.documentId],
          focusRecordId: r.id,
        },
      },
    });
    for (const role of ["credit", "document", "risk"]) {
      const job = (
        await a.c.call(x.at + "/workflows", {
          method: "POST",
          expected: 201,
          body: { role },
        })
      ).value;
      assert.equal(job.status, "completed");
      assert.equal(job.execution.externalRequests, 0);
      assert.equal(job.execution.providerConnected, false);
      assert.ok(job.inputHash);
      assert.equal(
        (await a.c.call(x.at + "/workflows/" + job.id)).value.outputHash,
        job.outputHash,
      );
    }
    s = (await a.c.call(x.at + "/command")).value;
    assert.equal(s.findings.length, 1);
    assert.equal(s.savedStates.length, 1);
    assert.equal(s.workflowJobs.length, 3);
    assert.throws(
      () =>
        app.domain.prepare("UPDATE atlas_findings SET payload_json='{}'").run(),
      /immutable/,
    );
    await a.c.call(x.at + "/grants", {
      method: "POST",
      body: { userId: other.userId, documentId: r.documentId },
    });
    assert.equal(
      (await other.c.call(x.at + "/command")).value.savedStates.length,
      0,
    );
    assert.equal(
      (await other.c.call(x.at + "/command")).value.findings.length,
      1,
    );
    const search = (
      await a.c.call(
        "/api/tenants/" +
          a.tenantId +
          "/search?q=" +
          encodeURIComponent("source-backed"),
      )
    ).value;
    assert.ok(search.matches.some((m) => m.kind === "finding"));
    const identities = (
      await a.c.call("/api/tenants/" + a.tenantId + "/search?q=obligation-1")
    ).value;
    assert.equal(
      identities.matches.filter((m) => m.kind === "record").length,
      2,
    );
    assert.equal(
      (await a.c.call("/api/tenants/" + a.tenantId + "/search?q=%25%25")).value
        .matches.length,
      0,
    );
  }));
test("Scenario assumptions remain separate from observed results and bundled findings preserve immutable review history", () =>
  using(async (app) => {
    const a = await actor(app),
      x = await create(a),
      s = (await a.c.call(x.at + "/command")).value,
      r = s.records[0];
    await a.c.call(x.at + "/findings", {
      method: "POST",
      expected: 201,
      body: {
        kind: "observation",
        text: "The repeated source representations share an explicitly reviewed obligation and holder position.",
        recordIds: [r.id],
        passageIds: [r.evidence.id],
      },
    });
    const scenario = (
      await a.c.call(x.at + "/runs/" + x.run.id + "/scenarios", {
        method: "POST",
        expected: 201,
        body: {
          baseHash: x.run.resultHash,
          asOf: "2026-11-01",
          currency: "USD",
          obligationId: "obligation-1",
          balanceMultiplier: "0.900000",
          reason:
            "Hypothetical ten-percent principal decrease for a synthetic reviewed obligation.",
        },
      })
    ).value;
    assert.equal(scenario.observed.countedOnce, "110000.00");
    assert.equal(scenario.assumed.countedOnce, "104000.00");
    assert.equal(scenario.delta.countedOnce, "-6000.00");
    assert.equal(scenario.assumption.observed, false);
    assert.equal(
      (await a.c.call(x.at + "/scenarios/" + scenario.id)).value.reproduced,
      true,
    );
    assert.equal(
      (await a.c.call(x.at + "/runs/" + x.run.id + "/report")).value.result
        .countedOnce,
      "110000.00",
    );
    const bundle = (
      await a.c.call(x.at + "/bundles", {
        method: "POST",
        expected: 201,
        body: { runId: x.run.id },
      })
    ).value;
    await a.c.call(x.at + "/findings", {
      method: "POST",
      expected: 201,
      body: {
        kind: "question",
        text: "A later question belongs to a later investigation bundle, not this original snapshot.",
        recordIds: [],
        passageIds: [],
      },
    });
    const exported = (await a.c.call(x.at + "/bundles/" + bundle.id)).value;
    assert.equal(exported.findings.length, 1);
    assert.equal(exported.core.result.countedOnce, "110000.00");
    assert.equal(exported.verified, true);
    assert.equal(exported.reproduced, true);
    assert.equal(exported.hash, bundle.hash);
  }));
test("Identical-file detection and exact source-version comparison do not silently import duplicate claims", () =>
  using(async (app) => {
    const a = await actor(app),
      x = await create(a),
      data = {
        name: "synthetic-register.csv",
        mime: "text/csv",
        contentBase64: fixture.toString("base64"),
      };
    await a.c.call(x.at + "/documents", {
      method: "POST",
      expected: 409,
      body: data,
    });
    assert.equal((await a.c.call(x.at)).value.records.length, 4);
    const v2 = (
      await a.c.call(x.at + "/documents", {
        method: "POST",
        expected: 201,
        body: { ...data, documentId: x.imported.documentId },
      })
    ).value;
    assert.equal(v2.duplicateOf.versionId, x.imported.versionId);
    const diff = (
      await a.c.call(
        x.at +
          "/documents/" +
          x.imported.documentId +
          "/compare?before=" +
          x.imported.versionId +
          "&after=" +
          v2.versionId,
      )
    ).value;
    assert.equal(diff.identicalFile, true);
    assert.equal(diff.summary.unchanged, 4);
    assert.equal(diff.summary.changed, 0);
    const old = (await a.c.call(x.at + "/runs/" + x.run.id + "/report")).value;
    assert.equal(old.reproduced, true);
    assert.equal(old.currentInputMatches, false);
    await a.c.call(x.at + "/bundles", {
      method: "POST",
      expected: 409,
      body: { runId: x.run.id },
    });
  }));
test("Reviewed entity relationships are evidence-backed metadata and never merge financial identities", () =>
  using(async (app) => {
    const a = await actor(app),
      source = Buffer.from(
        fixture.toString().replaceAll("synthetic-pine", "SYNTHETIC-ELM"),
      ),
      x = await create(a, { source, reviewed: false }),
      s = (await a.c.call(x.at + "/command")).value,
      entities = s.entities.filter((e) => /elm/i.test(e.source_key));
    assert.equal(entities.length, 2);
    const candidates = (await a.c.call(x.at + "/entity-candidates")).value;
    assert.equal(candidates.automaticMerges, false);
    assert.equal(candidates.candidates.length, 1);
    await a.c.call(x.at + "/entity-resolutions", {
      method: "POST",
      expected: 201,
      body: {
        leftEntityId: entities[0].id,
        rightEntityId: entities[1].id,
        decision: "unresolved",
        reason:
          "Similar source identifiers do not establish a verified common legal identity.",
        passageIds: entities.map((e) => e.source_passage_id),
      },
    });
    const after = (await a.c.call(x.at + "/command")).value;
    assert.equal(after.entities.length, s.entities.length);
    assert.equal(after.obligations.length, 0);
    assert.equal(after.entityResolutions[0].automaticMerge, false);
    await a.c.call(x.at + "/calculations", {
      method: "POST",
      expected: 422,
      body: {},
    });
  }));

test("The complete bounded finding history remains visible and included in investigation bundles", () =>
  using(async (app) => {
    const a = await actor(app),
      x = await create(a);
    let last;
    for (let i = 0; i < 500; i++)
      last = (
        await a.c.call(x.at + "/findings", {
          method: "POST",
          expected: 201,
          body: {
            kind: "question",
            text:
              "Synthetic history question " +
              i +
              ": inspect the reviewed source basis before reliance.",
            recordIds: [],
            passageIds: [],
          },
        })
      ).value;
    const command = (await a.c.call(x.at + "/command")).value;
    assert.equal(command.findings.length, 500);
    assert.ok(command.findings.some((f) => f.id === last.id));
    await a.c.call(x.at + "/findings", {
      method: "POST",
      expected: 422,
      body: {
        kind: "question",
        text: "This exceeds the disclosed bounded history budget.",
        recordIds: [],
        passageIds: [],
      },
    });
    const bundle = (
      await a.c.call(x.at + "/bundles", {
        method: "POST",
        expected: 201,
        body: { runId: x.run.id },
      })
    ).value;
    assert.equal(bundle.findings.length, 500);
    assert.ok(bundle.findings.some((f) => f.id === last.id));
    assert.equal(
      (await a.c.call(x.at + "/bundles/" + bundle.id)).value.reproduced,
      true,
    );
  }));
