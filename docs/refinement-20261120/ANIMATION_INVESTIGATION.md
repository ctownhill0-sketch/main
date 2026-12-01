# Animation investigation: what the Framer sources actually do

20 November 2026. The previous pass recorded live previews but "did not extract spring constants or appear-effect code from compiled Framer bundles". This pass did extract them.

## Method

1. **Static extraction** (`scripts/extract-framer-motion.mjs` → `FRAMER_MOTION_EXTRACT.json`). Scans the site-authored modules of 16 owned templates (Framer library chunks excluded) for the literal transition objects Framer compiles: springs (`stiffness/damping/mass` or `bounce/duration`), tweens (`duration`/`ease` cubic-bezier arrays), appear-effect start states, hover variants, scroll-transform flags and text effects. Counts are frequencies across modules.
2. **Text effects:** direct inspection of Ordina's compiled text-effect objects.
3. **Hover states:** extraction of the compiled `.framer-v-….hover` CSS rules per source.
4. **Framer's own spring solver:** the supplied Asset export ships Framer's inline appear "animator" (`site/privacy-policy/index.html`, one identical copy, sha256 `790eeeb8…`). It exports `spring()`, whose `toString()` returns `"<duration>ms linear(…)"`. That is the same CSS conversion Framer uses for optimised appear effects. `scripts/build-source-springs.mjs` runs this **original code unchanged** to produce `runtime/source-springs.css`.

## Findings

| Source | Dominant transitions (compiled) | Appear start states | Notes |
| --- | --- | --- | --- |
| Every source | `{type: spring, bounce: .2, duration: .4}`, the default for component, hover and state changes (e.g. 62× in Strand, 26× in Augment) | — | Hover visuals are layout changes animated with this spring |
| Augment / Lateral | `{spring, stiffness 125, damping 30, mass 1}` with delays 0 / .1 / .2 s; hero tween `.8 s, ease [.12,.23,0,.99], delay 1 s` | `opacity .001, y 16` (11×); `y 100`; `y 10` | Overdamped spring (ζ ≈ 1.34): no overshoot, settles in 1.3 s |
| Ordina | `{spring, bounce .1, duration 1.2}` with .1–.6 s delays; text tween `.8 s ease [.6,0,.4,1]` | `opacity .001, y 10`; `y 40` | **Text effect:** per-word `appear`, `{filter: blur(3px), opacity: .001, y: 5}`, `.02 s` per word, `startDelay .1`, `trigger onInView`, `threshold 1`, `repeat false` |
| Vectura | `{spring, bounce .1, duration 1.2}`; tween `.9 s ease [.44,0,.13,.96]` | `opacity .001, y 60`; `scale .9`/`.95` | Heavy use of appear (140 flags) and scroll transforms (15) |
| Ballance | `{spring, stiffness 150/500, damping 40/60}`; tween `.8 s ease [1,0,0,1]` | `x 150` | `[1,0,0,1]` is the expo-like curve already used by the cinematic Home |
| Strand | Default spring; tweens `.3 s [.44,0,.56,1]` | `opacity 0` | WebGL field is native GLSL, already ported byte-identical |
| Platform | `{spring, bounce .2, duration 1}` | `opacity 0, y 30` (23×) | Hover: image grows to 110% |

**Hover states** (compiled CSS): Slate widens a button's gap to 6 px (the arrow moves away from the label); Augment offsets a diagonal arrow by 10 px; Verkas swaps the arrow's order so it slides through; Platform scales card imagery to 110%. All are layout properties animated with the default spring. They cannot be ported as layout animations without Framer's runtime; the faithful equivalent is a transform with the same spring.

## What changed

| Item | Status | Detail |
| --- | --- | --- |
| **Relay statement reveal** | **Corrected (verified reason)** | Before: a scroll-linked grey-to-white fill, labelled an "Ordina scroll-reveal adaptation". Ordina's compiled text effect is a **one-shot in-view per-word appear**, not scroll-linked. The old version also left unread words at `#4a4a4a` on `#0b0b0b` (about 2.2:1 contrast, below WCAG's 4.5:1) for as long as a reader paused. Now `runtime/relay-exception.js` applies Ordina's exact configuration with WAAPI. Words are always full-contrast text before, after and without the effect. One documented deviation: the threshold is capped to the share of the statement that fits on screen, because a long statement cannot be 100% visible on a short phone. |
| **Source springs as CSS** | **Ported (original solver code)** | `runtime/source-springs.css`: `--spring-framer-default` (400 ms), `--spring-augment-appear` (1,300 ms), `--spring-ordina-appear` (1,200 ms), each a `linear()` easing produced by Framer's own `spring()`. |
| **Product signatures** | **Use the extracted values** | The Nexus copy and colonnade columns use Augment's appear exactly (start `opacity .001, y 16`, spring 125/30/1, .1 s stagger). Selection and state changes on all four products use Framer's default spring. Button press and the Aegis row-arrow hover use the default spring on transform (the faithful equivalent of the compiled hover). Unsupported browsers fall back to the house curves. |
| Existing ported motion (Strand, Lateral exposure, Platform workflow, cinematic Home) | **Preserved** | Already source-derived or verified last pass; no verified reason to change |
| Vectura scroll transforms, Platform 110% image hover | **Not adopted** | Scroll-linked transforms on financial content conflict with the motion rule "no idle or decorative motion on content". The 110% zoom is a lifestyle-commerce gesture that competes with the institutional tone. Documented as reference only. |

## Limits (stated plainly)

- Framer's appear runtime (`startOptimizedAppearAnimation`) and layout (FLIP) animations were **not** ported. STONEWARD uses native WAAPI with the extracted constants. That is an adaptation with source values, not the Framer runtime.
- Hover sequences were read from compiled CSS, not recorded in a live preview.
- Frame-time measurements are from headless Chromium with software WebGL (see `PERFORMANCE.md`); they are not real-GPU or real-device numbers.
