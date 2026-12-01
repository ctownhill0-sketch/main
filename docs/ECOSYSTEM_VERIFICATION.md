# Ecosystem completion and verification

**Completed locally: 15 November 2026 (owner’s client date).** Raw run timestamps and the existing `20261114` artifact names are preserved as generated. This is the public website milestone, not a restored or deployed authenticated financial application.

## Results

| Check | Actual result |
| --- | --- |
| Build | Passed: 28 document routes, 18 original and actually served Asset modules, plus every native `lib/`, `runtime/`, `content/` and `scripts/` JavaScript module |
| Unit/HTTP suite | **49/49 passed**, including state/permission/reversal constraints, deterministic models, canonical separation, original source hashes and quoted-HTML regression |
| Full public Chromium suite | **174/174 checks passed**, including **140 route/width renders**: 28 documents × 1440/1024/768/390/320px |
| Tablet correction | **30/30 checks passed**, recapturing every 1024px document plus destinations/anchors after the navigation repair |
| New ecosystem journeys | **31/31 grouped checks passed**, spanning all eight workspaces at desktop/narrow widths, five industry lenses, menus, hero, reduced motion and refresh clearing local state |
| Final browser health | Zero recorded page errors, console errors, resource failures, failed requests, external requests or mutation attempts in the final relevant suites |
| Visual finish review | Independent review inspected 50 route/width views with opening/full captures, incumbent comparisons and material regions. Its sole material finding was fixed; the follow-up scored it fully resolved and returned **SHIP at reviewed scope** |
| Local-preview parity | All 28 documents on working port3000 match the tested port3205 document bytes and statuses |
| Asset integrity | All 146 original supplied files match their manifest hashes |
| Archived application | Read-only recheck matched 39,948 files / 43,667 entries / 3,493,925,238 bytes, with zero mismatches |
| Screenshot gallery | 150 linked image paths checked HTTP200, including all 140 full-page route/width images and baseline comparisons |

The counts above are separate scopes. The 31 ecosystem groups contain several assertions each; they are not claimed as31 individual accessibility certifications. The tablet recapture replaces those28 views in the final140-view inventory rather than inflating it to168 unique views. The source build is JavaScript/transport validation, not a Next.js compilation. No unavailable ESLint or TypeScript script is reported as passed.

## Authoritative evidence

- `artifacts/ecosystem/final-verification.json` consolidates the final140-view inventory and corrected tablet evidence, retaining phase attribution.
- `artifacts/buildout/buildout-ecosystem-verified-20261114/report.json`: full174-check run.
- `artifacts/buildout/buildout-ecosystem-tablet-correction-20261114/report.json`: all 28 tablet recaptures and two link/anchor checks.
- `artifacts/ecosystem/interactions-corrected-20261114/report.json`:31 groups,31 actual state screenshots and browser/network logs.
- `artifacts/ecosystem/review/`:50 independently reviewed opening/full views.
- `artifacts/ecosystem/review-correction/`: ten corrected1024px page pairs, boundary checks, four settled open-menu captures and `settled-report.json`.
- `artifacts/ecosystem/before/`:21 current pre-expansion views. `checkpoint.tar.gz` preserves editable code/documentation before this milestone; original source and archived application backups remain separate.
- `artifacts/ecosystem/backup-recheck.json`, `source-archives.json`, `preview-parity.json`, `gallery-check.json` and `impeccable-final.json` record the corresponding actual checks.
- `docs/ECOSYSTEM_FINISH_REVIEW.md` retains the independent five-section review and fix verdict. Its visual scope is ten pages across five widths, not every possible interactive state or a conformance certification.

Open **http://127.0.0.1:3000/** for the working website and **http://127.0.0.1:3214/ecosystem** for comparisons. Gallery source: `docs/ECOSYSTEM_COMPARISON.html`. The previous galleries remain intact at `/buildout` and the3214 root.

## Actual failures and corrections

The first hero adapter anchor was ambiguous because another source image shared its short prefix. The fail-closed adapter stopped delivery/build instead of replacing the wrong call. The anchor now includes the verified source image dimensions/loading expression; the served-module build passes.

The inherited brand mapper then double-escaped injected HTML after encountering the legitimate term “Digital Asset”. That corrupted two footer brand image URLs on compiled pages. Server-authored HTML literals are now excluded from the legacy text substitution, with a regression covering quote preservation and the product label. The partial first route run and the first interaction report remain retained; neither is called a successful pass.

Actual integration also exposed primary workflow buttons inheriting white text on a light surface. Scoped control foregrounds corrected that conflict. A root-owned Relay hero variation lacked a narrow flex-column declaration; it was added, and integrated narrow checks pass.

The independent finish review found Products hidden at900–1199px before mobile navigation became available. The same dropdown is now usable through that interval. Actual keyboard/menu/focus/overflow checks cover899,900,1024,1199 and1200px. Settled captures wait for the real200ms source-derived entry to finish; earlier mid-animation captures remain separately identifiable. The reviewer inspected the correction and scored the sole finding fully resolved.

Three initial integration assertions also had harness assumptions: duplicate Atlas links in primary/product mobile navigation, a network-specific Meridian role label, and a local AI note that only becomes available at review. The harness was scoped to the actual intended controls/stages. Long element screenshots initially stitched the fixed website header over content; corrected clips use actual document bounds without changing production styles or visibility. `ECOSYSTEM_QA.md` records these corrections and their original outcomes.

Source-static images that were initially blank from Framer entrances are explicitly documented as limited or failed source evidence. Actual original Verity Choices/Approved behavior was separately executed using locally captured resources. No revealed static endpoint is presented as successful original-runtime verification.

## Preserved limits

All new records are explicitly synthetic teaching data. They do not supply missing canonical Bramvox/Splendrel facilities, relationships, evidence or a fund denominator. Workshop formulas are deterministic assumption models, not forecasts or financial recommendations. AI outputs are prewritten; local decisions, permission controls, notes and history demonstrate state rather than production authorization, approval, identity verification or an enterprise audit service.

Contact is local draft/copy/download only because no verified delivery destination was supplied. Legal text remains provisional. No live AI, chain feed, ingestion, trading, payment, custody, settlement, external delivery, private authentication or operational API was added. Notes/history are memory-only and clear on reset/reload. Chromium emulation and synthesized touch/keyboard were tested; Safari/Firefox, physical devices, native screen readers, controlled performance benchmarks and legal/financial validation were not.

Impeccable’s one final static detector returned zero primary findings and 374 palette/type-ramp advisories against the compact pinned design header. This is recorded honestly; it is not a clean rendered accessibility audit. No hook repair, skill reinstall, design-system replacement, purchase or extra component library was performed.

No commit, push, merge, deployment, Git reset, backup overwrite or unrelated deletion occurred.

## Reproduction

```sh
npm run dev
npm test
npm run build
node scripts/verify-public-buildout.mjs --phase buildout-UNIQUE-PHASE
node scripts/verify-ecosystem-interactions.mjs --base http://127.0.0.1:3000 --phase UNIQUE-PHASE
```

Use unique lowercase artifact phases. For a capture unaffected by development restarts, run an explicitly owned `node server.mjs --port 3205` and pass its origin to both browser scripts. Do not kill an unrelated listener. `npm run dev` reuses the identified working project preview rather than starting a duplicate watcher. `node scripts/summarize-ecosystem.mjs` and `node scripts/ecosystem-gallery.mjs` reproduce this milestone’s preserved summary/gallery from the recorded phases; they do not rerun tests.
