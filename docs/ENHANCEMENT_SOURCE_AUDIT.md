# Compatible interaction-source audit

14 November 2026. Read-only audit of the verified pre-reset backup. **Asset remains the complete visual and runtime foundation.** These are optional behavior candidates after the Asset baseline works, not permission to import Saro/Verity layouts, add products, or replace working Asset interactions.

Source root: `~/stoneward-genesis-backups/asset-reset-2026-11-14-084504/repository/artifacts/framer-migration/`. Only public website modules under `assets/framerusercontent.com` were inspected. No environment, database, captured account/editor/telemetry responses, active application code or server was opened or changed. No package was installed and no browser verification of enhancements is claimed. A separate read-only agent inspected Verity; the cited navigation and observer fragments were independently checked before this report.

All offsets below are **zero-based UTF-8 byte offsets**, not line numbers. The minified modules are mostly one line. Keep the original files immutable and use their hashes to resolve later offsets.

## Decision

Four compatible candidates are available. Apply one only when the actual Asset baseline has the corresponding gap. Extract the stated logic into a small local enhancement bound to existing Asset controls; retain Asset's own DOM, route IDs, variants, breakpoints, timing, fonts, colors and artwork. Do not import a second React/Framer/Motion runtime or the source modules wholesale.

| Candidate | Actual source mechanic | Reuse boundary | Dependencies |
| --- | --- | --- | --- |
| 1. Menu lifecycle | Verity navigation closes on an internal link and when leaving its mobile breakpoint; open state locks background scroll | Adapt close/cleanup behavior to Asset's existing menu and breakpoint. Exclude all Verity geometry animation and Lenis calls. | Existing Asset menu activation/state plus DOM click/resize and style restoration; no new package |
| 2. Keyboard/outside dismissal | Verity's template-purchase dialog has Escape and outside-mousedown listeners with cleanup | New **navigation adaptation** of those exact listener mechanics, not a claim that Verity navigation already implements them. Preserve Asset's trigger and pointer behavior. | Native keyboard/pointer events; existing close action. Focus return/ARIA state would be explicit additional accessibility hardening |
| 3. Native anchor clearance | Saro measures fixed/sticky headers and subtracts scroll-margin/scroll-padding from anchor destinations | Isolate the offset calculation only if an Asset anchor is hidden by its header. Keep native wheel/touch scrolling, Asset routing and normal browser history. | Native DOM geometry/style reads; no Saro smooth-scroll engine |
| 4. Motion lifecycle | Verity Tick Ring uses reduced-motion/static endpoints and an IntersectionObserver to stop an idle rAF loop offscreen; Saro's game pauses when hidden/out of view | Adapt lifecycle signals to existing Asset animation controls only. Preserve original visible keyframes, colors, geometry and timing. Do not add the ring, game or an animation engine. | Native matchMedia/IntersectionObserver/visibilitychange/rAF cleanup and existing Asset controls |

These candidates can improve behavior without changing the closed/default composition. A candidate already satisfied by Asset should be recorded as unnecessary rather than implemented twice.

## 1. Navigation: actual behavior versus missing behavior

### Verity navigation override

File V2 below, `Xn` at byte 140330, attached by `override:Xn` at 155236:

- 142744: clicking `[data-framer-name="Menu"]` toggles its boolean state.
- 142882: selecting an anchor while open closes it.
- 143441: a resize to at least 1200px closes it. **Do not copy 1200px:** use Asset's existing breakpoint.
- 144150: open state stops Lenis and locks document/body overflow and touch action; cleanup restores prior behavior. Adapt the native scroll-lock/restoration portion only, not the Lenis dependency.
- 143944: it animates navigation geometry over `.6s cubic-bezier(.22,1,.36,1)`. **Reject this part** because changing geometry/timing would violate the Asset-first constraint.

Actual click fragment at 142744:

```js
if(t.closest(`[data-framer-name="Menu"]`)){
  e.preventDefault();e.stopPropagation();let t=!s.current;or(t);o(t);return
}
let n=t.closest(`a`);if(s.current&&n){or(!1);o(!1);/* existing navigation follows */}
```

The `or`/`o` aliases and state/ref bindings belong to that compiled component. They cannot be pasted unbound into Asset. Port their narrow logic with explicit bindings to the existing Asset open/close action; do not copy the wrapper markup or styles.

### Keyboard and outside dismissal are not native navigation features here

The Menu is a Motion div with `onTap` in V2 around 87850–89300. The generic Motion layer V4 supplies `tabIndex=0` near 62257 and Enter activation through `Bn`/`Nu` near 25389/118060. This is source-backed keyboard tap activation, not proof of Space, Escape, outside-dismiss or focus management in the navigation override.

The explicit Escape/arrows/outside handling in V2 belongs to **`cr`, the Get-this-template purchase dialog**, beginning 144361. At144896–145130:

```js
e.key===`Escape`&&S(!1);
e.key===`ArrowRight`&&D(1);
e.key===`ArrowLeft`&&D(-1);
// separate outside handler:
T.current&&!T.current.contains(e.target)&&S(!1)
```

It adds window keydown/mousedown handlers while the dialog is open and removes them on cleanup. Only the Escape/containment/cleanup mechanics are relevant to Asset navigation. Do not introduce its dialog, purchase content, arrow-driven slideshow or branding. Scoping listeners, synchronizing `aria-expanded`, returning focus, supporting Space, or handling live breakpoint changes are clearly labelled adaptations that still need tests; they are not recovered Verity nav capabilities.

### Saro navigation is a different eight-variant component

S1, around 260224–262100, maps Desktop/Phone/Phone Open/Product Open/Resources Open/Phone Product/Phone Resources/Desktop Compact to original IDs. The close callbacks explicitly call `setVariant` aliases and clear hover; Menu Button `onTap` mappings occur around 270800. Desktop hover/leave handling is around 262454–263560. There is **no explicit `onKeyDown` or Escape handler in that navigation component**. Generic Motion may provide tap activation, so absence of a component keydown callback does not prove absence of Enter support.

Its motion constants near 258285 include a `.5s` zero-bounce spring; a `.6s`, bounce`.35` spring; tap scale`.9` with a `.3s`, bounce`.3` spring; and a `.2s` tween with ease`[.44,0,.56,1]`. These are recorded source values, **not proposed replacements for Asset motion**. Reject Saro's mega-menu, route content, CSS and eight-state IDs; they are incompatible with this milestone.

## 2. Anchor offset helper: reuse calculation, reject scroll hijacking

S2 (`shared-lib.BJU0X8nV.mjs`) is a 7439-byte Smooth Scroll component, not a standalone navigation enhancement. Its pure geometry helpers are the useful part:

- `h(...)`, byte 905, identifies small fixed/sticky header coverage with actual viewport geometry.
- `g()`, byte 1488, samples top-of-viewport elements, walks ancestors and computes the maximum covering header edge.
- Inside `_`, the anchor target helper `R` clamps `element.top + scrollY − scrollMarginTop − scrollPaddingTop` to the scrollable range. `z` updates scroll-padding only when it did not override an explicit existing value.
- Its click handler checks left-click/modifier/download/target, same origin/path/query, and a real hash target before changing history/scroll. Preserve those exclusions if this fragment is adapted.

The wrapper also captures `wheel` with `passive:false`, prevents defaults and interpolates scroll on rAF. **Do not port that engine**, its intensity control, mobile detection, global mutation observers or Framer React wrapper. Asset native scrolling and source animations must remain intact. If Asset already exposes its anchors correctly, this candidate needs no implementation.

## 3. Reduced motion, hidden-page and offscreen behavior

### Verity Tick Ring has actual offscreen gating

V1, `Ym` (Tick Ring), begins around 662329:

- 662656 reads `matchMedia('(prefers-reduced-motion: reduce)').matches`.
- 662719 combines reduced/static/canvas conditions; the static path calls the completed reveal endpoint `C(1)`.
- 663067 creates an IntersectionObserver and disconnects it on cleanup.
- 663177 guards the idle loop with `if(b||S<1||!E||c<=0)return`; cleanup cancels its rAF.
- 663382 uses cubic ease-out `1-(1-S)**3`. Source defaults are reveal 1.1s, delay.3s and idle rotation period 120s. **Retain these as evidence only; do not impose them on Asset.**

Actual observer/guard fragment:

```js
let t=new IntersectionObserver(([e])=>D(e.isIntersecting));
return t.observe(e),()=>t.disconnect();
// next effect:
if(b||S<1||!E||c<=0)return;
// existing rAF and cancelAnimationFrame lifecycle follows
```

The preference is sampled on mount. Dynamic preference-change handling and document-hidden pause would be additional hardening. Restarting its loop uses a fresh timestamp; this is not a proof that every source animation freezes/resumes at an identical elapsed point. Do not copy its ring artwork, layout, cadence or component runtime.

### Saro supplies a separate hidden-page example

S3 is the original 404 game. Around27730–27995 it pauses when `document.hidden`, and an IntersectionObserver with `{threshold:.2}` pauses play when the game is out of view. Around28651, Escape/P toggles the game pause state; Space is a game action. **These keys belong to a game, not its navigation.** The module checks input/textarea/contenteditable targets before global keyboard handling. Only its visibility/observer cleanup pattern is a candidate; the game, pointer/drag controls and key mappings are rejected.

S2 independently checks reduced motion at 1934, bypasses interpolation, listens for preference changes, and cancels/snaps its active scroll loop on visibilitychange near 5636. Use that distinction as implementation evidence, not as permission to alter Asset's native scrolling or all finite entrance animations.

Any adapted pause layer must control an existing eligible Asset loop, leave finite entrance endpoint/readability intact, clean up listeners on route changes and preserve the no-JavaScript/reduced-motion view. There is no verified Asset-target mapping in this source-only audit.

## 4. Product selectors: preserve Asset; do not add Verity autoplay

V1's source tour (`framer-NJ1dQ`, byte 186003) has three states per Desktop/Stacked/Phone variant, direct onTap selection and automatic transitions. Desktop IDs are `TXlnneGlc → r6l5dVRbA → lqIuT8lXS`. At 190357 the scheduled delays are 4460ms, 7050ms, 5750ms; direct selection callbacks are near 191008 and onTap bindings at 206036/212090/218723. Its own transition constant at 186366 is `{duration:0,type:'tween'}`; inventing a crossfade would be a redesign.

V3's `Ch`/`Th` helpers at 198319/198488 cancel pending timeouts and reject cancelled callbacks on variant change/unmount. This cleanup pattern could be adapted if a later authorized timed control is needed. **Do not add autoplay, progress rings, extra controls or new scenes to Asset now.** Asset already has its original Overview selection and pricing/FAQ behaviors. Roving tab semantics, arrow-key selection, pause controls, dynamic reduced-motion handling and true offscreen timer freezing are not implemented by this tour component and must not be presented as recovered behavior.

## Source inventory and fingerprints

Saro site prefix: `saro-source/assets/framerusercontent.com/sites/1dcYqWPMw3x6WmllS0dr8n/`.

Verity site prefix: `verity-source/assets/framerusercontent.com/sites/7lub3nG3yElnEd1hN8WT7n/`.

| ID | File | Bytes | SHA-256 |
| --- | --- | ---: | --- |
| S1 | `toplevel-deps.ByDNKtUw.mjs` |363513|`a43d7fd31ca1050fdea0f6fd61997e0f4a13ce1dee57c440af643885073f501d`|
| S2 | `shared-lib.BJU0X8nV.mjs` |7439|`d277804625ca19b211eafc487bad947f6127307825bcf4f8407ac05928777b67`|
| S3 | `3Nj6VcmzN8QuTi1HtUZec9dSPizyCsnSCCK5k4v1sTY.DoTAeMOv.mjs` |68103|`06122ecd5cffe5cb4f37439963aafb62289b3835975c595c4e79f8eff2cc2da5`|
| V1 | `-9N_4_F-puUpwdEKjiFSEw22CYB2svt1phzdQKwgL0s.01Ao-_bw.mjs` |918811|`7c1d4285ef5027cd34a7fe0f925b0eefd666af94060da23e332da5f64c1b2b01`|
| V2 | `toplevel-deps.C23pjmkO.mjs` |164642|`e32ae7aa676381de5a686c5242591b034c5b848a6baa6eae2eaca766afbf4522`|
| V3 | `framer.tqOUX6an.mjs` |436768|`e631f7d68bb0c72429dbfcfaa18040ccebcf6c347888c3bbc54da18e035caa85`|
| V4 | `motion.CE6o6hlD.mjs` |155352|`413f6bfc75448b437508adc2c7731340fda550727b0abd2f51944a683fd13de4`|

These modules depend on their own hashed React/Framer/Motion/rolldown bundles and generated IDs. Their compiled imports are not interchangeable with Asset's 18-module graph. Pure DOM helpers require explicit alias binding; React effects require adaptation to the Asset runtime/lifecycle. No new dependencies are justified by these candidates.

The exports were supplied by the owner; no independent complete template/module licence grant was discovered in this audit. Preserve provenance for any extracted code and do not invent an archive-wide MIT licence.

## Acceptance gate before implementing a candidate

1. Establish a working original Asset baseline and record the specific behavior gap.
2. Map the extracted fragment to an existing Asset control/animation; identify retained exact source statements versus necessary adaptations.
3. Prove default desktop/tablet/mobile geometry, type, colors, artwork, section order and all four source routes are unchanged.
4. Test pointer/touch and Enter/Space/Escape/outside/resize as relevant; test route cleanup and reduced/hidden/offscreen states for a motion candidate.
5. Retain actual screenshot and browser evidence, and report failures rather than calling static inspection a passed interaction test.

No candidate was implemented or executed by this audit. No source file, server, package, secret or database was changed.
