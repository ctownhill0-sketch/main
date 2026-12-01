// Lab performance measurements (20 Nov 2026). Chromium via Playwright; every number comes from the
// browser's own APIs: Navigation/Resource Timing, PerformanceObserver (paint, LCP, layout-shift,
// longtask) and requestAnimationFrame frame intervals. Nothing is estimated.
// Profiles: desktop 1440x900 unthrottled; mobile 390x844 with Lighthouse-style emulation
// (4x CPU slowdown, 150 ms RTT, 1.6 Mbps down / 750 kbps up). Fresh context per run (cold cache;
// the server sends Cache-Control: no-store anyway). Median of --runs runs.
// Usage: node scripts/measure-performance.mjs --base http://127.0.0.1:3000 --out file.json [--runs 3] [--routes /,/atlas]
import {chromium} from 'playwright';
import {writeFile} from 'node:fs/promises';

const arg = (n, f) => {const i = process.argv.indexOf(n); return i > 0 ? process.argv[i + 1] : f;};
const base = arg('--base', 'http://127.0.0.1:3000'), out = arg('--out'), runs = +arg('--runs', 3);
const routes = arg('--routes', '/,/atlas,/products,/products/nexus,/products/aegis,/products/strata,/products/meridian,/products/signet,/products/relay,/company,/solutions/private-credit,/insights').split(',');
const profiles = arg('--profiles', 'desktop,mobile').split(',');
const smooth = arg('--smoothness', '/,/products/nexus,/products/meridian').split(',');
const PROFILE = {
  desktop: {viewport: {width: 1440, height: 900}, cpu: 1, net: null},
  mobile: {viewport: {width: 390, height: 844}, cpu: 4, net: {offline: false, latency: 150, downloadThroughput: 1.6 * 1024 * 1024 / 8, uploadThroughput: 750 * 1024 / 8}},
};
const median = a => {const s = a.filter(Number.isFinite).sort((x, y) => x - y); return s.length ? s[Math.floor((s.length - 1) / 2)] : null;};
const browser = await chromium.launch({args: ['--enable-unsafe-swiftshader', '--use-angle=swiftshader']});

const OBSERVE = () => {
  window.__perf = {lcp: 0, lcpElement: '', cls: 0, shifts: [], longTasks: 0, longTaskTime: 0};
  new PerformanceObserver(l => {for (const e of l.getEntries()) {window.__perf.lcp = e.startTime; window.__perf.lcpElement = (e.element?.tagName || '') + (e.url ? ' ' + e.url.replace(location.origin, '') : '');}}).observe({type: 'largest-contentful-paint', buffered: true});
  new PerformanceObserver(l => {for (const e of l.getEntries()) if (!e.hadRecentInput) {window.__perf.cls += e.value; if (e.value > .001) window.__perf.shifts.push({value: +e.value.toFixed(4), at: Math.round(e.startTime), nodes: e.sources?.map(s => s.node?.className?.toString?.().slice(0, 60) || s.node?.nodeName).filter(Boolean).slice(0, 3)});}}).observe({type: 'layout-shift', buffered: true});
  new PerformanceObserver(l => {for (const e of l.getEntries()) {window.__perf.longTasks++; window.__perf.longTaskTime += e.duration;}}).observe({type: 'longtask', buffered: true});
};

async function load(route, profile) {
  const p = PROFILE[profile];
  const ctx = await browser.newContext({viewport: p.viewport, deviceScaleFactor: 1});
  const page = await ctx.newPage();
  const cdp = await ctx.newCDPSession(page);
  if (p.cpu > 1) await cdp.send('Emulation.setCPUThrottlingRate', {rate: p.cpu});
  if (p.net) {await cdp.send('Network.enable'); await cdp.send('Network.emulateNetworkConditions', p.net);}
  await page.addInitScript(OBSERVE);
  const errors = [];
  page.on('pageerror', e => errors.push(e.message));
  await page.goto(base + route, {waitUntil: 'load', timeout: 120000});
  await page.waitForTimeout(2500); // let LCP settle and late layout shifts surface
  // Scroll through once (as a reader would) so lazy images load and any scroll-induced shifts count.
  const h = await page.evaluate(() => document.documentElement.scrollHeight);
  for (let y = 0; y < h; y += 700) {await page.evaluate(v => scrollTo(0, v), y); await page.waitForTimeout(150);}
  await page.waitForTimeout(800);
  const m = await page.evaluate(() => {
    const nav = performance.getEntriesByType('navigation')[0], paint = Object.fromEntries(performance.getEntriesByType('paint').map(e => [e.name, e.startTime]));
    const res = performance.getEntriesByType('resource'), by = {};
    for (const r of res) {const t = r.initiatorType === 'img' || /\.(jpe?g|png|webp|avif|svg)(\?|$)/.test(r.name) ? 'image' : /\.css(\?|$)/.test(r.name) || r.initiatorType === 'css' && !/\.(woff2?)/.test(r.name) ? 'css' : /\.m?js(\?|$)/.test(r.name) ? 'js' : /\.woff2?/.test(r.name) ? 'font' : 'other'; by[t] = by[t] || {count: 0, bytes: 0}; by[t].count++; by[t].bytes += r.transferSize || r.encodedBodySize || 0;}
    return {ttfb: nav.responseStart, domContentLoaded: nav.domContentLoadedEventEnd, load: nav.loadEventEnd, fcp: paint['first-contentful-paint'] ?? null,
      lcp: window.__perf.lcp, lcpElement: window.__perf.lcpElement, cls: window.__perf.cls, shifts: window.__perf.shifts.slice(0, 6), longTasks: window.__perf.longTasks, longTaskTime: window.__perf.longTaskTime,
      requests: res.length + 1, documentBytes: nav.transferSize || nav.encodedBodySize, byType: by, height: document.documentElement.scrollHeight};
  });
  await ctx.close();
  return {...m, errors};
}

async function frames(route) {
  const ctx = await browser.newContext({viewport: {width: 1440, height: 900}});
  const page = await ctx.newPage();
  await page.goto(base + route, {waitUntil: 'load'}); await page.waitForTimeout(1500);
  const result = await page.evaluate(async () => {
    const sample = ms => new Promise(done => {const d = []; let last = performance.now(); const t0 = last; const tick = now => {d.push(now - last); last = now; if (now - t0 < ms) requestAnimationFrame(tick); else done(d);}; requestAnimationFrame(tick);});
    const stats = d => {const s = [...d].sort((a, b) => a - b), q = p => +s[Math.min(s.length - 1, Math.floor(p * s.length))].toFixed(1); return {frames: d.length, p50: q(.5), p95: q(.95), p99: q(.99), over25ms: d.filter(x => x > 25).length, over50ms: d.filter(x => x > 50).length};};
    const idle = await sample(4000);
    // Scripted scroll at a steady 1200 px/s through the page while sampling frames.
    const h = document.documentElement.scrollHeight - innerHeight; let y = 0, prev = performance.now(); const d = [];
    await new Promise(done => {const step = now => {const dt = now - prev; d.push(dt); prev = now; y = Math.min(h, y + 1.2 * dt); scrollTo(0, y); if (y < h) requestAnimationFrame(step); else done();}; requestAnimationFrame(step);});
    return {idle: stats(idle), scroll: stats(d.slice(1))};
  });
  await ctx.close();
  return result;
}

const report = {recorded: new Date().toISOString(), base, runs, environment: `Playwright Chromium ${browser.version()} headless, SwiftShader (software) WebGL, macOS host. Lab emulation, not field data.`, profiles: PROFILE, routes: {}, smoothness: {}};
for (const profile of profiles) for (const route of routes) {
  const samples = [];
  let timeouts = 0;
  // A load that never fires `load` within 120 s is recorded and retried (at most twice); it is never silently dropped.
  for (let i = 0; i < runs; i++) {for (let attempt = 0; ; attempt++) {try {samples.push(await load(route, profile)); break;} catch (e) {if (!/Timeout/.test(e.message) || attempt >= 2) throw e; timeouts++; console.log('timeout, retrying', profile, route);}}}
  const pick = k => median(samples.map(s => s[k]));
  const row = {ttfb: pick('ttfb'), fcp: pick('fcp'), lcp: pick('lcp'), cls: +(pick('cls') ?? 0).toFixed(4), load: pick('load'), longTasks: pick('longTasks'), longTaskTime: Math.round(pick('longTaskTime') ?? 0), requests: pick('requests'),
    imageBytes: median(samples.map(s => s.byType.image?.bytes ?? 0)), jsBytes: median(samples.map(s => s.byType.js?.bytes ?? 0)), cssBytes: median(samples.map(s => s.byType.css?.bytes ?? 0)), fontBytes: median(samples.map(s => s.byType.font?.bytes ?? 0)), documentBytes: pick('documentBytes'),
    timeouts, lcpElement: samples.at(-1).lcpElement, shifts: samples.at(-1).shifts, errors: [...new Set(samples.flatMap(s => s.errors))]};
  (report.routes[route] ||= {})[profile] = row;
  console.log(profile.padEnd(7), route.padEnd(26), `LCP ${Math.round(row.lcp)}ms`.padEnd(12), `CLS ${row.cls}`.padEnd(11), `req ${row.requests}`.padEnd(8), `img ${(row.imageBytes / 1024).toFixed(0)}KB`.padEnd(11), `js ${(row.jsBytes / 1024).toFixed(0)}KB`.padEnd(10), `long ${row.longTasks}/${row.longTaskTime}ms`, row.errors.length ? 'ERR ' + row.errors[0] : '');
}
for (const route of smooth) {report.smoothness[route] = await frames(route); console.log('frames', route, JSON.stringify(report.smoothness[route]));}
await browser.close();
if (out) await writeFile(out, JSON.stringify(report, null, 1));
