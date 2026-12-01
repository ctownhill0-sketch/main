# Relocated checkout recovery — 29 November 2026

The same project now lives at:

```text
/workspaces/main
```

The former Desktop path is absent. The near-empty iCloud workspace supplied by the environment remains stale and was not used. Before edits, all **47 delivery-manifest paths** matched their recorded hashes and **53 local documentation links** resolved. Git HEAD remains `4f564b1`. Current handoffs were updated; historical paths and the owner directive remain preserved as provenance.

## Actual failure and recovery

The pre-move Atlas process retained the former absolute module/asset paths: `/login` returned HTTP 500. The prior static preview also returned HTTP 500. The old public homepage returned HTTP 200, but its old project identity/path needed restarting too. These were observed local service failures following relocation, not successful application tests.

The original Atlas process was stopped. Its SQLite stores closed, while release of the process lock failed with `ENOENT` because the old lock path no longer existed. The exact stored PID/nonce and stopped-process state were inspected before its orphaned lock directory was **renamed into a private preserved archive**, never deleted. A fresh cold backup verified all three private files. See [lock recovery](../../artifacts/atlas-phase2-20261128/relocation-lock-recovery.json) and [backup result](../../artifacts/atlas-phase2-20261128/relocation-private-backup.json).

All three services were restarted against the relocated checkout. Actual HTTP responses are 200 at:

- Public development preview: http://127.0.0.1:3000/
- Existing static candidate: http://127.0.0.1:3293/
- Original authenticated workspace: http://127.0.0.1:4110/login

The public preview currently uses `npm start` without a watcher: File Provider materialization events caused repeated watcher restarts during recovery. No public runtime code or appearance was changed.

## Private data and real browser proof

[Actual sign-in and command verification](../../artifacts/atlas-phase2-20261128/relocation-live-verification.json) returns the original four unverified claims, zero saved runs and no fabricated analysis. The served application JavaScript matches the shipping hash `c82326d065779d78693004adc2c13c17b7d4a6d8bb21b988223a14b3ca82510d`. Original credentials remain in the same private operator file; their values are never printed.

A fresh real Chromium browser logged in, opened the command center, inspected an actual source passage and signed out at 1440 and 390 px. Both widths have zero whole-page overflow and no browser errors. Six new screenshots are beside [the actual report](../../artifacts/atlas-phase2-20261128/relocation-browser/report.json), including [desktop source](../../artifacts/atlas-phase2-20261128/relocation-browser/1440-source.png) and [mobile source](../../artifacts/atlas-phase2-20261128/relocation-browser/390-source.png). This is additional post-move coverage; it does not replace the full November 28 Chromium/WebKit matrix.

## Filesystem behavior and dependency materialization

Many relocated files carry macOS `compressed,dataless` flags. An observed 370-byte dependency read took 0.687 seconds initially and 0 seconds immediately afterward; a native sample located the stalled test child in `uv_fs_read`/`read`. The first post-move full-test attempts spent minutes importing dependencies before assertions. These delays are recorded, not converted into passing tests.

Read-only materialization completed 4,758 scoped existing files without errors. That alone did not consistently eliminate slow first dependency reads. A complete root dependency copy verified 375 files / 38,126,246 bytes and four symlinks; the larger Atlas copy was stopped and preserved after verified progress because fresh copies also acquired placeholder flags. **Neither copy was activated.** Original dependency trees remain in use, with no package version, source patch, install or financial-data change. [Copy/recovery status](../../artifacts/atlas-phase2-20261128/relocation-dependency-status.json). The volume reported 99% use and 8.2 GiB available. No unrelated files were deleted to free space. A manual request to set only the two dependency folders to Keep Downloaded is pending; no Finder setting change is claimed.

[Apple documents Keep Downloaded](https://support.apple.com/en-gb/guide/mac-help/-mchl1a02d711/mac) for retaining iCloud items locally. Finder control timed out in this session; no setting change is claimed. No global cloud setting, relocation outside this project or destructive filesystem operation was performed.

## Start from this checkout

```sh
cd "/workspaces/main"
npm start
# In a separate terminal, create a fresh preserved synthetic workspace:
ATLAS_PORT=4111 npm run atlas:demo:app
```

Use the existing 4110 service for the original workspace. Fresh demonstration commands create a new private directory and refuse occupied ports. Preserve all earlier workspaces. The original synthetic fixture still requires explicit review; no source was automatically accepted.

The post-move full-suite retries are delayed in filesystem reads and have no completed result yet; they must not be reported as passing. November 28 results remain 122/122 Atlas and 258/258 public tests. Post-move authentication, six desktop/mobile screenshots, source inspection and public/private preservation have completed. Final retry status and file hashes are recorded separately after the local-read issue is resolved. Prior verified implementation, limitations and the next engineering milestone remain in [IMPLEMENTATION.md](IMPLEMENTATION.md). No commit, push or deployment occurred.
