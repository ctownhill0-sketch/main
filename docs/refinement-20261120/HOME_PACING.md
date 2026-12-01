# Home pacing audit and cut list

20 November 2026. Measured with `scripts/capture-refinement.mjs` (heading positions) and `scripts/measure-section-gaps.mjs` (empty space between the last painted element of one section and the first of the next), Chromium, 1440×900 and 390×844.

## Audit (before)

Page height **13,343 px** at 1440 and **15,225 px** at 390. Fourteen sections after the hero:

| # | Section | Assessment |
| --- | --- | --- |
| 1 | Hero: "The intelligence behind institutional finance." + Atlas card + Strand atmosphere | Strongest identity moment. **Keep, unchanged.** |
| 2 | "Complexity is part of finance." + "Start with a clearer perspective" (photo 36ed3f58) | Thesis. **Keep.** |
| 3 | Interactive financial intelligence (original Asset section) | Asset original; preserved by earlier directives. **Keep.** |
| 4 | Infrastructure for institutional intelligence (Asset golden cards) | Golden imagery, preserved. **Keep.** |
| 5 | "One exposure. More than one appearance." ($502.0m / $242.0m / $260.0m) | The core Atlas idea, with canonical values. **Keep.** |
| 6 | "Architecture becoming intelligence." (four-step workflow) | Upgraded and tested last pass. **Keep.** |
| 7 | "One focused beginning. A wider institutional vision." (Meridian / Strata / Nexus tabs) | **Keep.** Its tab images reused 36ed3f58 (third Home use), 70b82966 and ae347d84; now they preview each product's own signature photograph. |
| 8 | "Built around institutional questions." (Solutions) | Navigation to industries. **Keep.** |
| 9 | "A clear role. A considered handoff." (AI Analysts) | AI Workforce improvements. **Keep.** |
| 10 | **"A longer view. A focused beginning."** | **Removed.** Its body copy ("The intelligence and operating infrastructure for global finance. A long-term ambition, beginning with Atlas.") repeated the closing panel almost word for word, its heading echoed section 7, and its photograph (36ed3f58) was already used in section 2. |
| 11 | **"Start with a concrete question."** | **Removed.** It was a second "Request a briefing" call to action about one screen before the closing panel's identical call to action. |
| 12 | "Strong conclusions. Stronger foundations." (principles tabs) | **Keep.** Its photograph (c72af580) was also the closing panel's; it now uses an unused owned photograph (a lit doorway in a concrete house at dusk). |
| 13 | FAQ (original Asset section) | **Keep.** |
| 14 | "Built to endure." closing | **Keep.** It now carries the two links from the retired sections. |

## What was preserved

- **Every link:** "Discover the company vision" (`/company/vision`) and "Discuss a design partnership" (`/company/design-partnerships`) moved into the closing panel; "Request a briefing" remains there. Both pages are also reachable from the navigation and footer.
- **The retired slots' anchors:** `#reviews` and `#pricing` remain in the document as zero-height anchors (`.sw-retired-anchor`), so no in-page link can break.
- **No product information or functionality was removed.** Both retired sections were marketing copy plus links.

## Spacing

Injected Home sections stacked the slot wrapper's 96 px padding on top of their own 96–120 px margins. That left **275–384 px** of empty space between several sections, against **120–216 px** between the original Asset sections. The doubled inner margins were removed only inside the Home slots (`runtime/cinematic-home.css`, scoped by slot ID).

| Transition | Before | After |
| --- | --- | --- |
| Asset infrastructure → exposure story | 275 px | 155 px |
| Products → Solutions | 336 px | 240 px |
| Solutions → AI Analysts | 368 px | 240 px |
| AI Analysts → principles | 384 px | about 290 px (photo-led section; top padding reduced to 48 px) |

(The gap measurement around the FAQ is unreliable because its Framer rows are not plain text nodes. A visual check confirms about 190 px before the closing panel.)

## Result

| | Before | After |
| --- | --- | --- |
| Page height, 1440 | 13,343 px | 11,821 px (**−11.4%**), before the spacing correction |
| Page height, 390 | 15,225 px | 13,802 px (**−9.3%**), before the spacing correction |
| Sections after the hero | 14 | 12 |
| Briefing CTAs | 3 (hero, mid-page, closing) | 2 (hero, closing) |
| Uses of c72af580 / 36ed3f58 on Home | 2 / 3 | 1 / 1 |

Final heights after the spacing correction are recorded in `VERIFICATION.md`.
