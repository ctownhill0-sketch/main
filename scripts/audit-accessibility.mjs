// Accessibility audit (20 Nov 2026). Two independent methods per route:
//  1. axe-core rules (WCAG 2.0/2.1/2.2 A and AA tags), injected from a local copy whose path is given
//     with --axe (axe is not a project dependency).
//  2. Chromium's computed accessibility tree (CDP Accessibility.getFullAXTree): landmark counts and
//     links/buttons that are exposed to assistive technology while invisible on screen, to separate
//     legitimate responsive alternatives (display:none, hence not exposed) from real duplicates.
// Usage: node scripts/audit-accessibility.mjs --axe /path/to/axe.min.js --out file.json [--widths 1440,390]
import {chromium} from 'playwright';
import {readFile, writeFile} from 'node:fs/promises';

const arg = (n, f) => {const i = process.argv.indexOf(n); return i > 0 ? process.argv[i + 1] : f;};
const base = arg('--base', 'http://127.0.0.1:3000'), out = arg('--out'), axePath = arg('--axe');
const widths = arg('--widths', '1440,390').split(',').map(Number);
const axe = await readFile(axePath, 'utf8');
const routesFile = JSON.parse(await readFile('docs/five-new/ROUTES.json', 'utf8'));
const routes = arg('--routes', '') ? arg('--routes').split(',') : (Array.isArray(routesFile) ? routesFile : routesFile.routes || Object.values(routesFile)).map(r => typeof r === 'string' ? r : r.route || r.path).filter(Boolean);
const browser = await chromium.launch();
const report = {recorded: new Date().toISOString(), axeVersion: JSON.parse(await readFile(axePath.replace(/axe\.min\.js$/, 'package.json'), 'utf8')).version, routes: {}};
const totals = new Map();
for (const width of widths) for (const route of routes) {
  // bypassCSP only lets this audit inject axe-core; the site's own CSP is unchanged.
  const ctx = await browser.newContext({viewport: {width, height: width < 600 ? 844 : 900}, bypassCSP: true});
  const page = await ctx.newPage();
  await page.goto(base + route, {waitUntil: 'load'}); await page.waitForTimeout(1200);
  await page.addScriptTag({content: axe});
  const result = await page.evaluate(async () => {
    const r = await axe.run(document, {runOnly: {type: 'tag', values: ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa']}, resultTypes: ['violations']});
    return r.violations.map(v => ({id: v.id, impact: v.impact, help: v.help, count: v.nodes.length, targets: v.nodes.slice(0, 4).map(n => n.target.join(' ')), summary: v.nodes[0]?.failureSummary?.slice(0, 220)}));
  });
  const cdp = await ctx.newCDPSession(page);
  const {nodes} = await cdp.send('Accessibility.getFullAXTree');
  const live = nodes.filter(n => !n.ignored);
  const role = r => live.filter(n => n.role?.value === r).length;
  // Exposed-but-invisible interactive nodes: present in the AX tree yet with no rendered box.
  const exposedHidden = await page.evaluate(() => [...document.querySelectorAll('a[href],button')].filter(el => {
    const r = el.getBoundingClientRect(), cs = getComputedStyle(el);
    if (el.closest('[aria-hidden=true],[inert],[hidden]')) return false;
    if (cs.display === 'none' || cs.visibility === 'hidden') return false; // not exposed
    const offscreen = r.width === 0 || r.height === 0 || +cs.opacity === 0 || el.closest('[style*="opacity:0"],[style*="opacity: 0"]');
    return offscreen && !el.matches('.sw-skip,.sw-skip *');
  }).map(el => (el.textContent.trim() || el.getAttribute('aria-label') || el.tagName).slice(0, 40)));
  const row = {violations: result, landmarks: {banner: role('banner'), navigation: role('navigation'), main: role('main'), contentinfo: role('contentinfo')}, exposedHidden: exposedHidden.slice(0, 20), exposedHiddenCount: exposedHidden.length};
  (report.routes[route] ||= {})[width] = row;
  for (const v of result) {const t = totals.get(v.id) || {impact: v.impact, help: v.help, routes: new Set(), nodes: 0}; t.routes.add(`${route}@${width}`); t.nodes += v.count; totals.set(v.id, t);}
  console.log(String(width).padEnd(5), route.padEnd(36), 'violations', result.length, result.map(v => `${v.id}(${v.count})`).join(' '), '| contentinfo', row.landmarks.contentinfo, 'nav', row.landmarks.navigation, '| exposed-hidden', exposedHidden.length);
  await ctx.close();
}
await browser.close();
report.totals = Object.fromEntries([...totals].map(([id, t]) => [id, {impact: t.impact, help: t.help, views: t.routes.size, nodes: t.nodes, examples: [...t.routes].slice(0, 6)}]));
if (out) await writeFile(out, JSON.stringify(report, null, 1));
console.log(JSON.stringify(report.totals, null, 1));
