/** Curated captures from an isolated authored demonstration, never a private account or API embed.
 *
 * 1 Dec 2026: composition adapted from AVRA's "It doesn't just watch one thing" bento (owner
 * request): a photographic stage carrying the real Atlas capture, framed by five capability
 * tiles. Every tile states a capability implemented and tested in atlas/ (import, provenance,
 * explicit review, deterministic minor-unit calculation, integrity-checked replayable reports).
 * Disclosures, the reconciled synthetic case and both destinations are unchanged. */
import { action, escape as e } from "./html.mjs";
import { signature } from "./refinement-media.mjs";

const icon = (paths) => `<span class="ap-tile-icon" aria-hidden="true"><svg viewBox="0 0 24 24" focusable="false">${paths}</svg></span>`;

/** Capabilities shown as tiles: name, AVRA-style one-line description, icon paths. */
export const atlasProofTiles = Object.freeze([
  { id: "import", name: "Import", text: "Bring in CSV registers and text-based PDFs. Each source is versioned, bounded and hashed.", paths: '<path d="M12 3v11m0 0 4-4m-4 4-4-4"/><path d="M4 15v4.5h16V15"/>' },
  { id: "inspect", name: "Inspect", text: "Open any figure to the exact row, page and quoted passage behind it.", paths: '<circle cx="10.5" cy="10.5" r="6"/><path d="m20 20-5.2-5.2"/>' },
  { id: "review", name: "Review", text: "Analysts explicitly accept or set aside each representation. The history is append-only.", paths: '<circle cx="12" cy="12" r="8.5"/><path d="m8.4 12.2 2.5 2.5 4.8-5.2"/>' },
  { id: "calculate", name: "Calculate", text: "Deterministic arithmetic in minor units. The same inputs reproduce the same result.", paths: '<rect x="4.5" y="3" width="15" height="18" rx="2"/><path d="M8 7.5h8M8 12h2m4 0h2M8 16.5h2m4 0h2"/>' },
  { id: "export", name: "Export", text: "Integrity-checked reports that carry their evidence and replay exactly.", paths: '<path d="M14 3H6v18h12V7z"/><path d="M14 3v4h4"/><path d="M12 17v-6m0 0-2.5 2.5M12 11l2.5 2.5"/>' },
]);

const tile = (t) => `<article class="ap-tile ap-tile--${t.id}" data-ap-tile="${t.id}">${icon(t.paths)}<div><h3>${e(t.name)}</h3><p>${e(t.text)}</p></div></article>`;

function stagePhoto() {
  // Decorative backdrop only: the meaningful image is the product capture.
  const s = signature("atlas-proof-stage", "(max-width: 760px) 100vw, 760px");
  return `<img class="ap-stage-photo" src="${s.src}" srcset="${s.srcset}" sizes="${s.sizes}" width="${s.width}" height="${s.height}" alt="" loading="lazy" decoding="async">`;
}

export function renderAtlasProductPreview({ home = false } = {}) {
  const id = home ? "home-working-atlas" : "working-atlas";
  const [importTile, inspectTile, ...lower] = atlasProofTiles;
  return `<section class="ap-proof" id="${id}" aria-labelledby="${id}-title"><header class="ap-proof-heading"><h2 id="${id}-title">From a financial question<br>to a traceable answer.</h2><p>Atlas brings source inspection, explicit review and deterministic exposure counting into one local investigation workspace.</p></header>`
    + `<div class="ap-bento">${tile(importTile)}${tile(inspectTile)}`
    + `<figure class="ap-stage" aria-describedby="${id}-caption">${stagePhoto()}<div class="ap-stage-copy"><h3>Counted once.</h3><p>The same exposure, represented in more than one source, counts a single time, with the reason in view.</p></div>`
    + `<div class="ap-stage-window"><picture><source media="(max-width: 680px)" srcset="/brand/product/atlas-source-mobile.png" width="358" height="701"><img src="/brand/product/atlas-workspace-desktop.png" width="1600" height="1000" loading="lazy" decoding="async" alt="The working Atlas prototype with a separate synthetic investigation and its source inspector open."></picture></div>`
    + `<p class="ap-stage-figure"><span>Counted once</span><strong>USD 93,000.00</strong><span>from USD 159,000.00 represented</span></p></figure>`
    + `${lower.map(tile).join("")}</div>`
    + `<div class="ap-proof-caption" id="${id}-caption"><div><strong>Working local prototype · In development</strong><p>Captured from Atlas using sources and classifications authored for this demonstration. The mobile view shows a close-up of the actual source inspector.</p></div><p class="ap-proof-counting">This synthetic case: <span>$159,000</span> represented, <span>$66,000</span> excluded as repeated representation, <span>$93,000</span> counted once.</p></div>`
    + `<div class="ap-proof-follow"><details><summary>What the development build supports</summary><dl><div><dt>Source and review</dt><dd>CSV records and selectable-text PDFs, quoted passages and explicit review history.</dd></div><div><dt>Financial basis</dt><dd>Counted-once funded principal for a selected holder, currency and reporting date, with inspectable source dependencies.</dd></div><div><dt>Analyst workflow</dt><dd>Stored deterministic tasks, human-authored notes, evidence citations and calculation-linked exports.</dd></div></dl><p>Human judgment remains essential. Provider-connected AI, scanned-document OCR and broader portfolio models remain future work.</p></details>${action(home ? "See Atlas in detail" : "Discuss a design partnership", home ? "/atlas#working-atlas" : "/company/design-partnerships", true)}</div></section>`;
}
