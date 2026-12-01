# 09 · Final handoff

STONEWARD final refinement · 20–22 November 2026 · working copy `~/Desktop/stoneward-genesis` (Desktop, not iCloud) · preview `http://127.0.0.1:3000` (`npm run dev`).

**Restoration point:** `~/stoneward-genesis-backups/pre-refinement-2026-11-20-104812/` (code tarball, SHA-256, per-file hash manifest). **No commit, push, merge, deploy, reset or deletion of project files** was performed. `content/` (all financial values and sample data) and `site/` (the supplied export) are byte-identical to the restoration point.

## What was completed

1. **Atlas as the signature product.** An investigation file follows one case from question → records (supplied / not supplied) → calculation (computed versus supplied) → duplicates → limits → human review, with a live summary, CSV export and reset. Bramvox and Splendrel are separate, and the fund denominator is never inferred. It replaces the scene that counted Bramvox a third time.
2. **Distinct product identities.** Nexus (*monument*), Aegis (*signal*), Strata (*section*), Meridian (*horizon*) and Signet (*record*) each have their own composition, photograph, interaction on existing sample data, and one finite entrance. Relay and AI Workforce were preserved, with their defects fixed.
3. **Home pacing.** Two redundant marketing sections were removed and their links kept; section gaps were corrected; the page is 14.7% shorter at 1440 px.
4. **Images.**
   - The scales and gavel are retired, and the stock portrait is gone from Aegis.
   - c72af580 appears once.
   - The industry pages, Documentation, Resources and the Company vision block have their own photographs.
   - Every heavy photograph has 800 w and 1200 w renditions.
   - Image transfer is down 60% on desktop and 71% on mobile across the measured routes.
5. **Motion from source, not guesswork.** Framer's own spring solver (shipped inside the supplied export) generates the easing curves. Augment's appear spring and Ordina's word appear are applied faithfully. The Relay reveal was corrected because the old version was mislabelled and failed contrast.
6. **Accessibility.** 0 axe violations on all 82 route views; contrast fixed; reduced motion fixed for pseudo-elements; authored alt text restored on new renditions. The footer "duplication" was investigated and found legitimate (hidden breakpoint variants).
7. **Contact.** Verified honest (a local draft, nothing sent). A server-side validator is prepared for a future endpoint and deliberately **not connected**.
8. **Launch plan** for contact delivery, hosting, legal, SEO, licensing and Git (`08_LAUNCH_READINESS.md`).

## Tests passed (final code)

- **Unit:** 246/246.
- **Build:** pass, 41 routes.
- **Browser captures and links:** 207/207 across 205 views at five widths, with 0 errors.
- **Interactions:** 72/72 unique checks. The 390 px Atlas check passes when run separately; see the open defect below.
- **Accessibility:** axe clean on 82 views.
- **Cross-engine:** Chromium 51/51 and WebKit 51/51 checks on all 41 routes at 1440 and 390 px.

Firefox, physical devices, Safari automation and screen readers were **unavailable**, as listed there.

## Deliberately preserved

The Home hero and Strand atmosphere, the Asset original sections and golden cards, the Lateral exposure story with its basis check, Ask Atlas, the four-step workflow, the five AI analyst workspaces, Relay's review flow, navigation, footer, product status labels, and every financial value and sample dataset.

## Rejected

- Scroll-linked transforms on financial content.
- Hover zoom on imagery.
- A second WebGL field.
- A slider on Strata.
- Inferring Splendrel's fund total.
- Any new dependency, framework or backend.
- Any claimed licence, certification or delivery.

## Issues that remain

- **Open defect:** a Chromium renderer crash after the Atlas case switch, seen only in the 390 px phone-emulation browser suite. It did not reproduce on user-equivalent paths, and WebKit runs the same flow cleanly. It must be retested on a physical Android device before launch (`07_VERIFICATION.md`).
- **Remaining photo reuse** on company and institutional pages (`5bea76ed`, `70b82966`, `2a146982`, `1f3a9eb4`).
- **Home mobile LCP** is about 10–11 s under throttling, because the compiled Framer page renders client-side. The fix belongs to the production export.
- **Preview-server limits:** render-blocking assets are uncompressed and served `no-store`. Bundling, compression and caching belong to hosting.

## Ready for private preview?

**Yes, for a private, supervised preview on this machine or an equivalent loopback setup.** The content is honest, the interactions work, the site is accessible, and the restoration path is intact.

## What blocks public launch

1. Licence confirmation for the template photography.
2. A verified contact destination and an approved delivery design.
3. Counsel review of privacy and terms.
4. A hosting decision and a static export that excludes the private `/__*` libraries.
5. SEO switched from private to public.
6. Your permission for the first commit, with `references/` ignored.
7. Physical-device, Safari, Firefox and screen-reader QA, including the Android Atlas retest.

Step-by-step plan: `08_LAUNCH_READINESS.md`.

## What should happen next

1. Decide licences, host and domain, and the contact destination (owner actions).
2. Authorise the `.gitignore` change and the first commit to a private, branch-protected remote.
3. Build the static export (fingerprinting, compression, `/__*` excluded, pre-rendered Home), then re-measure on the real host.
4. Diversify the remaining company and institutional photographs.
5. Run physical-device and assistive-technology QA.

## Where everything is

- **Reports:** `docs/stoneward-final-refinement-20261120/01_…09_*.md` (working notes in `docs/refinement-20261120/`).
- **Before/after composites:** `artifacts/refinement-20261120/gallery/pairs/` (index in `05_BEFORE_AFTER_GALLERY.md`).
- **All-route captures:** `artifacts/buildout/buildout-refinement-final3-20261122/`.
- **Raw measurements and QA:** `artifacts/refinement-20261120/`.
