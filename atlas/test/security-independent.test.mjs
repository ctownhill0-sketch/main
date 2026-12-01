/** Independent adversarial checks: fresh local synthetic identities/storage only.
 * No archived code, credentials, database or marketing fixture is executed/copied. */
import test from "node:test";
import assert from "node:assert/strict";
import http from "node:http";
import { mkdir, mkdtemp } from "node:fs/promises";
import { fileURLToPath } from "node:url";
import path from "node:path";
import { randomBytes, randomUUID } from "node:crypto";
import { createAtlasServer } from "../src/server.mjs";
import { parseUpload } from "../src/ingest.mjs";
import { DomainError } from "../src/domain.mjs";

const root = fileURLToPath(new URL("../../", import.meta.url));
const directory = path.join(
  root,
  "artifacts/engineering-takeover-20261125/archive-audit/security-independent",
);
async function withApp(run) {
  await mkdir(directory, { recursive: true, mode: 0o700 });
  const folder = await mkdtemp(path.join(directory, "case-"));
  const app = await createAtlasServer({ directory: folder, port: 0 });
  try {
    await run(app);
  } finally {
    await app.close();
  }
}
async function session(app) {
  const email = "synthetic-" + randomUUID() + "@example.test",
    password = randomBytes(30).toString("base64url");
  const actor = await app.identity.provision(app.domain, {
    email,
    password,
    name: "Synthetic independent security test",
    tenantName: "Synthetic independent tenant",
    role: "owner",
  });
  const response = await fetch(app.origin + "/api/auth/sign-in/email", {
    method: "POST",
    headers: { Origin: app.origin, "Content-Type": "application/json" },
    body: JSON.stringify({ email, password, rememberMe: false }),
  });
  assert.equal(
    response.status,
    200,
    "Fresh operator-provisioned synthetic account must sign in.",
  );
  const cookie = response.headers
    .getSetCookie()
    .map((c) => c.split(";")[0])
    .join("; ");
  assert.ok(cookie.length, "A real provider cookie is required.");
  return { ...actor, cookie, signInBody: await response.json() };
}
function credentialPaths(value, prefix = "") {
  const found = [];
  if (!value || typeof value !== "object") return found;
  for (const [key, v] of Object.entries(value)) {
    const at = prefix ? prefix + "." + key : key;
    if (
      ["token", "password", "accessToken", "refreshToken", "idToken"].includes(
        key,
      ) &&
      v
    )
      found.push(at);
    if (v && typeof v === "object") found.push(...credentialPaths(v, at));
  }
  return found;
}
const authPost = (app, cookie, endpoint, body = {}) =>
  fetch(app.origin + "/api/auth/" + endpoint, {
    method: "POST",
    headers: {
      Origin: app.origin,
      Cookie: cookie,
      "Content-Type": "application/json",
    },
    body: JSON.stringify(body),
  });

test("independent auth sign-in response does not serialize provider credentials", () =>
  withApp(async (app) => {
    const user = await session(app);
    const paths = credentialPaths(user.signInBody);
    assert.equal(
      paths.length,
      0,
      "Provider credential fields must not be returned in the local sign-in DTO: " +
        paths.join(", "),
    );
  }));
test("independent session view does not expose an HttpOnly credential through JSON", () =>
  withApp(async (app) => {
    const user = await session(app);
    const response = await fetch(app.origin + "/api/auth/get-session", {
      headers: { Cookie: user.cookie },
    });
    assert.equal(response.status, 200);
    const paths = credentialPaths(await response.json());
    assert.equal(
      paths.length,
      0,
      "Provider credential fields must not be returned in the local session DTO: " +
        paths.join(", "),
    );
  }));
test("independent nonpersistent session cannot silently exceed the configured one-hour cap", () =>
  withApp(async (app) => {
    const user = await session(app);
    const rows = app.identity.db.prepare("SELECT expiresAt FROM session").all();
    assert.equal(rows.length, 1);
    const expiry = new Date(
      typeof rows[0].expiresAt === "number"
        ? rows[0].expiresAt
        : rows[0].expiresAt,
    ).getTime();
    assert.ok(Number.isFinite(expiry));
    assert.ok(
      expiry <= Date.now() + 3602000,
      "Provider nonpersistent branch must honor the explicit local lifetime.",
    );
  }));
test("independent partial-body mutation loses authority after concurrent real sign-out", () =>
  withApp(async (app) => {
    const user = await session(app),
      payload = JSON.stringify({
        title: "Synthetic delayed investigation",
        lenderId: "synthetic-lender",
        currency: "USD",
        asOf: "2026-11-25",
      });
    let request;
    const response = new Promise((resolve, reject) => {
      request = http.request(
        app.origin + "/api/tenants/" + user.tenantId + "/investigations",
        {
          method: "POST",
          headers: {
            Origin: app.origin,
            Cookie: user.cookie,
            "Content-Type": "application/json",
            "Content-Length": Buffer.byteLength(payload),
          },
        },
        (res) => {
          const parts = [];
          res.on("data", (c) => parts.push(c));
          res.on("end", () =>
            resolve({
              status: res.statusCode,
              body: Buffer.concat(parts).toString(),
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
      const logout = await authPost(app, user.cookie, "sign-out");
      assert.ok(
        logout.ok,
        "Control sign-out must succeed before the delayed body completes.",
      );
      request.end(payload.slice(1));
      const result = await response;
      assert.equal(
        result.status,
        401,
        "A session captured before reading a delayed request body must not authorize its later mutation.",
      );
      assert.equal(
        app.domain.prepare("SELECT COUNT(*) n FROM investigations").get().n,
        0,
      );
    } finally {
      request.destroy();
    }
  }));
test("independent failed database revocation is never acknowledged as successful logout", () =>
  withApp(async (app) => {
    const user = await session(app);
    app.identity.db.exec(
      "CREATE TRIGGER independent_refuse_session_delete BEFORE DELETE ON session BEGIN SELECT RAISE(ABORT,'synthetic test refusal'); END;",
    );
    const logout = await authPost(app, user.cookie, "sign-out");
    const replay = await fetch(app.origin + "/api/tenants", {
      headers: { Cookie: user.cookie },
    });
    assert.ok(
      !(logout.ok && replay.status === 200),
      "Successful logout with an accepted old cookie is a false revocation acknowledgement.",
    );
  }));
test("independent authentication body limit precedes provider parsing", () =>
  withApp(async (app) => {
    const response = await fetch(app.origin + "/api/auth/sign-in/email", {
      method: "POST",
      headers: { Origin: app.origin, "Content-Type": "application/json" },
      body: JSON.stringify({ padding: "x".repeat(18000) }),
    });
    assert.equal(response.status, 413);
  }));
test("independent largest bounded canonical base64 never overflows a validation regex stack", async () => {
  const contentBase64 = Buffer.alloc(4 * 1024 * 1024, 65).toString("base64");
  await assert.rejects(
    () =>
      parseUpload({
        name: "synthetic-large.csv",
        mime: "text/csv",
        contentBase64,
      }),
    (e) =>
      e instanceof DomainError &&
      ["invalid_csv", "invalid_upload"].includes(e.code),
    "An invalid CSV at the maximum permitted byte size must fail as a bounded domain error, not a RangeError.",
  );
});
