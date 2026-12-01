# 10: Verification

Recorded 19 November 2026 on the final code. Everything ran in Chromium (Playwright 1.65, software WebGL) on macOS. None of this establishes Safari, Firefox, physical-device, screen-reader, formal WCAG or legal approval.

## Final results

| Check | Result | Evidence |
| --- | --- | --- |
| `npm test` | **221/221 pass** (211 at milestone start + 10 new) | — |
| `npm run build` | **Pass**: 41 routes, 18 modules | — |
| Full public capture/link: `npm run test:browser -- --base http://127.0.0.1:3269 --phase library-final2-20261119` | **207/207**; 205 route/width views at 1440/1024/768/390/320; 0 page, console, resource, external or mutation errors | `artifacts/buildout/buildout-library-final2-20261119/report.json` |
| Public interactions (same run) | **72/72**, 0 errors. Includes the Nexus Evidence stage loading the new photograph, the AI Workforce index, Relay review, Atlas reconciliation and Ask, the mega-menu and Strata | `artifacts/four-template-20261117/library-final2-20261119-interactions/report.json` |
| Atmosphere (`scripts/verify-atmosphere.mjs`) | **24/24**: continuous motion, visibility, pause, reduced motion, bfcache, offscreen | `artifacts/27-framer-library-20261119/atmosphere/report.json` |
| Header stacking | **0 overlaps** (10 routes × 2 widths) | — |
| Minimum text (`scripts/verify-min-text.mjs`) | **0 visible text under 11 px** on Home 390, AI Workforce 1440/390/320, Insights 390, Strata 390/320, Nexus 390 | — |
| Workspace interactions (5 analysts × 1440/390) | Task switch, hold, keep open, local log (3 timestamped rows), reset → "No actions recorded yet." **0 failures, 0 errors** | `artifacts/27-framer-library-20261119/after/workspace-*.png` |
| Overflow sweep | AI Workforce + AI Analysts × 5 widths × 5 analysts: **0** overflow; Strata × 4 widths: **0** | — |
| New imagery | Every `/library-media/` image loads where visible. The two "unloaded" Insights thumbnails at 390 px are `display:none` by design in both old and new builds | — |
| Archives | All 27 pass CRC; 26 match earlier recorded hashes; 2 semantic duplicates | 01, 05 |
| Live previews | All 25 distinct sources rendered at 1440 and 390 | 03 |
| Financial data | `content/` byte-identical to the restoration point | 08 |

## Real failures and corrections

1. **An earlier full run (`library-final-20261119`) failed 2/207:** `/products/ai-workforce` and `/products/ai-analysts` overflowed at 320 px because of the new workspace tables. Because the capture phase failed, **the interaction phase did not run** in that attempt. It was fixed (see 08), and the complete suite was re-run: 207/207 + 72/72.
2. **The `test:browser` wrapper exits 0 even when checks fail** (seen in both milestones). Read the reports' `failed` counts. This harness limitation was not changed.
3. A workspace label read "approved workshop set", and the unit test rejected it as approval language. Fixed to "permitted workshop set".
4. The first module edit failed to load: I had escaped backticks inside nested template literals. Fixed before any test passed.
5. A pre-existing 10 px Strata label was found and fixed (08).
6. The live-preview capture loads each source's real site, including Framer's CDN. STONEWARD's public pages make **0 external requests** (suite above).

## Not verified

- Physical devices, Safari, Firefox, screen readers.
- GPU and energy performance.
- Contrast certification.
- Stock-photo licence terms for the new derivatives.
- Legal text.
- Contact delivery (a local draft by design).
