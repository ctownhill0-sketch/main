import test from "node:test";
import assert from "node:assert/strict";
import { randomUUID } from "node:crypto";
import { readFile } from "node:fs/promises";
import { createAtlasServer } from "../src/server.mjs";
import { localClient } from "../src/client.mjs";
const fixture = await readFile(
    new URL("../fixtures/principal-register.csv", import.meta.url),
  ),
  expected = JSON.parse(
    await readFile(
      new URL("../fixtures/expected.json", import.meta.url),
      "utf8",
    ),
  );
test("Real authenticated persistent investigation: import, review, exact calculation, evidence report and restart replay", async () => {
  const directory = "atlas/.local/test-" + randomUUID();
  let app = await createAtlasServer({ directory, port: 0 });
  try {
    const password = randomUUID() + "Aa1!",
      owner = await app.identity.provision(app.domain, {
        email: "owner@example.test",
        name: "Synthetic operator",
        password,
        tenantName: "Synthetic fund",
        role: "owner",
      }),
      client = localClient(app.origin);
    await client.signIn("owner@example.test", password);
    const base = "/api/tenants/" + owner.tenantId + "/investigations";
    const created = (
        await client.call(base, {
          method: "POST",
          expected: 201,
          body: {
            title: "Synthetic principal reconciliation",
            lenderId: expected.lenderId,
            currency: "USD",
            asOf: expected.asOf,
          },
        })
      ).value,
      at = base + "/" + created.id;
    const imported = (
      await client.call(at + "/documents", {
        method: "POST",
        expected: 201,
        body: {
          name: "principal-register.csv",
          mime: "text/csv",
          contentBase64: fixture.toString("base64"),
        },
      })
    ).value;
    assert.equal(imported.recordIds.length, 4);
    assert.equal(imported.passages.length, 4);
    await client.call(at + "/calculations", {
      method: "POST",
      body: {},
      expected: 422,
    });
    let data = (await client.call(at)).value;
    assert.equal(data.entities.length, 3);
    assert.equal(data.obligations.length, 0);
    for (const r of data.records) {
      const number = r.sourceKey.endsWith("-a")
        ? 1
        : r.sourceKey.endsWith("-b")
          ? 2
          : 3;
      await client.call(at + "/records/" + r.id + "/review", {
        method: "POST",
        body: {
          expectedRevision: 0,
          decision: "accept",
          reason: "Reviewed against the explicitly synthetic source register.",
          obligationId: "obligation-" + number,
          positionId: "fund-position-" + number,
        },
      });
    }
    const calculated = (
      await client.call(at + "/calculations", {
        method: "POST",
        expected: 201,
        body: {},
      })
    ).value;
    for (const k of ["gross", "duplicateExclusions", "countedOnce"])
      assert.equal(calculated[k], expected[k]);
    assert.equal(
      calculated.trace.filter((r) => r.treatment === "duplicate-representation")
        .length,
      1,
    );
    const report = (
      await client.call(at + "/runs/" + calculated.id + "/report")
    ).value;
    assert.equal(report.reproduced, true);
    assert.equal(report.input.records.length, 4);
    assert.ok(
      report.input.records.every(
        (r) =>
          r.evidence.reference.startsWith("row:") &&
          r.reviewHistory.length === 1,
      ),
    );
    const passage = (
      await client.call(at + "/passages/" + data.records[0].evidence.id)
    ).value;
    assert.ok(passage.text.includes("synthetic-"));
    assert.equal(passage.state, "extracted");
    data = (await client.call(at)).value;
    assert.equal(data.obligations.length, 3);
    assert.equal(data.positions.length, 3);
    const oldHash = calculated.resultHash;
    await app.close();
    app = await createAtlasServer({ directory, port: 0 });
    const resumed = localClient(app.origin);
    await resumed.signIn("owner@example.test", password);
    const replay = (
      await resumed.call(at + "/runs/" + calculated.id + "/replay")
    ).value;
    assert.equal(replay.result.resultHash, oldHash);
    assert.equal(replay.reproduced, true);
    assert.throws(
      () =>
        app.domain
          .prepare("UPDATE runs SET result_json=? WHERE id=?")
          .run("{}", calculated.id),
      /immutable/,
    );
    app.domain.exec("DROP TRIGGER runs_no_update");
    const stored = JSON.parse(
      app.domain
        .prepare("SELECT result_json FROM runs WHERE id=?")
        .get(calculated.id).result_json,
    );
    stored.countedOnce = "0.01";
    app.domain
      .prepare("UPDATE runs SET result_json=? WHERE id=?")
      .run(JSON.stringify(stored), calculated.id);
    await resumed.call(at + "/runs/" + calculated.id + "/report", {
      expected: 422,
    });
  } finally {
    await app.close();
  }
});
