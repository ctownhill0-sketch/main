# 05: Duplicate report

Recorded 19 November 2026. Method: archive SHA-256; member identity by (size, CRC-32) from each ZIP's central directory; semantic comparison of `sw.js` maps where only that file differed; comparison with the retained extractions under `references/`; comparison with the ten-source batch in `~/Downloads/New framer templates`.

## Archive-level duplicates

| Archive | Duplicate of | Evidence |
| --- | --- | --- |
| `minimum-elements-843475.framer.app-full (1).zip` (Kassa) | `minimum-elements-843475.framer.app-full.zip` | 430/431 members byte-identical; `sw.js` same length, same 377-entry URL→asset map, reordered. The original matches `references/simplification/minimum-elements` 431/431 |
| `verkas.framer.website-full (1).zip` | `verkas.framer.website-full.zip` | 172/173 identical; `sw.js` same map, reordered. The original matches `references/simplification/verkas` 173/173 |
| `salix.framer.website-full.zip` (this folder) | — (retained original) | The ten-source batch's `salix.framer.website-full (1).zip` is the duplicate: 566/567 identical, `sw.js` reordered |

The two Verkas ZIPs have different archive hashes because of the reordered `sw.js`. Filenames alone would not have shown that. Both minimum-elements copies are the **Kassa** template (title "Kassa · Finance operations for small businesses").

## Already in STONEWARD

All 26 non-new archives match earlier recorded hashes and are extracted under `references/simplification/`, `references/four-template/` or `references/five-new/` (see 01). The 27th is the semantic duplicate above, so **no new source content entered the project**. Only five optimised photograph derivatives were produced (06).

## Shared members between distinct sources

40 groups of archives share identical members. Almost all are Framer runtime JavaScript and web fonts. Notable media overlaps:

- **Augment ↔ Lateral (about 200 members).** Lateral's export bundles Augment's photographs. That is why `ac7a18de` and `2d482299` were served under two URLs with identical bytes (`/__story-asset/augment/…` and `/template-assets/five-new/lateral/…`).
- **Salix ↔ ten-source Salix (1):** 566 members.
- **Slate, Platform, Fuse and Autonoma** each share more than 85 members with the ten-source batch, consistent with common Framer runtime and font files.

Per-archive counts (`membersSharedWithOtherArchivesIn27`, `membersSharedWithTenSourceBatch`) are in 02_SOURCE_MANIFEST.json.
