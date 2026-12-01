/** Fresh browser-ready synthetic workspace. Credentials stay in an owner-only local file. */
import { randomUUID, randomBytes } from "node:crypto";
import { readFile, writeFile } from "node:fs/promises";
import { fileURLToPath } from "node:url";
import path from "node:path";
import { createAtlasServer } from "./server.mjs";
import { localClient } from "./client.mjs";
const directory = fileURLToPath(
  new URL("../.local/app-demo-" + randomUUID() + "/", import.meta.url),
);
const app = await createAtlasServer({
  directory,
  port: Number(process.env.ATLAS_PORT || 4110),
});
try {
  const password = randomBytes(30).toString("base64url"),
    email = "synthetic-analyst@example.test";
  const operator = await app.identity.provision(app.domain, {
    email,
    password,
    name: "Synthetic analyst",
    tenantName: "Synthetic development fund",
    role: "owner",
  });
  const client = localClient(app.origin);
  await client.signIn(email, password);
  const base = "/api/tenants/" + operator.tenantId + "/investigations";
  const inv = (
    await client.call(base, {
      method: "POST",
      expected: 201,
      body: {
        title: "Synthetic principal reconciliation",
        question:
          "Which funded principal is counted once for the synthetic fund at the selected date?",
        lenderId: "synthetic-fund",
        currency: "USD",
        asOf: "2026-11-01",
      },
    })
  ).value;
  const bytes = await readFile(
    new URL("../fixtures/principal-register.csv", import.meta.url),
  );
  await client.call(base + "/" + inv.id + "/documents", {
    method: "POST",
    expected: 201,
    body: {
      name: "principal-register.csv",
      mime: "text/csv",
      contentBase64: bytes.toString("base64"),
    },
  });
  const credentials = path.join(directory, "operator.json");
  await writeFile(
    credentials,
    JSON.stringify(
      { syntheticOnly: true, origin: app.origin, email, password },
      null,
      2,
    ) + "\n",
    { mode: 0o600, flag: "wx" },
  );
  await client.call("/api/auth/sign-out", { method: "POST", body: {} });
  console.log(
    JSON.stringify(
      {
        url: app.origin + "/login",
        directory,
        credentialsFile: credentials,
        syntheticOnly: true,
        sourceRecords: 4,
        reviewRequired: true,
        message:
          "Open the private credential file locally to sign in. Credentials are not printed. No record was automatically accepted.",
      },
      null,
      2,
    ),
  );
  for (const signal of ["SIGINT", "SIGTERM"])
    process.once(signal, async () => {
      await app.close();
      process.exit(0);
    });
} catch (error) {
  await app.close();
  throw error;
}
