// Before/after section captures for the 19 Nov 2026 ten-source work.
// Usage (optionally --views views.json): node scripts/capture-new-framer-gallery.mjs --before http://127.0.0.1:3271 --after http://127.0.0.1:3000 --out artifacts/new-framer-20261119/gallery
// "before" must be a server running the restoration-point tree; nothing is overridden or hidden.
import {chromium} from 'playwright';
import {mkdir, writeFile, readFile} from 'node:fs/promises';
import {createHash} from 'node:crypto';
const arg = (n, f) => {const i = process.argv.indexOf(n); return i > 0 ? process.argv[i + 1] : f;};
const before = arg('--before'), after = arg('--after', 'http://127.0.0.1:3000'), out = arg('--out', 'artifacts/new-framer-20261119/gallery');
await mkdir(out, {recursive: true});
const viewsFile = arg('--views');
const defaultViews = [
  {id: 'atlas-evidence', route: '/atlas', before: '#product-story-evidence figure', after: '#product-story-evidence figure', source: 'orchid-1440-02.png'},
  {id: 'home-evidence-chapter', route: '/', before: '#home-exposure-story-evidence figure', after: '#home-exposure-story-evidence figure', reveal: '#home-exposure-story [data-lv-story-link]:last-of-type', source: 'orchid-1440-02.png'},
  {id: 'nexus-closing', route: '/products/nexus', before: '.mp-close', after: '.mp-close', source: 'pixkit_components_call-to-action-1440-00.png'},
  {id: 'ai-workforce-closing', route: '/products/ai-workforce', before: '.mp-close', after: '.mp-close', source: 'pixkit_components_call-to-action-1440-00.png'},
  {id: 'ai-workforce-analysts', route: '/products/ai-workforce', before: '[data-analyst-marketing-story]', after: '[data-analyst-marketing-story]', source: 'aisupply_use-cases-1440-01.png'},
  {id: 'relay-story', route: '/products/relay', before: '#product-story', after: '#product-story', source: 'ordina-1440-01.png'},
  {id: 'relay-review', route: '/products/relay', before: '[data-vectura-review]', after: '[data-vectura-review]', source: null},
  {id: 'relay-hero', route: '/products/relay', before: '.pj-product-hero', after: '.pj-product-hero', source: null},
  {id: 'home-golden-evidence', route: '/', before: '.asset-evidence-wording', after: '.asset-evidence-wording', pad: 40, source: null},
];
const views = viewsFile ? JSON.parse(await readFile(viewsFile, 'utf8')) : defaultViews;
const browser = await chromium.launch({args: ['--enable-unsafe-swiftshader', '--use-angle=swiftshader']});
const ledger = [], errors = [];
for (const width of [1440, 390]) {
  for (const [state, base] of [['before', before], ['after', after]]) {
    const ctx = await browser.newContext({viewport: {width, height: width < 600 ? 844 : 900}});
    const page = await ctx.newPage();
    page.on('pageerror', e => errors.push(`${state} ${width} ${e.message}`));
    let last = '';
    for (const v of views) {
      if (v.route !== last) {
        await page.goto(base + v.route, {waitUntil: 'load'}); last = v.route;
        const h = await page.evaluate(() => document.documentElement.scrollHeight);
        for (let y = 0; y < h; y += 700) {await page.evaluate(y => scrollTo(0, y), y); await page.waitForTimeout(90);}
      }
      if (v.reveal) {const r = page.locator(v.reveal).last(); if (await r.count()) {await r.scrollIntoViewIfNeeded().catch(() => {}); await r.click().catch(() => {}); await page.waitForTimeout(700);}}
      const el = page.locator(v[state]).first();
      if (!(await el.count()) || !(await el.isVisible())) {ledger.push({view: v.id, state, width, missing: true, reason: (await el.count()) ? 'not visible' : 'absent'}); continue;}
      await el.scrollIntoViewIfNeeded(); await page.waitForTimeout(900);
      const file = `${out}/${v.id}-${state}-${width}.png`;
      if (v.pad) {const b = await el.boundingBox(); await page.screenshot({path: file, clip: {x: Math.max(0, b.x - v.pad), y: Math.max(0, b.y - v.pad), width: Math.min(width - Math.max(0, b.x - v.pad), b.width + 2 * v.pad), height: b.height + 2 * v.pad}});}
      else await el.screenshot({path: file});
      const bytes = await readFile(file);
      ledger.push({view: v.id, route: v.route, state, width, file, sha256: createHash('sha256').update(bytes).digest('hex'), bytes: bytes.length, source: v.source && `artifacts/new-framer-20261119/originals/${v.source}`});
    }
    await ctx.close();
  }
}
await browser.close();
await writeFile(`${out}/ledger.json`, JSON.stringify({recorded: new Date().toISOString(), before, after, views: ledger, errors}, null, 1));
console.log('captured', ledger.filter(l => !l.missing).length, 'missing', ledger.filter(l => l.missing).map(l => `${l.view}/${l.state}/${l.width}`), 'errors', errors.length);
