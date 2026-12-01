# Local supplemental block library

The maintained workbench is `/__design-lab`. It reads `SOURCE_BLOCK_INVENTORY.json`, excludes duplicate usage rows from its canonical count, and exposes every canonical Saro and Verity item as a separately addressable original/adapted pair. Search, template/category filters, viewport width, actual source variant selection, reset, independent preview links and complete source-page links are available. It is a private, loopback development surface, absent from public navigation and marked `noindex,nofollow`.

## Implementation and source boundaries

`lib/supplemental-library.mjs` reads source-addressed metadata rather than a handwritten favorites list. `transformSupplementalBlock` operates on served strings, leaving `references/`, original ZIPs and `site/` unchanged. The existing reference transport confines each source runtime and its assets to a separate prefix. It never imports the archived application.

For a named or property-registered source component, its exact generated initialization function is called and its real component variable is exported. The selected page's default renderer mounts that component directly. Original React/Framer context, styles, state transitions, SVGs and media remain. The outer page layout is omitted in isolated previews. A component retains its own intrinsic size; the containing page's height/width props are not applied to it. Actual `Desktop`, `Tablet` and `Phone` variant values, when supplied in source property controls, are selected at the corresponding source breakpoints. Other variants remain selectable by their actual source IDs.

For an inline page section, the actual page render closure is retained. A small React-tree selector keeps the selected source subtree and the ancestor classes required by the source's scoped CSS, removing unrelated siblings before they mount. Page state/hooks and the selected subtree's actual component definitions remain source code. Ancestor intrinsic height is released so an isolated section does not retain an entire page's empty height. The source selector, file, source offset and hash are inspectable from the workbench.

This is direct compiled-source reuse with a narrow selection adapter; it is not a hand-built screenshot approximation. It is also not recovered editable TSX. The archive contains generated browser modules. Full source pages are separate references; no entire competing template page is inserted into a public STONEWARD page.

## What “Asset-style” means here

The adaptation preview mounts the same isolated source implementation with a namespaced stylesheet and a bounded surface adaptation pass. Host Grotesk replaces foreign text faces. Opaque source surfaces map to Asset's near-black/light backplates, while source structures, image ratios, media, icons, states and motion remain attributable to the original. Source component dimensions are retained. This makes each source block independently usable in the existing runtime without replacing Asset's global visual system.

The local reference and adapted source port both carry an adjacent, persistent boundary identifying template artwork, records, people and prices as source material. They are not STONEWARD facts. False customer claims, billing, login, unsupported credentials and fictional source analytics are preserved for local inspection only. A gallery adaptation does not establish that its source copy is suitable for public use. Existing public destinations, where the inventory identifies them, are linked separately and retain their own implementation/provenance documentation. Their native institutional models must not be called a direct source algorithm port.

## Transport, state and lifecycle

All preview traffic remains within the loopback server and source allowlist. Source form submission, account/navigation actions and external links are confined; the source interaction state remains available. No credential is required. The workbench writes no browser storage, performs no AI execution and transmits no inquiry. Switching blocks replaces the two iframe documents, releasing their source runtimes. It does not initialize a foreign runtime on public STONEWARD routes.

CSS motion is reduced under `prefers-reduced-motion`. The source's JavaScript motion mechanisms remain actual source code, including any source limitations; this adapter does not claim to have rewritten every animation engine. The source inventory found no WebGL shader implementation to port. A marketplace description is not evidence that a shader exists in the supplied source.

## Verification

Run `node --test tests/supplemental-library.test.mjs` for source hash coverage, canonical accounting, transform anchors and tree isolation. Run `node scripts/verify-block-library.mjs --base-url http://127.0.0.1:3000 --widths 1440,390 --phase UNIQUE-NAME` for original/adapted browser mounts, source selector bounds, screenshots and console/network records. Optional `--ids` selects a focused set.

The browser verifier requires an actual source selector with positive dimensions, or a real rendered element for custom source controls without a generated class. A banner, HTTP 200 or empty Framer wrapper is not a successful component mount. The first interrupted sweep and prior probes remain under `artifacts/asset-integrity/`; raw failures are retained. The separate implementation-status ledger records current verified outcomes without changing the static source inventory's findings.

CMS binary data missing from the ZIP is a source dependency limitation. Any separately fetched original public resource must have its own URL/hash/date ledger and remain distinct from the supplied archive. The gallery does not invent CMS records to hide a missing source file. Final browser totals and unresolved dependencies must be read from the current implementation-status ledger/report, not inferred from the gallery's inventory count.
