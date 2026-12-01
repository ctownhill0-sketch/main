# Source and model preservation

18 November 2026. **Passed.** A fresh read-only audit streamed exact bytes in 1 MiB chunks from the working repository at `/workspaces/main`. It checked original manifest paths, file sizes, SHA256 hashes and exact source-tree inventories. It completed in **4.698 seconds**.

Evidence: [`preservation.json`](../../artifacts/four-template-20261117/preservation.json), [`preservation-verify.py`](../../artifacts/four-template-20261117/preservation-verify.py) and [`preservation.log`](../../artifacts/four-template-20261117/preservation.log). The verifier accepts the actual mixed manifest schemas: `files[]`/`manifest[]` and `path`/`file`.

## New immutable exports

| Export | Matched files | Captured HTML | Streamed bytes |
| --- | ---: | ---: | ---: |
| Platform | 351/351 | 19 | 38,173,579 |
| Accrue Pro | 517/517 | 41 | 91,151,439 |
| Strand | 434/434 | 49 | 43,047,929 |
| Slate | 532/532 | 49 | 60,268,579 |
| Focus Brand Studio | 255/255 | 19 | 36,524,419 |
| Total | **2,089/2,089** | **177** | **269,165,945** |

Exactly 2,089 files are present in `references/four-template/`. There are zero missing, unexpected or nonregular files, size mismatches or hash mismatches. Each per-source archive manifest is itself hash-recorded in the report, with an actual per-file hash/size/result. No files were re-extracted, repaired or rewritten to obtain these results.

All **five supplied ZIPs** remain accessible at their recorded Downloads paths. Their compressed sizes and SHA256 hashes match the original archive records. A fresh `zipfile.testzip()` scan passes for all five, with no unsafe paths, duplicate member names or symlink members. These ZIPs were inspected/read without extraction or execution. The exact raw archive hashes are retained in the machine report and [`SOURCE_MAP.json`](SOURCE_MAP.json).

## Existing source and financial work

All **6,437/6,437 files** across the 15 distinct earlier source trees match `docs/simplification/archive-<slug>.json`, streaming **1,506,854,044 bytes**. Exactly 6,437 files are present, with zero missing, unexpected or nonregular files or size/hash mismatches. The duplicate raw Verkas archive is not counted as a second distinct template. Earlier raw ZIPs were not rehashed by this finish audit; their prior verification remains separately documented.

All **146/146 original Asset files** in `site/` match `docs/ASSET_SOURCE_MANIFEST.json`, streaming **18,520,821 bytes** with no inventory, size or hash mismatch. Original Asset HTML/CSS/JavaScript/media/font bytes remain unchanged; the public transformation uses separate renderers/styles and delivered-memory adapters.

All **five canonical model files** match `docs/transformation/PRESERVED_MODEL_HASHES.json`:

| Model | Current and preserved SHA256 |
| --- | --- |
| `content/atlas-cases.mjs` | `f435b4952f9159d1a4f5dd2f7c308dc4cb583a65691d501cb8491866bcdd84ee` |
| `content/workshop-model.mjs` | `7bfb3cf3c911a40d7d29d0e63a2a673c16416205cc952ccf447799ef4fca5c12` |
| `content/workflow-samples.mjs` | `f620dd4b2339d641133640bba7abd2bde7a4fb9673954d121bf4dff6555b0a92` |
| `content/product-samples.mjs` | `a4f95a8c296ed9556a95d5c6a55e29c7b42b2ff15c4be09c4edf81cc8bbac563` |
| `content/trace-samples.mjs` | `3c014c448876ec1558cb73071abbff6d9fa506fd29be79a27dcdc904e40762c2` |

This preserves the separate Bramvox/Splendrel data and existing workshop, workflow, product and trace models. It is a current comparison to the named preserved-hash record; the earlier transformation report separately documents how those hashes were checked against the pre-simplification checkpoint. This audit does not claim every presentation file is unchanged.

## External backups and scope

Both external root directories remain present under `~/stoneward-genesis-backups/asset-reset-2026-11-14-084504/`: `repository` and `retired-working-tree`. This audit checked **root directory presence only**. It did not traverse either copy or read any backup file, environment/credential or database contents, and made no external writes. It is not a fresh full-byte application backup audit, database-consistency test or operational-readiness test.

The only writes by the verifier are its report and execution log within `artifacts/four-template-20261117/`. Original sources, ZIPs, models, databases and backups were not modified. Captured launchers/workers were not executed. No reset, deletion, commit, push, merge or deployment occurred in this workstream.

These checks establish byte preservation and archive readability. They do not establish that every one of the 177 original captured pages or all animation/runtime states works. Known original-preview limitations and the separation from final public acceptance remain in [`IMPLEMENTATION.md`](IMPLEMENTATION.md).
