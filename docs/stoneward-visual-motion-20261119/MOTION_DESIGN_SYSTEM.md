# STONEWARD motion design system

Recorded 19 November 2026. These tokens codify what the shipping runtime **already** uses (measured across `runtime/*.css|js`); they are not a new system. New motion must use them, and must justify itself by making a state change, review checkpoint or relationship clearer.

## Tokens

| Token | Value | Measured use | For |
| --- | --- | --- | --- |
| `--ease-settle` | `cubic-bezier(.22,1,.36,1)` | 34 occurrences (most common) | Entrances, state changes, chips, progress |
| `--ease-source` | `cubic-bezier(.44,0,.56,1)` | 28 (Framer-source ports) | Keep inside ported Framer components only |
| `--ease-reveal` | `cubic-bezier(.16,1,.3,1)` | 13 | Longer reveals (image wipes, panels) |
| `--dur-micro` | 180–220 ms | 48+ transitions | Hover, focus, pressed |
| `--dur-state` | 300–400 ms | WAAPI state changes | Tab/stage changes, evidence chips, progress fill |
| `--dur-reveal` | 600–1000 ms | Image reveals, panel entrances | Media changes, first appearance |
| `--dur-atmosphere` | 1.2–1.6 s crossfade; continuous field | Strand | Hero atmosphere only |
| `--stagger` | 55–70 ms per item | Analyst panel, workflow chips | Small groups (≤ 5 items) |

## Rules

1. **Purpose first.** Motion must clarify a change of state: the selected stage, a counted-once result, evidence appearing, or a review being held. No idle loops on content. The one continuous effect is the Strand atmosphere behind the hero.
2. **One WebGL system.** Strand only: 30 fps cap, DPR ≤ 1.5, tiered density, paused when offscreen or the tab is hidden, a still frame under reduced motion, and a bfcache remount. No second engine.
3. **Reduced motion.** Under `prefers-reduced-motion: reduce`, every state still changes and every interaction still works, with no transitions or animations. 62 of 86 runtime files already branch on it. New work must be verified (the workflow stages were: 0 animations, same states).
4. **No hover-only meaning.** Every state is reachable by click/tap and keyboard (`aria-pressed`, `aria-selected`, `aria-current`). Hover only intensifies.
5. **Transform and opacity only.** No animated layout properties. WAAPI animations are cancelled on re-selection and cleaned up on detach. Scroll handlers are passive and rAF-throttled, one per module.
6. **Low-power safety.** Nothing animates offscreen or in a hidden tab. Prefer finite durations; continuous effects need an unobtrusive pause control (WCAG 2.2.2).
7. **Forbidden.** Node-and-connector canvases, dotted networks, neon particles, metallic objects, autoplay with a hard cap and a large replay button, and decorative text marquees on financial content.
8. **Provenance.** A port says so only when its source mechanism was inspected (see MOTION_SOURCE_MAP.json `inspectionDepth`). Native re-implementations are labelled as such: for example, the Relay word reveal is Ordina-*inspired*, not ported.
