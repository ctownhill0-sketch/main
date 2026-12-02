# Homepage proof sections: handoff (1 December 2026)

Branch: **`homepage-proof-sections`** (from `main` at `602bf96`). Not merged, not deployed. Built on the owner's Mac checkout (`~/code/stoneward`) and served locally at http://127.0.0.1:3100.

Six Home sections adapted from owner-purchased Framer templates. Only their structure was copied, rebuilt natively in `lib/` and `runtime/` in STONEWARD's look: #0B0B0B ground, Host Grotesk, #E4E4E4 silver, text greys no darker than #8F8F8F, no accent colours, no gradients, no metallic objects. No template copy, colours, images, logos, testimonials, badges or numbers were used. All new code lives in `lib/home-proof.mjs`, `runtime/home-proof.css` and `runtime/home-proof.js` (prefix `hp-`). The CSS and JS are registered only in `server.mjs` `homeStyles`/`homeScripts`.

## Commits

| Commit | Section | Files |
|---|---|---|
| `c4602c1` | Baseline: the uncommitted Home-blocks work this branch started from (Atlas proof bento, photographic analyst-role cards) | `lib/analyst-role-cards.mjs`, `lib/atlas-product-preview.mjs`, `lib/home-blocks-media.data.mjs`, `lib/refinement-media.mjs`, `lib/transformation-content.mjs`, `runtime/analyst-marketing-story.css`, `runtime/cinematic-home.css`, `scripts/build-home-blocks-media.py`, `scripts/verify-transformation-interactions.mjs`, `tests/analyst-role-cards.test.mjs`, `tests/atlas-product-preview.test.mjs`, `docs/home-blocks-20261201/IMPLEMENTATION.md` |
| `c84c174` | Test infrastructure: self-hosting site helper; explicit skip without `references/` | `tests/helpers/server.mjs`, `tests/helpers/test-with-references.mjs`, 6 tests that needed port 3000, 13 tests that read `references/` |
| `67f3998` | **1. Counted-once flow** (Sluice), plus the shared container | `lib/home-proof.mjs`, `runtime/home-proof.{css,js}`, `server.mjs`, `lib/transformation-content.mjs`, `tests/home-proof-sections.test.mjs` |
| `5e04a44` | **2. Activity ledger** (Crewmate) | `lib/home-proof.mjs`, `runtime/home-proof.{css,js}`, `lib/transformation-content.mjs`, tests |
| `c4d3b1c` | **3. "Always a person" rules** (Crewmate) | `lib/home-proof.mjs`, `runtime/home-proof.css`, `runtime/analyst-marketing-story.css`, `lib/transformation-content.mjs`, tests |
| `682ee1b` | **4. One method strip** (Orchid) | `lib/home-proof.mjs`, `runtime/home-proof.css`, `lib/transformation-content.mjs`, `scripts/verify-atlas-product-preview.mjs`, `scripts/verify-transformation-interactions.mjs`, tests |
| `452c4e7` | **5. Honest status band** (Orchid) | `lib/home-proof.mjs`, `runtime/home-proof.css`, `lib/transformation-content.mjs`, tests |
| `fb32b57` | **6. Tabs by institution type** (Accrue) | `lib/home-proof.mjs`, `runtime/home-proof.{css,js}`, `lib/home-blocks-media.data.mjs`, `scripts/build-home-blocks-media.py`, `lib/transformation-content.mjs`, `tests/home-proof-sections.test.mjs`, `tests/refinement-20261120.test.mjs` |
| (final) | Verifier script, screenshots and this handoff | `scripts/verify-homepage-proof-sections.mjs`, `docs/homepage-proof-sections/*` |

Commits are in build order (1, 4, 2, 3, 5, 6) because the ledger had to sit after the new Section 4.

## What each section does

1. **Counted-once flow** (`#home-exposure-story`, same anchor): three lanes, Sources → Atlas review → Counted once, for the three representations in the walkthrough. Row 3 is shown as a repeated representation of the position counted from row 2. The tally reads "3 representations · 1 excluded · 2 counted · $93,000 counted once". It uses U+2212 minus signs and has a visually hidden summary. It is static by default; when motion is allowed it animates once on first view (0.9 s, no loop, transforms and opacity only). **This replaces Home's compact Bramvox story, including its $502.0m stage and basis check. The complete Bramvox story remains on `/atlas`.**
2. **Activity ledger** (`#home-activity-ledger`), directly after Section 4: "Every decision is on the record." It is a nine-row Time / Person / Action / Record / Reason table, labelled "Synthetic investigation", with synthetic times. Filters All / Import / Review / Calculate / Export are `<button aria-pressed>`, hidden until JS applies them, so without JS every row shows. The link reads "See Atlas activity history".
3. **"Some decisions never leave people."** (`#home-always-a-person`), under the analyst cards: Granting credit / Approving a facility / Issuing a risk rating / Initiating a payment. Each row says "Always a person", with no toggles, and quotes the authored `workforceRoles[].boundary` verbatim (tested).
4. **Method strip** (`#home-working-atlas`, same anchor): the large sum $159,000 − $66,000 = $93,000, labelled "in the sources" / "counted twice" / "counted once", then one thin silver line split into Import → Inspect → Review → Calculate → Export, each step keeping its sentence. `/atlas` keeps the earlier bento with captures.
5. **"What works today."** (`#home-what-works-today`), directly before the FAQ. Working now: local prototype, synthetic data only, deterministic counting, report replay. Not yet: live institutional data, connected AI models, production hosting. "As of 1 December 2026."
6. **Tabs by institution type** (`#home-sector-questions`, replacing the Home layout of "Built around institutional questions."). These are ARIA tabs with Arrow, Home and End keys. Each tab has one architectural photo and the sector's question. Media is fixed at 16:10 and copy height is fixed, so section height is identical across tabs at every width. Without JS all five sectors show. `/solutions` keeps its overview.

## Figures: all verified

The walkthrough comes from `scripts/fixtures/atlas-public-preview.csv`, uploaded as `authored-synthetic-register.csv`. `tests/home-proof-sections.test.mjs` recomputes it from the fixture **and runs Atlas's own `calculateExposure()`** on the reviewed rows, using the decisions recorded in `scripts/capture-atlas-product.mjs`:

| Row | Source | Calculation | Engine treatment |
|---|---|---|---|
| row 2 | preview-register-a | USD 88,000.00 × 0.75 = USD 66,000.00 | counted-once |
| row 3 | preview-schedule-a | USD 88,000.00 × 0.75 = USD 66,000.00 | duplicate-representation (basis: row 2) |
| row 4 | preview-register-b | USD 54,000.00 × 0.50 = USD 27,000.00 | counted-once |

The engine returns gross 159,000.00, duplicate exclusions 66,000.00 and counted once 93,000.00, with 3 representations, 1 excluded and 2 counted.

## Corrections and labels needing your attention

- **"Three representations of the same facility" (brief, Section 1) is not accurate.** Two rows are facility A (one of them the repeat) and one is facility B. The lanes show this as it is. All figures match.
- **"Atlas marks one as repeated with the reviewer's reason."** In Atlas, a person accepts each row and assigns its position, and the deterministic engine excludes the second row with the same obligation, holder and participation. The reviewer's recorded reason is the same for all three rows: "Authored synthetic demonstration setup after inspecting the row. This is not independent financial verification." The lanes and ledger say this.
- **Ledger event names.** These are real Atlas audit actions (read from `atlas/src` by a test): `investigation.created`, `document.imported`, `claim.reviewed` (×3) and `calculation.created`. **Three steps are not written to Atlas's activity history and are labelled "derived":** facts extracted (part of import), report exported (`exportRun`) and report replayed (`reproduced: true`). Times and the "Synthetic operator" person are synthetic; one operator performed every human step in the walkthrough.
- **"See Atlas activity history"** links to `/atlas#working-atlas`. There is no public activity-history page; the history exists inside the private Atlas app.
- **Private Equity** has no authored question in `content/industry-solutions.mjs`, so its tab uses the existing editorial lead from `content/editorial-pages.mjs`.
- **Duplicated boundary text on the analyst cards:** kept. It sits inside each card's closed "Scope and boundary" panel, so nothing visibly repeats, and it also covers research and document limits that the four rules do not.

## Decisions for you

1. **Container width: 1184px** (`--sw-content-max`; `--sw-gutter` is 40px, or 20px at ≤680px). It matches every existing Home section (128–1312 at 1440) and sits within 16px of the nav's logo and CTA (112–1328). The footer column is narrower at 1080 (180–1260), so no single width lines up with both nav and footer. Changing the footer was out of scope.
2. **Missing black-and-white photographs: 2 of 5.** Private Equity (stone doorway, `0cb77b14`) and Corporate Finance (tower against a blue sky, `0451234a`) use their existing **colour** sector photographs. No further distinct, unused black-and-white architecture exists. Candidates that looked unused were the same photographs as images already on Home (`a71a6a36` = Credit card, `9d8ddc6f`/`bcb41e85` = Risk card).
3. **Screenshot capture.** Section 4's screenshot was moved behind "See the working prototype": the 1600px full-app capture rendered at about 620px on Home (UI text about 5px), which fails the 2x legibility bar. A new crop captured at 2x of the result and source panel could bring it back.
4. **`@axe-core/playwright`** was not added (no answer). A manual WCAG contrast computation covered 229 text elements in the new sections and cards; the minimum was **6.99:1**. Over photographs this approximates the plate as composited on #0B0B0B.
5. **Earlier work on `/atlas`:** the bento from the baseline commit still uses a gradient overlay and a photograph with a brushed-metal band, which conflicts with this brief's "no gradients, no metallic objects". It was not changed here (out of scope: "don't break /atlas"). Say if it should be brought in line.
6. **Private assets not pushed.** New licensed files exist only on this Mac:
   - `references/five-new/lateral/assets/{85adc681,04d12f85,9cb70df0}.jpg`
   - the baseline's six sources
   - `media/home-blocks-20261201/` (18 renditions)

   They are not in `stoneward-private-assets` yet, because this authorization covered pushing the branch only. **A Codespace on this branch will show missing images on Home until they are pushed.**
7. **Before screenshots and the Section 6 after screenshots** contain licensed template photography, so they are kept out of this public repository, in `artifacts/homepage-proof-sections/screens/` (git-ignored, on the Mac). They can go to the private repo with your approval.

## Screenshots in this folder (photo-free)

`after-1-counted-once-{1440,390}.jpg`, `after-2-activity-ledger-{1440,390}.jpg`, `after-3-always-a-person-{1440,390}.jpg`, `after-4-method-strip-{1440,390}.jpg`, `after-5-status-band-{1440,390}.jpg`.

Before shots (sections 1, 3, 4, 5 surroundings and 6) and the Section 6 after shots, at 1440 and 390, plus all sections at 1024, 768 and 360, are local only, as explained above.

## Verification (all run on 1 December 2026, after the last section commit)

| Command | Result |
|---|---|
| `npm test` | **293/293 pass**, 0 fail, 0 skipped (280 before this work) |
| `npm run build` | Validated 41 public document routes, 18 original and served browser modules, and the native buildout modules |
| `npm run atlas:test` | **144/144 pass** |
| `npm run atlas:demo` | `syntheticOnly: true`, gross 170000.00, duplicateExclusions 60000.00, countedOnce 110000.00, `reproduced: true`, `liveAI: false` (Atlas's own separate demo case) |
| `node scripts/verify-homepage-proof-sections.mjs` | **16/16 pass** (see below) |
| `node scripts/verify-atlas-product-preview.mjs --engines chromium,webkit` | **10/10** `/atlas` views |
| `node scripts/verify-transformation-interactions.mjs` | **72/72 passed**, 0 failed, 0 errors |

The `verify-homepage-proof-sections.mjs` checks were:

- **Horizontal overflow:** none at 1440, 1024, 768, 390 or 360 px.
- **Ledger filters by keyboard:** Import 3, Review 3, Calculate 1, Export 2, All 9 rows.
- **Sector tabs:** Arrow, Home and End move focus as expected, with one visible panel. Height stays at 682px across all tabs at 1440; unit checks also confirmed constant heights at 768, 390 and 360.
- **CLS while scrolling Home:** 0.0000 at 1440 and 0.0000 at 390.
- **Photos:** 18 on Home, none repeated.
- **Contrast:** 229 text elements, minimum 6.99:1.
- **Routes:** `/`, `/atlas`, `/products/ai-workforce` and `/resources/demonstrations` return HTTP 200 with no console or page errors.

No test failed in the final runs.

### Changes to existing checks

- `tests/atlas-product-preview.test.mjs` (baseline) expects one product capture plus one decorative backdrop.
- `scripts/verify-atlas-product-preview.mjs` now covers `/atlas` only; Home's proof is covered by the new verifier.
- The Home step in `scripts/verify-transformation-interactions.mjs` asserts the five method steps and the prototype link.
- The `tests/refinement-20261120.test.mjs` allowlist sanity cap went from <80 to <100 for the three sector photographs.

## Not done

- No push to `main`, no merge, no force-push, no deployment.
- No `@axe-core/playwright`.
- No test counts in the status band, deliberately: they change with every commit and would go stale.
