/** Build a static private gallery from actual, verified capture records. */
import {readFile,writeFile,stat} from 'node:fs/promises';
const json=async file=>JSON.parse(await readFile(file,'utf8'));
const ledger=await json('docs/transformation/VIEW_LEDGER.json');
const before=await json('artifacts/buildout/buildout-simplification-before/report.json');
const oldMatrix=await json('artifacts/monochrome-20261117/final-public-matrix.json');
const source=await json('artifacts/simplification-20261117/source-inventory-captures/report.json');
const h=value=>String(value).replace(/[&<>"']/g,ch=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[ch]));
const img=async(file,alt,full=file)=>{if(!file.startsWith('artifacts/')||!file.endsWith('.png'))throw Error('Unexpected image path');await stat(file);await stat(full);return `<a href="/${h(full)}" target="_blank" rel="noopener"><img loading="lazy" src="/${h(file)}" alt="${h(alt)}"></a>`};
const label=route=>route==='/'?'Home':route.split('/').filter(Boolean).map(s=>s.replaceAll('-',' ')).join(' / ');
let output=`<!doctype html><html lang="en"><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>STONEWARD — cinematic transformation comparisons</title><style>
:root{color-scheme:dark}*{box-sizing:border-box}html{scroll-behavior:smooth}body{background:#0b0b0b;color:#f1f1f1;margin:0;font:16px/1.55 system-ui,sans-serif}main{max-width:1440px;margin:auto;padding:48px 32px 100px}h1{font-size:clamp(32px,4vw,56px);line-height:1.08;font-weight:450;letter-spacing:-.035em;max-width:20ch}h2{font-size:32px;font-weight:450;line-height:1.15;margin:0 0 20px}h3{font-size:21px;font-weight:450;margin:0 0 12px}p{max-width:86ch;color:#b8b8b8}a{color:#e4e4e4;text-underline-offset:4px}a:focus-visible,summary:focus-visible{outline:2px solid #e4e4e4;outline-offset:5px}header{padding-bottom:32px;border-bottom:1px solid #303030}.eyebrow{font-size:12px;letter-spacing:.1em;text-transform:uppercase}.actions{display:flex;flex-wrap:wrap;gap:16px}.actions a{padding:10px 16px;border:1px solid #454545;border-radius:6px;text-decoration:none}section{padding:48px 0;border-bottom:1px solid #303030}.grid{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:24px}.three{grid-template-columns:repeat(3,minmax(0,1fr))}figure{margin:0;min-width:0}figure>a{display:block;background:#151515;border:1px solid #303030;overflow:hidden;border-radius:4px}figure img{display:block;width:100%;height:auto;max-height:700px;object-fit:cover;object-position:top}figure.mobile img{max-height:700px;object-fit:contain;background:#111}figcaption{font-size:13px;color:#a8a8a8;margin:12px 0 20px}details{margin:12px 0;border:1px solid #303030;padding:0 24px;border-radius:8px}summary{cursor:pointer;font-size:20px;padding:20px 0;min-height:64px}details[open] summary{margin-bottom:12px}details p{font-size:14px}.widths{display:flex;flex-wrap:wrap;gap:16px;margin:12px 0 24px}.status{padding:16px 20px;background:#151515;border-left:2px solid #e4e4e4;max-width:95ch}code{font-size:13px}small{font-size:12px;color:#a8a8a8}.toc{columns:3;column-gap:24px}.toc a{display:block;padding:6px 0;break-inside:avoid}table{border-collapse:collapse;width:100%}td,th{text-align:left;border-bottom:1px solid #303030;padding:10px}th{font-size:13px;font-weight:500}nav{margin-top:28px}nav a{margin-right:24px}@media(max-width:800px){main{padding:28px 20px 64px}.grid,.three{grid-template-columns:1fr}.toc{columns:2}h2{font-size:28px}details{padding:0 16px}.grid figure.mobile img{max-height:750px}.widths{gap:12px}}@media(prefers-reduced-motion:reduce){html{scroll-behavior:auto}}
</style><main><header><div class="eyebrow">Private local review · 17 November 2026</div><h1>STONEWARD. A clearer public experience.</h1><p>Actual rendered source, previous Genesis and current STONEWARD captures. Augment architecture, Ballance cinematic imagery and the established Asset identity. No generated screenshots or forced visibility overrides.</p><div class="actions"><a href="http://127.0.0.1:3000/" target="_blank" rel="noopener">Open STONEWARD</a><a href="http://127.0.0.1:3000/__source-library" target="_blank" rel="noopener">Original source library</a></div><p class="status">40 content pages + 404 · 205 unique route-width pairs · 410 selected PNGs. Coverage combines successful baseline, corrected and fresh-context retakes. The original 13 capture failures remain documented; this is not one clean initial matrix run. Physical devices, other browsers, screen readers, legal approval and release performance remain unverified.</p><nav><a href="#sources">Source comparisons</a><a href="#before-after">Before / after</a><a href="#all-pages">Every public page</a><a href="#evidence">Evidence</a></nav></header>`;
output+='<section id="sources"><h2>Actual Framer sources</h2><p>Original template content below is private reference material, not STONEWARD facts. These are compiled published exports, not supplied editable React projects. Source hierarchy, declarations and original imagery are transferred selectively; native STONEWARD controllers and responsive adaptations are documented separately. The earlier blank Ballance / AgentLab captures were caused by our private adapter and are replaced here by the corrected real source views.</p>';
const sourceLabels={ballance:'Ballance — cinematic imagery',augment:'Augment About — editorial architecture',fuse:'Fuse — layered capital-card composition',flowpath:'Flowpath — navigation foundation',crewmate:'Crewmate — analyst badge composition',avra:'AVRA — stacked source geometry'};
for(const[slug,title]of Object.entries(sourceLabels)){
 output+=`<details${slug==='ballance'?' open':''}><summary>${h(title)}</summary><div class="grid">`;
 for(const width of[1440,390]){
  const corrected=['ballance','augment'].includes(slug);
  const row=source.views.find(v=>v.slug===slug&&v.width===width);
  const prefix='artifacts/transformation-20261117/source-preview-fix/after/';
  const opening=corrected?`${prefix}${slug}-${width}-opening.png`:row.opening;
  const full=corrected?`${prefix}${slug}-${width}-full.png`:row.fullpage;
  output+=`<figure class="${width===390?'mobile':''}">${await img(opening,`${title}, actual ${width}px source rendering`,full)}<figcaption>${width}px · click for actual full-page capture. ${corrected?'Corrected semantic reference adapter.':'Original captured source preview; wider verification is not implied.'}</figcaption></figure>`;
 }
 output+='</div></details>';
}
output+='</section><section id="before-after"><h2>Previous Genesis / current STONEWARD</h2><p>Every comparison uses its actual capture date/build. The prior technical tools are retained in a separate local development context; public marketing no longer links to those graph-heavy presentations.</p>';
for(const route of['/','/atlas','/products/strata','/products/meridian','/products/aegis','/products/signet','/products/relay','/products/nexus','/products/ai-workforce']){
 output+=`<details${route==='/atlas'?' open':''}><summary>${h(label(route))}</summary>`;
 for(const width of[1440,390]){
  const prior=route==='/'?oldMatrix.find(v=>v.route==='/'&&v.viewport===width):before.views.find(v=>v.route===route&&v.viewport===width);
  const current=ledger.views.find(v=>v.route===route&&v.width===width);
  if(!prior||!current)throw Error('Missing comparison '+route+' '+width);
  output+=`<h3>${width}px</h3><div class="grid"><figure>${await img(prior.opening,`Previous ${label(route)} at ${width}px`,prior.fullpage)}<figcaption>Previous Genesis · original saved capture.</figcaption></figure><figure>${await img(current.opening.path,`Current ${label(route)} at ${width}px`,current.fullpage.path)}<figcaption>Current STONEWARD · ${h(current.sourceRun)} · click for full page.</figcaption></figure></div>`;
 }
 output+='</details>';
}
output+='</section><section id="all-pages"><h2>Every public page</h2><p>Open a page for desktop/mobile openings and direct full-page images at all five widths. Opening captures may record the original source entrance motion; full-page captures follow natural scrolling and image loading. Screenshot existence does not mean every pixel/state was manually reviewed.</p><div class="toc">';
const routes=[...new Set(ledger.views.map(v=>v.route))];
for(const[order,route]of routes.entries())output+=`<a href="#page-${order}">${h(label(route))}</a>`;
output+='</div>';
for(const[order,route]of routes.entries()){
 output+=`<details id="page-${order}"><summary>${h(label(route))} <small>${h(route)}</small></summary><div class="grid">`;
 for(const width of[1440,390]){
  const v=ledger.views.find(v=>v.route===route&&v.width===width);
  output+=`<figure class="${width===390?'mobile':''}">${await img(v.opening.path,`${label(route)} at ${width}px`,v.fullpage.path)}<figcaption>${width}px · HTTP ${v.actualStatus} · ${h(v.sourceRun)}.</figcaption></figure>`;
 }
 output+='</div><div class="widths">';
 for(const width of[1440,1024,768,390,320]){
  const v=ledger.views.find(v=>v.route===route&&v.width===width);
  output+=`<span><a href="/${h(v.opening.path)}" target="_blank" rel="noopener">${width}px opening</a> · <a href="/${h(v.fullpage.path)}" target="_blank" rel="noopener">full</a></span>`;
 }
 output+=`<a href="http://127.0.0.1:3000${h(route)}" target="_blank" rel="noopener">Open current page</a></div></details>`;
}
output+='</section><section id="evidence"><h2>Recorded verification</h2><p>156 unit/HTTP checks and build pass. 62 public interaction checks, 105 integrated navigation checks and 33 + 60 retained development-engineering groups pass. These separate suites overlap. The public matrix is reconciled to205 unique pairs after actual corrections and retries. No commit, push, deployment or backend restoration occurred.</p><p>Contact is an unsent local draft. All product maturity disclosures and separate canonical financial examples remain. Source ownership authorization does not imply a general redistribution license.</p><div class="actions">';
for(const[file,title]of[
 ['artifacts/transformation-20261117/delivery-public/report.json','Public interactions — current preview'],
 ['artifacts/transformation-20261117/navigation-integrated/report.json','Navigation'],
 ['artifacts/buildout/buildout-transformation-all/report.json','Original matrix + failures'],
 ['artifacts/buildout/buildout-transformation-renderer-retry/report.json','Fresh-context recovery'],
 ['artifacts/buildout/buildout-transformation-last-products/report.json','Final product retakes']
])output+=`<a href="/${h(file)}" target="_blank" rel="noopener">${h(title)}</a>`;
output+='</div></section></main></html>';
await writeFile('docs/transformation/COMPARISON.html',output);
console.log(`Built private comparisons for ${routes.length} documents and ${ledger.views.length} unique route-width pairs.`);
