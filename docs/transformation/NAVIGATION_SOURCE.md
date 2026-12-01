# Premium navigation — source transfer and native interaction

17 November 2026. This implements the master directive’s five-group enterprise navigation within STONEWARD’s existing Asset/Node site. The previous menu remains recoverable in earlier source/checkpoints; this work does not scaffold an application or import another public runtime.

## Actual sources inspected

- **Flowpath**: `references/simplification/flowpath/index.html`; SHA256 `73ca75fa0d2d6ae8ebb4a47fbef8ddd6b6e2734eee5fab680755c3714bb8e766`. Actual published compiled navigation: `references/simplification/flowpath/assets/2d8ad5e2.js`; SHA256 `2bae98985564df19ad7d5d3bdb5dadfc8cf675f76a3b20054eb4a79b1976a80f`. Its real desktop navigation and Product/Resources/Company dropdown variants are present in source, including Phone Opened and corresponding tablet states. This is not an inference from a template name.
- **Augment**: `references/simplification/augment/index.html`; SHA256 `65439da19c8ac97e868dffb8099d677105bc03a2d7845f552b42edae33409349`. Its actual logo/container/menu hierarchy, horizontal links, mobile hamburger and vertical opened-menu structure were inspected. Augment does not supply this five-group STONEWARD content.
- **Ballance**: `references/simplification/ballance/index.html`; SHA256 `6234ab0862bc7cfe0f886be037c8c646ac74f67a288b42bf563848aef43ffd05`. Its original nav is a minimal logo plus menu trigger; it is not claimed as a mega menu.
- **Kassa**, the anonymous minimum-elements export: `references/simplification/minimum-elements/index.html`; SHA256 `5ef155acd75e35a0ddd993d780e679dbe7aae361ed543353d085bbb81bbc0559`. Its desktop link tray/mobile icon were inspected; no invented Kassa mega menu claim.

Actual local Flowpath source was opened in Chromium at `/__source-15/flowpath/`. Product click mounted the original `.framer-6st0ov` Menu Dropdown (1440×632 in the inspected1440pxviewport), `.framer-1r5esfs` Desktop–Product wrapper, `.framer-kwj36b` Menu/Links and `.framer-1dki70m` right-content composition. Hover alone did not open it in that source inspection. No source spring timing is claimed from an empty Web Animations API list: Framer’s own engine drives that interaction.

## What is transferred

`lib/premium-navigation.mjs` retains Flowpath’s actual background/content/logo/menu hierarchy and source class identities: `.framer-nN2Qb.framer-d4m2b5`, `.framer-1c3m84m`, `.framer-19i3jpx`, `.framer-q8y6m2`, `.framer-1wk6sx`. `runtime/premium-navigation.css` directly scopes their flex, placement, z-order, overflow,72pxshell and6pxlink-gap declarations. Width/padding, colors, type and logo assets adapt to the existing Asset/STONEWARD frame. Original source files remain unchanged.

Representative original declarations retained/adapted:

```css
.framer-nN2Qb.framer-d4m2b5 {
  flex-flow:row; place-content:center; align-items:center; gap:0;
  width:1200px; height:72px; padding:0 48px; display:flex;
  position:relative; overflow:visible;
}
.framer-nN2Qb .framer-19i3jpx {
  z-index:1; flex-flow:row; flex:1 0 0; place-content:center space-between;
  align-items:center; width:1px; max-width:1200px; height:min-content;
  padding:0; display:flex; position:relative; overflow:visible;
}
.framer-nN2Qb .framer-1wk6sx {
  flex-flow:row; flex:none; place-content:center; align-items:center; gap:6px;
  width:min-content; height:min-content; padding:0; display:flex;
  position:relative; overflow:visible;
}
```

The five STONEWARD groups, concise institutional link descriptions, featured Atlas pane, photographic crop and native menu panels are **authored adaptations**, not imported editable React/TSX or a verbatim Framer state machine. The retained hierarchy/declarations and responsive source pattern are genuine source reuse. The native menu extends the source to hover, click, keyboard, touch, focus management and current-page semantics. No donor customers/pricing/account claims are reused.

Atlas’s small menu image is the actual supplied Augment architectural photograph `assets/70b82966.jpg`, already in the exact public story-asset allowlist. It is an illustration, not a STONEWARD office. No new remote asset, icon library, package or font was added. The existing light standing-stone SVG and outlined wordmark remain.

## Native behavior

Five ordinary disclosure buttons control labelled sections containing native links; there are no inappropriate `role=menu/menuitem` application semantics. Only one panel is open. Desktop panels overlay the hero, independent of document flow. Hover uses a bridge and180msleave grace; a pointer click pins a hovered panel so the first click does not immediately close it. Escape returns focus to the originating trigger. Arrow Down/Up enters the panel; Home/End and arrows can move through its links. Focus leaving the header, outside pointer action and navigation dismiss the panel.

At widths below980px, a native mobile button opens an independently scrollable, full-width group list. Group disclosures form an accordion. The page’s prior overflow styles are restored on close, resize and page exit. Keyboard Tab remains within the open drawer, and Escape closes the active group before closing the drawer. CSS supplies44pxtargets, explicit focus and neutral touch/selection states. Root integration must load the new stylesheet after the existing public styles.

The SSR header retains `data-sw-nav` for project/test compatibility and sets `data-sw-bound=true` so the old menu binder does not attach assumptions for its obsolete structure. The new controller scopes only to `data-premium-nav`. It observes later compiled-Home mounts, binds each once, cancels animation/timers and removes registered listeners on page exit.

The260ms clipped/translated panel reveal is a native adaptation, not a falsely attributed original Framer animation. Reduced motion displays the panel immediately. No perpetual animation, scroll-jacking, storage or form transmission is introduced.

## Verification

Three focused unit/source checks pass: exact supplied compiled-source identity/variant presence, control-panel IDs and script-free fallback semantics, and public-only route inventory/status truth. Browser checks and actual screenshots are under `artifacts/transformation-20261117/navigation-agent/`; the first run found a real desktop hover/focus dismissal conflict (18/20groupspassed), corrected in the controller and retested separately. The corrected complete interaction run passes **20/20 groups at1440/1024/768/390/320**, with zero runtime errors: `artifacts/transformation-20261117/navigation-corrected/report.json`. Subsequent visual review caught inherited desktop vertical centering clipping the start of a long mobile menu. Explicit flex-start and nonshrinking groups fixed that actual layout defect. All **3/3 focused mobile retakes** pass, with Platform triggerY84 and Atlas titleY221, last link reachable, no horizontal overflow and restored body scrolling: `artifacts/transformation-20261117/navigation-mobile-final/report.json`. A final computed-type check also caught a more-specific inherited button font shorthand; scoped trigger specificity now preserves14pxdesktop/13pxcompact-desktop/22pxmobile. All **5/5 final shipping views** pass every disclosure, measured type, mobile first/last-link reachability and overflow checks with zero runtime errors: `artifacts/transformation-20261117/navigation-shipping/report.json`. Use those shipping PNGs, which have been opened for final desktop/mobile review, rather than earlier captures. Desktop shipping PNGs show the actual overlay without the interim underlying hero. The root owns final integrated route/width verification and all links must resolve once the new supporting routes are wired.

This is Chromium emulation, not physical-device, Safari/Firefox or native-screen-reader certification. No independent complete-site quality verdict is implied by these component checks. No commit/push/deployment occurred.
