/**
 * List (default) or delete (--yes) the throwaway stores that Atlas tests and the
 * browser harness leave in atlas/.local/. Only these exact test prefixes match;
 * demonstration workspaces (app-demo-*, demo-*), the default workspace and any
 * other directory are never touched.
 */
import { readdir, rm, stat } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";

const root = fileURLToPath(new URL("../.local/", import.meta.url));
const TEST_PREFIX = /^(?:test-|analyst-review-|pdf-protocol-|recovery-|browser-|measure-phase2-)[0-9a-z-]*[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/;
const remove = process.argv.includes("--yes");
let entries = [];
try {
  entries = await readdir(root, { withFileTypes: true });
} catch (error) {
  if (error.code !== "ENOENT") throw error;
}
const targets = entries.filter((e) => e.isDirectory() && TEST_PREFIX.test(e.name)).map((e) => e.name).sort();
for (const name of targets) {
  if (remove) await rm(path.join(root, name), { recursive: true, force: true });
}
const kept = entries.filter((e) => !targets.includes(e.name)).map((e) => e.name);
console.log(JSON.stringify({ root, testStores: targets.length, removed: remove ? targets.length : 0, kept, hint: remove ? undefined : "Re-run with --yes to delete the listed test stores." }, null, 2));
