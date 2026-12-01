# Corelith → Ask Atlas: actual source transfer

16 November 2026. The provided archive is `corelith-ai-saas-template-copy-site.zip` in `~/Desktop/aaaa`. It contains published Framer HTML/CSS/compiled browser modules, not an editable React/TSX library. Source originals remain under `references/corelith/`.

## Exact source and reuse

Actual source component: `references/corelith/assets/framerusercontent.com/sites/1B526sjN3r6bnISRoOiAPm/AskDemo.i1uHKuNk.mjs` (5,259 bytes), SHA256 `a1500149bdbf9e1f30f76add667e67af263e34b41920562145a93c1db3704e5f`. Original component symbol `d`, source-map name `AskDemo.i1uHKuNk.mjs.map`. Its original bytes are also retained in `CORELITH_ASK_DEMO_ORIGINAL.mjs` for review. An absent editable source map is not claimed to exist.

The Home HTML mounts it at `[data-framer-name="Ask Demo"]`, inside the original Demo Stage/Window. The actual component implements selectable questions, a typed question string, a cancellable timer array, three successive reveal stages, a source-status row, query basis, analytical result and animated bars. It is not a static dashboard image.

| Original source | Public destination | Transfer / adaptation |
|---|---|---|
| AskDemo outer flex-column window: width/height100%, padding18, gap12, radius20, overflow clip | `.aa-window` | Actual declaration/hierarchy transfer; Asset black/silver/Host Grotesk replaces source palette/fonts; source large shadow excluded. |
| Search row, 16px search SVG circle/path, selected wrapped question buttons | `.aa-query`, `.aa-questions` | Actual source structure/icon geometry/control styling; native group semantics, explicit pressed/check states and44px targets added. Source pill radius becomes Asset12px. |
| Exact `T(e,t=0)` reveal helper | `askAtlasRevealStyle` | Exact source expression transferred and tested against the supplied module. It drives finite opacity/10px reveals; reduced motion overrides transition. |
| `S()` timer cancellation and `C()` typed/staged scheduling | `bindAskAtlas` | The actual cancellation-array/slice-per-character/staged-timer architecture is translated to native DOM. The cadence is18ms rather than28ms; stage offsets100/350/650ms replace250/1100/1900ms. Generation tokens prevent stale callbacks; unbounded source autoplay is excluded. |
| Source status and SQL `pre` pane | Scope/known values/calculation/source-status/missing/human-review disclosure | Native inspectable explanation. No source SQL, provider records or fake query execution is retained. |
| Source note/metric/bar result surface | `.aa-answer` and canonical figures | Source result hierarchy and bar transition grammar retained. Canonical three-value Bramvox bars, supported Splendrel proportion or evidence requirements replace the fabricated revenue-series chart. These domain diagrams are native adaptations, not imported source datasets. |
| No original equivalent | Optional local analyst notes/reset/ARIA semantics | Authored meaningful accessibility and memory-only review controls. |

Files: `lib/ask-atlas.mjs`, `content/ask-atlas.mjs`, `runtime/ask-atlas.{css,js}`, `tests/ask-atlas.test.mjs`. `renderAskAtlas({compact:false})` supplies all five questions and local notes. Compact mode keeps three selected questions, a collapsed inspectable basis and a real `/atlas#ask-atlas` link. Root owns actual public insertion and route-specific asset loading.

## Truth and behavior contract

Questions cover duplicate representation and counted-once Bramvox exposure; the separate Splendrel concentration; generic guarantee evidence requirements; and the missing Bramvox basis. Canonical values come from `content/atlas-cases.mjs`:502−242=260 million, and separately116 million/21.62%. No fund denominator is back-calculated. No underlying facility/entity/path/ownership/source-document record, evidence excerpt or verification status is invented.

Answers are explicit prepared illustrations, not a live model or database query. Initial SSR content is visible/readable. A visitor-triggered selection performs the finite typed/staged visual reveal, updates the correct case/result/chart and makes the stated scope/calculation/limitations inspectable. Rapid changes cancel prior work. Reset immediately restores the first explanation and clears local notes. A keyboard can use native Tab/Enter/Space plus arrow/Home/End navigation. Motion preference changes finish the current prepared explanation immediately. Mobile uses intrinsic stacking and full-width controls; no shrunken desktop screenshot. The query's typed visual is aria-hidden, with the complete selected question available to assistive technology; the final result has one polite announcement. Nothing is fetched, queried, uploaded, persisted or independently verified.

The prepared content is embedded as inert JSON, so no new public content-module route is needed. No React/Motion/Framer dependency or source engine is added publicly.

## Live reference inspection

`https://corelith-template.framer.website/` returned HTTP200 in actual Chromium. Its actual question controls were activated at1440/390, and the original query/source/result stages were observed after settling. Source showed a selected churn question, its original SQL, provider labels and61% example result. Those are original template claims/examples and are excluded publicly.

Actual live captures/review records: `artifacts/six-template-20261116/corelith/live-demo-1440.png`, `live-demo-390.png`, and corresponding `live-*-review.json`. The earlier full-page opening capture was taken before all source entry animations settled; it is retained but is not the component-comparison authority.

## Verification scope

Three meaningful unit checks verify source byte hash/exact helper identity, canonical case boundaries/no invented denominator, prepared state/semantic targets and compact/full differences. Isolated browser report/screens are in `artifacts/six-template-20261116/corelith/isolated/`; root's integrated route testing and final visual review remain separate. No physical-device/Safari/Firefox/native-screen-reader/performance certification is claimed. Root includes this work in the combined final design scan; no duplicate detector/hook repair is performed here.

Ownership/use basis: the owner explicitly authorizes project use of the supplied templates. No independent broader redistribution licence or copyright transfer is inferred. No asset purchase or additional UI library was used.


Final isolated outcomes: **35/35browser groups** pass across1440/1024/768/390/320, with zero page/console errors. Desktop/mobile full and compact layouts were visually inspected. Settled-chart retakes additionally measure the rendered Bramvox bar ratios and the supplied Splendrel21.62% proportion. Raw first screenshots taken immediately after reset can contain the expected finite source-derived bar transition; use `settled-ask-*` / `settled-concentration-*` captures as the final chart evidence. This isolated harness checks geometry/behavior; root’s actual public page supplies the final shared Asset font/chrome and owns its comparison.
