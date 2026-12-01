# Fifteen actual source exports — archive audit

17 November 2026. All 16 named ZIP files were accessible in Downloads; no re-upload is needed. There are 15 distinct template sources because the two Verkas archives have identical uncompressed member bytes, despite different archive hashes. Every member was read with CRC checking, validated against traversal/symlink paths, extracted into a new immutable reference directory and SHA256-recorded. Original archives and all prior source/reference trees were untouched.

**6,437 unique extracted files · 473 captured HTML pages · 1,506,854,044 expanded bytes.**

| Actual identity | Reference slug | Captured pages | Files | Images / SVG files | Video files | JS modules |
| --- | --- | ---: | ---: | ---: | ---: | ---: |
| Amani (AgentLab-labelled archive) | `agentlab` | 22 | 392 | 183 | 2 | 88 |
| Augment | `augment` | 19 | 412 | 220 | 0 | 102 |
| Autonoma | `autonoma` | 44 | 845 | 556 | 0 | 137 |
| AVRA | `avra` | 28 | 507 | 308 | 2 | 103 |
| Ballance | `ballance` | 26 | 383 | 199 | 0 | 99 |
| Crewmate | `crewmate` | 23 | 251 | 97 | 0 | 100 |
| Fantom AI | `fantom` | 1 | 143 | 77 | 2 | 18 |
| Flowpath | `flowpath` | 49 | 774 | 243 | 0 | 336 |
| Fluxo | `fluxo` | 38 | 199 | 16 | 0 | 102 |
| Fuse | `fuse` | 34 | 684 | 452 | 0 | 97 |
| Kassa | `minimum-elements` | 49 | 431 | 204 | 0 | 128 |
| Nerdstack | `nerdstack` | 39 | 492 | 234 | 2 | 171 |
| Salix | `salix` | 49 | 567 | 271 | 4 | 155 |
| Sluice | `sluice` | 43 | 184 | 3 | 0 | 93 |
| Verkas Holdings | `verkas` | 9 | 173 | 50 | 2 | 48 |

Source root: `references/simplification/<slug>/`. Full exact member hashes, pages, titles, headings, image URLs, module URLs, section selectors, inline SVG counts and motion markers are in `archive-<slug>.json`; the combined machine index is `archive-inventory.json`.

The generic minimum-elements filename contains **Kassa**, confirmed by its actual title, Open Graph title and company description. The AgentLab-labelled filename contains **Amani — AI Workflow & Automation Platform**, confirmed by the actual HTML metadata. Verkas uses a generic Home title but its description explicitly identifies Verkas Holdings; its source uses paragraph-based oversized editorial typography rather than H1/H2 tags. These identities were not guessed from filenames.

## What is supplied

These are complete published website exports: captured HTML, CSS embedded in HTML/compiled modules, actual hashed browser modules, image/font/media files, SVG markup and an exporter resource map. They are not editable Framer project files or a clean React/TSX component package. Existing source functions/layout geometry/assets can be selectively transferred; native state, typography/color adaptation and reduced-motion/mobile behavior must be documented when reconstructed.

## Private reference delivery

`lib/simplification-reference.mjs` provides original-source documents under `/__source-15/<slug>/`, preserving their actual DOM, CSS and private source engine. It rewrites captured assets/routes to the private prefix, excludes source service workers, launchers, telemetry/editor/account resources, blocks form transmission and keeps inherited storage disposable in document memory. It does not import a competing Framer runtime into public STONEWARD pages. `lib/simplification-gallery.mjs` supplies `/__source-library`; root server owns GET/HEAD/Host/CSP enforcement.

All captured source page links appear in the private source gallery. Original brands, customers, examples, rates, operational/AI/security claims and provider marks in these references are template material, not STONEWARD facts. Source presence is distinct from public integration, and the public source map must identify what is actually used.

## Rights and execution boundary

The user supplied these exports and explicitly requested STONEWARD project reuse. No broader redistribution license or editable-source ownership is inferred. Nothing was purchased or installed. Source launchers and SW are retained as original files but never executed/served. Original reference colors are preserved privately; public ports remain Asset black-first with original Asset photography untouched.
