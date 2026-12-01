# Atlas renderer-crash investigation

**Current update — 27 November 2026: locally mitigated; physical-device validation remains open.** The exact native crash site is now localized to Blink’s composited clip-path animation bookkeeping. A bounded workaround in `runtime/product-journeys.js` preserves the photographic reveal’s original clipping, scale, duration and easing while temporarily keeping that controller’s own clip animation on the normal paint path. The original five-width public interaction suite now passes **72/72**, and the unchanged full 390 px sequence passes **five consecutive fresh runs, 15/15 each**, without diagnostic browser flags or injected controls. Chromium and WebKit visual/lifecycle checks pass **34/34**. This is a verified local browser workaround, not a Chromium-engine patch or proof of physical Android behavior.

The earlier open-investigation record is retained below as history. Current-stage artifacts are under `artifacts/atlas-application-20261127/mobile/`. The unchanged original repeat driver writes its shipping runs under `artifacts/engineering-takeover-20261125/mobile/application-clip-workaround-20261127/`; `shipping-five-runs-index.json` links and hashes that result.

## New evidence: the crash instruction, not a guessed export symbol

The previously reviewed native image offset **59,566,296 (`0x38ce8d8`)** was disassembled directly from the installed arm64 headless-shell executable. `native-disassembly.txt` records the exact instructions. Although the stripped executable still labels the entire distant region with an irrelevant nearest exported Rust symbol, nearby instruction operands contain **`HasCompositeClipPathAnimation`** and **`third_party/blink/renderer/core/paint/clip_path_clipper.cc`**. The relevant branch calls an animation lookup, tests its null return and jumps to the recurring `brk #0` instruction.

This matches the invariant in the [Chromium clip-path compositor source](https://chromium.googlesource.com/chromium/src/+/be1eea1988a795d542b829e90f4938aebab154c6/third_party/blink/renderer/core/paint/clip_path_clipper.cc): composited status expects a compositable clip animation to remain available. The [current main implementation](https://chromium.googlesource.com/chromium/src/+/refs/heads/main/third_party/blink/renderer/core/paint/clip_path_clipper.cc) also has an explicit paint fallback for `will-change: contents`. This source comparison explains the diagnostic direction; it does not substitute for a complete symbolized stack or prove that an upstream revision fixes this installed build. The exact build revision reported by CDP is recorded in `chromium-build.json`.

Nine new reviewed native OS reports retain the same SIGTRAP/EXC_BREAKPOINT and image offset. Only exception/build/offset metadata and report hashes were copied to `native-crash-metadata.json`; no private application state or secrets were inspected. There is no newly observed GPU-process termination or OOM annotation in those native records.

## Actual animation ownership and controlled experiments

`clip-probe.json` records the real call stack: the Atlas architecture photograph is animated by **`runtime/product-journeys.js`**, its `play()` and IntersectionObserver reveal. Its Framer-looking CSS class is copied source markup, not evidence of another runtime controlling the image. `reveal-target-ownership.json` confirms exactly one reveal owner on Atlas. The controller applies a finite **1000 ms** reveal from `inset(0 0 8% 0)` / `scale(1.09)` to `inset(0 0 0 0)` / `scale(1.025)`.

Every complete-sequence diagnostic retains all 15 original 390 px assertions. Controls were injected only into diagnostic browsers; no control became a global website override. Different pass ratios alone are not causal proof.

| Diagnostic condition, original public runtime | Completed clean runs | Native-crash runs | Current-stage folder |
| --- | ---: | ---: | --- |
| Normal headless-shell with enhanced clip/style snapshots |0/3|3/3|`normal-current`|
| GPU and software rasterizer flags disabled |1/2|1/2|`gpu-off`|
| WebGL context creation prevented |0/2|2/2|`no-webgl`|
| Browser’s composited clip-path feature disabled |3/3|0/3|`composite-clip-off`|
| Only animated clip-path properties removed; other motion retained |5/5|0/5|`no-animated-clip`|
| Main-thread hint for every animated clip target |5/5|0/5|`clip-main-thread`|
| Hint restricted to controller-owned photographic reveal targets |5/5|0/5|`clip-pj-only`|
| Same restricted hint restored after finish/cancel |5/5|0/5|`clip-pj-temporary`|
| Finish clip animations instead of cancelling during cleanup |0/3|3/3|`controller-finish-clip`|
| Full Chromium binary, rather than headless-shell |2/2|0/2|`full-chromium`|
| All motion disabled, diagnostic-only corrected control |2/2|0/2|`no-motion-corrected`|

The enhanced normal run’s first and third already-crashed processes required termination to release hung CDP work; this is recorded rather than interpreted as a clean completed run. Later generated runners add a 60 second deadline that writes fatal/incomplete coverage before closing. Some original-runtime runs also expose a pre-existing 43.99997 px computed target versus an exact 44 px test assertion; failed checks remain in raw reports. An initial no-motion probe appended a style before the document root existed, producing probe errors; that invalid control is retained in `no-motion/` and excluded from passing counts. The corrected control defers style attachment safely.

A minimal authored solid-box clip/cancel/finish experiment completed three 60 iteration runs without a crash (`minimal-clip/`). Therefore this investigation has **not** reduced the failure to a standalone minimal browser testcase or proved that all application behavior is irrelevant. It has identified the native failure path and a narrowly scoped way to avoid it while preserving the actual presentation.

## What is shipped

Only `runtime/product-journeys.js` changes in the public application for this work. Its `play()` checks its own keyframes for a clip-path, saves the target’s prior inline `will-change`, and applies `contents` while that clip animation is active. A WeakMap/count protects overlapping owned clips; the exact previous hint is restored after the last animation finishes or is cancelled. The existing active-animation tracking, cancellation, reduced-motion gate, original keyframes/easing/options and all case/review/CSV behavior remain. Creation errors also restore the prior hint before propagating.

No global prototype patch, GPU/browser flag, permanent CSS hint, sleep, removed assertion, disabled site animation, alternate homepage or changed financial record is shipped. Original case DOM behavior is unchanged. This portable CSS paint-path workaround avoids the observed browser compositor invariant; it is not described as a corrected financial-case algorithm or a fixed Chromium engine.

Before: **2934 bytes**, SHA-256 `b8986a5bb2c7ded08610403d1aa9e435d1ccbf5f225752cef1c256dc032147e0`.

After: **3771 bytes**, SHA-256 `c18b194e8314d00334dadae190946f4f2c88d37e7189d7414a32c740b62516e4`.

The 837 uncompressed-source-byte increase and exact source backup/diff are recorded in `permanent-source-hashes.json`, `product-journeys-before.js` and `shipping-change.txt`. No performance score or field-performance improvement is claimed.

## Shipping acceptance and visual review

- **Five original full 390 pxruns:5/5 clean**,15/15 assertions each,0 renderer/runtime errors, ordinary default Chromium flags; `shipping-five-runs.log` and its indexed original report.
- **Full original five-width interaction suite:72/72**,0 failed/0 errors, complete planned coverage; widths 1440 / 1024 / 768 / 390 / 320, `shipping-all-widths/report.json`.
- **Chromium and WebKit targeted lifecycle/interaction checks:34/34**,0 errors, across 1440/1024/768/390/375. `shipping-lifecycle-final/report.json` confirms actual original keyframes/duration, the temporary hint at animation creation, restoration after completion/cancellation, reduced-motion parity, case keyboard interaction, real CSV downloads/reset and no horizontal overflow.
- **Ten actual full-page screenshots** are in `shipping-lifecycle-final/`, one Atlas view per engine/width. The 390 pxChromium image was opened and visually inspected: original architecture photograph, black Asset presentation, readable financial sections and independent Bramvox/Splendrel controls remain.
- **Public tests 258/258 and build pass** after the shipping change. Build validates 41 public documents,18 original/served modules and native syntax. Logs: `public-tests-after-clip.log`, `public-build-after-clip.log`. The coordinator separately verifies the new authenticated application; those tests are not added to this public count.

The initial targeted lifecycle harness waited until after load to observe a transient desktop hint and missed an already-completed one-second reveal. Its later cancellation check repeated that timing mistake. Those failed logs are retained; the final harness observes the hint at the real animation call and exercises actual native promise completion/rejection. No website animation was slowed to satisfy the check. The final cancellation subtest deliberately cancels its target animation in the test context and verifies the real controller’s cleanup; ordinary lifecycle/navigation is separately exercised.

## Resource, resize and navigation findings

Separate real 60 case-switch probes pass in Chromium desktop mode, Chromium mobile emulation and WebKit mobile emulation. They include 375↔390 viewport changes and back/forward navigation. Connected Atlas node counts remain 942; instrumented listener counts remain 99 and detached-case listeners 5, with 0 pending application RAF callbacks at sampled checkpoints. Detached case nodes intentionally retain their listeners for reuse. CDP document/node counts grow during activity but fall after diagnostic garbage collection (for example 8→3 documents and 1780→1577 nodes). This does not establish a permanent retained-DOM leak.

An additional post-change 120 switch probe records 942 connected nodes throughout, finite animations falling to 0 after settlement, and no Atlas canvas. Renderer RSS samples are 134,688→202,528→202,624 KiB, with 212,400 KiB after a new product navigation; GPU-processRSS is 58,912→59,920→60,144 KiB. These are bounded samples, not GPU allocation totals, an OOM diagnosis or a long-duration memory-leak certification. CDP exposed no layer tree in these headless samples, so excessive compositor-layer counts cannot be ruled out from that interface.

The actual settled hero-to-document ancestor chain reports `contain:none` and `content-visibility:visible`; the temporary hint returns to computed `will-change:auto`. Those measured rendering settings are retained in `rendering-containment.json`. No containment optimization was removed from the website.

The back/forward-cache-enabled experiment also passes 60 switches and navigation, but recorded `pageshow.persisted:false`; **actual cache-restoration coverage remains unverified**. This is not claimed as a successful bfcache lifecycle test. Default Playwright launch explicitly disables that cache. Home/WebGL resources were isolated diagnostically and the crash still occurred, so disabling the site’s atmosphere is unsupported and was not shipped.

## Remaining validation

The local observed failure is mitigated in the tested scope. **Physical Android Chrome, nativeSafari/Firefox coverage and a matching fully symbolized native stack remain outstanding.** No `adb` tool/configured Android runner was available. Re-test the complete real case/review/CSV/reset/leave workflow on physical devices and retain exact OS/browser/device versions. A platform-specific regression should not be called universally resolved from local desktop engine emulation.

Future source changes should keep the targeted temporary paint fallback and its restoration tests unless the matching browser issue is established as fixed and a controlled regression proves the fallback unnecessary. Do not remove normal motion, change the financial scenarios or suppress failed checks to achieve a pass. The public static export must be freshly generated after this source hash change; an older frozen candidate still contains its older runtime.

---

## Historical investigation before the scoped workaround


**Updated 27 November 2026. Status: OPEN.** The controlled investigation reproduced a native Chromium renderer termination. No application behavior change is being shipped as a fix. The existing public Atlas illustration, canonical values, single `#reconciliation` anchor, review/reset and CSV behavior remain intact. This issue does not block development of the separate synthetic-data Atlas product foundation.

The active checkout is `/workspaces/main`. Before this work, the coordinator verified `artifacts/engineering-takeover-20261125/restoration-before.tar.gz` and its 727-file hash manifest. All evidence below lives under `artifacts/engineering-takeover-20261125/mobile/`.

## What was reproduced

The actual existing public interaction sequence, at a 390 × 844 viewport, visits Home, exercises its stories/navigation, visits Strata, then visits Atlas. Within Atlas it selects all three Lateral chapters, runs all five prepared Ask examples, inspects their limitations, resets Ask, acknowledges the Bramvox basis, records a local hold, resets the investigation and switches to Splendrel. The case assertions complete, but navigation to `/products/meridian` can terminate the renderer. Playwright then reports `net::ERR_ABORTED; maybe frame was detached?`; explicit `page` and CDP crash events confirm a renderer crash rather than an ordinary failed navigation assertion.

The original direct run already exited **1**. Its partial JSON nevertheless said **6 passed / 0 failed / 0 errors**, because the interruption occurred outside a named check and the script did not listen for renderer crashes. Therefore those six passing assertions were not a completed 15-check 390px run. This investigation did **not** establish that the original current wrapper exited successfully after a failing child; it established that the partial JSON alone was misleading. Both exit status and individual outcomes now receive independent validation.

## Controlled environment

| Item | Observed configuration |
| --- | --- |
| Engine | Chromium **158.0.8127.18**, installed Playwright **1.65.0** |
| Actual launched binary | `chromium_headless_shell-1254/.../chrome-headless-shell`, confirmed by `DEBUG=pw:browser` launch lines |
| Host | Node **26.0.0**, macOS Darwin **27.2.0**, arm64 |
| Primary viewport | **390 × 844**, `isMobile: true`, `hasTouch: true`, DPR **1**, normal motion |
| User agent | Desktop Macintosh **HeadlessChrome/158.0.8127.18** despite the mobile/touch emulation flags |
| Browser flags | Normal Playwright defaults, recorded verbatim in debug logs; no diagnostic GPU-disable flag or animation endpoint override used for shipping checks |
| Origin | Frozen loopback processes on 3281–3284 during individual stages; the main preview on 3000 was not stopped |
| Physical Android | **Not verified.** No `adb` executable/configured Android automation was available. This is not an assertion that no USB device could exist. |

An important metadata correction: older raw reports named the value of `chromium.executablePath()` `browserExecutable`. That API resolves the full Chrome-for-Testing binary, while default headless launches used the separate headless shell. The actual launch logs are authoritative. New diagnostics label the API value `configuredChromiumExecutable`, and the repeat driver extracts the actual path from its browser launch log.

## Actual outcomes

Each 390px run retains the same 15 assertions; clean and incomplete runs are distinguished. No failed assertion, crash, control variation or discarded experiment is silently counted as a pass.

| Condition | Clean complete runs | Renderer-interrupted runs | Evidence |
| --- | ---: | ---: | --- |
| Initial unchanged application | 0/1 | 1/1 | `baseline-390-1/`, `.log`, `.exit` |
| Initial unchanged application with CDP/DOM diagnostics | 0/1 | 1/1 | `baseline-diagnostics-390/` |
| Stable reading-pane DOM experiment, leaf updates rather than case subtree replacement | 1/5 | 4/5 | `stable-dom-390-{1..5}/` |
| Restored application with diagnostics | 0/1 | 1/1 | `restored-diagnostics-390/` |
| 390px desktop-emulation control (`isMobile:false`, `hasTouch:false`) | 0/2 | 2/2 | `desktop-control-{1,2}/` |
| 390px mobile without touch (`isMobile:true`, `hasTouch:false`) | 1/2 | 1/2 | `mobile-no-touch-control-{1,2}/` |
| Temporary diagnostic control disabling only case-button CSS transitions | 3/5 | 2/5 | `button-transition-control-{1..5}/` |
| **Current restored application, fresh 27 Nov process and full diagnostics** | **2/5** | **3/5** | `current-restored-20261127/report.json`, per-run reports/logs |

The restored five-width public run completed **63 of 72 planned checks**: all 1440/1024/768/320 checks completed, while the 390px context completed **6 of 15** and then crashed. Its overall result is failure, not “72 unique checks pass.” See `restored-all-widths/report.json` and its recorded nonzero process status. These scopes overlap and are not combined into a success count.

The controls show that neither physical touch emulation, `isMobile:true`, large subtree replacement nor the case-button CSS transitions is a demonstrated necessary cause. The samples are small and timing varies; differing pass ratios do not establish causality. A browser-specific manifestation is observed, but that does not establish that the application is blameless or that the issue is solely an emulation limitation.

## Native crash, DOM and resource evidence

Six contemporaneous reviewed macOS browser `.ips` records are summarized in `native-crash-metadata.json`. They contain **EXC_BREAKPOINT / SIGTRAP** terminations, with the same **59566296** offset in the same arm64 headless-shell image UUID. There is no OOM annotation in the reviewed exception/termination metadata. The nearest exported symbol names are millions of bytes from the fault addresses and are **not reliable symbolicated call-site names**; no Chromium function or subsystem is diagnosed from them. Raw OS reports remain at their original local paths; only reviewed exception/offset metadata and source hashes are copied into the task artifacts.

The current five-run instrumentation records, immediately before the next navigation:

- Approximately **937 connected document elements**; CDP totals around **6,397–6,415 nodes and 12 documents**, including retained/detached resources. Those two node counts measure different things.
- **16,578,116–17,827,532 bytes** of CDP-reported JavaScript heap across both passing and crashing runs; their ranges overlap. This does not measure renderer RSS, native allocations or GPU memory and does not rule out those failure modes.
- **13 image elements**, 12 decoded; the remaining lazy image is not an independently established failure. Failed-resource listeners do not identify an image delivery error at the crash point.
- **Zero canvases on Atlas**. Earlier Home debug output contains WebGL `ReadPixels` stall warnings; that observation is not evidence that GPU work caused the later crash.
- At the immediate case switch, **12 CSS transitions** on the two case buttons plus one chapter opacity animation can be pending at time zero. Captured diagnostics identify their type, target, timing and state. The targeted CSS-transition control still crashed, so this is not a proven explanation.

Full per-check snapshots retain environment, user agent, case attachment/visibility, image dimensions/completion, active animations, DOM counters and performance metrics. No confidential documents, credentials, session content or archived database records were inspected.

## What changed, and what did not

**Retained improvements:**

- `scripts/verify-transformation-interactions.mjs` records renderer/CDP crash events, catches fatal interruptions, reports planned/completed/not-run coverage and rejects an incomplete or inconsistent result. `--diagnostics` adds the bounded per-check snapshots.
- `scripts/verify-four-template-interactions.mjs` validates each child’s process status, report shape, individual outcomes, totals and planned coverage. Incomplete children cannot be promoted into an apparently clean aggregate.
- `scripts/interaction-report-validation.mjs` provides the shared validation. Four negative regression tests cover incomplete coverage, fatal/crash events, nonzero child exits, inconsistent totals, malformed records, duplicates and invalid planned widths.
- `scripts/investigate-atlas-mobile.mjs` runs the complete original sequence repeatedly in fresh browsers, retains actual child exit codes and logs, and offers explicitly labeled emulation controls. It does not remove assertions.
- The public runtime comment no longer asserts that assertion polling was the cause. That claim was unsupported by both prior and current evidence.

**Not shipped:** the stable-DOM experiment and the CSS-transition-disable control both failed and were restored. `lib/atlas-investigation.mjs` and `runtime/atlas-investigation.css` match the pre-work checkpoint exactly; `SUMMARY.json` records their hashes. Runtime JavaScript has only the truthful comment correction, with the established interaction logic preserved. The experimental source snapshot is retained privately as `stable-dom-experiment.tar.gz`. No temporary diagnostic CSS appears in the current public stylesheet.

## Verification and reproducibility

Current public site tests run on a fresh local server passed **250/250** (the original 246 plus four report-integrity tests), with no skips or failures. `npm run build` passes **41 public documents / 18 original-served modules plus native syntax checks**. Evidence: `site-tests-20261127.log`, `site-build-20261127.log`, their `.exit` files and `unit-final-20261127.log`. Passing unit/build checks do not close this browser defect.

Use an available loopback port in one terminal:

```sh
node server.mjs --port 3284
```

Then run the unchanged complete 390px sequence five times, with actual failure exit status preserved:

```sh
node scripts/investigate-atlas-mobile.mjs \
  --base http://127.0.0.1:3284 \
  --repeats 5 --phase unique-mobile-run --diagnostics
```

Optional isolated controls are `--mode desktop-control` and `--mode mobile-no-touch-control`. They retain the assertions and explicitly record their different emulation flags. A phase must be new; the driver refuses to overwrite a previous output folder. `SUMMARY.json` indexes the current investigation’s runs and restoration checks.

## Exact next steps

1. Exercise the same case review, switch, CSV/reset and leave sequence on an actual Android Chrome device, recording browser/OS/device versions and real behavior. Do not infer the result from desktop emulation.
2. Obtain a matching symbolicated Chromium crash stack or a reproducible minimal browser case. Preserve the current offsets and exact build UUID rather than treating distant export symbols as call-site names.
3. If a production workaround is proposed, test it against the unchanged full sequence in at least five fresh contexts, all relevant widths, WebKit and the real device. Preserve normal motion, accessibility, both cases, CSV/reset and honest boundaries. Do not add a sleep, suppress a failed check, disable GPU globally or turn off animation merely to manufacture a pass.
4. Continue the separate backend/domain/evidence milestone now. The public illustration must not be mistaken for the new authenticated financial investigation product.

No commit, push, deployment, source-archive overwrite, database change or unrelated deletion was performed by this investigation.
