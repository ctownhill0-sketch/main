# Image audit: completion of the 19 November inventory

20 November 2026. Inventory after the changes: `artifacts/refinement-20261120/visible-media-after.json` (`scripts/inventory-visible-media.mjs`, 41 routes at 1440 px: 87 rasters, 37 distinct photographs). Derivatives: `scripts/build-refinement-media.py` → `media/refinement-20261120/` and `lib/refinement-media.data.mjs`. Every derivative records its source path and the SHA-256 of both source and output; sources are only read (`tests/refinement-20261120.test.mjs` re-hashes all of them).

## Items carried over from the 19 November handoff

| Item | Resolution |
| --- | --- |
| `8f6e5938` scales and gavel (Aegis hero) | **Removed.** Replaced by a prism dividing light (Focusbrand `16175647`), which is the Aegis art direction. Also removed from the public allowlist (`/__story-asset/ballance/8f6e5938.jpg` now returns 404) and asserted absent by test. |
| `c72af580` shared by Home (twice), Aegis and Nexus | **Resolved.** Aegis and Nexus no longer use it (new compositions). On Home the principles section now uses an unused owned photograph (Lumière `a688c3f4`, a lit doorway at dusk), so `c72af580` appears **once**, in the closing "Built to endure." panel. Inventory: visible on `/` only. |
| OPTIMIZE candidates (`a75979b0` 913 KB, `28e38e09` 635 KB, `c587ff7b`, `aba2d01c`, `1b409c36`, and others) | **Done centrally.** All 16 allowlisted story photographs wider than 1,400 px got 800 w and 1,200 w derivatives. `withResponsiveImages()` adds `srcset`/`sizes` at render time to every story `<img>` that has none, on native pages and on the compiled Home slots. The original remains the largest candidate, so wide and retina screens keep full sharpness. Originals total 8,136 KB; the 1,200 w set totals 1,805 KB and the 800 w set 893 KB. |
| Workflow image cannot use `srcset` until its swap updates `srcset` | **Fixed.** Each stage now serialises its `srcset` (`lib/platform-marketing.mjs`); `runtime/platform-marketing.js` sets `srcset` together with `src` and removes it when absent. The same latent bug existed in the product feature-tab swap (`runtime/product-journeys.js`, used by Signet) and is fixed the same way. Both are tested. |
| Remaining repetition (`36ed3f58`, `70b82966` and `ae347d84` on 4–7 routes) | **Reduced.** Home's product tabs show each product's own photograph; `/documentation`, `/resources` and `/company` (vision block) use unused owned photographs. The three are now on 6, 6 and 5 routes respectively, counting srcset renditions as the same photograph. Remaining uses are distinct pages, never the same page twice. |
| Stock portrait in the Aegis closing panel (`1b409c36`) | **Replaced** by Augment `3686f60a` (angled louvres, no people). |

## New photographs (all owner-purchased template media; licence still to be confirmed)

| Use | Source (`references/…`) | Renditions | Notes |
| --- | --- | --- | --- |
| Nexus hero | `owned-templates/lumiere/assets/239d74ad.png` | 1600 w 194 KB, 960 w 63 KB | Cropped to landscape; palette-PNG dither smoothed (edge-aware) |
| Nexus colonnade | `five-new/lateral/assets/09d4c66b.jpg` | 2400 w 702 KB, 1200 w 140 KB | |
| Aegis hero | `four-template/focusbrand/assets/16175647.jpg` | 1600 w 425 KB, 800 w 79 KB | |
| Strata cross-section | `owned-templates/lumiere/assets/31a16d32.png` | 2400 w 477 KB, 1200 w 119 KB | Dither smoothed |
| Strata hero backdrop | `owned-templates/lumiere/assets/2b9507cb.png` | 1600 w 82 KB, 800 w 25 KB | Dither smoothed; replaces `70b82966` |
| Meridian horizon | `simplification/verkas/assets/237f42b7.jpg` | 2400 w 447 KB, 1200 w 130 KB | 5,577 px source; cropped vertically |
| Meridian close | `simplification/augment/assets/22a7b88e.jpg` | story variants | Added to the story allowlist |
| Aegis close | `simplification/augment/assets/3686f60a.jpg` | story variants | Added to the story allowlist |
| `/documentation` | `five-new/lateral/assets/9c3028d5.jpg` | 2048 w 222 KB, 1200 w 98 KB | Cropped to the 2.1:1 frame |
| `/resources` | `five-new/vectura/assets/021688dc.jpg` | 2400 w 142 KB, 1200 w 47 KB | Cropped to the 2.1:1 frame |
| `/company` vision block | `four-template/accrue/assets/324646f1.png` | 1644 w 147 KB, 900 w 50 KB | Cropped to 1.32:1; dither smoothed |
| Home principles | `owned-templates/lumiere/assets/a688c3f4.png` | 1365 w 282 KB, 800 w 88 KB | Dither smoothed |

**Palette PNGs.** The Lumière and Accrue exports are 8-bit palette PNGs whose dithering shows as speckle in smooth skies at 1:1. A 3×3 median filter was tried first and rejected because it posterised the sky into bands. The shipped treatment blurs flat regions only and keeps the original pixels wherever there is structure. The comparison crops are in the session record.

## Rendered results

Desktop (1440) and mobile (390) captures of every changed route are in `artifacts/refinement-20261120/after/` with the matching `before/` set; see `BEFORE_AFTER.md`. Transfer measurements are in `PERFORMANCE.md`.

## Not done

- The Vectura/Accrue people photographs on Security and Signet (`a853a17f`) and the workflow's "Review" stage (`c587ff7b`, a person at a desk) are contextual editorial images, not stock portraits used as decoration. They were left as they are.
- No WebP/AVIF encoding. JPEG derivatives were chosen for universal support; AVIF would roughly halve the bytes again and is a reasonable step for the production export.
- Licence confirmation remains an owner action (see `LAUNCH_READINESS.md`).
