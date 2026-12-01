# 02 · Visual direction

STONEWARD — *Built to endure.* — *The intelligence behind institutional finance.*

## The standard

One institution, not a collage of templates. Every page shares one system, so the pages can differ in **composition** without differing in **language**.

| Layer | Rule | Where it lives |
| --- | --- | --- |
| Colour | Black-first interface: Void Eclipse `#0B0B0B` ground, charcoal surfaces `#0F0F0F`–`#151515`, rules `#303030`/`#222`, Silver Mist `#E4E4E4` for selection and emphasis, white for headings. Colour comes from photography only; Abyss Blue `#2B3B79` stays reserved for the brand system, not interface chrome. | `runtime/monochrome-system.css`, `lib/monochrome-palette.mjs` |
| Type | Host Grotesk throughout (now preloaded). Display 44–104 px with tight tracking (−.03 to −.04 em); section heads `clamp(32px, 3.8vw, 52px)`; body 15–18 px at 1.5–1.6; labels 11–12 px uppercase with .06–.08 em tracking, never below 11 px. Financial figures use tabular numerals and are the largest element in their panel. | per-module CSS; verified by the min-text check |
| Status language | Every product, case and control states its maturity in the page itself ("Planned infrastructure", "Experimental · in development", "Fictional workshop records", "local only; nothing is sent"). Supplied, computed and missing values carry text labels, never colour alone. | content modules and renderers |
| Spacing | Sections sit about 200 px apart on desktop (the Asset source rhythm) and 96–128 px on mobile; injected sections no longer double the slot padding. | `runtime/cinematic-home.css`, `runtime/product-signatures.css` |
| Imagery | Architectural, landscape and material photography from the owned templates: structure, light, endurance. No portraits as decoration, no hardware renders, no metallic objects, no neon AI imagery, no node-and-connector diagrams. One photograph appears at most once per page. | `lib/refinement-media.mjs`, `lib/marketing-assets.mjs` |
| Interaction | Native buttons with `aria-pressed`/`aria-selected`, arrow, Home and End keys, visible 2 px silver focus rings, 44 px minimum targets, `aria-live="polite"` for every state change. | all new runtime modules |
| Motion | Purposeful and finite, using constants recovered from the sources: Framer's default component spring (bounce .2, 400 ms) for state changes, Augment's appear spring (125/30/1) for entrances, Ordina's word appear for the Relay statement. One continuous effect site-wide: the Strand atmosphere behind the Home hero, with a pause control. Everything stops offscreen, in hidden tabs and under reduced motion. | `runtime/source-springs.css` (generated), `docs/refinement-20261120/ANIMATION_INVESTIGATION.md` |

## Home: the narrative

The visitor should understand, in order: who STONEWARD is (hero), the problem (complexity / clarity thesis), how Atlas thinks (one exposure counted once, the Bramvox illustration), how the work proceeds (Connect → Understand → Reconcile → Review), where the platform could go (one product selector previewing each product's own photograph), who it serves (Solutions), the future workforce (AI Analysts), the principles behind it, direct answers (FAQ), and one clear next step (Built to endure → Request a briefing). Two marketing sections that repeated the close were removed; see `03_IMPLEMENTATION.md`.

## Product art direction

Related but not interchangeable. Each product has one idea, one photograph chosen for that idea, one interaction built on its own fictional sample data, and one finite entrance.

| Product | Idea | Signature composition | Interaction |
| --- | --- | --- | --- |
| **Atlas** (flagship) | *Investigation* | Lateral exposure story, then the **investigation file**: question → records (supplied / not supplied) → calculation (computed vs supplied) → duplicates → limits → human review, with a sticky summary | Two separate cases (Bramvox, Splendrel); acknowledgement-gated local review; CSV summary; reset |
| **Nexus** | *Monument* | Full-bleed concrete portal; colonnade with three load-bearing commitments; an elevation of six directions on ten foundation courses | Select a direction to light the courses it would draw on |
| **Aegis** | *Signal* | A prism dividing light, opened from a slit; Strand risk story; review queue | Filter and select signals; detail shows observed / why / uncertain / what a person decides |
| **Strata** | *Section* | Layer card over a mountain ridge; a proportional 55/25/20 cross-section through a layered landscape | Three value scenarios run the existing waterfall model |
| **Meridian** | *Horizon* | Letterboxed dusk horizon split by a meridian rule; a two-sided ledger | Five sample records: what the record shows / what it does not establish |
| **Signet** | *Record* | Library hero; an archival identity record card with an evidence index | Two fictional entities; open each evidence item; missing evidence stays missing |
| **Relay** | *Handoff* | Exception story (preserved) with Ordina's word appear restored to source behaviour; Vectura review moment | Acknowledgement-gated local review (preserved) |
| **AI Workforce** | *Responsibility* | Five analyst roles, each with its own workspace type (terms review, dependency register, source map, comparison, handoff packet) | Preserved; contrast corrected |

## Rejected (on purpose)

- Vectura's scroll-linked transforms on financial content: decorative motion on figures.
- Platform's 110% image zoom on hover: a commerce gesture that competes with the institutional tone.
- A second WebGL field (Meridian previously reused Home's): one atmosphere, on Home only.
- Inferring Splendrel's fund size from its share: an inference presented as a record.
- A slider on Strata: the earlier simplification removed dashboard controls, so scenarios are three editorial buttons.
