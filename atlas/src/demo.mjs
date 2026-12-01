/** Reproducible real local HTTP investigation, not a mock service or public example. */
import path from "node:path";
import { fileURLToPath } from "node:url";
import { randomUUID } from "node:crypto";
import { readFile, writeFile } from "node:fs/promises";
import { createAtlasServer } from "./server.mjs";
import { localClient } from "./client.mjs";
const root = fileURLToPath(new URL("..", import.meta.url)),
  directory = path.join(root, ".local", "demo-" + randomUUID()),
  expected = JSON.parse(
    await readFile(
      new URL("../fixtures/expected.json", import.meta.url),
      "utf8",
    ),
  ),
  csv = await readFile(
    new URL("../fixtures/principal-register.csv", import.meta.url),
  ),
  app = await createAtlasServer({ directory, port: 0 });
try {
  const password = randomUUID() + "Aa1!",
    operator = await app.identity.provision(app.domain, {
      email: "synthetic-operator@example.test",
      name: "Synthetic review operator",
      password,
      tenantName: "Synthetic development fund",
      role: "owner",
    }),
    client = localClient(app.origin);
  await client.signIn("synthetic-operator@example.test", password);
  const base = "/api/tenants/" + operator.tenantId + "/investigations",
    created = (
      await client.call(base, {
        method: "POST",
        expected: 201,
        body: {
          title: "Synthetic source-register reconciliation",
          lenderId: expected.lenderId,
          currency: expected.currency,
          asOf: expected.asOf,
        },
      })
    ).value,
    at = base + "/" + created.id;
  await client.call(at + "/documents", {
    method: "POST",
    expected: 201,
    body: {
      name: "principal-register.csv",
      mime: "text/csv",
      contentBase64: csv.toString("base64"),
    },
  });
  const blocked = await client.call(at + "/calculations", {
    method: "POST",
    expected: 422,
    body: {},
  });
  if (blocked.value.error !== "unresolved_classification")
    throw Error("Review gate failed.");
  const snapshot = (await client.call(at)).value;
  for (const r of snapshot.records) {
    const n = r.sourceKey.endsWith("-a")
      ? 1
      : r.sourceKey.endsWith("-b")
        ? 2
        : 3;
    await client.call(at + "/records/" + r.id + "/review", {
      method: "POST",
      body: {
        expectedRevision: 0,
        decision: "accept",
        reason:
          "Explicit human test decision against the separate synthetic fixture.",
        obligationId: "obligation-" + n,
        positionId: "fund-position-" + n,
      },
    });
  }
  const result = (
    await client.call(at + "/calculations", {
      method: "POST",
      expected: 201,
      body: {},
    })
  ).value;
  for (const k of ["gross", "duplicateExclusions", "countedOnce"])
    if (result[k] !== expected[k])
      throw Error("Independent expected result mismatch: " + k);
  const report = (await client.call(at + "/runs/" + result.id + "/report"))
      .value,
    replay = (await client.call(at + "/runs/" + result.id + "/replay")).value;
  if (!report.reproduced || replay.result.resultHash !== result.resultHash)
    throw Error("Reproduction failed.");
  const output = path.join(directory, "investigation-report.json");
  await writeFile(output, JSON.stringify(report, null, 2) + "\n", {
    mode: 0o600,
    flag: "wx",
  });
  await writeFile(
    path.join(directory, "verification.json"),
    JSON.stringify(
      {
        syntheticOnly: true,
        reviewGate: blocked.value.error,
        expected: {
          gross: expected.gross,
          duplicates: expected.duplicateExclusions,
          countedOnce: expected.countedOnce,
        },
        actual: result,
        reproduced: replay.reproduced,
        reportPath: output,
      },
      null,
      2,
    ) + "\n",
    { mode: 0o600, flag: "wx" },
  );
  console.log(
    JSON.stringify(
      {
        syntheticOnly: true,
        directory,
        report: output,
        gross: result.gross,
        duplicateExclusions: result.duplicateExclusions,
        countedOnce: result.countedOnce,
        resultHash: result.resultHash,
        reproduced: report.reproduced,
        liveAI: false,
      },
      null,
      2,
    ),
  );
} finally {
  await app.close();
}
