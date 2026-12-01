/** Adapted from audited archived auth-core/database/provision patterns, not archived execution. */
import { betterAuth } from "better-auth";
import { getMigrations } from "better-auth/db/migration";
import { DatabaseSync } from "node:sqlite";
import {
  readFileSync,
  writeFileSync,
  existsSync,
  chmodSync,
  mkdirSync,
  statSync,
} from "node:fs";
import path from "node:path";
import { randomBytes, randomUUID } from "node:crypto";
import { uid, transaction, audit } from "./store.mjs";
export async function createIdentity(directory, origin) {
  if (
    !/^http:\/\/127\.0\.0\.1:\d{4,5}$/.test(origin) ||
    Number(new URL(origin).port) < 1024
  )
    throw Error(
      "Identity is restricted to the explicit local HTTP development origin.",
    );
  mkdirSync(directory, { recursive: true, mode: 0o700 });
  chmodSync(directory, 0o700);
  const key = path.join(directory, "auth-secret");
  if (!existsSync(key))
    writeFileSync(key, randomBytes(48).toString("base64url"), {
      mode: 0o600,
      flag: "wx",
    });
  if (statSync(key).mode & 0o077)
    throw Error("Private local auth-secret permissions must be0600.");
  const secret = readFileSync(key, "utf8").trim();
  if (secret.length < 40) throw Error("Invalid local secret.");
  const file = path.join(directory, "auth.sqlite"),
    db = new DatabaseSync(file);
  chmodSync(file, 0o600);
  db.exec(
    "PRAGMA journal_mode=WAL; PRAGMA foreign_keys=ON; PRAGMA busy_timeout=5000;",
  );
  const config = (provision) => ({
    appName: "STONEWARD Atlas local synthetic workspace",
    database: db,
    baseURL: origin,
    secret,
    trustedOrigins: [origin],
    logger: { disabled: true },
    emailAndPassword: {
      enabled: true,
      disableSignUp: !provision,
      minPasswordLength: 15,
      maxPasswordLength: 128,
      autoSignIn: false,
    },
    databaseHooks: {
      session: {
        create: {
          before: async (session) => ({
            data: {
              ...session,
              expiresAt: new Date(
                Math.min(
                  new Date(session.expiresAt).getTime(),
                  Date.now() + 3600000,
                ),
              ),
            },
          }),
        },
      },
    },
    session: {
      expiresIn: 3600,
      disableSessionRefresh: true,
      cookieCache: { enabled: false },
    },
    rateLimit: {
      enabled: true,
      storage: "database",
      window: 60,
      max: 100,
      customRules: {
        "/sign-in/email": { window: 60, max: 5 },
        "/get-session": { window: 60, max: 1000 },
      },
    },
    advanced: {
      database: { generateId: () => randomUUID() },
      cookiePrefix: "stoneward-atlas",
      ipAddress: { ipAddressHeaders: ["x-atlas-socket-ip"] },
      defaultCookieAttributes: {
        httpOnly: true,
        sameSite: "strict",
        path: "/",
      },
      useSecureCookies: false,
    },
  });
  const auth = betterAuth(config(false));
  await (await getMigrations(auth.options)).runMigrations();
  return {
    auth,
    db,
    async provision(
      domain,
      { email, name, password, tenantId, tenantName, role = "analyst" },
    ) {
      if (!["owner", "admin", "analyst", "reviewer", "viewer"].includes(role))
        throw Error("Invalid role");
      if (!tenantName && !tenantId)
        throw Error("Tenant name or existing tenant ID required.");
      if (
        tenantId &&
        !domain.prepare("SELECT id FROM tenants WHERE id=?").get(tenantId)
      )
        throw Error("Tenant does not exist.");
      const created = await betterAuth(config(true)).api.signUpEmail({
          body: { email, name, password },
        }),
        id = tenantId || uid();
      try {
        transaction(domain, () => {
          if (!tenantId)
            domain
              .prepare("INSERT INTO tenants VALUES(?,?)")
              .run(id, tenantName);
          domain
            .prepare("INSERT INTO memberships VALUES(?,?,?,1)")
            .run(id, created.user.id, role);
          audit(
            domain,
            { tenantId: id, userId: created.user.id },
            null,
            "identity.operator-provisioned",
            created.user.id,
          );
        });
      } catch (e) {
        db.prepare("DELETE FROM user WHERE id=?").run(created.user.id);
        throw e;
      }
      return { tenantId: id, userId: created.user.id, role };
    },
    close() {
      db.close();
    },
  };
}
