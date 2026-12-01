# Ten new Framer sources — inventory

Recorded 19 November 2026. Archives were read from `~/Downloads/New framer templates/` and **never moved, renamed or modified**. Machine-readable detail, including every file's SHA-256, is in [SOURCE_MANIFEST.json](SOURCE_MANIFEST.json).

## Archives

| Slug | Actual ZIP | SHA-256 | Size | Integrity | Files | HTML | JS | Media | >5 MB | Status |
| --- | --- | --- | ---: | --- | ---: | ---: | ---: | ---: | ---: | --- |
| agent-kit | `agent-kit.framer.ai-full.zip` | `0f27eeacfdb4fabb…` | 15.7 MB | PASS | 195 | 16 | 69 | 65 | 0 | EXTRACTED |
| aisupply | `aisupply.framer.website-full.zip` | `c6c96a72b96b08c8…` | 7.4 MB | PASS | 248 | 7 | 54 | 51 | 0 | EXTRACTED |
| ayro | `ayro-template.framer.website-full.zip` | `2b2e91873652d002…` | 9.4 MB | PASS | 448 | 30 | 203 | 130 | 0 | EXTRACTED |
| basis | `basis.framer.ai-full.zip` | `b129c8adcfaeae26…` | 11.6 MB | PASS | 136 | 5 | 34 | 39 | 0 | EXTRACTED |
| orchid | `orchidmodel.framer.website-full.zip` | `b74c38e63a2c9b07…` | 7.2 MB | PASS | 181 | 11 | 49 | 53 | 0 | EXTRACTED |
| ordina | `ordina.framer.website-full.zip` | `d776e5ed323f7c5f…` | 16.5 MB | PASS | 317 | 14 | 66 | 110 | 0 | EXTRACTED |
| pixkit | `pixkit.framer.website-full.zip` | `c44a8c0098312d66…` | 200.1 MB | PASS | 1027 | 49 | 343 | 531 | 3 | EXTRACTED |
| sightline | `sightline-dashboard.framer.website-full.zip` | `66d3017650fc97d4…` | 1.6 MB | PASS | 105 | 30 | 37 | 3 | 0 | EXTRACTED |
| uneo | `uneo.framer.website-full (1).zip` | `ad582589965cd639…` | 65.8 MB | PASS | 432 | 33 | 170 | 157 | 5 | EXTRACTED |
| salix | `salix.framer.website-full (1).zip` | `bb95dd1892b92ce3…` | 144.6 MB | PASS | 567 | 49 | — | — | — | DUPLICATE |

**Totals: 3656 files, 244 captured HTML pages**, which matches the owner's figures (3,656 / 244). Every ZIP passed `unzip -t` and Python `testzip()`. No member has an absolute or `..` path.

Two filenames differ from the directive: Orchid is `orchidmodel.framer.website-full.zip` and Sightline is `sightline-dashboard.framer.website-full.zip` (no "(1)" suffix). Their contents match the stated counts.

## Where the sources live

The nine non-duplicate archives were extracted read-only (`chmod a-w`) into `references/ten-new/<slug>/`. That directory is **not** served publicly: the server delivers only exact allowlisted files, and none from `ten-new` were allowlisted. Review captures used a separate loopback-only static server (127.0.0.1:3299) that blocked every non-local request.

## Duplicates

- **Salix: DUPLICATE.** The new ZIP's hash (`bb95…`) differs from the earlier record (`5fa6…`), but 566 of 567 members are byte-identical to `references/simplification/salix/`. The one exception, `sw.js`, contains the same 513-entry URL→asset map serialised in a different key order. It was not re-extracted.
- **Across archives**, 187 hash groups are shared between the new sources. A further 646 files are byte-identical to files in earlier STONEWARD reference sources. Both are almost entirely Framer runtime JavaScript and shared web fonts.

## Large and suspicious files

- `pixkit/assets/7a01d477.jpg`: 24.3 MB
- `pixkit/assets/71c78768.jpg`: 9.9 MB
- `pixkit/assets/34a3507d.jpg`: 8.0 MB
- `uneo/assets/a7f1d1f4.mp4`: 7.4 MB
- `uneo/assets/2dcf9cc8.png`: 6.5 MB
- `uneo/assets/5f1375dd.png`: 5.8 MB
- `uneo/assets/21d81938.jpg`: 5.1 MB
- `uneo/assets/2f17c3c2.jpg`: 5.1 MB
- Several archives include export preview launchers (`preview-mac.command`, `preview-server.ps1`, `preview-windows.bat`). These are executable scripts. They were **recorded and never run**.

## Source limitations

- These are published Framer **captures**: HTML, compiled browser modules, fonts and media. No editable Framer projects, React/TSX source or Framer Agent skills are present. Basis and Agent Kit *document* skills but do not contain them.
- Captured pages render with 0 page errors in the loopback preview, with external requests blocked. Sightline's customer-detail pages are 24 variations of one template, not 24 designs.
- Licensing: these are owner-purchased template exports. This work ships **no donor media, copy or runtime**. It adapts structures and patterns natively, as recorded in [COMPONENT_SCORECARD.json](COMPONENT_SCORECARD.json).
