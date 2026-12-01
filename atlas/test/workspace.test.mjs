import test from "node:test";
import assert from "node:assert/strict";
import { randomUUID } from "node:crypto";
import { readFile } from "node:fs/promises";
import { createAtlasServer } from "../src/server.mjs";
import { localClient } from "../src/client.mjs";
const fixture = await readFile(
  new URL("../fixtures/principal-register.csv", import.meta.url),
);
const definition = {
  title: "Synthetic institutional principal review",
  question: "Which funded principal is counted once for the synthetic fund?",
  lenderId: "synthetic-fund",
  currency: "USD",
  asOf: "2026-11-01",
};
async function actor(app, { tenantId, role = "owner" } = {}) {
  const email = "workspace-" + randomUUID() + "@example.test",
    password = randomUUID() + "Aa1!";
  const u = await app.identity.provision(app.domain, {
    email,
    password,
    name: "Synthetic analyst",
    role,
    ...(tenantId ? { tenantId } : { tenantName: "Synthetic workspace fund" }),
  });
  const c = localClient(app.origin);
  await c.signIn(email, password);
  return { ...u, c, email, password };
}
async function withApp(run) {
  const directory = "atlas/.local/test-workspace-" + randomUUID(),
    app = await createAtlasServer({ directory, port: 0 });
  try {
    await run(app, directory);
  } finally {
    await app.close();
  }
}
const root = (u) => "/api/tenants/" + u.tenantId + "/investigations";
async function caseWithSource(a) {
  const inv = (
      await a.c.call(root(a), {
        method: "POST",
        expected: 201,
        body: definition,
      })
    ).value,
    at = root(a) + "/" + inv.id;
  const upload = (
    await a.c.call(at + "/documents", {
      method: "POST",
      expected: 201,
      body: {
        name: "synthetic-register.csv",
        mime: "text/csv",
        contentBase64: fixture.toString("base64"),
      },
    })
  ).value;
  return { inv, at, upload };
}
test("HTML application routes use real sessions, strict assets and post-logout protection", () =>
  withApp(async (app) => {
    const anon = await fetch(app.origin + "/app/overview", {
      redirect: "manual",
    });
    assert.equal(anon.status, 303);
    assert.equal(anon.headers.get("location"), "/login");
    const login = await fetch(app.origin + "/login");
    assert.equal(login.status, 200);
    assert.match(
      login.headers.get("content-security-policy"),
      /script-src 'self'/,
    );
    assert.doesNotMatch(
      login.headers.get("content-security-policy"),
      /unsafe-inline/,
    );
    assert.match(await login.text(), /app\.js/);
    for (const file of [
      "/ui/app.css",
      "/ui/app.js",
      "/ui/symbol.svg",
      "/ui/font.woff2",
    ])
      assert.equal((await fetch(app.origin + file)).status, 200);
    const a = await actor(app);
    const page = await fetch(app.origin + "/app/review", {
      headers: { Cookie: a.c.cookie },
      redirect: "manual",
    });
    assert.equal(page.status, 200);
    assert.match(page.headers.get("cache-control"), /no-store/);
    const session = await a.c.call("/api/auth/get-session");
    assert.equal(session.value.user.email, a.email);
    for (const p of [
      "/ui/../src/server.mjs",
      "/ui/unknown.js",
      "/.local/auth-secret",
      "/atlas/src/server.mjs",
      "/app/unknown",
    ])
      assert.equal(
        (
          await fetch(app.origin + p, {
            headers: { Cookie: a.c.cookie },
            redirect: "manual",
          })
        ).status,
        404,
      );
    await a.c.call("/api/auth/sign-out", { method: "POST", body: {} });
    assert.equal(
      (
        await fetch(app.origin + "/app/review", {
          headers: { Cookie: a.c.cookie },
          redirect: "manual",
        })
      ).status,
      303,
    );
  }));
test("Question, source passages, original downloads and deterministic queues retain current tenant/document authority", () =>
  withApp(async (app) => {
    const a = await actor(app),
      b = await actor(app, { tenantId: a.tenantId, role: "viewer" }),
      other = await actor(app),
      x = await caseWithSource(a);
    let snap = (await a.c.call(x.at)).value;
    assert.equal(snap.investigation.question, definition.question);
    assert.equal(snap.passages.length, 4);
    assert.equal(snap.activityTotal, 2);
    const d = snap.documents[0],
      download =
        x.at + "/documents/" + d.id + "/versions/" + d.versionId + "/download";
    const original = await fetch(app.origin + download, {
      headers: { Cookie: a.c.cookie },
    });
    assert.equal(original.status, 200);
    assert.match(original.headers.get("content-disposition"), /^attachment/);
    assert.deepEqual(Buffer.from(await original.arrayBuffer()), fixture);
    const passages = (await a.c.call(x.at + "/documents/" + d.id + "/passages"))
      .value;
    assert.equal(passages.total, 4);
    assert.equal(passages.passages[0].state, "extracted");
    const version2 = (
      await a.c.call(x.at + "/documents", {
        method: "POST",
        expected: 201,
        body: {
          name: "synthetic-register.csv",
          mime: "text/csv",
          contentBase64: fixture.toString("base64"),
          documentId: d.id,
        },
      })
    ).value;
    for (const versionId of [d.versionId, version2.versionId]) {
      const page = (
        await a.c.call(
          x.at + "/documents/" + d.id + "/passages?versionId=" + versionId,
        )
      ).value;
      assert.equal(page.total, 4);
      assert.ok(page.passages.every((p) => p.versionId === versionId));
    }
    await a.c.call(
      x.at + "/documents/" + d.id + "/passages?versionId=foreign-version",
      { expected: 404 },
    );
    snap = (await a.c.call(x.at)).value;

    for (const role of ["credit", "document", "risk"]) {
      const tasks = (await a.c.call(x.at + "/analyst-tasks?role=" + role))
        .value;
      assert.equal(tasks.provider.modelConnected, false);
      assert.equal(tasks.humanReviewRequired, true);
      assert.ok(
        tasks.tasks.every((t) =>
          t.recordIds.every((id) => snap.records.some((r) => r.id === id)),
        ),
      );
    }
    await a.c.call(x.at + "/analyst-tasks?role=autonomous", { expected: 400 });
    await a.c.call(x.at + "/grants", {
      method: "POST",
      body: { userId: b.userId },
    });
    for (const who of [b, other])
      for (const suffix of [
        "",
        "/documents/" + d.id + "/passages",
        "/documents/" + d.id + "/versions/" + d.versionId + "/download",
        "/analyst-tasks?role=credit",
        "/activity",
      ]) {
        const response = await fetch(app.origin + x.at + suffix, {
          headers: { Cookie: who.c.cookie },
        });
        assert.equal(response.status, 404);
      }
    await a.c.call(x.at + "/grants", {
      method: "POST",
      body: { userId: b.userId, documentId: d.id },
    });
    await b.c.call(x.at);
    app.domain
      .prepare("DELETE FROM document_grants WHERE document_id=? AND user_id=?")
      .run(d.id, b.userId);
    assert.equal(
      (await fetch(app.origin + download, { headers: { Cookie: b.c.cookie } }))
        .status,
      404,
    );
  }));
test("Analytical report review is hash-bound, append-only, role checked and stale-input aware", () =>
  withApp(async (app) => {
    const a = await actor(app),
      viewer = await actor(app, { tenantId: a.tenantId, role: "viewer" }),
      x = await caseWithSource(a);
    const snap = (await a.c.call(x.at)).value;
    for (const r of snap.records) {
      const n = r.sourceKey.endsWith("-a")
        ? 1
        : r.sourceKey.endsWith("-b")
          ? 2
          : 3;
      await a.c.call(x.at + "/records/" + r.id + "/review", {
        method: "POST",
        body: {
          expectedRevision: 0,
          decision: "accept",
          reason: "Human review of the actual synthetic source row.",
          obligationId: "obligation-" + n,
          positionId: "position-" + n,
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
    assert.equal(run.countedOnce, "110000.00");
    const reviewAt = x.at + "/runs/" + run.id + "/review",
      payload = {
        resultHash: run.resultHash,
        decision: "reviewed",
        reason: "Reviewed synthetic arithmetic and source references.",
      };
    await a.c.call(reviewAt, {
      method: "POST",
      expected: 409,
      body: { ...payload, resultHash: "0".repeat(64) },
    });
    await a.c.call(reviewAt, { method: "POST", expected: 201, body: payload });
    await a.c.call(x.at + "/grants", {
      method: "POST",
      body: { userId: viewer.userId, documentId: snap.documents[0].id },
    });
    await viewer.c.call(reviewAt, {
      method: "POST",
      expected: 403,
      body: payload,
    });
    let current = (await a.c.call(x.at)).value;
    assert.equal(current.runReviews.length, 1);
    assert.throws(
      () => app.domain.prepare("UPDATE run_reviews SET decision=?").run("hold"),
      /immutable/,
    );
    const r = current.records[0];
    await a.c.call(x.at + "/records/" + r.id + "/review", {
      method: "POST",
      body: {
        expectedRevision: 1,
        decision: "accept",
        reason:
          "Second review preserves financial values but changes accepted provenance.",
        obligationId: r.obligationId,
        positionId: r.positionId,
      },
    });
    await a.c.call(reviewAt, { method: "POST", expected: 409, body: payload });
    await a.c.call(reviewAt, {
      method: "POST",
      expected: 201,
      body: { ...payload, decision: "hold" },
    });
    assert.equal((await a.c.call(x.at)).value.runReviews.length, 2);
    assert.equal(
      (await a.c.call(x.at + "/runs/" + run.id + "/replay")).value.reproduced,
      true,
    );
  }));

test("Read-only session checks support navigation while sign-in attempts remain separately limited", () =>
  withApp(async (app) => {
    const a = await actor(app);
    for (let i = 0; i < 105; i++) await a.c.call("/api/auth/get-session");
    for (let i = 0; i < 4; i++)
      await a.c.call("/api/auth/sign-in/email", {
        method: "POST",
        expected: 401,
        body: { email: a.email, password: "An incorrect synthetic password." },
      });
    await a.c.call("/api/auth/sign-in/email", {
      method: "POST",
      expected: 429,
      body: { email: a.email, password: "An incorrect synthetic password." },
    });
  }));
