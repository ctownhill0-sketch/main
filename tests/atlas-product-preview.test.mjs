import test from "node:test";
import assert from "node:assert/strict";
import { renderAtlasProductPreview, atlasProofTiles } from "../lib/atlas-product-preview.mjs";
import { refinementMediaFiles } from "../lib/refinement-media.mjs";
import { renderHomeTransformation } from "../lib/transformation-content.mjs";
import { renderProductJourney } from "../lib/product-journeys.mjs";
import { renderPlatformProcess } from "../lib/platform-marketing.mjs";

const count = (html, pattern) => [...html.matchAll(pattern)].length;
const text = (html) => html.replace(/<[^>]+>/g, " ").replace(/\s+/g, " ");

test("Actual-product proof discloses its local synthetic scope and human-review boundary", () => {
  for (const home of [true, false]) {
    const html = renderAtlasProductPreview({ home });
    assert.match(html, /Working local prototype[^<]*In development/);
    assert.match(html, /sources and classifications authored for this demonstration/);
    assert.match(html, /Human judgment remains essential/);
    assert.match(html, /deterministic/);
    assert.match(html, /funded principal for a selected holder, currency and reporting date/);
    assert.match(html, /Provider-connected AI, scanned-document OCR and broader portfolio models remain future work/);
    assert.doesNotMatch(html, /<h1\b|production.ready|certified|live feeds|our customers/i);
  }
});

test("The captured-product case reconciles independently and cannot inherit canonical or backend-test figures", () => {
  const html = renderAtlasProductPreview();
  const caseText = text(html.match(/<p class="ap-proof-counting">([\s\S]*?)<\/p>/)[1]);
  const values = [...caseText.matchAll(/\$([\d,]+)/g)].map((match) => Number(match[1].replaceAll(",", "")));
  assert.deepEqual(values, [159000, 66000, 93000]);
  assert.equal(values[0] - values[1], values[2]);
  assert.match(caseText, /synthetic case/);
  assert.match(caseText, /represented.*excluded as repeated representation.*counted once/);
  assert.doesNotMatch(html, /Bramvox|Splendrel|21\.62|\$(?:502|242|260|116)\.0m|\$(?:170,000|60,000|110,000|104,000|12,500)/);
});

test("Product imagery is descriptive, responsive and confined to curated public assets", () => {
  const html = renderAtlasProductPreview();
  assert.equal(count(html, /<picture\b/g), 1);
  // 1 Dec 2026 bento: exactly one product capture plus one decorative, allowlisted stage photograph.
  assert.equal(count(html, /<img\b/g), 2);
  const backdrop = html.match(/<img class="ap-stage-photo"[^>]*>/)[0];
  assert.match(backdrop, /\salt=""/);
  assert.match(backdrop, /src="\/media\/r\/atlas-stage-\d+\.jpg"/);
  assert.match(backdrop, /srcset="\/media\/r\/atlas-stage-\d+\.jpg \d+w, \/media\/r\/atlas-stage-\d+\.jpg \d+w"/);
  assert.equal(count(html, /<picture\b[\s\S]*?<img\b[\s\S]*?<\/picture>/g), 1);
  assert.match(html, /<source[^>]+media="\(max-width: 680px\)"[^>]+srcset="\/brand\/product\/atlas-source-mobile\.png"/);
  assert.match(html, /<source[^>]+width="358"[^>]+height="701"/);
  assert.match(html, /<img[^>]+src="\/brand\/product\/atlas-workspace-desktop\.png"[^>]+width="1600"[^>]+height="1000"/);
  assert.match(html, /alt="[^"]*working Atlas prototype[^"]*synthetic investigation[^"]*source inspector[^"]*"/);
  assert.match(html, /mobile view shows a close-up of the actual source inspector/);
  assert.match(html, /loading="lazy"/);
  assert.doesNotMatch(html, /<iframe\b|<script\b|<form\b|<button\b|<input\b|<canvas\b|tabindex="[1-9]/i);
  assert.doesNotMatch(html, /https?:|localhost|127\.0\.0\.1|\/api(?:\/|\b)|\/app(?:\/|\b)|\/login\b|\.local\/|\/artifacts\/|operator\.json|auth\.sqlite|domain\.sqlite/i);
});

test("Both proof contexts offer native disclosure and meaningful public destinations with unique labels", () => {
  for (const [home, id, href] of [[true, "home-working-atlas", "/atlas#working-atlas"], [false, "working-atlas", "/company/design-partnerships"]]) {
    const html = renderAtlasProductPreview({ home });
    assert.equal(count(html, new RegExp(`\\bid="${id}"`, "g")), 1);
    assert.match(html, new RegExp(`aria-labelledby="${id}-title"`));
    assert.match(html, new RegExp(`<h2 id="${id}-title">`));
    assert.match(html, /<details><summary>[^<]+<\/summary>/);
    assert.match(html, /<dl>[\s\S]*<dt>Source and review<\/dt>[\s\S]*<dt>Financial basis<\/dt>[\s\S]*<dt>Analyst workflow<\/dt>/);
    assert.deepEqual([...html.matchAll(/\bhref="([^"]+)"/g)].map((match) => match[1]), [href]);
  }
});

test("Home inserts one real-product proof between its preserved canonical story and wider product vision", () => {
  const html = renderHomeTransformation("integrations");
  assert.equal(count(html, /\bid="home-working-atlas"/g), 1);
  const canonical = html.indexOf('id="home-exposure-story"');
  const proof = html.indexOf('id="home-working-atlas"');
  const vision = html.indexOf("data-cinematic-products");
  assert.ok(canonical >= 0 && canonical < proof && proof < vision);
  assert.doesNotMatch(html, /data-platform-process/);
  // The original donor process is retained for its other existing destinations.
  assert.match(renderPlatformProcess(), /data-platform-process/);
});

test("Atlas proof precedes the fictional cases and preserves their actual local interactions", () => {
  const html = renderProductJourney("atlas");
  assert.equal(count(html, /\bid="working-atlas"/g), 1);
  assert.ok(html.indexOf("</header>") < html.indexOf('id="working-atlas"'));
  assert.ok(html.indexOf('id="working-atlas"') < html.indexOf('id="product-story"'));
  assert.ok(html.indexOf('id="product-story"') < html.indexOf('id="atlas-investigation"'));
  for (const marker of ["data-atlas-investigation", "data-ai-export", "data-ai-reset", "data-ai-select", "data-accrue-ask", "data-accrue-question"])
    assert.ok(html.includes(marker), marker + " must remain implemented");
  for (const id of ["ai-bramvox-question", "ai-splendrel-question"])
    assert.ok(html.includes(`id="${id}"`));
  assert.match(html, /Fictional Bramvox illustration/);
});

test("The actual-product proof does not spread into unrelated product pages", () => {
  for (const product of ["meridian", "aegis", "strata", "signet", "relay", "nexus", "ai-workforce"])
    assert.doesNotMatch(renderProductJourney(product), /class="ap-proof"|id="working-atlas"/);
});

test("Bento tiles state five implemented Atlas capabilities without overclaiming", () => {
  for (const home of [true, false]) {
    const html = renderAtlasProductPreview({ home });
    assert.deepEqual([...html.matchAll(/data-ap-tile="([a-z]+)"/g)].map((m) => m[1]), ["import", "inspect", "review", "calculate", "export"]);
    assert.equal(count(html, /<h3>/g), 6, "five capability tiles plus the stage title");
    for (const t of atlasProofTiles) assert.ok(html.includes(t.text.replaceAll("'", "&#39;")), t.id);
    assert.match(html, /<figure class="ap-stage" aria-describedby="[a-z-]+-caption">/);
    assert.match(html, /class="ap-proof-caption" id="[a-z-]+-caption"/);
    // New marketing copy only (the preserved disclosure correctly names OCR as future work).
    const claims = text(html.match(/<div class="ap-bento">[\s\S]*?<\/figure>/)[0]) + " " + atlasProofTiles.map((t) => t.text).join(" ");
    assert.doesNotMatch(claims, /\b(AI-powered|autonomous|real-time|live data|instant|guaranteed|any document|OCR)\b/i);
  }
  // The stage figure repeats the reconciled counted-once value, never a different one.
  assert.match(renderAtlasProductPreview(), /<strong>USD 93,000\.00<\/strong><span>from USD 159,000\.00 represented<\/span>/);
});

test("Stage photograph renditions are served only through the media allowlist", () => {
  const html = renderAtlasProductPreview({ home: true });
  const urls = [...html.matchAll(/\/media\/r\/[a-z0-9-]+\.jpg/g)].map((m) => m[0]);
  assert.ok(urls.length >= 2);
  for (const url of urls) assert.ok(refinementMediaFiles[url], url);
});
