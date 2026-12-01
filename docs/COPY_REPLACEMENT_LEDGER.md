# STONEWARD Asset copy replacement ledger

This milestone runs the supplied Asset implementation itself. `branding/stoneward.json` changes written content and company identity while the original page layouts, fonts, artwork, colors, spacing, breakpoints and animation system remain the source of truth. No Next.js, Saro, Verity or previous application layout is part of this copy layer.

## Source ownership

All module paths below are under `site/assets/framerusercontent.com/sites/ld0qiE41ZhPTzR6ZYBJsQ/`.

| Original page or shared surface | Actual source file | Copy responsibility |
| --- | --- | --- |
| `/` | `wl9lPlrItC0qjvDGP0mkgxng_NaFgkYOzibHGkWXnWY.BwvKl11X.mjs` | Hero, eleven sections, five overview choices, financial/AI intentions, six principle cards, illustrative plans, certification-artwork disclosure and all eight hidden FAQ answers |
| `/contact` | `FeleMoxKwYhHdeEnMviXfe1Hi4JtBsSogwHgGlMLWtw.Be0fbmvI.mjs` | Contact channels, local-preview boundary, form labels/default messages and email placeholder |
| `/privacy-policy` | `Mf9ozB-i5QkoH1IORh1kd4vQXYE1nesBEdK_82ayKTg.THnm2ViW.mjs` | All provisional notice paragraphs, original list entries and false account/newsletter/contact promises |
| `/404` | `MgKDn5N7eC6WzzGUNOYhS1AJpaNkxM2_vKD5U4e6Qb8.ObMS5x_c.mjs` | Original not-found composition; shared branding is replaced, neutral not-found copy remains |
| Shared header/footer | `toplevel-deps.CnPAO8sJ.mjs` | Two Asset wordmarks, two symbol slots, copyright, footer description, navigation labels and unsupported external actions |
| Site metadata | `shared-lib.BQ6A1JA6.mjs` | Site title, description, favicon and social image references |
| Page metadata wrappers | `augiA20Il.Dll1fxSF.mjs`, `G9l6HTB3t.CZ773DlU.mjs`, `Ivq1YZFwy.BDYjlDyd.mjs`, `Nvv2EHdv3.CsZgLLr3.mjs` | Original route metadata and breakpoints remain; shared site identity supplies the company name |

`script_main.Drt8Ydjh.mjs` contains exactly the four routes above. No product pages are added. The three supplied HTML heads and original search-index JSON also contain old branding/copy; a served metadata/search representation must apply the same substitutions or exclude unsupported search metadata.

## Literal strategy

The JSON `replacements` object maps exact source literal values. Preserve original source files. Apply mappings to served quoted/backtick text values; do not perform unrestricted substring substitution over JavaScript, CSS or binary images. The root-owned mapper may replace the standalone Asset/Aion company words inside a non-URL text literal after exact-map lookup. Exact-map lookup must come first so the Aion/Asset testimonial defaults become design principles rather than new company endorsements.

Do not change internal module names, resource URLs, class names, SVG paths, variant IDs, numeric values or the original Host Grotesk typography. In particular, `Asset` appears inside `__defaultAssetReference`, and 49/99 occur repeatedly in RGB values and SVG data. These are not branding or pricing text. Explicit URL mappings are limited to real local `/contact` destinations; they must not rewrite media/font URLs.

**Captured commercial-link exception:** the original export CSS intentionally hides `framer.link` purchase links and their associated wrappers. Their original hrefs remain unchanged in the served implementation so the original hidden visibility and composition are preserved. The runtime excludes these links from local URL rewriting, and the bootstrap guard blocks any forced external activation. They are not advertised public destinations, and no purchase action is performed. This runtime exception takes precedence over the generic commercial URL entry in the content map. Revealing the source-hidden links would add duplicate hero/header actions and weaken source fidelity.

Split responsive lines, full text variants and hidden component defaults are included. Raw escaped newline/Unicode-separator keys and their decoded equivalents deliberately coexist. An exact literal may have several source occurrences or no occurrence in a particular responsive render; that does not authorize replacing layout code.

## Truthful treatment of retained slots

- **Hero and product art:** official STONEWARD headline/supporting statement; Atlas remains in development. Original software artwork is labeled illustrative, with no live financial feed, connected source or deployed AI implied.
- **Six source testimonial cards:** Structure, Evidence, Judgment, Control, Clarity and Endurance. These are explicitly design principles. Source names, invented employers and customer quotations are replaced, including hidden Aion/James Carter defaults. Portraits are identified as decorative template artwork, not STONEWARD people or endorsements.
- **Original pricing component:** Monthly/Yearly interaction and source numeric reels remain unchanged. The heading states “Illustrative template plans”; the adjacent description says “Not STONEWARD pricing or offers.” Card descriptions and per-user labels reiterate that no subscription is offered. The discount badge becomes “Example”. No price, discount or tier is asserted as a STONEWARD commercial term.
- **Compliance artwork:** original seals are retained as required artwork. The heading and adjacent copy state that they are reference artwork and no STONEWARD certification/compliance claim is represented. The security and FAQ copy makes no claims of completed audit, encryption service, data residency or deployed institutional safeguards.
- **Provider logos:** original artwork illustrates a future integration direction. No active integration or partnership is claimed.
- **Contact:** no STONEWARD email address or telephone number has been supplied. Original mail/tel links route only to `/contact`; their visible text describes the local preview. No fictitious STONEWARD address is substituted. Original Framer form delivery must remain blocked. Inquiry preparation is described as browser-local and not delivered.
- **Privacy:** all original operational paragraphs and the four use-list items are replaced. The notice describes a loopback website, no account/newsletter/delivery service, no intentionally enabled analytics/advertising integration and provisional storage/legal review. These statements must be verified against the root-owned runtime before completion.

## Brand asset points outside this JSON

The shared component emits original symbol SVG slots `svgContentId:8969767239` and `svgContentId:10927535637`. Their matching shell SVG definitions must be replaced consistently with the existing STONEWARD standing-stone mark while preserving the outer dimensions/placement. Existing brand assets are owned by the root integration.

The hero image family `Sh880sHyNnkevnmfd0Pd1wSthI.*.png` visibly contains the original round logo and fictional financial/AI interface content. Its source artwork remains illustrative; any company mark replacement must keep the surrounding original composition. The social image `qzx90p5zz0dGnHMSX6fRNnerBU.png` is an Asset-page collage containing old branding/copy. Favicon `nXaHMleZuLtu8iPO2MVsUzAxk.png` and the dark favicon also require brand replacement. A text map cannot edit raster pixels.

## Verification boundary

This ledger records implemented mappings, not a claim that every served literal or image has already been visually verified. Root integration owns source-runtime rendering, action guards, title/image updates, screenshots, overflow/interaction checks and replacement-coverage checks. Any unmatched original claim in a served state must be added as an exact text mapping rather than addressed by changing the design.
