# 08 · Launch readiness: findings and implementation plan

Prepared 20 November 2026 from the working repository (`~/Desktop/stoneward-genesis`). **Nothing below has been deployed, published, configured or committed.** Each item lists what was verified, what is blocking, the owner decision needed, and the exact implementation steps once that decision is made. No destination address, hosting provider or licence right is assumed.

## Summary

| Area | Current state (verified) | Blocking? | Owner decision needed |
| --- | --- | --- | --- |
| Contact delivery | Local draft only. `content/contact.json` has `email: null, verified: false`; a capture-phase listener in the bootstrap cancels every form submit; CSP sets `form-action 'none'`. | Yes | A verified destination address (or a ticketing inbox), and the delivery method |
| Production hosting | `server.mjs` binds `127.0.0.1`, answers only `localhost`/`127.0.0.1` hosts (others get **421**), sends `Cache-Control: no-store`, no compression, and **serves the private source libraries** from the same process | Yes | Hosting provider and domain |
| Legal and privacy | `/privacy-policy` and `/terms` are marked provisional; no counsel review | Yes | Counsel review; jurisdictions served |
| SEO and robots | `robots.txt` = `Disallow: /`; every page has `<meta name="robots" content="noindex,nofollow">` and `X-Robots-Tag: noindex, nofollow`; no sitemap (404); no canonical URLs; `og:image` is an SVG | Yes (by design until launch) | Final domain; whether to index at launch |
| Image licensing | All public photography comes from owner-purchased Framer templates; the underlying stock/AI-image terms are **unverified** | Yes | Licence confirmation per template (see register below) |
| Git protection | Repository initialised, **no commits**; `.gitignore` excludes `artifacts/` and `node_modules/` but **not `references/` (2.9 GB, 17,482 files of purchased template source)** | Yes | Permission for the first commit; private remote; what happens to `references/` |

## 1. Contact delivery

**Verified today:** the contact page prepares a briefing draft that can be copied or downloaded; nothing is transmitted (`server.mjs` bootstrap cancels submits; CSP `form-action 'none'`; `content/contact.json` → `email: null`).

**Options (owner chooses one; none is configured):**
1. *Mail link only.* Replace the draft actions with a `mailto:` to a verified address. Zero backend; spam exposure of the address; no delivery confirmation.
2. *Form endpoint on the chosen host* (recommended for an institutional audience). A single serverless function receives the form, validates it server-side, and sends it to the verified inbox through a transactional email provider under a data-processing agreement.
3. *Third-party form service.* Fastest, but adds a processor that the privacy notice must name.

**Already prepared (safe, local, not connected):** `lib/briefing-request.mjs` is the server-side validator the endpoint would call. It enforces the form's own field limits again, a topic allowlist and a honeypot, strips control characters, and refuses messages containing card- or account-number patterns. It is unit-tested, and a test also asserts that nothing in the server or browser imports it yet. No destination, provider or transport has been configured.

**Implementation steps (option 2):**
1. Owner supplies and verifies the destination inbox (send-and-reply test). Record it in `content/contact.json` with `verified: true` and the verification date.
2. Add `POST /api/briefing` on the host (not in the loopback preview server), calling `validateBriefingRequest()` from `lib/briefing-request.mjs`: length limits, honeypot field, per-IP rate limit, no logging of message bodies, provider API key held only in the host's secret store.
3. Change CSP `form-action 'none'` → `'self'` and `connect-src 'self'` for the endpoint only; remove the bootstrap's blanket submit cancellation for `[data-briefing-form]`.
4. Update the success state to state exactly what happened ("Sent to STONEWARD. A copy was not stored on this site.") and only after a 2xx response.
5. Update the privacy notice (purpose, fields, processor, retention, contact for deletion) **before** switching on.
6. Tests: endpoint validation and rate limit units; browser test that a failed send never shows success; no network request without user action.

## 2. Production hosting

**Verified today:** loopback-only Node server; Host allowlist (`localhost`/`127.0.0.1`), 421 otherwise; `Cache-Control: no-store`; no gzip/brotli; per-request rewriting of compiled Framer modules; and the private, owner-only routes (`/__design-lab`, `/__reference/*`, `/__owned/*`, `/__source-15/*`, `/__four-source/*`, `/__five-source/*`, `/__engineering/*`, `/__*-library`) are served alongside the public pages.

**Recommended approach (provider-neutral): static export to a CDN.**
1. Add `npm run export`: start the server in-process, request every route in `publicRoutes` plus `/404`, every runtime/brand/media file they reference, and every served compiled module (`site.report.modules` through `moduleText`). Write them to `dist/`. **Exclude every `/__*` route and `references/`.**
2. Fingerprint `runtime/*.css|js` and media (content hash in the filename) and rewrite references, so the host can send `Cache-Control: public, max-age=31536000, immutable` for assets and `no-cache` for HTML.
3. Carry the security headers over through the host's header config: the CSP (unchanged except for contact, above), `X-Content-Type-Options`, `Referrer-Policy`, `frame-ancestors 'none'`, and add `Strict-Transport-Security` once HTTPS is confirmed.
4. Enable brotli/gzip at the CDN (text assets are currently sent uncompressed).
5. Smoke test the export locally (`npx serve dist` equivalent through the existing review server), then run the full browser suite against it with `--base`.

**Alternative:** run `server.mjs` behind a reverse proxy. This needs a configurable host allowlist, response caching for the rewritten modules, compression, and a `--public-only` flag that removes the private routes. That is more moving parts than the static export.

## 3. Legal and privacy

- `/privacy-policy` and `/terms` say they are provisional; that must remain true until counsel signs off.
- Counsel should review: the privacy notice (and its contents once contact delivery exists), terms of use, the product-maturity disclosures ("in development", "future concept", "fictional workshop records"), the illustrative financial figures and their disclaimers, and any regulated-activity implications for the jurisdictions served.
- No analytics, cookies or advertising scripts are present today (verified by the CSP and the bootstrap's `sendBeacon` stub). If analytics are added later, consent requirements must be decided first.
- **I have not made, and the site must not make, any legal or compliance claim** (for example certification or regulatory status) before counsel review.

## 4. SEO and robots

Current state is intentionally private (see the summary table). At launch:
1. `robots.txt`: `Allow: /`, `Disallow: /__`, `Sitemap: https://<domain>/sitemap.xml`.
2. Remove the `noindex` meta tag and `X-Robots-Tag` header for public routes only; keep both on anything under `/__`. These routes should not be exported anyway.
3. Generate `sitemap.xml` from `publicRoutes` (41 content routes) at export time.
4. Add `<link rel="canonical" href="https://<domain><path>">` per page (needs the domain).
5. Replace the SVG `og:image` with a 1200×630 JPEG or PNG lockup (most social platforms do not render SVG previews). Titles and descriptions per page already exist (`pageMeta`).
6. Confirm unknown paths return HTTP 404 on the host. They already do locally.

## 5. Image licensing

All public photography is a derivative of owner-purchased Framer template media. Each derivative records its source file and SHA-256 hash (`lib/library-media.mjs`, `lib/refinement-media.data.mjs`, `lib/marketing-assets.mjs`). The template purchase does **not** by itself establish that the bundled photographs may be reused outside the template. Some Lumière and Minimum-elements images also appear to be AI-generated, which carries its own terms.

**Register of templates whose media is publicly served:** Asset (base), Augment, Ballance, Crewmate, Verkas, Focusbrand, Accrue, Lateral, Vectura, Lumière, Platform, Strand (poster image; GLSL code also ported). Code and CSS from Saro, Verity, Slate, Pixkit, Ordina, Axon, AlphaOS, Labrina, Corelith and Ovalux are used as documented in earlier handoffs.

**Steps:** for each template, obtain the licence text from the marketplace order. Record in a register whether the bundled media may be used on a production commercial site and whether attribution is required. Where it may not, replace the image (the derivative pipeline makes swaps cheap) or license the original from its photographer or stock agency.

## 6. Git protection and the first commit

**Verified:** `git status` shows everything untracked, there are no commits on `main`, and no secrets were found (scan for private keys and common API-token formats across the tracked candidates returned nothing). There are 922 loose objects under `.git` from another tool's change tracking; they are harmless.

**Blocking issue: `references/` is not ignored.** It holds 2.9 GB and 17,482 files of purchased template exports. Committing it would bloat the history permanently. Pushing it to any remote, especially a public one, would redistribute purchased templates.

**Proposed steps (each needs your go-ahead):**
1. Add `references/` to `.gitignore`, keeping it backed up through the existing `~/stoneward-genesis-backups/` tarballs (or a separate private storage bucket). Private galleries that read from it keep working locally.
2. Optionally add `.gitattributes` marking `*.jpg *.png *.mp4 *.woff2` as binary.
3. Expected first-commit size without `references/` and `artifacts/` is about 66 MB, mostly `docs/` (36 MB), `site/` (18 MB) and `media/` (9 MB).
4. With your authorization: `git add` and a reviewed first commit on `main`.
5. Create a **private** remote. Protect `main` (require pull requests, no force-push, no deletion), enable secret scanning, and keep `references/` out of every remote.

## Exact order of operations before launch

1. Owner: confirm template/photo licences (5). Replace anything not cleared.
2. Owner: authorize `.gitignore` change and first commit; create a private remote with branch protection (6).
3. Owner: choose host and domain (2). Implement the static export, headers, compression and exclusion of `/__*`.
4. Owner: supply and verify the contact destination (1). Counsel reviews privacy and terms with the delivery design (3).
5. Implement contact delivery behind the reviewed privacy notice (1).
6. Flip SEO to public: robots, sitemap, canonical, og:image (4).
7. Run the full QA on the exported build at the real domain: unit, browser suite, Safari/Firefox/real devices, screen readers, and a field-data performance check after launch.
