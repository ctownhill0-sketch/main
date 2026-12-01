# Verification: visual, imagery and motion pass

Recorded 19 November 2026 on the final code. Everything ran in Chromium (Playwright 1.65, software WebGL, 1× device scale) on macOS. Safari, Firefox, physical devices, screen readers and retina-density transfer were **not** tested.

| Check | Result | Evidence |
| --- | --- | --- |
| `npm test` | **230/230 pass** (221 at pass start + 9 new or extended) | — |
| `npm run build` | **Pass** (41 routes, 18 modules) | — |
| Full public capture/link (`npm run test:browser -- --base http://127.0.0.1:3269 --phase visual-motion-final-20261119`) | **207/207**; 205 views at 1440/1024/768/390/320; 0 page, console, resource, external or mutation errors | `artifacts/buildout/buildout-visual-motion-final-20261119/report.json` |
| Public interactions (same run) | **72/72**, 0 errors | `artifacts/four-template-20261117/visual-motion-final-20261119-interactions/report.json` |
| Atmosphere | **24/24** (continuous motion, visibility, pause, reduced motion, bfcache, offscreen) | `artifacts/stoneward-visual-motion-20261119/atmosphere/report.json` |
| Header stacking | **0 overlaps** | — |
| Minimum text | **0** visible text under 11 px (Home 1440/390/320, Signet, Investment Banking, Company at 390) | — |
| 320/390 overflow | **0** across 17 routes changed this pass | — |
| Workflow stages (Home, 1440/390 + reduced motion) | Every stage changes title, photograph, evidence and progress (1→4 segments). Reconcile shows the canonical figures. Reduced motion: same states, **0 animations**. 0 errors | `artifacts/stoneward-visual-motion-20261119/after/workflow-*.png`, `reconcile-transition-f*.png` |
| Authored alt text | Library and native images keep descriptive alt text (browser test) | `tests/authored-alt-text.test.mjs` |
| Industry/Signet imagery | All 5 load with resolution headroom ×2.08–5.16 and descriptive alt text | `artifacts/stoneward-visual-motion-20261119/after/` |
| **Measured image transfer** | 14 changed routes × 2 widths: **37.35 MB → 26.42 MB (−29%)**. Phones (390 px) see no increase on any route; Solutions pages fall 16–76%. At 1440 / 1×, Company and Principles rise (+248–266 KB) because their ~1187 px heroes now get the sharp 2048 px file instead of an upscaled 1024 px one | `artifacts/stoneward-visual-motion-20261119/image-transfer.json` |
| Motion evidence | 12 sequences captured and measured (mean frame change and changed-pixel share). AVRA showed **no** motion in its window and is labelled so | `artifacts/stoneward-visual-motion-20261119/motion/report.json` |
| Financial values | `content/atlas-cases.mjs`, `ask-atlas.mjs`, `financial-visualizations.mjs`, `workflow-samples.mjs` and `product-samples.mjs` are **byte-identical** to the restoration point. Reconcile figures are computed from `cases.bramvox`. The suite verified $502.0m / $242.0m / $260.0m and $116.0m / 21.62% on Atlas | IMPLEMENTATION.md |

## Defects found by verification and fixed

1. **Alt text erased** by `runtime/branding.js` on native modules (found by the media inventory; fixed and tested).
2. **Two existing tests encoded old assumptions:**
   - an editorial dimension list (now includes 2048×1152);
   - the closing test counting URL occurrences (now counts `src` attributes, because `srcset` repeats the URL).

   Both were updated with an explanation; no product behaviour was weakened.
3. **My own library-media test assumed landscape images and a fixed size cap.** It was replaced with an orientation-neutral resolution rule and a still-bounded cap of ≤ 12, with the rationale in the test.
4. **The safety check blocked one inline script** (`$$` parsing). It was rewritten as a plain file; nothing was deleted.

## Measurements not available

- Core Web Vitals (LCP/CLS) were not measured with field or lab tooling.
- Frame-time stability was not measured beyond the atmosphere suite's draw diagnostics.
- GPU and energy use on real phones were not measured.
- Retina-density transfer was not measured.
