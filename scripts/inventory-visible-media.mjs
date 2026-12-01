// Section-level visible media inventory (19 Nov 2026 visual/motion pass).
// For every public route at 1440px: each visible raster, SVG, canvas (WebGL/2D), video and
// running CSS/WAAPI animation, attributed to its nearest section heading.
// Usage: node scripts/inventory-visible-media.mjs --out artifacts/stoneward-visual-motion-20261119/visible-media.json
import {chromium} from 'playwright';
import {readFile, writeFile} from 'node:fs/promises';
const arg = (n, f) => {const i = process.argv.indexOf(n); return i > 0 ? process.argv[i + 1] : f;};
const base = arg('--base', 'http://127.0.0.1:3000'), out = arg('--out', 'artifacts/stoneward-visual-motion-20261119/visible-media.json');
const routes = JSON.parse(await readFile('docs/five-new/ROUTES.json', 'utf8'));
const list = (Array.isArray(routes) ? routes : routes.routes || Object.values(routes)).map(r => typeof r === 'string' ? r : r.route || r.path).filter(Boolean);
const browser = await chromium.launch({args: ['--enable-unsafe-swiftshader', '--use-angle=swiftshader']});
const page = await (await browser.newContext({viewport: {width: 1440, height: 900}})).newPage();
const result = {recorded: new Date().toISOString(), base, width: 1440, routes: {}};
for (const route of list) {
  await page.goto(base + route, {waitUntil: 'load'});
  const h = await page.evaluate(() => document.documentElement.scrollHeight);
  for (let y = 0; y < h; y += 700) {await page.evaluate(y => scrollTo(0, y), y); await page.waitForTimeout(80);}
  await page.evaluate(() => scrollTo(0, 0)); await page.waitForTimeout(300);
  result.routes[route] = await page.evaluate(() => {
    const visible = el => {const r = el.getBoundingClientRect(); const cs = getComputedStyle(el); return r.width >= 24 && r.height >= 24 && cs.display !== 'none' && cs.visibility !== 'hidden' && !el.closest('header.sw-header,.pn-panel,[hidden]');};
    const section = el => {const s = el.closest('section,header,article,footer,figure') || el.parentElement; const hd = el.closest('section,article')?.querySelector('h1,h2,h3'); return {section: (s?.className || s?.tagName || '').toString().split(' ').slice(0, 2).join('.'), heading: (hd?.textContent || '').trim().slice(0, 70)};};
    const box = el => {const r = el.getBoundingClientRect(); return [Math.round(r.width), Math.round(r.height)];};
    const items = [];
    for (const img of document.images) if (visible(img)) items.push({kind: /\.svg(\?|$)/.test(img.currentSrc || img.src) ? 'svg-img' : 'raster', src: (img.currentSrc || img.src).replace(location.origin, '').split('?')[0], natural: [img.naturalWidth, img.naturalHeight], rendered: box(img), alt: img.alt, loading: img.loading, decoding: img.decoding, srcset: !!img.srcset, ...section(img)});
    for (const svg of document.querySelectorAll('svg')) if (visible(svg) && box(svg)[0] >= 120) items.push({kind: 'inline-svg', rendered: box(svg), label: svg.getAttribute('aria-label') || '', ...section(svg)});
    for (const c of document.querySelectorAll('canvas')) if (visible(c)) items.push({kind: 'canvas', context: c.dataset.strandField !== undefined ? 'webgl (Strand atmosphere)' : 'unknown', rendered: box(c), ...section(c)});
    for (const v of document.querySelectorAll('video')) if (visible(v)) items.push({kind: 'video', src: (v.currentSrc || '').replace(location.origin, ''), autoplay: v.autoplay, rendered: box(v), ...section(v)});
    const anims = document.getAnimations().filter(a => a.playState === 'running').map(a => ({type: a.constructor.name, name: a.animationName || a.transitionProperty || 'WAAPI', target: (a.effect?.target?.className || '').toString().split(' ')[0]}));
    return {items, runningAnimations: anims.slice(0, 40)};
  });
}
await browser.close();
await writeFile(out, JSON.stringify(result, null, 1));
const all = Object.values(result.routes).flatMap(r => r.items);
const count = k => all.filter(i => i.kind === k).length;
console.log('routes', list.length, 'raster', count('raster'), 'svg-img', count('svg-img'), 'inline-svg', count('inline-svg'), 'canvas', count('canvas'), 'video', count('video'));
