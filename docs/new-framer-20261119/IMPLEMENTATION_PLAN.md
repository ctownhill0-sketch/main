# Implementation plan: ten new sources

Recorded 19 November 2026. The plan is ordered by impact on credibility and visual quality. A change only qualified if it was demonstrably better than the current component and stayed truthful (see COMPONENT_SCORECARD.json).

| # | Change | Sources | Destination files | Status |
| --- | --- | --- | --- | --- |
| 1 | Atlas evidence chapter: replace the generic laptop photo with a computed basis check and a genuine CSV export | Orchid "Connections found"; Sightline export mechanic | `lib/lateral-vectura.mjs`, `runtime/lateral-vectura.{css,js}` | Done |
| 2 | Shared product closing: a contained panel with per-product photograph and heading, replacing one empty text band | Pixkit Call To Action | `lib/product-marketing.mjs`, `runtime/product-marketing.css` | Done |
| 3 | AI Workforce: retire the 3D emblem rail; add an analyst index built from authored role data | AI Supply use-cases | `lib/analyst-marketing-story.mjs`, `runtime/analyst-marketing-story.css` | Done |
| 4 | Relay: stop repeating Home's four-step workflow; add an exception story; replace the smartphone stock photo and the repeated bronze-fin hero | Ordina, Ayro/Sightline records, Orchid trace | new `lib/relay-exception.mjs`, `runtime/relay-exception.{css,js}`; `lib/product-journeys.mjs`, `lib/lateral-vectura.mjs`, `lib/five-new-assets.mjs` | Done |
| 5 | Home: make the 3–10 px labels on the golden cards and demo panel legible, without altering the original photographs | — (audit finding) | `runtime/asset-infrastructure.css`, `runtime/asset-intelligence.css` | Done |
| 6 | Mobile tap targets for footer and text links | Basis / Agent Kit as audit yardstick | `runtime/public-site.css` | Done |
| 7 | Solutions overview as a horizontal photo accordion | Pixkit Features Accordion | — | **Deferred**: needs new per-industry photography and replaces an established, working list |
| 8 | Further reduction of repeated architecture (`36ed3f58` on 7 routes, `70b82966` on 6) | — | — | **Deferred**: remaining uses are mostly Atlas's identity image and article headers. See IMAGE_AUDIT.md |
| 9 | Supporting pages (Solutions ×8, Company, Methodology, Security, Documentation, Resources) | Pixkit / Ordina | — | **Not done this session**: they were captured by the regression suite but not redesigned |

Not attempted: a second WebGL system (Uneo), a public Sightline dashboard, a navigation replacement, or any new runtime dependency.
