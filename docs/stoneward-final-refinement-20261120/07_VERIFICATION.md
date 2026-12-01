# 07 · Verification

All results below were run on the **final code** on 22 November 2026, unless a row says otherwise. Raw logs and reports are under `artifacts/refinement-20261120/` and the paths given. Nothing here is inferred from older runs.

## Summary

| Check | Result | Evidence |
| --- | --- | --- |
| `npm test` (unit + HTTP + browser-backed unit tests) | **246/246 pass** (230 at the start of the pass; 16 new in `tests/refinement-20261120.test.mjs`) | `unit-final.log` |
| `npm run build` | **Pass**: 41 public document routes, 18 original and served modules | `build-final.log` |
| Browser suite, captures and links (`npm run test:browser -- --phase refinement-final3-20261122`) | **207/207**; 205 views at 1440/1024/768/390/320; 0 page errors, 0 console errors, 0 failed resources, 0 external or mutation requests | `artifacts/buildout/buildout-refinement-final3-20261122/report.json` |
| Browser suite, interactions | 1440 **15/15**, 1024 **14/14**, 768 **14/14**, 320 **14/14**. At 390 the run stops after Atlas because of the open renderer crash below. Run separately at 390, **Atlas 6/6** and **all other checks 14/14**, so all 15 unique 390 checks pass. Total **72/72 unique checks** | `artifacts/four-template-20261117/refinement-final3-20261122-interactions/`, `refinement-final2-atlas390/`, `refinement-final2-rest390/` |
| Accessibility (axe-core 4.10.2, WCAG 2.0/2.1/2.2 A+AA) | **0 violations on 82 views** (41 routes × 1440/390); key routes also clean at all five widths (55 views) | `a11y-final.json`, `a11y-after-fixes.json` |
| Accessibility tree | One `contentinfo` per page; repeated footer text = three breakpoint variants, two `display:none` (not exposed); no invisible focus stops at 390 | `01_CURRENT_SITE_AUDIT.md` |
| Cross-engine QA (`scripts/verify-refinement.mjs`) | See "Cross-engine" below | `qa-chromium.json`, `qa-webkit.json` |
| Performance | Measured before and after; see `06_PERFORMANCE.md` | `perf-*.json` |
| Financial values | `content/` is byte-identical to the restoration point. The suite verifies $502.0m, $242.0m and $260.0m in the exposure story and the investigation file, and that $116.0m and 21.62% appear only in the separate Splendrel case. The investigation's one computed value equals the supplied counted-once figure | unit and browser tests |

## Cross-engine

`scripts/verify-refinement.mjs` covers:
- all 41 routes at 1440 and 390: page errors, failed same-origin requests, HTTP ≥ 400, horizontal overflow, visible text under 11 px, broken images;
- every new interaction (Nexus, Aegis, Strata, Meridian, Signet, the Atlas investigation including review → switch → leave);
- the Relay reveal settling to legible text;
- the Home workflow `srcset` swap, canonical figures and the closing links, each with and without reduced motion.

| Engine | Result |
| --- | --- |
| **Chromium 158** | **51/51 checks, 82/82 route views clean** |
| **WebKit 27.2** | **51/51 checks, 82/82 route views clean** |
| Firefox | Unavailable (launch failure, see Environments) |

How the earlier runs were corrected:
- The first runs had 7 identical findings in both engines: (a) the 10 px Strand caption, which is visually hidden screen-reader text (1×1 px, identical before), so the check now skips visually hidden text; (b) the Relay check expected `#f1f1f1`, but the statement is `#a8a8a8`, so it now checks contrast ≥ 4.5:1; (c) reduced motion still transitioned pseudo-elements, which was a real defect, now fixed.
- One later Chromium run sampled the Relay reveal mid-animation under load. Sampling showed it settles at full opacity with no running animations by 1.8 s, so the check now waits for the animation to finish.

## Defects found during verification, and fixed

1. **Authored alt text overwritten on the new `/media/r/` renditions** by `runtime/branding.js` (its allowlist predated those paths). Fixed, and a browser test was added.
2. **Analyst index contrast** 3.6–3.9:1 (axe). Fixed (`#9a9a9a`).
3. **Reduced motion**: pseudo-element selection indicators on the product signatures still transitioned. Fixed (rules now include `::before`/`::after`).
4. **Late font swap** shifting layout on desktop (CLS up to 0.072). Fixed by preloading Host Grotesk.
5. **Meridian's new closing photograph** was a perceptual duplicate of Signet's. Replaced.
6. **The existing browser suite asserted retired markup** (old heroes, feature tabs, benefits grid, the Axon reconciliation block). Updated to exercise the new interactions; each replaced assertion checks the new behaviour more strictly.
7. **`/atlas` lost the "Splendrel is a separate…" statement** when the Axon scene was retired (unit test). The statement was restored in the investigation file rather than weakening the test.
8. **One of my own tests matched a download filename** (`briefing-request` in `stoneward-briefing-request.txt`). Tightened to the module path.

## Open defect: Chromium renderer crash after the Atlas case switch (390 px phone emulation)

**What happens.** In the project's interaction suite at 390 px (`isMobile`, `hasTouch`), after the Atlas checks switch the investigation from Bramvox to Splendrel, the page's **renderer process crashes**. The next `goto` reports `net::ERR_ABORTED`, or a click reports "Target crashed". It reproduces in Playwright's headless shell and in the full Chromium 158 build, with or without request interception.

**What was established:**
- The original code with the original suite: **0/6** crashes at 390. So it is new with the investigation file.
- Without the investigation steps: 0/5. Without the case switch: 0/3. With the switch: about 50–100% of suite runs.
- **Not** caused by the investigation CSS (crashes with it emptied), the switch animation (crashes with none), the live region (crashes with it moved), hiding versus detaching the inactive case (crashes either way), text autosizing (`text-size-adjust` set: 2/5), scroll anchoring (crashes without the hash navigation), or memory (18 MB JS heap, 1,039 nodes at the crash point).
- A crash dump confirms a **renderer** crash with no out-of-memory annotation. Without Chromium's symbols, no stack trace was available.
- **It never reproduced on user-equivalent paths outside the suite:** about 40 isolated attempts (with and without phone emulation, with Home visited first, with full scroll-throughs and real link clicks after the switch). The cross-engine QA runs the same review, switch and leave sequence in Chromium and WebKit; see "Cross-engine" above.

**Status:** open, and **launch-gating for Atlas on Android Chrome**. Before public launch, test the switch on a physical Android device; if it reproduces there, capture a symbolised crash report (Chrome on Android, `chrome://crashes`) or re-engineer the switch, for example by rendering both cases stacked. The suite is left reporting it, not masked.

## Environments

| Environment | Status |
| --- | --- |
| Chromium 158 (Playwright, headless) | **Tested**: all suites |
| WebKit 27.2 (Playwright build of the Safari engine) | **Tested**: cross-engine QA (all 41 routes at 1440/390 + interactions) |
| Safari 27.2 (installed app) | **Not automated.** WebDriver needs a one-time `safaridriver --enable` with an administrator password, which could not be run non-interactively. Playwright WebKit stands in for the engine, not the browser |
| Firefox | **Unavailable.** Playwright's Firefox 159 build installs but fails at startup in this environment ("Could not find profile folder") with temporary, project-local and persistent profiles alike |
| Google Chrome, Brave (installed) | Not separately tested; same engine as Chromium |
| Physical phones and tablets | **Unavailable.** No device connected; phones are emulated at 390 and 320 px |
| Screen readers (VoiceOver, NVDA) | **Not run.** VoiceOver is installed but GUI-driven; semantics were verified with axe-core and the computed accessibility tree instead |
| Lighthouse | Not installed; the same metrics were collected from browser APIs (`06_PERFORMANCE.md`) |
| Real-user (field) performance | Unavailable before launch |
