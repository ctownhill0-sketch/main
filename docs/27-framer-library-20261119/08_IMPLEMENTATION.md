# 08: Implementation

Recorded 19 November 2026. The change set was verified by `diff -rq` against the restoration point `~/stoneward-genesis-backups/pre-27-library-2026-11-19-153407/stoneward-genesis-code.tar` (SHA-256 `16c363fb…01f4e9`), which is the verified end state of the ten-source milestone. Pre-change copies are in `artifacts/27-framer-library-20261119/pre-change/`.

**Unchanged:**
- `content/` (all financial models): Bramvox $502.0m − $242.0m = $260.0m, Splendrel $116.0m / 21.62%, Strata 55/25/20.
- `site/` (Asset originals), `package.json`, dependencies.
- The Strand atmosphere, Slate navigation, Lateral story, Axon walkthrough, Vectura review, closing panels, Orchid basis check and the removal of metallic imagery.

## 1. AI Workforce: illustrative analyst workspace (your priority 1)

**New:** `lib/analyst-workspace.mjs`. **Changed:** `lib/analyst-marketing-story.mjs` (adds a `workspace` option), `lib/product-journeys.mjs`, `runtime/analyst-marketing-story.js` (workspace behaviour) and `runtime/analyst-marketing-story.css`.

Selecting an analyst now opens a workspace with its **own composition**, built only from the authored synthetic `workforceRoles` and `workshopRecords`:

| Analyst | Composition |
| --- | --- |
| Credit | The draft terms note with two terms **highlighted verbatim from the record** ("quarterly", "an amendment for the final covenant definition"), plus an extracted-terms table (Stated / Not available) |
| Risk | A dependency register (Missing / Open) with "Risk rating · not issued" |
| Research | A source map of the permitted set, with the referenced amendment *Absent* and the documents that reference it |
| Document | A side-by-side comparison of two notes with matching passages highlighted, plus "Matches" / "Not established" relations |
| Operations | A handoff-packet checklist: three records included, two exceptions (amendment, reviewer identity), "In review · incomplete" |

Every workspace also has:
- **Two task tabs** from the authored tasks. Each shows the question, proposed finding, suggested next step, unresolved item and sources.
- **"Stays with people"**: locked rules parsed from the role's authored boundary. For example, "Cannot grant credit, determine covenant compliance or approve a facility" becomes three rules. Adapted from Crewmate's asks-first pattern.
- **Hold for human review / Keep question open / Reset**: local state only, with a status line reading "Nothing was sent."
- **On the record · this page only**: adapted from Crewmate's audit log and AVRA's ledger. It starts empty and records only the visitor's own actions, with real local time. Reset clears it.

**Home keeps the compact index**, so the homepage stays focused. The Accrue document story (stock photo of two people at a laptop) was removed from AI Workforce, because the workspace now carries evidence and basis. The Axon walkthrough is preserved.

The Crewmate 3D emblems stay retired. AgentLab, Autonoma and Fantom offered nothing better.

## 2. Imagery: unused owned photography replaces repetition

**New:** `lib/library-media.mjs` (exact allowlist with provenance) and `media/library-20261119/` (5 optimised derivatives, 111–287 KB each). **Changed:** `server.mjs` (one `/library-media/` branch; unknown paths return 404), `lib/focusbrand-editorial.mjs`, `lib/transformation-content.mjs` and `lib/product-journeys.mjs`.

| Destination | Was | Now |
| --- | --- | --- |
| Article "One obligation, many paths" (+ Insights cover) | `70b82966` | Verkas skyline over a river at dusk |
| Article "Identity before relationship" | `ae347d84` | Verkas single glass tower |
| Article "Evidence with the conclusion" + Nexus Evidence stage | `36ed3f58` / `70b82966` | Focusbrand daylight through a stone doorway |
| Strata essay "Capital is more than a total." | `c72af580` | Focusbrand layered mountain ridges |
| Nexus essay "Shared context. Distinct possibilities." | `70b82966` | Verkas skyline over still water |

Result: `36ed3f58` 7→4 routes, `70b82966` 7→4, `ae347d84` 6→4, `c72af580` 4→3. Distinct visible images rose from 34 to 39 (see 06).

## Tests and tooling

- New: `tests/analyst-workspace.test.mjs` (7) and `tests/library-media.test.mjs` (3).
- `scripts/capture-new-framer-gallery.mjs` gains a `--views` file option.
- New this milestone: `scripts/capture-live-previews.mjs`.

## Deliberately not done

- No new pages.
- No new framework or dependency.
- No second WebGL system.
- No navigation replacement.
- No donor copy or claims.
- No Sightline-style table populated with invented records.
- Supporting pages were not redesigned (see 11).

## Corrections found by verification

- **Overflow at 320 px (real defect).** The final browser run failed `/products/ai-workforce` and `/products/ai-analysts` at 320 px with document overflow. The cause was the 4-column Credit and Risk tables (333–334 px wide). Fix (`runtime/analyst-marketing-story.css`): at ≤ 480 px, hide the one column in each table that repeats references already shown elsewhere. A sweep of both routes × 5 widths × 5 analysts then showed **0** overflow, and the re-run suite passed.
- **Pre-existing 10 px label on Strata** (present in both baselines, so not caused by this work): the "units" suffix on the 55/25/20 layer buttons. It is now 11 px (`runtime/product-marketing.css`) and confirmed with no overflow at 1440/768/390/320.
