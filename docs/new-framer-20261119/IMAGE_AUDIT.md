# Image audit (ten-source milestone)

Recorded 19 November 2026. A real Chromium run across all 41 public routes at 1440 px, scrolling through each page so lazy images load. It counts images **visible in page content** that are at least 120×80 px, and excludes the header and mega-menu. Raw data: `artifacts/new-framer-20261119/image-audit-{before,after}.json`. File hashes, dimensions and perceptual (dHash) comparison of all 44 publicly allowlisted rasters are in `image-hashes.json`.

**Correction to an earlier report.** My previous session reported `70b82966` on 38 of 41 routes. That count included an image inside a mega-menu panel, which is only visible when the menu opens. Measured as visible page content, it appears on 7 routes.

## Totals

| | Before | After |
| --- | ---: | ---: |
| Visible image instances | 83 | 71 |
| Distinct visible images | 37 | 34 |

**No longer visible:** `5deac810.jpg`, `60c6ce3a.jpg`, `9dcb4cf0.jpg`, `c0fd3c23.jpg`, `d360fd57.jpg`, `dbe09528.jpg`, `e5e57c00.jpg`. These are the five 3D analyst emblems (`dbe09528`, `5deac810`, `60c6ce3a`, `e5e57c00`, `c0fd3c23`, 4 routes each), the smartphone stock photo `9dcb4cf0`, and the laptop stock photo `d360fd57`.

**Newly visible:** `1f3a9eb4.jpg`, `2a146982.jpg`, `a75979b0.jpg`, `c587ff7b.jpg`. These are unchanged Augment photographs (allowlisted with source path and hash) and the 2048 px original `1f3a9eb4`.

## Duplicates found by hashing

- **Exact duplicates served under two URLs:** `ac7a18de` (augment + five-new/lateral) and `2d482299` (augment + five-new/lateral). The bytes are identical, but browsers cache them separately. Recommendation: consolidate to one URL.
- **Same photograph, different resolution** (dHash distance 1/256): `2a146982` (2048 px) = `2d482299` (1024 px), and `1f3a9eb4` (2048 px) = `2174b64b` (1024 px). Retained Augment captures also include `5bea76ed` = `ac7a18de` and `3c798fc8` = `ae347d84`.
- **Defect found and fixed:** the four-step workflow's *Reconcile* photograph was the high-resolution copy of the photograph in Home's exposure story chapter 2, so Home showed the same photograph twice. It now uses `1f3a9eb4`. `tests/visual-cleanup.test.mjs` enforces "Home never shows one photograph twice under different files".
- **Low resolution for its frame, fixed:** the Relay hero (1291×759 frame) would have used the 1024 px `2174b64b`. It now uses the 2048 px original `1f3a9eb4`.

## Still repeated (carried into the 27-library imagery work)

| Image | Visible on |
| --- | --- |
| `36ed3f58` dark towers | 6 routes: Home, Company, Insights, Products, Meridian, one article |
| `70b82966` diagonal fins | 7 routes: Home, Documentation, Solutions, Insights, Strata, Nexus, one article |
| `ae347d84` Gherkin | 6 routes |
| `c72af580` bronze fins | 4 routes: Home, Aegis, Strata, Nexus |

Much of this comes from article header images repeating on the Insights index and Home, and from shared feature imagery across Strata, Nexus and Aegis.

## After: every visible image

| Image | Instances | Routes | Natural size | File | Alt |
| --- | ---: | ---: | --- | ---: | --- |
| `augment/36ed3f58.jpg` | 7 | 6 | 2560×1920 | 556 KB | Light and depth across a contemporary architectural facade / |
| `augment/70b82966.jpg` | 7 | 7 | 2560×1920 | 661 KB | Rhythmic layers of architectural panels / Layered architectu |
| `augment/ae347d84.jpg` | 6 | 6 | 2560×1920 | 569 KB | Glass and stone architecture viewed from below / Contrasting |
| `ballance/c72af580.jpg` | 5 | 4 | 2048×1365 | 819 KB | Warm light across a rhythm of architectural fins / A warm ar |
| `augment/c587ff7b.jpg` | 4 | 4 | 2560×1440 | 316 KB | A person reviewing printed documents at a desk / A person re |
| `augment/e20699b7.jpg` | 3 | 3 | 2048×1536 | 244 KB | A quiet interior with an open doorway |
| `accrue/e602e853.png` | 3 | 3 | 740×800 | 174 KB | Illustrative document review |
| `accrue/79fe0d98.png` | 3 | 3 | 1218×948 | 476 KB | Concrete interior and city view / Architectural interior ill |
| `lateral/ac7a18de.jpg` | 2 | 2 | 1024×576 | 95 KB | Illustrative template artwork; not live STONEWARD financial  |
| `augment/28e38e09.jpg` | 2 | 2 | 2560×1440 | 635 KB | Neighbouring towers joined by exposed structural connections |
| `augment/2d482299.jpg` | 2 | 2 | 1024×576 | 82 KB | Light and shadow across a precise concrete surface / Archite |
| `vectura/a853a17f.jpg` | 2 | 2 | 2464×1856 | 386 KB | Illustrative template artwork; not live STONEWARD financial  |
| `augment/ac7a18de.jpg` | 2 | 2 | 1024×576 | 95 KB | The rhythm of structural columns / The rhythm of a stone and |
| `accrue/08d8ac20.png` | 2 | 2 | 2436×1896 | 1369 KB | Empty modern office / Empty architectural office |
| `augment/1b409c36.jpg` | 2 | 2 | 2048×1152 | 294 KB | A person standing within a monumental colonnaded space |
| `images/qPVP81K0e3qMeAitZENlogZU` | 1 | 1 | ?×? | ? KB | Illustrative template artwork; not live STONEWARD financial  |
| `images/n2xJW9lnHFw26Cc8MUkdpbDb` | 1 | 1 | ?×? | ? KB | Illustrative template artwork; not live STONEWARD financial  |
| `images/oPhC01aYCmXkEe03z4IgUGbH` | 1 | 1 | ?×? | ? KB | Illustrative template artwork; not live STONEWARD financial  |
| `images/kBHFlqra3gnj3omNXrtMMe3g` | 1 | 1 | ?×? | ? KB | Illustrative template artwork; not live STONEWARD financial  |
| `images/PjqyNkmFDNFIqLL2g8YFjBXI` | 1 | 1 | ?×? | ? KB | Illustrative template artwork; not live STONEWARD financial  |
| `images/zPRaBFP7xkHnnH5NTRJcBW4F` | 1 | 1 | ?×? | ? KB | Illustrative template artwork; not live STONEWARD financial  |
| `images/QdBy8tuSCKn7z4p2vBgdPbCh` | 1 | 1 | ?×? | ? KB | Illustrative template artwork; not live STONEWARD financial  |
| `images/e47XRTAfjoGkAOkb5PtDjlPw` | 1 | 1 | ?×? | ? KB | Illustrative template artwork; not live STONEWARD financial  |
| `images/67kmPP65EuLM3xQS7RKVlvYz` | 1 | 1 | ?×? | ? KB | Illustrative template artwork; not live STONEWARD financial  |
| `augment/2174b64b.jpg` | 1 | 1 | 1024×576 | 136 KB | An architectural atrium viewed from below |
| `accrue/db8c4188.png` | 1 | 1 | 2436×1896 | 1228 KB | Person walking through a bright office |
| `lateral/2d482299.jpg` | 1 | 1 | 1024×576 | 82 KB | Illustrative template artwork; not live STONEWARD financial  |
| `ballance/aba2d01c.jpg` | 1 | 1 | 2048×1749 | 433 KB | Architectural study illustrating the product direction |
| `augment/1f3a9eb4.jpg` | 1 | 1 | ?×? | ? KB | Lit floors of a glazed building seen across an atrium |
| `augment/a75979b0.jpg` | 1 | 1 | 2560×1440 | 913 KB | Classical and contemporary facades along a city street |
| `augment/2a146982.jpg` | 1 | 1 | 2048×1152 | 347 KB | A single ruled line crossing a concrete wall |
| `accrue/08e3d026.png` | 1 | 1 | 2436×1896 | 1577 KB | Two people examining a monitor |
| `accrue/8c6c8fb6.png` | 1 | 1 | 2436×1896 | 1206 KB | People reviewing a report |
| `images/zPRaBFP7xkHnnH5NTRJcBW4F` | 1 | 1 | ?×? | ? KB | Illustrative template artwork; not live STONEWARD financial  |

Sizes marked `?` are compiled Asset/Framer images outside the allowlist map. Keep/replace decisions for each repeated image are made in the 27-library audit.
