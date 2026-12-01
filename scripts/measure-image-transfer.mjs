// Measured image transfer per route, before vs after (19 Nov 2026 visual/motion pass).
// Fresh browser context per route (no cache), full scroll so lazy images load; sums the
// encoded body size of every image response. Usage:
// node scripts/measure-image-transfer.mjs --before http://127.0.0.1:3273 --after http://127.0.0.1:3000 --out file.json
import {chromium} from 'playwright';
import {writeFile} from 'node:fs/promises';
const arg = (n, f) => {const i = process.argv.indexOf(n); return i > 0 ? process.argv[i + 1] : f;};
const before = arg('--before'), after = arg('--after', 'http://127.0.0.1:3000'), out = arg('--out');
const routes = ['/', '/atlas', '/company', '/company/design-partnerships', '/company/principles', '/solutions/insurance', '/solutions/sports-finance', '/solutions/private-credit', '/solutions/investment-banking', '/solutions/asset-management', '/solutions/private-equity', '/solutions/corporate-finance', '/solutions/digital-assets', '/products/signet'];
const browser = await chromium.launch();
async function measure(base, route, width) {
  const ctx = await browser.newContext({viewport: {width, height: width < 600 ? 844 : 900}});
  const page = await ctx.newPage(); let bytes = 0, count = 0;
  page.on('response', async r => {if (r.request().resourceType() !== 'image') return; try {const b = await r.body(); bytes += b.length; count++;} catch {}});
  await page.goto(base + route, {waitUntil: 'load'});
  const h = await page.evaluate(() => document.documentElement.scrollHeight);
  for (let y = 0; y < h; y += 600) {await page.evaluate(y => scrollTo(0, y), y); await page.waitForTimeout(120);}
  await page.waitForTimeout(800); await ctx.close();
  return {bytes, count};
}
const rows = [];
for (const width of [1440, 390]) for (const route of routes) {
  const b = await measure(before, route, width), a = await measure(after, route, width);
  rows.push({route, width, beforeBytes: b.bytes, afterBytes: a.bytes, beforeImages: b.count, afterImages: a.count, change: +((a.bytes - b.bytes) / Math.max(1, b.bytes) * 100).toFixed(1)});
  console.log(width, route.padEnd(30), `${(b.bytes / 1024).toFixed(0)}KB -> ${(a.bytes / 1024).toFixed(0)}KB (${rows.at(-1).change}%)`);
}
await browser.close();
const sum = k => rows.reduce((s, r) => s + r[k], 0);
await writeFile(out, JSON.stringify({recorded: new Date().toISOString(), before, after, rows, totals: {beforeBytes: sum('beforeBytes'), afterBytes: sum('afterBytes')}}, null, 1));
console.log('TOTAL', (sum('beforeBytes') / 1048576).toFixed(2), 'MB ->', (sum('afterBytes') / 1048576).toFixed(2), 'MB');
