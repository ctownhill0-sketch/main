// Builds docs/new-framer-20261119/SOURCE_GALLERY.html from the capture ledger.
// Usage: node scripts/generate-new-framer-gallery.mjs
import {readFile, writeFile} from 'node:fs/promises';
const ledger = JSON.parse(await readFile('artifacts/new-framer-20261119/gallery/ledger.json', 'utf8'));
const notes = {
  'atlas-evidence': ['Atlas · Review the evidence', 'Orchid "Connections found"', 'A stock laptop photo becomes a computed basis check: Reconciles / Not supplied / Open for review, plus a genuine CSV export.', 'Only three aggregate figures exist, so most of the card states gaps.'],
  'home-evidence-chapter': ['Home · exposure story, chapter 3', 'Orchid "Connections found"', 'The same basis check in Home\'s compact story.', 'Shares the Atlas component.'],
  'nexus-closing': ['Nexus · closing', 'Pixkit Call To Action', 'An empty text band becomes a contained panel with its own heading and photograph.', 'Eight variants; photographs reused on at most two products.'],
  'ai-workforce-closing': ['AI Workforce · closing', 'Pixkit Call To Action', 'Per-product closing ("Judgment stays with people.").', ''],
  'ai-workforce-analysts': ['AI Workforce · analyst directions', 'AI Supply use-cases index', 'Corded 3D-emblem rail replaced by a readable index of real scope, starting question and human boundary.', 'Emblem source bytes retained for attribution; no longer requested.'],
  'relay-story': ['Relay · #product-story', 'Ordina + Ayro/Sightline records + Orchid trace', 'Home\'s duplicated four-step workflow becomes a Relay-specific exception story built from the authored synthetic instruction.', 'Static record; the interactive local review follows it unchanged.'],
  'relay-review': ['Relay · local review moment', '—', 'Smartphone stock photo replaced with a person reviewing documents.', 'Interaction unchanged.'],
  'relay-hero': ['Relay · hero', '—', 'Bronze-fin façade (on 4 routes) replaced with a lit glazed atrium.', ''],
  'home-golden-evidence': ['Home · golden card overlay', '—', 'Labels measured at 3–8 px become an 11 px primary label; the original photograph is unchanged.', 'Secondary micro-labels hidden.'],
};
const esc = s => String(s).replace(/[&<>"]/g, c => ({'&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;'}[c]));
const rel = p => '../../' + p;
const pick = (view, state, width) => ledger.views.find(v => v.view === view && v.state === state && v.width === width && !v.missing);
const sections = Object.entries(notes).map(([id, [title, source, improved, limit]]) => {
  const src = ledger.views.find(v => v.view === id && v.source)?.source;
  const cell = (state, width) => {const v = pick(id, state, width); return v ? `<figure><a href="${rel(v.file)}"><img src="${rel(v.file)}" loading="lazy" alt="${esc(title)} ${state} ${width}px"></a><figcaption>${state} · ${width}px</figcaption></figure>` : `<figure class="none"><figcaption>${state} · ${width}px: not captured</figcaption></figure>`;};
  return `<section><h2>${esc(title)}</h2><p class="meta">Source informing the change: ${esc(source)}</p><p>${esc(improved)}${limit ? ` <span class="limit">${esc(limit)}</span>` : ''}</p>
<div class="grid">${src ? `<figure><a href="${rel(src)}"><img src="${rel(src)}" loading="lazy" alt="Original source"></a><figcaption>original donor · 1440px</figcaption></figure>` : ''}${cell('before', 1440)}${cell('after', 1440)}</div>
<div class="grid mobile">${cell('before', 390)}${cell('after', 390)}</div></section>`;
}).join('\n');
const html = `<!doctype html><html lang="en"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>STONEWARD · ten-source gallery</title>
<style>:root{color-scheme:dark}body{margin:0;background:#0b0b0b;color:#e4e4e4;font:15px/1.55 system-ui,sans-serif}main{max-width:1280px;margin:0 auto;padding:40px 20px}h1{font-weight:400;font-size:32px}h2{font-weight:500;font-size:20px;margin:0 0 4px}section{border-top:1px solid #2a2a2a;padding:28px 0}.meta{color:#8f8f8f;margin:0 0 8px;font-size:13px}.limit{color:#a8a8a8}.grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(280px,1fr));gap:12px;margin-top:14px}.grid.mobile{grid-template-columns:repeat(auto-fit,minmax(180px,260px))}figure{margin:0;background:#141414;border:1px solid #262626;border-radius:6px;padding:8px}img{display:block;width:100%;height:auto}figcaption{font-size:12px;color:#9a9a9a;margin-top:6px}.none{display:grid;place-items:center;min-height:80px}</style>
<main><h1>Ten-source integration: before, source, after</h1><p class="meta">Recorded ${esc(ledger.recorded)}. Before = restoration point (${esc(ledger.before)}); after = current (${esc(ledger.after)}). Chromium captures; nothing hidden or overridden. ${ledger.errors.length} page errors recorded.</p>
${sections}</main></html>`;
await writeFile('docs/new-framer-20261119/SOURCE_GALLERY.html', html);
console.log('gallery sections', Object.keys(notes).length);
