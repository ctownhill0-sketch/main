# Current static candidate —28 November 2026

The regenerated post-mitigation candidate is `dist/public-2026-11-28T02-54-30-982Z`, release`349654828ed6673498a79b60`:41 documents/314 manifest files/38,597,678 uncompressed bytes,70 delivery/privacy checks pass. Current preview remains http://127.0.0.1:3293. It includes the scoped product-journey clip workaround and excludes all new authenticated app code/state/routes. Earlier candidate names and screenshots below describe the previous verified export. See `ATLAS_APPLICATION_COMPLETION.md` for current app/cross-browser acceptance and remaining physical-device limits.

---

# Public static export

Implemented and locally verified on **27 November 2026**, inside the Desktop repository. This is a local production candidate, with indexing disabled. Nothing was committed, published or deployed.

## Current verified candidate

- Directory: `dist/public-2026-11-27T17-04-05-268Z`
- Release namespace: `0bb283847f39d08eca17dd78`
- Delivery inventory: **41 documents, 314 manifest files, 38,596,855 uncompressed bytes**. The manifest and hosting-header instruction file are additional administrative files.
- Build report: `artifacts/engineering-takeover-20261125/static-export/export-1795799053652.json`
- Local preview used for browser testing: `http://127.0.0.1:3293`

The authenticated application under `atlas/` is a separate application. Its code, dependencies, authentication store and database are absent from this public export. The public marketing document `/atlas` remains included.

## Commands

Run from `/workspaces/main`:

```sh
npm run export
npm run preview:static -- --dir dist/public-2026-11-27T17-04-05-268Z --port 3293
node --test tests/public-export.test.mjs
node scripts/verify-public-export.mjs --dir dist/public-2026-11-27T17-04-05-268Z --out artifacts/engineering-takeover-20261125/static-export/delivery-new-review
node scripts/verify-transformation-interactions.mjs --base http://127.0.0.1:3293 --widths 1440,390 --output-root artifacts/engineering-takeover-20261125/static-export --phase interactions-new-review
node scripts/verify-public-buildout.mjs --base http://127.0.0.1:3293 --views-only --fresh-context-per-route --widths 1440,390 --phase static-new-review
```

Each export and verification report directory must be new. The exporter refuses an existing destination rather than overwriting or removing it. Its default is a timestamped directory under `dist/`. `--out` can select another new directory inside this project. `--no-prerender` is a diagnostic option and does not produce the verified homepage experience.

## Files and API

| File | Purpose |
| --- | --- |
| `lib/public-export.mjs` | `PUBLIC_EXPORT_ROUTES`, `exportPublicSite`, `verifyPublicExport`, `createPublicExportServer`, asset policy and reference rewriting |
| `scripts/export-public.mjs` | Creates a fresh export and an external engineering report |
| `scripts/serve-static.mjs` | Loopback-only, manifest-only preview; no development-server fallback |
| `scripts/verify-public-export.mjs` | Actual export delivery, headers, exclusion, traversal, JavaScript-disabled and remount checks |
| `tests/public-export.test.mjs` | Eight regression tests for export policy and preserved engineering controllers |
| `server.mjs` | Removes two proven unmounted public controllers while retaining private engineering use |

## Export boundary

The 41-document allowlist is explicit and compared with the current reviewed server inventory. It contains 40 content documents plus the intentional `/404` document, whose status remains 404. Unexpected route expansion fails the build.

The exporter reads responses from an ephemeral, loopback source server. It does not copy the repository or traverse the original template archives. It follows the approved public JavaScript/CSS/font/image/media dependency graph and the existing 18-module Asset compiled graph. This preserves the original global Asset source engine; it does not import the other donor websites' engines.

Private media delivery endpoints are changed into public hashed asset URLs. Relative imports, CSS URLs, responsive sources and existing dynamic asset prefixes are rewritten. The allowed fictional public content modules are copied only when referenced. The source files are unchanged.

No `/__*` page or endpoint, reference archive, development report, backup, document, environment file, node_modules tree, backend route, authentication store or database is exported. The preview returns the public 404 document for unlisted paths; it never consults the repository for a missing file. It rejects mutation requests, alternate Host headers and raw/encoded traversal. New files or symlinks introduced into a candidate cause verification to fail. Existing exported files are checked against their final byte count and SHA256.

The manifest is generated with public delivery paths only. Source-to-output mappings live in the engineering report outside `dist/`. The manifest and `_headers` file are not available through the strict preview.

## Fingerprinting and hosting

Every asset uses `/assets/<graph-sha256-prefix>/<scope>/<original-relative-path>`. The fingerprint is derived from the **entire approved source response graph**, including documents and dependencies. A changed dependency therefore invalidates its rewritten parents, including circular JavaScript import graphs. Each final emitted file also has its own SHA256 and byte count in the manifest; the URL namespace should not be mistaken for that individual final-file checksum.

HTML uses `Cache-Control: no-cache`; fingerprinted assets use one-year `immutable` caching. The output carries the existing restrictive CSP, noindex/nofollow, nosniff and no-referrer policy. `robots.txt` disallows indexing. HSTS is deliberately absent because no HTTPS host has been approved or configured.

`_headers` is hosting configuration input, not a claim that every host interprets it automatically. Any future host must preserve the public route/status map, 404 behavior, headers and exclusions. Compression, HTTPS, production delivery, indexing and a canonical host require their own deployment review. This task did not change them.

## Homepage prerender and original interactions

Home, Privacy and 404 are the three existing compiled documents. The exporter captures their naturally rendered browser DOM after fonts and source content load and after an ordinary scroll through the document. No fake visibility overrides or substitute hero are used. Other public pages already render their complete native HTML on the server.

The full homepage headline, copy, links and responsive composition are present with JavaScript disabled. The existing source engine still remounts the compiled document for original interactions. An export-specific bootstrap waits for that real remount and for document parsing before mounting the retained native controllers. This avoids binding controls to snapshot nodes that the engine discards. It is not a zero-hydration implementation or a measured LCP improvement. Original interactive demonstrations still need JavaScript; the inherited no-JavaScript navigation fallback remains available.

Native pages use normal full-document navigation. The unused original compiled Contact route is represented in the exported router graph by a small generated redirect adapter to the current native `/contact` document. This prevents bundling an uncaptured, unused source form spinner and keeps the actual STONEWARD local-draft form. No missing asset was invented and no original compiled source file was modified. Contact still prepares, copies and downloads a draft locally; nothing is transmitted.

## Public runtime cleanup

DOM and HTTP regression checks establish that the reviewed public pages mount neither `data-product-source-scene` nor `data-financial-workbench`. Private engineering pages continue mounting and loading them.

| Removed public request pair | Routes | Uncompressed source bytes per affected route |
| --- | --- | ---: |
| `product-source-scenes.js` and `.css` | Meridian, Aegis, Strata, Signet, Relay, Nexus | 36,275 |
| `financial-visualizations.js` and `.css` | Public Atlas, Meridian, Aegis, Strata | 21,269 |

The three overlapping product routes avoid **57,544 source bytes** each. All source files and engineering functionality remain. This is a byte measurement, not a claimed performance score. Evidence: `artifacts/engineering-takeover-20261125/static-export/runtime-cleanup.json`.

## Actual verification

- Export creation checks the syntax of all **60 emitted JavaScript/MJS files**, then verifies the complete byte/hash inventory and transitive asset references.
- Export regression tests: **8 passed, 0 failed, 0 skipped**; `static-export/unit-final-3.log`.
- Actual delivery checks: **70 passed, 0 failed**; `static-export/delivery-final-2/report.json`. These include all 41 HTML responses, 21 private/application/source exclusions, raw and encoded traversal, mutation/Host rejection, cache/security headers, every hashed asset, and visible Home with and without JavaScript at 1440 and 390 pixels.
- Existing interaction harness against the static preview: **30 passed, 0 failed, 0 errors, complete planned coverage**; `static-export/interactions-final/report.json`. It exercised navigation/keyboard/Escape, Home stories, product controls, separate Bramvox/Splendrel records, analyst directions, filtering/search and local Contact copy/download.
- Full desktop/mobile route screenshot review: **84 passed, 0 failed; 82 route/viewport views and 164 real screenshots; 0 page errors, console errors, resource failures, external requests or mutation requests**. This includes all 41 routes at 1440 and 390 pixels, visible internal destinations and cross-page anchor targets. Report: `artifacts/buildout/buildout-static-export-final-20261127/report.json`; opening and full-page captures are beside it.

The `static-export/` paths above are relative to `artifacts/engineering-takeover-20261125/`. Screenshots in `delivery-final-2/` include genuine JavaScript-disabled content and the live source/native-control remount. Desktop Home and Atlas composition, mobile hero typography and the mobile navigation state were inspected directly. The established black Asset design and photography remain.

Earlier candidates and failed reports were retained. One earlier rewrite damaged a source SVG fragment expression; syntax checks and a regression test now catch it. Two intermediate prerender candidates failed Home bindings because scripts were scanned before parsing or against a replaced root. These failures were corrected in the current candidate and their reports must not be presented as passes.

## Remaining limits

The independently reproduced Atlas **390-pixel Chromium renderer SIGTRAP remains P1 and unresolved**. A passing complete static-export interaction run does not negate earlier native-crash evidence. No successful mitigation is claimed here; consult `docs/ATLAS_MOBILE_CRASH_INVESTIGATION.md`.

Testing used local Chromium emulation, not a physical Android device, complete browser matrix or native screen-reader certification. No new asset licensing claim, live financial source, AI service, connector, contact delivery, production authentication host or operational monitoring was introduced. Product-status disclosures and canonical fictional financial examples remain unchanged.
