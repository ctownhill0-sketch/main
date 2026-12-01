/** Cold, private local backups. Application lock cooperation is required; no live or archived stores are accessed implicitly. */
import { DatabaseSync, backup as sqliteBackup } from "node:sqlite";
import {
  mkdirSync,
  lstatSync,
  realpathSync,
  readFileSync,
  writeFileSync,
  unlinkSync,
  rmdirSync,
  existsSync,
  constants,
} from "node:fs";
import {
  open,
  readFile,
  writeFile,
  chmod,
  readdir,
  copyFile,
} from "node:fs/promises";
import { createHash, randomUUID } from "node:crypto";
import path from "node:path";
import { fileURLToPath } from "node:url";
const FILES = Object.freeze(["auth.sqlite", "domain.sqlite", "auth-secret"]);
const FORMAT = "atlas.local-backup/1";
export class BackupError extends Error {
  constructor(code, message) {
    super(message);
    this.name = "BackupError";
    this.code = code;
  }
}
const reject = (code, message) => {
  throw new BackupError(code, message);
};
const privateMode = (s) => (s.mode & 0o077) === 0;
function existingDirectory(directory) {
  const full = path.resolve(directory),
    info = lstatSync(full);
  if (
    !info.isDirectory() ||
    info.isSymbolicLink() ||
    realpathSync(full) !== full
  )
    reject(
      "unsafe_path",
      "Use an existing real private directory without symlink ancestors.",
    );
  if (!privateMode(info))
    reject(
      "unsafe_permissions",
      "The local data directory must be owner-only.",
    );
  return full;
}
function existingFile(file) {
  const info = lstatSync(file);
  if (!info.isFile() || info.isSymbolicLink() || !privateMode(info))
    reject(
      "unsafe_file",
      "Private backup inputs must be regular owner-only files.",
    );
  if (info.size > 1024 * 1024 * 1024)
    reject(
      "limit_exceeded",
      "A local backup input exceeds the one-GiB development limit.",
    );
  return info;
}
/** Every application/provisioner must acquire this before opening either store. No stale-lock removal occurs. */
export function acquireWorkspaceLock(directory) {
  const full = path.resolve(directory);
  mkdirSync(full, { recursive: true, mode: 0o700 });
  existingDirectory(full);
  const lock = path.join(full, ".atlas-process-lock"),
    nonce = randomUUID();
  try {
    mkdirSync(lock, { mode: 0o700 });
  } catch (e) {
    if (e.code === "EEXIST")
      reject(
        "workspace_busy",
        "Workspace is locked. Stop its service/provisioner before backup or reuse; stale locks require operator inspection.",
      );
    throw e;
  }
  const owner = path.join(lock, "owner.json");
  try {
    writeFileSync(
      owner,
      JSON.stringify({
        pid: process.pid,
        nonce,
        acquiredAt: new Date().toISOString(),
      }) + "\n",
      { mode: 0o600, flag: "wx" },
    );
  } catch (e) {
    // This invocation alone created an empty lock directory.
    try {
      rmdirSync(lock);
    } catch {}
    throw e;
  }
  let released = false;
  return () => {
    if (released) return;
    const info = lstatSync(lock),
      file = lstatSync(owner);
    if (
      !info.isDirectory() ||
      info.isSymbolicLink() ||
      !file.isFile() ||
      file.isSymbolicLink()
    )
      reject(
        "lock_changed",
        "Workspace lock changed; it was left for operator inspection.",
      );
    const saved = JSON.parse(readFileSync(owner, "utf8"));
    if (saved.nonce !== nonce || saved.pid !== process.pid)
      reject(
        "lock_changed",
        "Workspace lock owner changed; it was not removed.",
      );
    unlinkSync(owner);
    rmdirSync(lock);
    released = true;
  };
}
async function digest(file) {
  existingFile(file);
  const handle = await open(file, constants.O_RDONLY | constants.O_NOFOLLOW);
  try {
    const info = await handle.stat(),
      hash = createHash("sha256");
    let bytes = 0;
    for await (const chunk of handle.createReadStream({ autoClose: false })) {
      bytes += chunk.length;
      hash.update(chunk);
    }
    if (bytes !== info.size)
      reject("integrity_failure", "Backup input changed while it was read.");
    return { bytes, sha256: hash.digest("hex") };
  } finally {
    await handle.close();
  }
}
function checkDatabase(file) {
  const db = new DatabaseSync(file, { readOnly: true });
  try {
    db.exec("PRAGMA query_only=ON; PRAGMA trusted_schema=OFF;");
    const integrity = db.prepare("PRAGMA integrity_check").all();
    if (
      integrity.length !== 1 ||
      Object.values(integrity[0])[0] !== "ok" ||
      db.prepare("PRAGMA foreign_key_check").all().length
    )
      reject(
        "database_integrity",
        "Backup database integrity or foreign-key verification failed.",
      );
    const tables = new Set(
      db
        .prepare("SELECT name FROM sqlite_master WHERE type='table'")
        .all()
        .map((r) => r.name),
    );
    const required =
      path.basename(file) === "auth.sqlite"
        ? ["user", "session", "account", "verification"]
        : [
            "schema_version",
            "tenants",
            "memberships",
            "investigations",
            "documents",
            "versions",
            "passages",
            "records",
            "reviews",
            "runs",
            "audit_events",
          ];
    if (required.some((name) => !tables.has(name)))
      reject(
        "database_schema",
        "Backup is not a supported Atlas identity/domain store.",
      );
    if (path.basename(file) === "domain.sqlite") {
      const versions = db.prepare("SELECT version FROM schema_version").all();
      if (versions.length !== 1 || versions[0].version !== 1)
        reject(
          "database_schema",
          "Backup domain schema is unsupported; no automatic migration was performed.",
        );
    }
  } finally {
    db.close();
  }
}
function sealDatabase(file) {
  // The SQLite backup inherits WAL mode. Convert only the new copy into a standalone
  // DELETE-journal database before hashing; never copy volatile WAL/SHM sidecars.
  const db = new DatabaseSync(file);
  try {
    db.exec("PRAGMA wal_checkpoint(TRUNCATE);");
    const mode = db.prepare("PRAGMA journal_mode=DELETE").get();
    if (Object.values(mode)[0] !== "delete")
      reject(
        "database_integrity",
        "Backup could not be sealed as a standalone database.",
      );
  } finally {
    db.close();
  }
}
function newDestination(target, source) {
  const full = path.resolve(target),
    parent = path.dirname(full);
  existingDirectory(parent);
  if (
    full === source ||
    full.startsWith(source + path.sep) ||
    source.startsWith(full + path.sep)
  )
    reject(
      "unsafe_path",
      "Backup and restore destinations must be separate from the source directory.",
    );
  if (existsSync(full))
    reject(
      "destination_exists",
      "Destination already exists; no overwrite or deletion is performed.",
    );
  try {
    mkdirSync(full, { mode: 0o700 });
  } catch (e) {
    if (e.code === "EEXIST")
      reject(
        "destination_exists",
        "Destination already exists; no overwrite is performed.",
      );
    throw e;
  }
  return full;
}
async function readManifest(directory) {
  const manifestPath = path.join(directory, "manifest.json");
  existingFile(manifestPath);
  if (lstatSync(manifestPath).size > 16384)
    reject("invalid_manifest", "Backup manifest exceeds the allowed size.");
  let m;
  try {
    m = JSON.parse(await readFile(manifestPath, "utf8"));
  } catch {
    reject("invalid_manifest", "Backup manifest is invalid.");
  }
  if (
    !m ||
    m.format !== FORMAT ||
    m.complete !== true ||
    m.encrypted !== false ||
    !Array.isArray(m.files) ||
    m.files.length !== FILES.length
  )
    reject(
      "invalid_manifest",
      "A completed supported local backup is required.",
    );
  if (
    Object.keys(m).sort().join(",") !==
    "complete,createdAt,encrypted,files,format,syntheticOnly"
  )
    reject("invalid_manifest", "Backup manifest contains unsupported fields.");
  if (
    m.syntheticOnly !== true ||
    typeof m.createdAt !== "string" ||
    !Number.isFinite(Date.parse(m.createdAt))
  )
    reject("invalid_manifest", "Backup manifest has invalid metadata.");
  for (const [i, f] of m.files.entries()) {
    if (
      !f ||
      f.name !== FILES[i] ||
      Object.keys(f).sort().join(",") !== "bytes,name,sha256" ||
      !Number.isSafeInteger(f.bytes) ||
      f.bytes < 1 ||
      !/^[a-f0-9]{64}$/.test(f.sha256)
    )
      reject(
        "invalid_manifest",
        "Backup manifest has an invalid fixed-file inventory.",
      );
  }
  const entries = await readdir(directory);
  if (entries.some((name) => ![...FILES, "manifest.json"].includes(name)))
    reject(
      "invalid_manifest",
      "Backup contains an unexpected file; restore was refused.",
    );
  return m;
}
export async function verifyBackup(backupDirectory) {
  const directory = existingDirectory(backupDirectory),
    manifest = await readManifest(directory);
  for (const expected of manifest.files) {
    const actual = await digest(path.join(directory, expected.name));
    if (actual.bytes !== expected.bytes || actual.sha256 !== expected.sha256)
      reject("integrity_failure", "Backup contents do not match the manifest.");
  }
  const key = await readFile(path.join(directory, "auth-secret"));
  if (key.length < 40 || key.length > 512)
    reject("invalid_secret", "Backup has an invalid local identity secret.");
  for (const name of FILES.filter((n) => n.endsWith(".sqlite")))
    checkDatabase(path.join(directory, name));
  return manifest;
}
/** Both SQLite files are copied with the SQLite backup API while the shared application lock is held. */
export async function createBackup({ sourceDirectory, destinationDirectory }) {
  const source = existingDirectory(sourceDirectory);
  for (const name of FILES) existingFile(path.join(source, name));
  const release = acquireWorkspaceLock(source);
  let destination;
  try {
    destination = newDestination(destinationDirectory, source);
    for (const name of FILES.filter((n) => n.endsWith(".sqlite"))) {
      const db = new DatabaseSync(path.join(source, name), { readOnly: true });
      try {
        await sqliteBackup(db, path.join(destination, name));
      } finally {
        db.close();
      }
      await chmod(path.join(destination, name), 0o600);
      sealDatabase(path.join(destination, name));
      checkDatabase(path.join(destination, name));
    }
    const secret = await readFile(path.join(source, "auth-secret"));
    if (secret.length < 40 || secret.length > 512)
      reject("invalid_secret", "Local identity secret has an invalid size.");
    await writeFile(path.join(destination, "auth-secret"), secret, {
      mode: 0o600,
      flag: "wx",
    });
    const files = [];
    for (const name of FILES)
      files.push({ name, ...(await digest(path.join(destination, name))) });
    const manifest = {
      format: FORMAT,
      complete: true,
      syntheticOnly: true,
      encrypted: false,
      createdAt: new Date().toISOString(),
      files,
    };
    await writeFile(
      path.join(destination, "manifest.json"),
      JSON.stringify(manifest, null, 2) + "\n",
      { mode: 0o600, flag: "wx" },
    );
    await verifyBackup(destination);
    return {
      directory: destination,
      format: FORMAT,
      files: FILES.length,
      verified: true,
      encrypted: false,
      syntheticOnly: true,
    };
  } catch (e) {
    if (e instanceof BackupError) throw e;
    throw new BackupError(
      "backup_failed",
      "Backup failed. Any newly created destination is incomplete and was retained privately for inspection.",
    );
  } finally {
    release();
  }
}
/** Restore never changes an existing workspace. The backup is verified before a new destination is created. */
export async function restoreBackup({ backupDirectory, destinationDirectory }) {
  const source = existingDirectory(backupDirectory),
    manifest = await verifyBackup(source);
  const destination = newDestination(destinationDirectory, source);
  try {
    for (const expected of manifest.files) {
      await copyFile(
        path.join(source, expected.name),
        path.join(destination, expected.name),
        constants.COPYFILE_EXCL,
      );
      await chmod(path.join(destination, expected.name), 0o600);
      const actual = await digest(path.join(destination, expected.name));
      if (actual.bytes !== expected.bytes || actual.sha256 !== expected.sha256)
        reject(
          "integrity_failure",
          "Restored file does not match the verified backup.",
        );
    }
    for (const name of FILES.filter((n) => n.endsWith(".sqlite")))
      checkDatabase(path.join(destination, name));
    return {
      directory: destination,
      files: FILES.length,
      verified: true,
      encrypted: false,
      syntheticOnly: true,
    };
  } catch (e) {
    if (e instanceof BackupError) throw e;
    throw new BackupError(
      "restore_failed",
      "Restore failed. Its new private destination is incomplete and was retained; no existing workspace was changed.",
    );
  }
}
if (
  process.argv[1] &&
  path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)
) {
  try {
    const [command, ...args] = process.argv.slice(2);
    if (
      !["create", "restore", "verify"].includes(command) ||
      args.length !== (command === "verify" ? 2 : 4) ||
      args[0] !== "--source" ||
      (command !== "verify" && args[2] !== "--out")
    )
      reject(
        "usage",
        "Use create|restore --source <private-directory> --out <new-directory>, or verify --source <backup-directory>.",
      );
    const value =
      command === "create"
        ? await createBackup({
            sourceDirectory: args[1],
            destinationDirectory: args[3],
          })
        : command === "restore"
          ? await restoreBackup({
              backupDirectory: args[1],
              destinationDirectory: args[3],
            })
          : {
              verified: true,
              files: (await verifyBackup(args[1])).files.length,
              encrypted: false,
              syntheticOnly: true,
            };
    console.log(JSON.stringify(value, null, 2));
  } catch (e) {
    console.error(
      JSON.stringify({
        error: e instanceof BackupError ? e.code : "operation_failed",
        message:
          e instanceof BackupError
            ? e.message
            : "Local backup operation failed; check private paths and permissions.",
      }),
    );
    process.exitCode = 1;
  }
}
