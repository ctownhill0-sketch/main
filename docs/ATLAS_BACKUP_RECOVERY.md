# Atlas local backup and recovery

Verified 27 November 2026. `atlas/src/backup.mjs` implements a real cold backup, verification and restore workflow for the separate local synthetic-data Atlas application. It does not inspect the archived Sprint application, run old migrations, or copy any state into the public website/export.

## What is implemented

The server and interactive provisioner acquire an exclusive owner-only `.atlas-process-lock/` before opening either current store. Backup acquires the same lock. A live or stale lock causes refusal; it is never silently removed. This enforces quiescence among these cooperating application commands while a consistent identity/domain pair is copied.

Backup creates a new private directory and uses Node's SQLite backup API for `auth.sqlite` and `domain.sqlite`. Only those new copies are converted from inherited WAL mode into standalone DELETE-journal databases; volatile source WAL/SHM files are not copied. The local `auth-secret` is copied as a third private file. Original source databases and secret are unchanged.

A completed manifest records fixed filenames, lengths, SHA-256 hashes, format and creation time. Verification checks the exact inventory, byte hashes, SQLite integrity, foreign keys and required Atlas tables/schema. Unexpected files, source symlinks, malformed manifests, changed bytes and unsupported schemas fail. Restore verifies first, then copies into a **new, nonexistent directory** and verifies the result. It never overwrites or deletes an existing workspace. An incomplete new destination remains private for inspection and is not reported as a successful backup/restore.

Private directories require owner-only permissions, normally 0700; generated files use 0600. Existing unsafe permissions or symlink ancestors are refused. Individual inputs have a one-GiB development limit. Backup destinations must be separate from the source and have an existing private parent.

## Commands

Run from `/workspaces/main` using Node 26+. Stop the specific Atlas service for the workspace gracefully before backup; the public marketing preview is independent and does not need to stop. Do not stop unrelated processes.

```sh
# A fresh destination name is required for every backup.
node atlas/src/backup.mjs create \
  --source atlas/.local/workspace \
  --out atlas/.local/backup-20261127-1

node atlas/src/backup.mjs verify \
  --source atlas/.local/backup-20261127-1

# Restore into a new workspace; the existing workspace is retained.
node atlas/src/backup.mjs restore \
  --source atlas/.local/backup-20261127-1 \
  --out atlas/.local/recovered-20261127-1

# Open the newly restored workspace on an unused loopback port.
ATLAS_LOCAL_DIR="$PWD/atlas/.local/recovered-20261127-1" ATLAS_PORT=4102 npm run atlas:dev
```

The first two commands use an existing private `.local/` parent created by Atlas. For custom locations, prepare a real private parent. The commands print only destination/verification metadata, never a secret, password, session credential or database row. `create`, `verify` and `restore` return a nonzero exit on failure. The module is inert when imported; there is no implicit background backup.

If the process terminated abnormally, a stale lock may remain. Its `owner.json` records PID, a noncredential ownership nonce and acquisition time. Inspect the process and directory before any operator-directed removal. This implementation supplies no automatic stale-lock deletion or force-unlock command.

Programmatic exports:

- `acquireWorkspaceLock(directory)` returns a synchronous, idempotent `release()` for its own lock lifecycle.
- `createBackup({sourceDirectory,destinationDirectory})` returns verified backup metadata.
- `verifyBackup(backupDirectory)` returns the validated completed manifest.
- `restoreBackup({backupDirectory,destinationDirectory})` returns verified new-workspace metadata.

## Real executed recovery evidence

`atlas/test/recovery.test.mjs` passed **3/3** tests. The complete reliability subset passed **9/9** with the six analyst tests; these are subsets of the coordinator's full Atlas suite.

The recovery integration test creates its own fresh synthetic service/operator, authenticates over actual HTTP, imports the four-row register, records reviewer obligation/position decisions and calculates **USD 170,000.00 − USD 60,000.00 = USD 110,000.00**. It confirms backup is refused while the service holds its lock. After graceful close it creates/verifies a backup, confirms original file hashes are unchanged, restores into a new directory, opens the actual service and reuses the captured provider cookie to replay the original result hash. Restored evidence and review history are checked.

Negative tests cover lock exclusivity/stale-lock refusal, overwrite refusal, symlink sources, path-changing manifests, changed secret bytes and a structurally valid SQLite file missing the supported Atlas schema. No existing workspace, archived application, confidential document or real institution is used by these tests.

Evidence: `artifacts/atlas-application-20261127/reliability/final-tests.log`. The first failed recovery run is retained as `recovery-first-failed.log`: it exposed inherited WAL sidecars in the new copies. The standalone-copy sealing step corrected that issue. The later 3/3 run and final 9/9 run passed.

## Security and operational limits

**Backups are plaintext and contain credentials, source material, identity secrets and captured sessions.** Owner-only permissions and local ignore/export rules protect the present development workflow; they are not encryption. The recovery test intentionally proves that an unexpired captured session survives restoration. Recovery is not an account/session sanitization step.

The manifest provides content comparison, not a signature or externally protected authenticity. An operator who controls the filesystem can alter both content and hashes. The lock coordinates the supplied application/server/provisioner/backup commands; it cannot stop an unrelated privileged program from writing SQLite directly. This is not a distributed lock, hot multi-service snapshot, encrypted off-site backup, power-loss durability guarantee, recovery schedule or production disaster-recovery system.

Before confidential use, define encryption/key management, backup access, rotation, retention/deletion/legal hold, protected off-site storage, incident procedures, session/account handling and restoration exercises with independent security review. No production-readiness or compliance certification is claimed. All local state and backups under `.local/` remain ignored and outside the public static export.

## Primary implementation reference

The actual installed Node 26 runtime exposes `node:sqlite.backup`. Its documented API copies an open SQLite database and can overwrite an existing target file; this module prevents that through new private destination creation and fixed filenames. It deliberately coordinates the two stores rather than treating two independent online copies as a transactional cross-database snapshot. [Node.js SQLite backup documentation](https://nodejs.org/api/sqlite.html#sqlitebackupsourceDb-path-options).
