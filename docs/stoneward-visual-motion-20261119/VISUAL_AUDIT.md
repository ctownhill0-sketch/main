# Visual audit (current site)

Recorded 19 November 2026. Evidence:
- Full-route captures at 1440/1024/768/390/320 from the regression runs (`artifacts/buildout/buildout-library-final2-20261119/` and `…visual-motion-final-20261119/`).
- The section-level media inventory (`visible-media-*.json`).
- Interaction checks and the before/after galleries.

Every route was captured; the routes below were reviewed in depth across this session's passes. **Protected exemplars** (do not redesign): the Home hero with the Strand atmosphere, the Atlas exposure story with the basis check, the AI Workforce analyst workspaces, Relay's exception story and review, and the closing panels.

| Route(s) | Strengths | Weaknesses found | Status / priority |
| --- | --- | --- | --- |
| Home | Hero typography, atmosphere, golden cards, Lateral story, four-step workflow | Workflow stages changed only photograph and copy; mobile micro-labels (fixed earlier) | **Fixed:** evidence and progress per stage |
| Atlas | Lateral chapters, computed basis check + CSV, Axon correction, Ask Atlas | Chapter photos were 1024 px upscaled | **Fixed:** 2048 originals + `srcset` |
| AI Workforce / Analysts | Five distinct workspaces, local on-the-record log | — | Protected |
| Relay | Exception record, review moment | — | Protected |
| Nexus | Dusk skyline essay, quiet-room hero | Feature-story bronze fins (`c72af580`) are shared with Home and Aegis | Low priority |
| Aegis / Strata / Meridian | Strand risk story, Strata layers, Meridian atmosphere | The pages share one dark template rhythm; no distinct signature beyond imagery | **Open**: needs art direction (see handoff) |
| Signet | Identity / provenance copy, Vectura review | Stock document-review photo | **Fixed:** single-tower photograph |
| Solutions ×8 | Accrue industry stories, distinct questions | Stock people on 3 pages; one interior on 3 pages; 1.4 MB PNGs | **Fixed:** distinct owned photography, JPEG derivatives |
| Company, Principles, Design Partnerships, Enterprise, Security | Editorial pacing, Labrina suitability | Upscaled heroes | **Fixed:** originals + `srcset` |
| Insights + articles | Focusbrand journal; new article photography (earlier pass) | — | Protected |
| All | Consistent palette and type | Alt text erased on native modules | **Fixed** (`branding.js`) |
| Aegis (1 route) | — | `8f6e5938` scales-and-gavel cliché | Low priority, open |

Every template-supplied photograph is marked **LICENSE REVIEW**: the stock terms behind the purchased templates are unverified.
