# Saro and Verity source fragments in the Asset foundation

These three small native fragments reuse selected DOM hierarchy and CSS declarations from the owner's supplied HTML exports. They are not a wholesale import of either site's visual system, a restoration of the archived Next.js project, or editable original Framer project source. Asset remains the website foundation.

## Source evidence

The fresh, read-only source extraction used for this buildout is under the ignored `artifacts/buildout/sources/` directory. Initial inspection also read the matching source in the verified historical backup; nothing in that backup was modified.

| Supplied source | File | Bytes | SHA-256 |
| --- | --- | ---: | --- |
| Saro | `artifacts/buildout/sources/saro/index.html` | 1,280,019 | `40e3d60439216be94dd4ac86f94b134ded0098e32b668c35f59121ef10bec9a6` |
| Verity | `artifacts/buildout/sources/verity/index.html` | 1,250,394 | `2c0a19572fefd6ccbbb6269b1f4be149766b9f042fddd8a44213d54a05821c01` |

Machine-readable extraction evidence lives in ignored `artifacts/buildout/fragments/`: `saro-product-links.json`, `saro-post-grid.json`, `verity-product-tour.json`, and `source-ledger.json`. The Saro records include original outer HTML, ancestors, matched declaration text, and media context. Verity's ledger retains exact original declaration blocks and byte offsets. No source template claims or photographs are served by these renderers.

Saro's static HTML/CSS was inspected with Playwright, JavaScript disabled and network requests aborted. Verity's static DOM was inspected the same way; its complete exported stylesheet did not expose the target rules through that CSSOM inspection. Its exact rules were therefore extracted from the supplied inline CSS text, not invented or reported as a successfully executed foreign runtime. The remapped local CSS was then rendered and checked in Chromium.

## Source-to-destination map

| Renderer / local selector | Actual source selector and DOM role | Reused source behavior | Deliberate adaptation |
| --- | --- | --- | --- |
| `renderProductMenu` / `.sw-source-product-menu` | Saro `.framer-TfGKT .framer-1fmrc2k`, `Product Links`, inside the phone drawer | Column list, 2px gap, relative full-width min-content container | Owner's product names, summaries and honest status; native anchors; no foreign drawer runtime |
| `.sw-source-product-link` | Saro `.framer-up7y2c`, `.framer-17xc38a` and sibling product anchors | Horizontal icon + text row, center alignment, 12px gap, 8px/10px padding | Minimum 72px target for the longer STONEWARD copy; visible hover/focus; trailing authored SVG arrow |
| `.sw-source-product-icon` / `.sw-source-product-copy` | Saro `.framer-4alupg` icon tile / `.framer-gz2cjc` text, with sibling equivalents | 32px fixed tile and flexible wrapping text container | One consistent authored standing-stone SVG, Asset neutral surface; no Saro product icons or colored product tiles |
| `renderEditorialCards` / `.sw-source-editorial-grid` | Saro `.framer-bADnm .framer-dnxedt`, `Post Grid` | Original three-column grid, 40px/16px gaps; two columns at 810–1199.98px; column flex with 32px gap below 810px | Native editorial links containing genuine STONEWARD copy |
| `.sw-source-editorial-card` | Saro `.framer-bADnm .framer-12vb0h5`, `Item` | Column flow, start alignment, 14px internal gap, full height, link semantics | Asset #131517 surface and 12px radius; 28px padding; source photo/cover slot omitted rather than inventing STONEWARD photography |
| `.sw-source-editorial-title`, `-excerpt`, `-meta` | Saro `.framer-1u5rggf`, `.framer-1de7spc`, `.framer-1wyis6y` | Wrapping title and excerpt, horizontal 8px-gap metadata row | Source two-line excerpt truncation intentionally removed so full copy is accessible; source dates/read times removed; optional real label replaces fake publication metadata |
| `renderProductFrame` / `.sw-source-product-frame` | Verity `.framer-NJ1dQ.framer-19gamar`, `Flow tour` | Text + visual composition, row flow, 72px source gap, 1280px source width, relative layout | Bounded to parent width, 48px Asset integration gap; mobile/tablet stacks; no autonomous AI or operational claims |
| `.sw-source-frame-text`, `-intro`, `-title`, `-description` | Verity `.framer-1arr4vu`, `.framer-1jpa7f0`, `.framer-2qnh5o`, `.framer-12di1xj` | Text/intro hierarchy, vertical flow, 22px source gap, 480px intro, 440px description measure | Intrinsic height instead of 720px blank minimum; width adapts to parent; Asset Host Grotesk replaces Newsreader |
| `.sw-source-frame-visual`, `-ui` | Verity `.framer-1ly7fgb` `Visual` → `.framer-1ynxb33` `UI` | Centered visual stage and nested 620px UI body | Source absolute 552px inset replaced with relative flexible positioning; source fixed 600px height removed for actual explanatory content; Asset surface and 16px radius replace photograph background |

`runtime/source-components.css` labels source-derived declaration blocks separately from Asset integration overrides. `word-wrap` is normalized to its standard alias `overflow-wrap`; Framer token-based clipping resolves to native `clip`; permanent `will-change` hints are omitted. Those are transport/performance adaptations, not a claim of byte-identical CSS. Saro's editorial responsive declaration blocks are retained. Verity's breakpoint boundaries are retained while its behavior is adapted for intrinsic body content.

## Contracts and integration

Import from `lib/source-components.mjs`, and serve `runtime/source-components.css` once:

- `renderProductMenu([{ id, name, status, summary, href }])` returns the list only. A parent may wrap it in a native disclosure or navigation panel. All entries are native anchors; there is no decorative control or hidden keyboard-only content.
- `renderEditorialCards([{ title, body, href, label? }])` returns the grid. The optional label defaults to “Read the perspective.”
- `renderProductFrame({ title, subtitle, body })` returns the text-and-visual composition. **`body` is an explicitly trusted, server-authored HTML slot. Never pass a form field, external record or user HTML to it.** Titles/subtitles are escaped.

All plain data is HTML-escaped. Hrefs accept local root paths or simple local fragments; protocol URLs, whitespace, backslashes and protocol-relative values fall back to `/`. Components inherit the approved Asset font through `--sw-font` (Host Grotesk fallback) and use Asset's #090b09 / #131517 / white neutral world. They do not replace page layout, hero, fonts, or section order by themselves.

No dependencies, foreign compiled runtime, external tracking, paid asset, photograph, customer logo, certification, template financial figure, or external AI code was added. The owner's authorization covers local adaptation of supplied source for this project; these fragments do not assert a separately verified redistribution licence or permission to publish the original templates. Keep publication/licensing review with the overall source ledger.

## UI guidance and validation

Actual installed UI Skills Root, Impeccable and Impeccable's `reference/craft-floor.md` were read. The approved Asset world was retained. Guidance applied here: scoped reusable components, full text rather than hidden truncation, visible focus, adequate contrast, native links, touch targets, responsive intrinsic layout, and reduced-motion transitions. No uninstalled capability is claimed.

Verification performed on these fragments:

- `node --check lib/source-components.mjs` passed.
- Escaping and invalid-protocol href assertions passed.
- Chromium static fixture rendered at 1440, 1024, 768, 390 and 320px, with JavaScript disabled and all network aborted. Document widths exactly matched each viewport; no horizontal overflow. The actual supplied Host Grotesk font was embedded locally into the isolated fixture.
- Editorial 3 → 2 → 1 layout verified in computed style.
- Desktop 1440px and mobile 390px screenshots actually opened and visually reviewed: readable copy, clean wrapping, bounded stage, correct Asset font and neutral palette.

Evidence: ignored `artifacts/buildout/fragments/review.html`, `verification.json`, and `fragments-{1440,1024,768,390,320}.png`. These are isolated component reviews, **not** proof that all final website pages were visually verified. Final integration, navigation disclosure behavior, real financial diagrams, page screenshots and full tests belong to the parent website buildout verification.


## Integrated state motion

The native panels reuse Verity’s Choices transition timing (300ms, cubic-bezier(.22,1,.36,1)); menu entries reuse Saro’s nav tween timing (200ms, cubic-bezier(.44,0,.56,1)). Exact source-file SHA256s and variable/declaration anchors are retained in the CSS comments. CSS keyframes are an explicit native adaptation: 4/6px travel and .82/.88 starting opacity are STONEWARD choices; no original foreign runtime is claimed. Content is visible by default, runs once on state entry, has no infinite loop and is disabled under reduced motion. The isolated normal/reduced/hidden/idle checks actually ran; integrated interaction and screenshot outcomes are in BUILDOUT_VERIFICATION.md. This is bounded interaction motion, not a new scrolling engine or an automatic live-data sequence.
