# Claude handoff — 1 December 2026

Written from the GitHub Codespace checkout `/workspaces/main`, branch `main` at `72a57ca`, Node v26.14.0. This file describes that checkout. It does not describe the owner's Mac.

## Which repository is current

| Remote | Head | Status |
|---|---|---|
| `github.com/ctownhill0-sketch/main` | `72a57ca` (1 Dec) | **Source of truth** (`docs/CLOUD_DEVELOPMENT.md`). All work below is here. |
| `github.com/ctownhill0-sketch/stoneward-genesis` | `1ce6fa7` (29 Nov) | Legacy. Nothing after 29 Nov was pushed here. |

A local checkout whose `origin` is still `stoneward-genesis` is behind by every commit listed below. Any work that exists only on that machine is not visible from GitHub. Point that checkout at `ctownhill0-sketch/main` (for example `git remote set-url origin https://github.com/ctownhill0-sketch/main`), fetch, and push its work as a branch there.

## What changed since the legacy push (`1ce6fa7`)

| Commit | Change | Why |
|---|---|---|
| `5d80c43` | Public source, Atlas Phase II and the Codespaces environment moved into `ctownhill0-sketch/main` | Cloud development; licensed material moved to a private repo |
| `7bda92f` | `npm test` starts its own website server (`scripts/test.mjs`); CLAUDE.md/AGENTS.md headers updated for cloud work | Six tests assumed a server on port 3000 |
| `ad35cfd` | Atlas `GET runs/:run/history`: the stored run recalculated at each effective date | Multiple reporting dates and amendments |
| `b83aedc` | `nexus/ontology.mjs` (shared Nexus core) and read-only Atlas `GET runs/:run/nexus` | First shared ontology, integrated into Atlas |
| `8330dfc` | `runtime/public-site.js` lets links to other pages that contain `#` navigate | Framer's smooth-scroll cancelled them, so Home's "See Atlas in detail" did nothing |
| `7253168` | Atlas UI: minimum text size 11.25px; command-table checkboxes 24px | Readability and tap targets |
| `75b1c4d` | Three fixes to the Atlas browser test script; new `npm run atlas:clean-test-stores` | The full browser check had never completed |
| `72a57ca` | Docs | Records the checks left pending on 29 Nov |

Details: `docs/verification/BASELINE_20261201.md`.

## Results, re-run for this handoff (1 Dec)

| Command | Result |
|---|---|
| `npm test` | 272/272 pass, 0 fail, 0 skipped |
| `npm run build` | Pass: 41 routes, 18 browser modules |
| `npm run atlas:test` | 143/143 pass, 0 fail, 0 skipped |
| `npm run atlas:demo` | 170,000.00 − 60,000.00 = 110,000.00 USD, `reproduced: true`, `liveAI: false` |

Run earlier the same day, not re-run for this handoff:
- `npm run atlas:test:browser`: 60/60 checks, 120 views (Chromium and WebKit)
- Home/Atlas product preview: 20/20
- Public interactions: 72/72
- Mobile crash repeats: 5/5 clean runs
- Static export privacy: 70/70 (release `fac38a0cc68205c5238cb830`)

No failures to quote.

## What is running

Nothing in this Codespace. Every server used for checks was stopped. The ports, when started:

| Port | What |
|---|---|
| 3000 | `npm run dev` / `npm start`, public website |
| 4110 | `npm run atlas:demo:app`, a fresh synthetic workspace each time |
| 4100 | `npm run atlas:dev`, a provisioned workspace |

Credentials are generated per workspace into `atlas/.local/<workspace>/operator.json`. They are never committed or printed. Codespaces ports are private and must stay that way.

## Homepage slots

All three come from `renderHomeTransformation(key)` in `lib/transformation-content.mjs`. `server.mjs` injects each one into the compiled Framer homepage as `<section id="<slot>">`.

| Section heading | Slot / anchor | Renderer |
|---|---|---|
| "From a financial question to a traceable answer." | `integrations` (`#home-working-atlas`, between the exposure story and the product cards) | `renderAtlasProductPreview({home:true})`, `lib/atlas-product-preview.mjs`; CSS in `runtime/cinematic-home.css` |
| "A clear role. A considered handoff." | `about` | `renderAnalystMarketingStory()`, `lib/analyst-marketing-story.mjs`. Also used on `/products/ai-workforce` |
| "Strong conclusions. Stronger foundations." | `compliance` | `renderCinematicHomeStory('trust')`, `lib/cinematic-home.mjs` |

The `reviews` and `pricing` slots return `''` and keep only their anchors.

## Known bugs and open work, in priority order

1. **Machines pushing to the legacy repo.** See the top of this file. Any local-only work there is invisible until it is pushed to `ctownhill0-sketch/main`.
2. **Homepage redesign of the three sections above: not implemented.** There is a written plan: a new plain-HTML module `lib/home-sections-2026.mjs`, native `<details name>` for the five roles, a static principles grid, and one width token. It is a proposal only, and no code exists for it. The issues it addresses are reported, not re-verified here:
   - layout shift from the analyst tabs
   - mixed 1080px and 1184px content widths (`runtime/asset-chrome.css` versus `runtime/lateral-vectura.css`, `runtime/strand-marketing.css`)
   - an undersized `sizes` on the trust image
3. **No Atlas UI for the new history and Nexus endpoints.** They are API only.
4. **Not verified:** Firefox (not installed in the Codespace), physical phones, screen readers.
5. **`npm run test:browser` exits 0 even when checks fail.** Read the `failed` counts in its output.
6. **About 20 older capture/verify scripts still create their output folder non-recursively.** In a fresh Codespace they fail until `artifacts/<parent>/` exists. The main verification scripts are fixed.
7. **244 leftover Atlas test stores (about 89 MB) in `atlas/.local/`.** `npm run atlas:clean-test-stores` lists them; add `--yes` to delete them.
8. **`brand/product/*.png` were captured before the 1 Dec Atlas CSS change.** They are still accurate apart from slightly smaller labels and checkboxes.

## What GitHub does not contain

| Path | Why not committed | How it gets here |
|---|---|---|
| `site/`, `components/`, `references/`, `runtime/*source*.css`, non-Markdown `docs/**` evidence | Licensed Framer material (`PRIVATE_ASSETS.md`) | Private repo `ctownhill0-sketch/stoneward-private-assets`, restored by `.devcontainer/post-create.sh` |
| `media/` (including `media/refinement-20261120/`, served as `/media/r/`, and `media/library-20261119/`) | Derived from licensed photography | Same private repo. **Intentionally gitignored; do not un-ignore.** |
| `atlas/.local/` | SQLite databases, auth secret, operator credentials, test stores | Created locally by `atlas:demo:app`, `atlas:provision` and tests; synthetic only |
| `artifacts/`, `dist/` | Test logs, screenshots, export builds | Re-created by the commands above |
| `node_modules/` | Dependencies | `npm ci` and `npm ci --prefix atlas` |

Claude on claude.ai/code receives only the public repo. It can work on Atlas, Nexus, tests and `lib/`/`runtime/` code, but it cannot render the full homepage without the private assets. Use a Codespace for visual work.
