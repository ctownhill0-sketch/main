// Before/after captures for the 20 November 2026 refinement pass.
// Scrolls each page through once (so lazy images and reveal effects settle), then takes a
// full-page screenshot and records the page's section outline, image list and errors.
// Usage: node scripts/capture-refinement.mjs --base http://127.0.0.1:3000 --out artifacts/refinement-20261120/before
//        [--routes /,/products/nexus] [--widths 1440,390] [--browser chromium|webkit|firefox]
import playwright from 'playwright';
import {mkdir, writeFile} from 'node:fs/promises';
import path from 'node:path';

const arg = (name, fallback) => {const i = process.argv.indexOf(name); return i > 0 ? process.argv[i + 1] : fallback;};
const base = arg('--base', 'http://127.0.0.1:3000');
const out = arg('--out');
if (!out) throw Error('--out is required');
const routes = arg('--routes', '/,/products/nexus,/products/aegis,/products/strata,/products/meridian').split(',');
const widths = arg('--widths', '1440,390').split(',').map(Number);
const engine = arg('--browser', 'chromium');
await mkdir(out, {recursive: true});
const browser = await playwright[engine].launch();
const report = {recorded: new Date().toISOString(), base, engine, views: []};
for (const width of widths) for (const route of routes) {
  const ctx = await browser.newContext({viewport: {width, height: width < 600 ? 844 : 900}});
  const page = await ctx.newPage();
  const errors = [];
  page.on('pageerror', e => errors.push('pageerror: ' + e.message));
  page.on('console', m => {if (m.type() === 'error') errors.push('console: ' + m.text());});
  page.on('requestfailed', r => errors.push('requestfailed: ' + r.url()));
  await page.goto(base + route, {waitUntil: 'load'});
  await page.waitForTimeout(600);
  let h = await page.evaluate(() => document.documentElement.scrollHeight);
  for (let y = 0; y < h; y += 500) {await page.evaluate(v => scrollTo(0, v), y); await page.waitForTimeout(110); h = await page.evaluate(() => document.documentElement.scrollHeight);}
  await page.evaluate(() => scrollTo(0, 0));
  await page.waitForTimeout(900);
  const outline = await page.evaluate(() => {
    const vis = el => {const r = el.getBoundingClientRect(), s = getComputedStyle(el); return r.width > 0 && r.height > 0 && s.visibility !== 'hidden' && s.display !== 'none';};
    const headings = [...document.querySelectorAll('h1,h2')].filter(vis).map(el => ({tag: el.tagName, text: el.textContent.trim().replace(/\s+/g, ' ').slice(0, 90), y: Math.round(el.getBoundingClientRect().top + scrollY)}));
    const images = [...document.querySelectorAll('img')].filter(vis).map(img => ({src: img.currentSrc.replace(location.origin, ''), w: img.naturalWidth, h: img.naturalHeight, shownW: Math.round(img.getBoundingClientRect().width), alt: img.alt.slice(0, 60)}));
    return {height: document.documentElement.scrollHeight, headings, images};
  });
  const slug = (route === '/' ? 'home' : route.slice(1).replaceAll('/', '-')) + '-' + width;
  await page.screenshot({path: path.join(out, slug + '.png'), fullPage: true});
  report.views.push({route, width, slug, errors, ...outline});
  console.log(engine, width, route.padEnd(24), 'height', outline.height, 'errors', errors.length);
  await ctx.close();
}
await browser.close();
await writeFile(path.join(out, 'report.json'), JSON.stringify(report, null, 1));
