# Selective enhancements on the actual Asset website

14 November 2026. The complete Asset baseline was verified before enabling these adapters. Asset continues to render all four routes and its original overview, FAQ, pricing, backgrounds and animation system. No Saro/Verity layout, font, CSS system, React instance or product scene is imported.

## Five implemented improvements

1. **Named keyboard menu trigger.** Existing source Motion DIV receives button semantics, name, expanded state and menu association. Space calls the already working source Enter gesture instead of scrolling the page. The original element, spring, icon and variant remain.
2. **Escape and focus continuity.** Escape invokes that same original close action and returns focus to the trigger. Tab cycles within the open full-screen navigation. Source mechanics are adapted from Verity's actual purchase-dialog Escape/containment listener; the dialog itself is not imported. Focus/ARIA hardening is explicit new accessibility code, not falsely attributed to the template.
3. **Menu lifecycle and scroll isolation.** Verity navigation's native overflow-lock/restore pattern is adapted to Asset. Wheel/touch background input is blocked while its full-screen menu is open so Asset's existing smooth-scroll engine cannot move the hidden page. A delayed, state-checked link-close fallback supports mouse/keyboard activation; native touch already closed correctly. Source breakpoint closure still owns resize. No duplicate resize or native-anchor engine was added.
4. **Live reduced-motion ticker handling.** The one original infinite integration UL ticker keeps its original 94,800ms linear transform. Saro's matchMedia-change pattern and Verity's reduced/static lifecycle distinction inform a narrow adapter. Source already pauses hidden/offscreen and starts static when reduction is enabled on load; those behaviors are not duplicated. A live preference change now holds the existing Animation, prevents its source owner replaying it while reduced, and resumes only when the source still wants playback and it is visible. Instance methods on that one eligible animation/element are restored on cancellation/removal; no global prototype is patched and no polling/rAF loop is added.
5. **Readable reduced-motion entrance endpoints.** The source's custom text and section entrances ignore the preference. Only under reduction, the actual29 source containers whose compiled props specify appearance=true/targetOpacity1, original appear-ID wrappers, heading words and hero description words use their completed opacity1/transform-none/filter-none endpoints. See REDUCED_MOTION_SOURCE_TARGETS.json. Normal keyframes, easing, dimensions, colors and timing remain untouched.

`runtime/enhancements.js` is modular. `node server.mjs --baseline --port3201` disables it; normal `npm run dev` enables it. The original unbranded reference uses `--original` and imports neither branding nor enhancements. No runtime dependency was added. The only npm development dependency is the existing Playwright version for actual browser verification (three npm packages total).

## Source and adaptation truth

Read ENHANCEMENT_SOURCE_AUDIT.md for exact original paths, hashes, UTF-8 byte offsets and snippets. Verity Xn supplies link-close/scroll-lock logic; its cr dialog supplies Escape listener mechanics. Saro shared-lib.BJU0X8nV.mjs supplies live reduced-preference/cleanup patterns; Verity Ym Tick Ring supplies the static endpoint/lifecycle principle. The compiled modules bind these to their own React/Framer internals, so the narrow mechanics are ported with explicit Asset DOM/state bindings rather than importing incompatible applications.

Rejected: source purchase dialog, Saro page/dropdown geometry, wheel interception engine and game; Verity ring artwork, cinematic page layouts, fixed timings and three-state product autoplay. Asset already exposes its H2 anchors below the fixed header and already handles touch link-close, responsive closure and offscreen/hidden ticker pausing. None was added again merely to increase the feature count.

## Actual corrections during verification

- An unscoped Features test matched both nav and footer; corrected to the nav link.
- Mouse link activation exposed a real gap that touch baseline tests did not: menu could remain open. The state-checked source-action fallback fixes it.
- Independent visual review found a faint reduced-motion feature card. The preference guard was extended to the exact source appearance containers; a fresh390px capture shows the feature fully readable. The reviewer scored that finding resolved.
- Numeric-reel tests now allow the original counter's settling time instead of sampling intermediate values. Source values and timing were not changed.

This is not an accessibility certification. Other inherited non-native source controls and broader assistive-technology/browser/device behavior remain review limits. No operational financial, AI, crypto, authentication or contact-delivery feature was added.
