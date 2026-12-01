// Live published-preview research for the 27-archive library (19 Nov 2026).
// Opens each source's real published site (URL taken from the export's own canonical/og:url),
// records whether it rendered, captures desktop/mobile slices and lists internal pages.
// Usage: node scripts/capture-live-previews.mjs --out artifacts/27-framer-library-20261119/live [--only slug,slug]
import {chromium} from 'playwright';
import {mkdir, writeFile} from 'node:fs/promises';
const arg = (n, f) => {const i = process.argv.indexOf(n); return i > 0 ? process.argv[i + 1] : f;};
const out = arg('--out', 'artifacts/27-framer-library-20261119/live'), only = arg('--only', '')?.split(',').filter(Boolean);
const sources = {
  accrue: 'https://accrue.framer.ai/', agentlab: 'https://agentlab.framer.ai/', alphaos: 'https://alphaos.framer.website/',
  augment: 'https://augment.framer.media/', autonoma: 'https://autonoma-ai.framer.website/', avra: 'https://avra.framer.website/',
  axon: 'https://axon-template.framer.website/', ballance: 'https://ballance.framer.website/', crewmate: 'https://crewmate-ai.framer.website/',
  fantom: 'https://fantom.framer.website/', flowpath: 'https://flowpath.framer.ai/', fluxo: 'https://fluxo-fintech.framer.website/',
  focusbrand: 'https://focusbrand.framer.website/', fuse: 'https://fuse-fintech.framer.website/', sluice: 'https://getsluice.framer.website/',
  labrina: 'https://labrina.framer.website/', lateral: 'https://lateral.framer.media/', kassa: 'https://minimum-elements-843475.framer.app/',
  nerdstack: 'https://nerdstack.framer.website/', platform: 'https://plat-form.framer.ai/', salix: 'https://salix.framer.website/',
  slate: 'https://slate-template.framer.website/', strand: 'https://strand.framer.website/', vectura: 'https://vectura.framer.website/',
  verkas: 'https://verkas.framer.website/',
};
await mkdir(out, {recursive: true});
const browser = await chromium.launch();
const report = {recorded: new Date().toISOString(), sources: {}};
for (const [slug, url] of Object.entries(sources)) {
  if (only.length && !only.includes(slug)) continue;
  const rec = report.sources[slug] = {url, widths: {}};
  for (const width of [1440, 390]) {
    const height = width < 600 ? 844 : 900;
    const ctx = await browser.newContext({viewport: {width, height}});
    const page = await ctx.newPage(); const errors = [];
    page.on('pageerror', e => errors.push(e.message.slice(0, 100)));
    const r = rec.widths[width] = {};
    try {
      const resp = await page.goto(url, {waitUntil: 'load', timeout: 45000});
      r.status = resp?.status(); r.finalUrl = page.url(); await page.waitForTimeout(2500);
      r.title = await page.title();
      r.height = await page.evaluate(() => document.documentElement.scrollHeight);
      r.textChars = await page.evaluate(() => document.body.innerText.length);
      r.rendered = r.status === 200 && r.textChars > 200;
      if (width === 1440) rec.internalPages = await page.evaluate(origin => [...new Set([...document.querySelectorAll('a[href]')].map(a => new URL(a.href, location.href)).filter(u => u.origin === origin && u.pathname !== '/').map(u => u.pathname))].slice(0, 60), new URL(url).origin);
      let i = 0;
      for (let y = 0; y < r.height && i < (width < 600 ? 6 : 8); y += height) {
        await page.evaluate(y => scrollTo(0, y), y); await page.waitForTimeout(900);
        await page.screenshot({path: `${out}/${slug}-${width}-${String(i++).padStart(2, '0')}.png`});
      }
      r.slices = i;
    } catch (e) {r.rendered = false; r.error = e.message.slice(0, 160);}
    r.pageErrors = errors.length; await ctx.close();
  }
  console.log(slug, rec.widths[1440]?.rendered ? 'rendered' : 'NOT RENDERED', rec.widths[1440]?.title?.slice(0, 50) || rec.widths[1440]?.error || '', 'pages', rec.internalPages?.length ?? 0);
}
await browser.close();
await writeFile(`${out}/report.json`, JSON.stringify(report, null, 1));
