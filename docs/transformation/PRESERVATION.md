# Preservation verification

17 November 2026. **Passed.** The current repository is `/workspaces/main`. This verification reads requested source/archive/model bytes and external-backup metadata only; it does not modify originals, business logic, databases or backups.

Machine evidence: [`artifacts/transformation-20261117/preservation.json`](../../artifacts/transformation-20261117/preservation.json). Reproducible read-only verifier: `artifacts/transformation-20261117/verify-preservation.py`; raw execution log: `preservation.log`. The streamed verification completed in 3.99 seconds; backup database/sidecar category counts were supplemented through a second metadata-only pass.

## Immutable supplied source

All **6,437/6,437 files** across **15 distinct Framer exports** match their original byte lengths and SHA256 hashes in `docs/simplification/archive-<slug>.json`. Exactly 6,437 files are present. There are **0 missing files, unexpected files, nonregular entries, hash mismatches or size mismatches**. A total of **1,506,854,044 bytes** was streamed in 1 MiB chunks, rather than loading the 1.51 GB source set into memory.

| Source slug | Original files matched |
| --- | --- |
| `agentlab` | 392/392 |
| `augment` | 412/412 |
| `autonoma` | 845/845 |
| `avra` | 507/507 |
| `ballance` | 383/383 |
| `crewmate` | 251/251 |
| `fantom` | 143/143 |
| `flowpath` | 774/774 |
| `fluxo` | 199/199 |
| `fuse` | 684/684 |
| `minimum-elements` | 431/431 |
| `nerdstack` | 492/492 |
| `salix` | 567/567 |
| `sluice` | 184/184 |
| `verkas` | 173/173 |

The original Asset source separately matches **146/146 files**, using the actual `files[]` schema in `docs/ASSET_SOURCE_MANIFEST.json`. Its original HTML/CSS/JavaScript/images/fonts remain unchanged; public branding, transport and visual changes live outside `site/` or occur in delivered-memory adaptations.

Each per-source manifest itself is hash-recorded in the report, and every checked file has its actual streamed hash, size and match result. The source folders were not re-extracted or rewritten to make the checks pass. The source-preview React correction changes private response text only; the underlying original React chunks are included in this complete immutable-source check.

## Raw archives

All **16 provided ZIP files** remain accessible in Downloads and were fully streamed. Their current compressed byte lengths and SHA256 hashes match the recorded archive inventory. The two Verkas ZIPs remain distinct raw files, with the previously verified identical uncompressed contents; they are not counted as two distinct templates.

This finish check does not claim a new decompression/CRC pass: the initial inventory records CRC/path-safety PASS, and current raw ZIP bytes match that inventory. No archive was purchased, downloaded again, extracted again, deleted or replaced during this verification.

## Five unchanged financial/workflow models

Exact current bytes were compared with the selected `.mjs` members retained in `artifacts/simplification-20261117/checkpoint-code-before.tar.gz`, without extracting the checkpoint onto the working tree. All **5/5** match. The checkpoint hash is recorded in the machine report; matching is independent of the repository’s folder move.

| Model | Current / baseline SHA256 |
| --- | --- |
| `content/atlas-cases.mjs` | `f435b4952f9159d1a4f5dd2f7c308dc4cb583a65691d501cb8491866bcdd84ee` |
| `content/workshop-model.mjs` | `7bfb3cf3c911a40d7d29d0e63a2a673c16416205cc952ccf447799ef4fca5c12` |
| `content/workflow-samples.mjs` | `f620dd4b2339d641133640bba7abd2bde7a4fb9673954d121bf4dff6555b0a92` |
| `content/product-samples.mjs` | `a4f95a8c296ed9556a95d5c6a55e29c7b42b2ff15c4be09c4edf81cc8bbac563` |
| `content/trace-samples.mjs` | `3c014c448876ec1558cb73071abbff6d9fa506fd29be79a27dcdc904e40762c2` |

This protects the canonical separate financial examples, the synthetic workshop state/calculations, existing analyst/workflow samples, product assumptions/waterfall and trace samples. It does not claim every presentation file is unchanged: the transformation intentionally changes public renderers and styles while retaining this underlying work.

## External application and database backups

Both retained copies remain present and readable under `~/stoneward-genesis-backups/asset-reset-2026-11-14-084504/`:

| Retained copy | Package present | Base database files | WAL/SHM sidecars | Contents opened |
| --- | --- | --- | --- | --- |
| `repository` | Yes | 40 | 42 | No |
| `retired-working-tree` | Yes | 40 | 42 | No |

Only directory/file presence, access and name-based metadata were inspected. No environment file, credential, database, authentication source or other file content was opened from either external backup. Database counts distinguish 40 base files from 42 WAL/SHM companions in each copy; counting 82 candidates is a broader metadata category than the earlier 40 base-database count, not evidence of changed data. Secret filenames and values are not listed in the report.

The complete `repository` copy has Git metadata. The `retired-working-tree` copy is preserved as a working-tree copy without `.git`; this presence check does not create or restore metadata. No backup was edited, restored, started or deleted. The active public site has not gained the archived application, authentication or database services.

## Scope limits

The immutable source, archive and five model byte comparisons are actual integrity checks. The external backups received a **metadata/presence check**, not a full content-hash audit, database consistency test or authentication/application execution test. This report therefore does not claim bit-for-bit verification or operational readiness of the entire archived applications.

The only writes made by this verifier are the new report, execution script/log and this documentation inside the project. No source mutation, business-logic change, backup write, destructive operation, commit, push, merge or deployment occurred.
