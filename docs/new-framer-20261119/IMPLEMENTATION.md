# Implementation: what actually changed

Recorded 19 November 2026. The change set was verified by `diff -rq` against the restoration point `~/stoneward-genesis-backups/pre-ten-framer-2026-11-19-143314/stoneward-genesis.tar` (SHA-256 `5947b0bd…3191d`, 27,477 files). Per-file pre-change copies are in `artifacts/new-framer-20261119/pre-change/`.

**Unchanged:**
- `content/` (every financial model and canonical figure), `site/` (Asset originals), `server.mjs`, `package.json`, the dependencies, the Strand atmosphere, the navigation and the Ask Atlas / Axon components.
- Bramvox $502.0m − $242.0m = $260.0m, Splendrel $116.0m / 21.62%, and Strata 55/25/20.

## 1. Atlas: basis check in "Review the evidence" (Orchid + Sightline mechanic)

`lib/lateral-vectura.mjs`, `runtime/lateral-vectura.css`, `runtime/lateral-vectura.js`

- **Before:** chapter 3 of the exposure story (on Atlas and in Home's compact story) showed `d360fd57`, a stock photo of a person at a laptop, overlaid with "A basis. A boundary."
- **After:** a basis check adapted from Orchid's "Connections found" card, with three typed rows:
  - **Reconciles**: $502.0m every path − $242.0m excluded = $260.0m counted once. The status is *computed* (`bramvoxBasis.reconciles = everyPath − duplicates === countedOnce`).
  - **Not supplied**: path-level records, source documents.
  - **Open for review**: duplicate classification basis → human reviewer.
- **Download the basis (.csv)** produces `bramvox-basis.csv`: the three supplied figures, the arithmetic check, the not-supplied items and a "Fictional illustration" note. It uses a Blob download, the pattern Contact already uses. Two things were found in testing: Chromium blocks `data:` URL downloads, and a site-wide script cancels anchor clicks. The button is therefore revealed only once its script has bound.
- **Adaptation boundaries:** native markup in STONEWARD's palette. Orchid's document stack was not used, because no documents exist for Bramvox. No donor copy or media ships.

## 2. Shared product closing panel (Pixkit Call To Action)

`lib/product-marketing.mjs` (`closingVariants`, `renderMarketingClose`), `runtime/product-marketing.css`

- **Before:** an identical text-only band ("One foundation. A wider perspective.") with an empty right half closed every product page.
- **After:** a contained graphite panel (80/40 px padding rhythm measured from Pixkit), with copy on the left and a photograph on the right; on mobile the photograph stacks on top. Each of the 8 products has its own heading and photograph:
  - No closing photograph repeats an image already on its page.
  - No photograph closes more than 2 products.
  - Atlas keeps "A clearer view starts with a question." with Request a briefing.
  - Other products state their real maturity ("Nexus is planned infrastructure", and so on).

## 3. AI Workforce analyst index (AI Supply use-cases)

`lib/analyst-marketing-story.mjs`, `runtime/analyst-marketing-story.css`

- **Before:** a Crewmate rail with corded badges and five 3D emblems (scales, compass, telescope, lantern, envelope).
- **After:** a vertical index (01 Credit … 05 Operations; a horizontal strip below 900 px) and a structured entry with four fields, all from existing `workforceRoles` data:
  - **Starts from**: the first authored task question.
  - **Works within**: the role's scope.
  - **Prepares**: the existing three steps.
  - **Stays with people**: the role's boundary.
- The tablist, roving tabindex, keyboard model (arrows / Home / End), entrance animation and cleanup lifecycle are unchanged.
- Emblem images are no longer requested (verified: 0 requests). The emblem source bytes remain attributable.

## 4. Relay exception story (Ordina + Ayro/Sightline records + Orchid trace)

New: `lib/relay-exception.mjs`, `runtime/relay-exception.css`, `runtime/relay-exception.js`. Wiring: `lib/product-journeys.mjs`, `lib/five-new-assets.mjs`. Image: `lib/lateral-vectura.mjs`.

- **Removed from Relay:** the duplicated homepage four-step workflow, the generic "Better continuity" photo essay, the bronze-fin hero (`c72af580`, which was on 4 routes) and the smartphone stock photo (`9dcb4cf0`).
- **Added under `#product-story`** (the hero CTA target is preserved):
  - The problem statement "An exception rarely arrives alone."
  - An Ordina-style word reveal. It is static under reduced motion and without JS.
  - A synthetic workshop record built only from `relayInstruction`, with an Orchid-style phase strip (Prepared → Checked → **Exception** (current) → Review → Recorded), "Open exception" / "Unresolved" pills and an explicit no-execution boundary.
- The interactive local review moment is preserved. Its photograph is now a person reviewing documents (`c587ff7b`).

## 5. Home legibility

`runtime/asset-infrastructure.css`, `runtime/asset-intelligence.css`

- The golden-card evidence wording scales with `--asset-evidence-scale`, measured at 0.56–0.70 at every width. That pushed its labels down to 3.1–8 px.
- **Fix:** the primary label now has an 11 px floor, and the two secondary micro-labels are hidden. The original photographs and painted bars are unchanged.
- The Relationships demo panel's `clamp()` floors were raised from 9–10 px to 11 px.

## 6. Tap targets

`runtime/public-site.css`: below 900 px, footer and standalone text links get an 8 px padding / −8 px margin. Their hit area grows from 18–21 px to 37 px with no layout shift.

## Test contracts changed deliberately

- `tests/analyst-marketing-story.test.mjs` no longer requires the Crewmate emblem classes and grayscale emblem CSS. It now requires their *absence*, plus the new index content.
- `scripts/verify-transformation-interactions.mjs`: the analyst check now asserts the "Stays with people" content and **no** images in tabs, instead of loaded emblem images.

## New checks

- `tests/atlas-basis-check.test.mjs` (4)
- `tests/closing-panel.test.mjs` (4)
- `tests/relay-exception-story.test.mjs` (5)
- One new case in `tests/analyst-marketing-story.test.mjs`
- `scripts/verify-min-text.mjs` (fails on any visible text under 11 px)

## Late corrections (after the image audit)

- **Same photograph twice on Home.** The four-step workflow's *Reconcile* photo was changed from `2a146982` (the 2048 px copy of the photo Home's exposure story already shows) to `1f3a9eb4`: lit floors repeating across a glazed atrium, the 2048 px original of `2174b64b`.
  - The **Relay hero** and the **Strata closing** now also use `1f3a9eb4` instead of the 1024 px `2174b64b`.
  - `lib/marketing-assets.mjs` allowlists `1f3a9eb4` (an unchanged Augment source file).
  - Guarded by `tests/visual-cleanup.test.mjs` ("Home never shows the same photograph twice under different files") and `tests/relay-exception-story.test.mjs`.
- **`scripts/verify-transformation-interactions.mjs`**, Relay branch: now verifies the exception record and runs the local review end to end (inspect → acknowledge → record → reset) instead of Home's removed workflow.
- New tooling: `scripts/capture-new-framer-gallery.mjs`, `scripts/generate-new-framer-gallery.mjs`.
