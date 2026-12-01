# 06: Image audit and replacements

Recorded 19 November 2026. Each audit is a real Chromium run across all 41 routes at 1440 px, scrolling every page so lazy images load. It counts content images of at least 120×80 px, excluding the header and mega-menu. Raw data:
- start of this session: `artifacts/new-framer-20261119/image-audit-before.json`
- after the ten-source work: `…/image-audit-after.json`
- now: `artifacts/27-framer-library-20261119/image-audit-after.json`

Hashes and perceptual comparison of all public rasters: `artifacts/new-framer-20261119/image-hashes.json`.

## Totals

| | Session start | After ten-source work | Now |
| --- | ---: | ---: | ---: |
| Visible image instances | 83 | 71 | 69 |
| Distinct visible images | 37 | 34 | 39 |

## Most-repeated images: routes (instances)

| Image | Session start | After ten-source | Now |
| --- | --- | --- | --- |
| `36ed3f58` | 7 (8) | 6 (7) | 4 (5) |
| `70b82966` | 7 (7) | 7 (7) | 4 (4) |
| `ae347d84` | 6 (6) | 6 (6) | 4 (4) |
| `c72af580` | 4 (5) | 4 (5) | 3 (4) |
| `c587ff7b` | 0 (0) | 4 (4) | 4 (4) |
| `e20699b7` | 1 (1) | 3 (3) | 3 (3) |
| `e602e853` | 3 (3) | 3 (3) | 1 (1) |
| `dbe09528` | 4 (4) | 0 (0) | 0 (0) |

The 3D emblems (`dbe09528` and four siblings) and the stock document-story photo (`e602e853`, removed from AI Workforce; it remains on Signet) are gone or reduced.

## New photographs (optimised derivatives only)

5 photographs were selected from previously unused owned sources. Each is served from an exact allowlist (`lib/library-media.mjs` → `/library-media/…`). Originals are never served. Every entry records source path, source SHA-256, derivative SHA-256, dimensions and alt text.

| Public URL | Source file | Size | Weight | Used for | Alt text |
| --- | --- | --- | ---: | --- | --- |
| `/library-media/verkas-45388331.jpg` | `references/simplification/verkas/assets/45388331.jpg` | 2400×1600 | 287 KB | one-obligation-many-paths | A city skyline across a river at blue dusk |
| `/library-media/verkas-546d6ba7.jpg` | `references/simplification/verkas/assets/546d6ba7.jpg` | 1600×2400 | 207 KB | identity-before-relationship | A single glass tower rising into an evening sky |
| `/library-media/focusbrand-0f4d9abb.jpg` | `references/four-template/focusbrand/assets/0f4d9abb.jpg` | 1600×1068 | 118 KB | evidence-with-the-conclusion | Daylight entering a dark stone doorway |
| `/library-media/focusbrand-95dce46e.jpg` | `references/four-template/focusbrand/assets/95dce46e.jpg` | 1600×1067 | 111 KB | strata-essay | Layered mountain ridges in black and white |
| `/library-media/verkas-4d38b343.jpg` | `references/simplification/verkas/assets/4d38b343.png` | 2400×1340 | 248 KB | nexus-essay | A city skyline over still water at dusk |

**Licence:** these come from owner-purchased Framer templates (Verkas, Focusbrand) whose photography is likely third-party stock. **Confirm the stock-photo terms before public launch.** Each entry carries this note.

## Rejected candidates

- Verkas team portraits (they would imply fake staff).
- The Verkas colourful sunset skyline (off-tone).
- Focusbrand flat-lays, fabric, portraits and colourful landscapes.
- Kassa lifestyle portraits.
- All Platform metallic renders.
- AgentLab, Autonoma and Fantom gradients and stock people.

## Still open

- `36ed3f58`, `70b82966` and `ae347d84` remain on 4 routes each. Several of those uses are deliberate (Atlas identity, Home cinematic sections).
- `ac7a18de` and `2d482299` are still served under two URLs with identical bytes (Augment and Lateral bundles). Consolidating them would be a small caching improvement.
