# STONEWARD — public website and local Atlas foundation

Updated 27 November 2026. The active repository is `/workspaces/main`; the iCloud folder is an old duplicate.

```sh
cd /workspaces/main
npm run dev
```

Public website: **http://127.0.0.1:3000**. The existing Asset design and 40 content pages plus 404 remain. The website needs no credentials. The verified static candidate is viewable at **http://127.0.0.1:3293**; restart with `npm run preview:static -- --dir dist/public-2026-11-28T02-54-30-982Z --port 3293`. `npm run export` creates a fresh public-only export, never an existing destination.

A separate **working authenticated local Atlas application and API/CLI** now imports authorized synthetic CSV/PDF material, retains real source passages, requires human review, calculates counted-once principal and exports/reproduces its result. It uses maintained authentication and persistent, permission-scoped SQLite storage. It includes a real browser login and eleven connected investigation sections. No external AI service is connected. Its state is excluded from the public export.

```sh
# Node 26+ required for Atlas; dependencies remain in the nested package.
npm ci --prefix atlas --ignore-scripts
npm run atlas:demo:app
npm run atlas:test
# To create your own synthetic local workspace:
npm run atlas:provision
npm run atlas:dev
```

Open **http://127.0.0.1:4110/login**. The browser demo prints a private credential-file location and imports four unverified synthetic source claims. The API demonstration `npm run atlas:demo` verifies **USD 170,000 − 60,000 = 110,000** and prints its report location. Provisioning is interactive with hidden password entry; the local API uses 4100. See [Atlas setup/API/limits](atlas/README.md), [actual implementation report](docs/ATLAS_IMPLEMENTATION_REPORT.md), [static export](docs/PUBLIC_STATIC_EXPORT.md) and [engineering handoff](docs/CODEX_ENGINEERING_HANDOFF.md).

Current checks: **258 public tests**, build and **61 Atlas tests** pass. Chromium/WebKit cover all 11 application sections atfive widths,110 views/125 screenshots; the actual CSV/PDF review/calculation/export workflows pass. The observed mobile Chromium crash is locally mitigated and five repeat runs plus 72 public interactions pass; physical-device validation remains outstanding. The new static export passes 70 delivery/privacy checks. [Current completion, screenshots and limits](docs/ATLAS_APPLICATION_COMPLETION.md).

The owner authorized committing and pushing this delivery to the configured existing GitHub repository on 28 November 2026; deployment remains unauthorized. No credentials, databases, private libraries or generated evidence are committed. Contact remains an unsent draft and legal/licensing/production approvals remain outstanding. Earlier records below are historical.

---

# Current STONEWARD source-integration milestone

The Lateral/Axon/Vectura/AlphaOS/Labrina integration is complete. Open http://127.0.0.1:3000/ and the actual source/before/after gallery at http://127.0.0.1:3214/five-new. Run `npm run dev` and `node scripts/serve-review.mjs` from `/workspaces/main` if needed. This remains the existing Asset/Node website.

See [the implementation report](docs/five-new/FINAL_REPORT.md), [verification and actual limits](docs/five-new/VERIFICATION.md), and [handoff](docs/GENESIS_HANDOFF.md). All 40 content pages plus 404 remain. No commit, push or deployment was performed.

---

# STONEWARD Genesis — current local source integration

The actual repository is `/workspaces/main`. The existing Asset/Node website now integrates selected original Platform, Accrue Pro, Strand, Slate and Focus Brand Studio components across40contentpages plus404. This continues the existing project; no new framework, backend or UI library was installed.

**Website:** http://127.0.0.1:3000/  
**Real source/before/after comparisons:** http://127.0.0.1:3214/four-template

```sh
cd /workspaces/main
npm run dev
```

The launcher recognizes a healthy preview from this repository. Node24.15+ and npm10+ are required; npm install restores the existing dependencies if needed. No environment file, credential or database is required. The private comparison server is `node scripts/serve-review.mjs`.

```sh
npm test
npm run build
npm run test:browser -- --phase my-unique-review
```

Browser checks need a running preview and a unique phase to preserve evidence. The interaction wrapper isolates browser lifetimes by viewport after a retained automation-renderer crash. The build validates original/served/native JavaScript; this minimal Node project has no configured ESLint or TypeScript application compiler.

[Actual implementation](docs/four-template/IMPLEMENTATION.md) · [Source map](docs/four-template/SOURCE_MAP.json) · [Current verification](docs/four-template/VERIFICATION.md) · [All routes](docs/four-template/ROUTES.json) · [Preservation](docs/four-template/PRESERVATION.md) · [Handoff](docs/GENESIS_HANDOFF.md).

The homepage uses actual Platform composition with a bounded Strand atmosphere; Atlas has Accrue's institutional narrative and five prepared explanations; Aegis uses the Pulse story; Relay/Nexus/Platform/Products use sculptural layouts; eight industries use Accrue source composition; Slate supplies menu hierarchy; Focusbrand supplies the Insights journal layout. Asset's golden landscape cards and accordion remain. The public site contains no financial node canvas or dense application dashboard. Only Home and Meridian have decorative atmospheric canvases.

Originals remain in a private source library at `/__four-library`, alongside earlier galleries. Public source transfers/native adaptations are mapped honestly; compiled exports are not editable donor TSX. All financial/workflow models and external archived applications/auth/databases remain preserved. Contact is an unsent draft and legal copy provisional. Product status does not imply operational AI, financial approval, external connection or blockchain infrastructure. No commit, push, deployment or destructive operation occurred.

---

# Historical setup and milestone records

Older counts and public design descriptions below are history.

# STONEWARD Genesis — current cinematic website

The active repository is `/workspaces/main`. This is the existing Asset Framer export with bounded source ports and a minimal Node server. The current transformation is implemented across **40 content routes plus 404**, preserving the original Asset golden landscape cards and accordion while replacing public dashboard graphs with photography and concise institutional product stories.

**Open the website:** http://127.0.0.1:3000/  
**Real before/source/after comparisons:** http://127.0.0.1:3214/transformation

```sh
cd /workspaces/main
npm install
npm run dev
```

Requires Node24.15+ and npm10+. `npm run dev` safely reuses a healthy preview from this repository. No environment file, secret, authentication provider or database is required. For the local screenshot gallery, run `node scripts/serve-review.mjs` in another terminal. Both servers bind loopback only.

```sh
npm test
npm run build
npm run test:browser -- --phase my-unique-review
```

The browser suite requires the website already running; use a unique phase to retain previous evidence. Build checks native and actual served module syntax; there is no framework compilation or ESLint script in this minimal Node project. The default browser suite now targets current public pages/interactions. Historical engineering tests are opt-in with `--engineering`.

Actual evidence includes156unit/HTTP checks, a passing build,205unique public route-width captures consolidated after recorded retries,62public interaction checks,105navigation checks and33+60retained engineering groups. These suites overlap. Read [verification and limitations](docs/transformation/VERIFICATION.md); a renderer crash and the private preview adapter bug are recorded with corrected retakes rather than erased. Chromium emulation is not a physical-device, Safari/Firefox, native screen-reader or release-performance certification.

[Implementation](docs/transformation/IMPLEMENTATION.md) · [Source map](docs/transformation/SOURCE_MAP.json) · [Routes](docs/transformation/ROUTES.json) · [Preservation](docs/transformation/PRESERVATION.md) · [Handoff](docs/GENESIS_HANDOFF.md).

Augment supplies selected page architecture, Ballance selected cinematic imagery, and Asset the established STONEWARD identity. Actual source code/declarations/assets and authored controllers are mapped separately. The 16 ZIPs contain15distinct exports; originals and unused components remain private. No raw template archive is publicly served. The engineering models/calculators/workshops are retained in the development-only `/__engineering/` namespace, absent from public navigation. All prior source galleries remain available locally.

Atlas is the flagship in development. Future products are labelled concept/planned/in development. Bramvox502−242=260m and separate Splendrel116m/21.62% remain unchanged; Strata's55/25/20-unit example is separate synthetic teaching data. Contact prepares/copies/downloads an unsent draft. Privacy/Terms are provisional. Both archived applications/databases remain outside this repository and untouched. No commit, push, deployment, reset or backend restoration occurred.

---

# Historical setup and verification records

The records below preserve earlier milestones; their page counts and public dashboard descriptions are historical.

# Current preview — black-first STONEWARD, 17 November 2026

Open **http://127.0.0.1:3000/**. If stopped, run `npm run dev`; it safely recognizes this repository’s existing preview. This remains the actual Asset/Node public website, with 33 content routes plus 404.

The global interface is now black, charcoal, white and silver. Asset’s golden photographs remain unfiltered. Company has a real five-stage context sequence with replay/inspection/mobile paging. Actual Corelith/Cairn/Ovalux source ports add prepared Ask Atlas, local review traces/analyst profiles, canonical financial views and five substantial institutional pages. These are honest local demonstrations, not live AI, financial approvals or external integrations.

**Review real before/source/after screenshots:** http://127.0.0.1:3214/monochrome (`node scripts/serve-review.mjs` if stopped). **Private source workbench:** http://127.0.0.1:3000/__six-library. Earlier galleries remain intact.

[What changed and why](docs/monochrome/IMPLEMENTATION.md) · [Actual verification and limits](docs/monochrome/VERIFICATION.md) · [Source-to-destination map](docs/six-template/SOURCE_MAP.json) · [All routes](docs/six-template/ROUTES.json) · [Current handoff](docs/GENESIS_HANDOFF.md).

Current checks: 140 unit/HTTP tests and build pass; the complete browser suite passes 204 checks across 170 route-width views, with documented final retakes; all 60 new integration groups, 33 ecosystem groups and 40 principles/methodology groups pass. Company’s five-width motion/lifecycle checks also pass. These overlapping suites are not a single unique-test count. See the verification report for raw failures, corrections, detector findings and unverified cross-browser/device/accessibility/release checks.

No commit, push, deployment, reset or backend restoration was performed. The supplied Qarin archive is not Cairn; actual Cairn published source was retrieved and documented separately. Original source/reference files and both archived applications/databases remain preserved.

---

## Historical milestones

## Latest source integration —16 November2026

Run `npm run dev` and open **http://127.0.0.1:3000**. The working loopback server may already be running; the development launcher safely recognizes/reuses it. This is the existing Node/Asset site, not Next.js.

Five owned source ports are integrated on Atlas, Company, Methodology, AI Workforce and Platform. Home principles/methodological instruments are also polished within the approved source sections. [Implementation/source inventory](docs/owned-templates/IMPLEMENTATION.md) · [Actual verification](docs/owned-templates/VERIFICATION.md).

Private useful-component/original-page library: http://127.0.0.1:3000/__owned-library. Real desktop/mobile before/source/after comparisons: http://127.0.0.1:3214/owned-templates (`node scripts/serve-review.mjs` if stopped). Existing comparison galleries/workbench remain available.

---

# STONEWARD — current local build

The active website is the supplied Asset Framer export with source-preserving STONEWARD adapters, native institutional product demonstrations and a complete local Saro/Verity block workbench. It is a minimal Node project, not the archived Next.js/Sprint application.

```bash
npm install
npm run dev
```

Open **http://127.0.0.1:3000/**. The command safely reuses a healthy preview from this repository. No environment file, credentials or database is needed. The private block workbench is **http://127.0.0.1:3000/__design-lab**; full original references are under `/__reference/asset/`, `/__reference/saro/`, `/__reference/verity/`. Source prices, people, account screens and example records there are labelled template material, not STONEWARD facts.

```bash
npm test
npm run build
npm run test:browser -- --phase buildout-YOUR-UNIQUE-PHASE
npm run source:footer
```

The browser suite requires the local server already running. Source-footer generation is needed only when intentionally changing its wording/link map. Additional QA commands and exact results are in [the current implementation](docs/COMPLETE_WEBSITE_IMPLEMENTATION.md), [verification](docs/COMPLETE_WEBSITE_VERIFICATION.md) and [handoff](docs/GENESIS_HANDOFF.md). Current comparison gallery: `docs/COMPLETE_WEBSITE_COMPARISON.html`; private review server: `node scripts/serve-review.mjs`, then http://127.0.0.1:3214/complete-site. [Current implementation and all routes](docs/COMPLETE_WEBSITE_IMPLEMENTATION.md); [actual verification](docs/COMPLETE_WEBSITE_VERIFICATION.md).

Atlas is in development. The two canonical fictional examples remain separate. Contact only prepares/copies/downloads a local draft; nothing is sent. Legal text and identity remain provisional. The prior application, authentication, records and databases remain archived outside this working tree. No release actions were performed or authorized.

---

## Earlier setup records

# STONEWARD Genesis — Asset public website

An institutional STONEWARD website built on the supplied Asset Framer export, with a minimal Node server, the original compiled homepage hero and native supporting pages. Asset's Host Grotesk, current palette, background and STONEWARD identity remain the visual foundation. This working tree does not use Next.js or restore the archived Sprint/Linear application.

## Start locally

Use Node **24.15.0 or newer** and npm **10 or newer**.

```sh
npm install
npm run dev
```

Open **http://127.0.0.1:3000**. The server binds loopback and accepts GET/HEAD only. No environment file, credential, database, authentication provider or external service is required. `npm run dev` recognizes and reuses an already working preview from this repository instead of starting a duplicate watcher; it refuses to stop an unrelated service. `npm start` runs the server without file watching. Restart after changing server-rendered content or branding; browser runtime files update on reload.

## Public pages

The buildout implements **27 public content pages plus the original 404 page**:

| Page | Route |
| --- | --- |
| Home | `/` |
| Platform | `/platform` |
| Atlas | `/atlas` |
| Solutions | `/solutions` |
| Company | `/company` |
| Methodology | `/methodology` |
| Insights | `/insights` |
| One obligation, many paths | `/insights/one-obligation-many-paths` |
| Identity before relationship | `/insights/identity-before-relationship` |
| Evidence should travel with the conclusion | `/insights/evidence-with-the-conclusion` |
| Contact | `/contact` |
| Privacy | `/privacy-policy` |
| Terms | `/terms` |
| Product ecosystem | `/products` |
| Meridian | `/products/meridian` |
| AI Workforce | `/products/ai-workforce` |
| Retained AI Analysts URL | `/products/ai-analysts` |
| Aegis | `/products/aegis` |
| Strata | `/products/strata` |
| Signet | `/products/signet` |
| Relay | `/products/relay` |
| Nexus | `/products/nexus` |
| Private credit | `/solutions/private-credit` |
| Investment banking | `/solutions/investment-banking` |
| Asset management | `/solutions/asset-management` |
| Digital asset institutions | `/solutions/digital-assets` |
| Sports finance | `/solutions/sports-finance` |
| Original 404, with HTTP 404 status | `/404` |

`/privacy` redirects to `/privacy-policy`. Public navigation, product and audience selectors, a local illustrative Atlas workflow, principles, institutional engagement and primary-source educational articles replace the template's commercial claims. Atlas remains in development; other product directions carry individual maturity labels.

Contact prepares a request **locally**. Its native validation, draft preview, copy and text-download actions do not send a message, store it on the server or confirm delivery. No verified email destination is configured. Privacy and Terms are provisional. The separate Bramvox and Splendrel examples remain fictional aggregate illustrations, with no invented supporting records or live financial service.

## Verify

With the local site running, use:

```sh
npm run build
npm test
node scripts/verify-public-buildout.mjs --phase buildout-local-review-1
```

Use a new `buildout-*` phase name on each browser run; the script preserves existing artifact directories. It checks the integrated public pages and interactions at **1440, 1024, 768, 390 and 320px** and writes its report and real screenshots under `artifacts/buildout/<phase>/`. Optional `--interactions-only` and `--views-only` runs support focused follow-up. `--base http://127.0.0.1:PORT` selects another loopback server.

The build command checks the original and actually served/adapted compiled modules, plus native buildout modules. It is validation of this Node site, not a Next.js production compilation. `npm run test:browser -- --phase buildout-UNIQUE-NAME` runs that same current public-buildout suite. Historical source-baseline scripts remain preserved separately.

**Current verification status:** build and94unit/HTTP tests pass.179public checks cover145route-width views;12focused cleanup checks,29reduced-motion route views,33ecosystem groups,11Asset-section groups,145integrated flagship selections and120six-product source lens states pass. Current focused retakes, screenshots and retained failures are recorded in [complete website verification](docs/COMPLETE_WEBSITE_VERIFICATION.md). Historical896private block mounts remain separately documented. Chromium emulation does not establish physical-device, cross-browser, screen-reader, legal or production approval. The historical results below belong to previous milestones.


## Source and handoff

`site/` retains the supplied published HTML/CSS/compiled browser modules, fonts and artwork. It is not editable Framer project/TSX source. `server.mjs` maps local assets and confines inherited transport. `lib/compiled-port.mjs` narrowly adapts exact compiled JSX slots at delivery, leaving the supplied files intact. `lib/public-site.mjs` and `runtime/public-site.{css,js}` provide the public buildout; selected Saro/Verity source fragments are documented separately. Supplied graphics are illustrations, not customer evidence, prices or certifications.

Read [the implementation map](docs/BUILDOUT_IMPLEMENTATION.md), [source-fragment provenance](docs/BUILDOUT_SOURCE_COMPONENTS.md), [content sources](docs/BUILDOUT_CONTENT_SOURCES.md) and [current handoff](docs/GENESIS_HANDOFF.md). The [backup record](docs/BACKUP_LOCATION.md) locates the preserved previous Genesis/Sprint/Linear app, auth, databases, financial data and uncommitted work outside this active site. Treat both backups as read-only; do not restore, alter or delete them without authorization.

No commit, push, deployment, reset, new backend or unrelated deletion is authorized.


## Historical buildout checkpoint

Resume additions: `/products`, `/products/meridian`, `/products/ai-analysts`, `/products/aegis`, `/products/strata`, `/products/signet`, `/products/relay`, `/products/nexus`. These are public product-direction pages with working explanatory selectors, not operational products.

Final local verification: build passed; 24 unit/HTTP tests passed; 144 distinct Chromium checks verified after a targeted retry, covering all110 page/width combinations. The three interrupted navigation attempts are retained in original reports. See [verification](docs/BUILDOUT_VERIFICATION.md). Review the current screenshots at **http://127.0.0.1:3214/buildout**; the root3214 page preserves historical comparisons.

If port3000 is in use, first check whether the existing project preview is already working. Reuse it instead of starting a duplicate watcher. No external contact delivery, deployment or production service is implied.


## Current ecosystem review

The complete ecosystem is reviewable at **http://127.0.0.1:3000/**, with current screenshots at **http://127.0.0.1:3214/ecosystem** (`node scripts/serve-review.mjs` if stopped). Older galleries remain intact. Read [implementation](docs/ECOSYSTEM_IMPLEMENTATION.md), [actual source map](docs/ECOSYSTEM_SOURCE_MAP.md), [independent finish review](docs/ECOSYSTEM_FINISH_REVIEW.md) and [verification](docs/ECOSYSTEM_VERIFICATION.md).

New concepts use explicit synthetic data in their own modules. Canonical financial cases remain unchanged. AI outputs are prewritten; review/notes/history are browser-memory-only. No financial operation, model, feed, identity service, database, upload or restored backend is connected. To run the new interaction suite: `node scripts/verify-ecosystem-interactions.mjs --base http://127.0.0.1:3000 --phase UNIQUE-PHASE`.


The current complete website adds `/solutions/corporate-finance`; total28content pages plus404, six industries. Full route list and genuine source reuse levels: [COMPLETE_WEBSITE_IMPLEMENTATION.md](docs/COMPLETE_WEBSITE_IMPLEMENTATION.md). Current gallery: http://127.0.0.1:3214/complete-site.
