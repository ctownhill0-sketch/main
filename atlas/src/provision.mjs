/** Local operator provisioning only. Password is hidden; never accepted in argv or written to reports. */
import { createInterface } from "node:readline/promises";
import { Writable } from "node:stream";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { z } from "zod";
import { openStore } from "./store.mjs";
import { createIdentity } from "./auth.mjs";
import { acquireWorkspaceLock } from "./backup.mjs";
if (!process.stdin.isTTY || process.argv.length > 2)
  throw Error(
    "Use the interactive local provisioner in a terminal; passwords are not accepted in arguments or pipes.",
  );
let muted = false;
const output = new Writable({
    write(chunk, encoding, callback) {
      if (!muted) process.stdout.write(chunk, encoding);
      callback();
    },
  }),
  rl = createInterface({ input: process.stdin, output, terminal: true });
let identity, db, release;
try {
  const name = await rl.question("Name: "),
    email = await rl.question("Email: "),
    tenantId = (
      await rl.question("Existing tenant ID (leave blank to create one): ")
    ).trim(),
    tenantName = tenantId ? "" : await rl.question("Synthetic tenant name: "),
    role =
      (
        await rl.question(
          "Role (owner/admin/analyst/reviewer/viewer; default analyst): ",
        )
      ).trim() || "analyst";
  process.stdout.write("Password (15-128 characters, hidden): ");
  muted = true;
  const password = await rl.question("");
  muted = false;
  process.stdout.write("\n");
  const input = z
      .strictObject({
        name: z.string().trim().min(2).max(120),
        email: z.email().max(254),
        password: z.string().min(15).max(128),
        tenantName: z.string().max(120),
        role: z.enum(["owner", "admin", "analyst", "reviewer", "viewer"]),
      })
      .parse({ name, email, password, tenantName, role }),
    directory = process.env.ATLAS_LOCAL_DIR
      ? path.resolve(process.env.ATLAS_LOCAL_DIR)
      : fileURLToPath(new URL("../.local/workspace", import.meta.url)),
    origin = "http://127.0.0.1:" + Number(process.env.ATLAS_PORT || 4100);
  release = acquireWorkspaceLock(directory);
  db = openStore(directory);
  identity = await createIdentity(directory, origin);
  const result = await identity.provision(db, {
    ...input,
    ...(tenantId ? { tenantId } : {}),
  });
  console.log(JSON.stringify(result, null, 2));
  console.log(
    "Local synthetic-data identity provisioned. No email, invitation or external identity verification occurred.",
  );
} catch {
  console.error(
    "Provisioning failed. Check local configuration and valid inputs. No password was logged.",
  );
  process.exitCode = 1;
} finally {
  muted = false;
  rl.close();
  identity?.close();
  db?.close();
  release?.();
}
