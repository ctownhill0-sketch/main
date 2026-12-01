/** Static private review from existing source captures, baseline and final ledger.
 * Usage: node scripts/generate-four-template-review.mjs [ledger.json] [output.html]
 * A missing default ledger produces an explicitly preliminary gallery. A supplied
 * ledger must be complete, unique and backed by actual PNG files. No capture,
 * source execution, network request or source-asset mutation occurs here. */
import {readFile,writeFile,stat,open,realpath} from 'node:fs/promises';
import path from 'node:path';
import {fileURLToPath} from 'node:url';

const root=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'..');
const ledgerFile=process.argv[2]||'docs/four-template/VIEW_LEDGER.json';
const outputFile=process.argv[3]||'docs/four-template/COMPARISON.html';
const baselineFile='artifacts/buildout/buildout-four-template-before/report.json';
const prefix='artifacts/four-template-20261117/';
const h=value=>String(value??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const label=route=>route==='/'?'Home':route==='/404'?'Not found':route.split('/').filter(Boolean).map(s=>s.replaceAll('-',' ')).join(' / ');
const json=async file=>JSON.parse(await readFile(path.join(root,file),'utf8'));
const optionalJSON=async file=>{try{return await json(file)}catch(error){if(error.code==='ENOENT')return null;throw error}};
const filePath=value=>typeof value==='string'?value:value?.path;
const normalized=row=>({route:row.route,width:Number(row.width??row.viewport),opening:filePath(row.opening),full:filePath(row.fullpage??row.full),status:row.actualStatus??row.status,sourceRun:row.sourceRun||row.run||'recorded capture'});
const before=await json(baselineFile);
const ledger=await optionalJSON(ledgerFile);
if(!ledger&&process.argv[2])throw Error('Supplied ledger does not exist: '+ledgerFile);
const beforeViews=before.views.map(normalized);
const views=ledger?(Array.isArray(ledger)?ledger:ledger.views).map(normalized):[];
const routes=before.routes||[...new Set(beforeViews.map(v=>v.route))];
const widths=ledger?[...new Set(views.map(v=>v.width))].sort((a,b)=>b-a):[];
const selected=new Map();
for(const view of views){
 if(!view.route?.startsWith('/')||!Number.isFinite(view.width)||!view.opening||!view.full)throw Error('Malformed ledger view: '+JSON.stringify(view));
 const key=view.route+'|'+view.width;
 if(selected.has(key))throw Error('Duplicate selected ledger pair: '+key);
 selected.set(key,view);
}
if(ledger){
 if(widths.length!==5||!widths.includes(1440)||!widths.includes(390))throw Error('Final ledger must contain five widths including 1440 and 390');
 if(new Set(views.map(v=>v.route)).size!==routes.length||views.length!==routes.length*widths.length)throw Error('Final ledger route/width coverage differs from the baseline route inventory');
 for(const route of routes)for(const width of widths)if(!selected.has(route+'|'+width))throw Error('Missing selected ledger pair: '+route+' '+width);
}

const pngs=new Map();
async function png(file){
 if(pngs.has(file))return pngs.get(file);
 if(typeof file!=='string'||!file.startsWith('artifacts/')||path.posix.normalize(file)!==file||file.includes('\\')||!file.endsWith('.png'))throw Error('Unexpected screenshot path: '+file);
 const absolute=await realpath(path.join(root,file));
 if(!absolute.startsWith(root+path.sep)||!(await stat(absolute)).isFile())throw Error('Screenshot escapes project: '+file);
 const handle=await open(absolute,'r');let header;
 try{header=Buffer.alloc(24);const result=await handle.read(header,0,24,0);if(result.bytesRead!==24)throw Error('Short PNG: '+file)}finally{await handle.close()}
 if(!header.subarray(0,8).equals(Buffer.from([137,80,78,71,13,10,26,10]))||header.toString('ascii',12,16)!=='IHDR')throw Error('Invalid PNG signature: '+file);
 const dimensions={width:header.readUInt32BE(16),height:header.readUInt32BE(20)};
 if(!dimensions.width||!dimensions.height)throw Error('Invalid PNG dimensions: '+file);
 pngs.set(file,dimensions);return dimensions;
}
async function present(file){try{await stat(path.join(root,file));return true}catch(error){if(error.code==='ENOENT')return false;throw error}}
const url=file=>'/'+file.split('/').map(encodeURIComponent).join('/');
async function capture(file,title,{full=file,width,caption=''}={}){
 if(!file)return `<div class="pending"><p>${h(title)}</p><p>Final selected capture is pending the ledger.</p></div>`;
 const dimensions=await png(file);await png(full);
 return `<figure class="capture${width===390?' mobile':''}"><a href="${h(url(full))}" target="_blank" rel="noopener" aria-label="${h(title)} — open full PNG"><img src="${h(url(file))}" width="${dimensions.width}" height="${dimensions.height}" alt="${h(title)}" loading="lazy" decoding="async"></a><figcaption>${h(caption||title)} <a href="${h(url(file))}" target="_blank" rel="noopener">Open displayed PNG</a>${full!==file?` · <a href="${h(url(full))}" target="_blank" rel="noopener">Full page</a>`:''}</figcaption></figure>`;
}
const reportLink=(file,title)=>`<a href="${h(url(file))}" target="_blank" rel="noopener">${h(title)}</a>`;
const current=(route,width)=>selected.get(route+'|'+width);
async function currentCapture(route,width){const view=current(route,width);return capture(view?.opening,`${label(route)} — selected current ${width}px view`,{full:view?.full,width,caption:view?`${width}px · HTTP ${view.status??'status recorded in report'} · ${view.sourceRun}.`:`${width}px current capture pending.`})}
async function pair(title,sourceFile,afterFile,width,{sourceFull=sourceFile,afterFull=afterFile,note=''}={}){
 if(!await present(sourceFile)||!await present(afterFile))return `<p class="pending">${h(title)}: the named component capture is unavailable. No substitute image is asserted.</p>`;
 return `<h3>${h(title)} · ${width}px</h3><div class="grid">${await capture(sourceFile,`${title} — actual donor reference ${width}px`,{full:sourceFull,width,caption:'Actual source reference; donor content is not STONEWARD facts.'})}${await capture(afterFile,`${title} — actual native STONEWARD adaptation ${width}px`,{full:afterFull,width,caption:'Actual targeted native adaptation capture; compare documented changes, not exact pixels.'})}</div>${note?`<p class="caption">${h(note)}</p>`:''}`;
}

let html=`<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="robots" content="noindex,nofollow"><meta http-equiv="Content-Security-Policy" content="default-src 'none'; style-src 'unsafe-inline'; img-src 'self'; base-uri 'none'; form-action 'none'; object-src 'none'"><title>STONEWARD — actual source, before and after</title><style>
:root{color-scheme:dark;--ground:#0b0b0b;--surface:#151515;--text:#f1f1f1;--secondary:#b8b8b8;--rule:#454545;--focus:#e4e4e4}*{box-sizing:border-box}html{scroll-padding-top:24px}body{margin:0;background:var(--ground);color:var(--text);font:16px/1.6 system-ui,sans-serif}main{max-width:1480px;margin:auto;padding:48px 32px 100px}h1,h2,h3,h4{font-weight:500;line-height:1.15;text-wrap:balance}h1{font-size:clamp(36px,4.5vw,64px);letter-spacing:-.035em;max-width:22ch;margin:32px 0 24px}h2{font-size:32px;letter-spacing:-.025em;margin:0 0 20px}h3{font-size:24px;margin:0 0 16px}h4{font-size:19px;margin:32px 0 16px}p{max-width:74ch;margin:16px 0;color:var(--secondary)}a{color:var(--focus);text-underline-offset:4px;overflow-wrap:anywhere}a:hover{text-decoration-thickness:2px}a:focus-visible,summary:focus-visible{outline:2px solid var(--focus);outline-offset:5px}::selection{background:var(--focus);color:var(--ground)}header{padding-bottom:36px;border-bottom:1px solid var(--rule)}nav{display:flex;flex-wrap:wrap;gap:8px 24px;margin:24px 0}nav a{display:inline-flex;align-items:center;min-height:44px}.notice{padding:20px 24px;background:var(--surface);max-width:95ch}.notice p:first-child{margin-top:0}.notice p:last-child{margin-bottom:0}section{padding:52px 0;border-bottom:1px solid var(--rule)}details{border-top:1px solid var(--rule);margin:24px 0 0;padding:0 0 24px}summary{cursor:pointer;min-height:64px;padding:18px 0;font-size:21px;font-weight:500}summary small{display:block;font-size:13px;color:var(--secondary);font-weight:400;margin-top:6px}details[open]>summary{margin-bottom:12px}.grid{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:24px;align-items:start}.capture{min-width:0;margin:0}.capture>a{display:flex;align-items:flex-start;justify-content:center;min-width:0;background:var(--surface);border:1px solid var(--rule);overflow:hidden}.capture img{display:block;width:100%;height:auto;max-height:650px;object-fit:contain;object-position:top}.capture.mobile img{max-width:360px;max-height:700px}figcaption{font-size:13px;color:var(--secondary);margin:12px 0 24px;line-height:1.6}figcaption a{white-space:normal}.caption{font-size:14px}.pending{padding:20px;background:var(--surface);color:var(--secondary)}.width-links{display:flex;flex-wrap:wrap;gap:12px 24px;margin:12px 0 24px}.width-links span{display:block;min-height:44px;align-content:center}.toc{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:0 24px;margin:24px 0}.toc a{display:block;min-height:44px;padding:8px 0}table{width:100%;border-collapse:collapse;margin:24px 0;font-variant-numeric:tabular-nums}caption{text-align:left;color:var(--secondary);margin-bottom:12px}th,td{padding:12px 16px 12px 0;text-align:left;border-bottom:1px solid var(--rule);vertical-align:top}th{font-weight:500}td{color:var(--secondary)}code{font-size:.85em;overflow-wrap:anywhere}.table-wrap{overflow-x:auto}ul{padding-left:24px;max-width:80ch;color:var(--secondary)}li{margin:8px 0}.skip{display:block;position:absolute;left:16px;top:-80px;padding:10px 16px;background:var(--focus);color:var(--ground);z-index:1}.skip:focus{top:16px}
@media(max-width:800px){main{padding:24px 20px 64px}.grid{grid-template-columns:1fr;gap:12px}.toc{grid-template-columns:repeat(2,minmax(0,1fr))}h2{font-size:28px}.notice{padding:16px}section{padding:40px 0}.capture img{max-height:600px}.capture.mobile img{max-width:390px;max-height:750px}th,td{padding-right:20px}summary{font-size:20px}}@media(max-width:400px){.toc{grid-template-columns:1fr}main{padding-left:16px;padding-right:16px}}@media(prefers-reduced-motion:reduce){html{scroll-behavior:auto}}
</style></head><body><a class="skip" href="#sources">Skip to source comparisons</a><main><header><h1>Actual source. Before. STONEWARD.</h1><p>Private local review of Platform, Accrue Pro, Strand, Slate and Focus Brand Studio. Every displayed image is an existing rendered artifact. Source content, people, prices, customers and capabilities belong to the donor references and are not STONEWARD facts.</p><div class="notice"><p><strong>${ledger?'Final ledger selected':'Preliminary gallery — final ledger pending'}</strong></p><p>${ledger?`${routes.length} routes · ${views.length} unique route/width pairs · ${widths.join('/')}px. The gallery selects the ledger’s actual opening/full PNGs; it does not add overlapping runs together.`:`The final ledger ${h(ledgerFile)} does not exist yet. Actual source, targeted component captures and ${beforeViews.length} baseline views are available. Current complete-page capture slots are explicitly pending; no final 205-view result is claimed.`}</p><p>Compiled published source, selective DOM/CSS/media/GLSL transfer and native adapters are documented separately. No exact pixel fidelity, complete donor runtime, physical-device or cross-browser certification is implied.</p></div><nav aria-label="Review sections"><a href="#sources">Five actual sources</a><a href="#components">Component comparisons</a><a href="#before-after">Before / after</a><a href="#all-pages">All public pages</a><a href="#evidence">Evidence and limits</a></nav><p class="caption">Generated ${h(new Date().toISOString())}. Live local preview: <a href="http://127.0.0.1:3000/" target="_blank" rel="noopener">Open STONEWARD</a> · <a href="http://127.0.0.1:3000/__four-library" target="_blank" rel="noopener">Open private original-source library</a>.</p></header>`;

html+='<section id="sources"><h2>Five actual supplied sources</h2><p>Source comes first. These genuine desktop/mobile references preserve the donor visual context, including the documented differences and incomplete external captures. Open the full PNG to inspect the whole recorded page or selected source section.</p>';
const platform=await json(prefix+'platform-original/report.json');
const accrue=await json(prefix+'private-adapter/report.json');
const strand=await json(prefix+'strand/probe-report.json');
const focus=await json(prefix+'focusbrand-inspection/report.json');
const sourceGroups=[
 {title:'Platform — original Home',rows:platform.views.map(v=>({width:v.width,opening:v.opening,full:v.full})),note:'Actual Home captures. Two uncaptured Phosphor Arrow modules are blocked by private policy. No exact hero-engine or original-motion fidelity is claimed for the native transfer.',report:prefix+'platform-original/report.json'},
 {title:'Accrue Pro — corrected original Home and Solutions',rows:accrue.views.map(v=>({width:v.width,opening:v.opening,full:v.full,name:v.route==='/'?'Home':'Solutions'})),note:'Fresh corrected private-adapter probe: Home and Solutions at 1440/390, four actual views. Source-local images decode after response mapping correction; original source bytes are unchanged. This does not certify every Accrue page/state.',report:prefix+'private-adapter/report.json'},
 {title:'Strand — original Home, Ask, Pulse and Integrations',rows:strand.originals.map(v=>({width:v.width,opening:v.opening,full:v.full,name:label(v.route)})),note:'Eight actual original route/width views. WebGL draws were observed in the source probe. Other Strand pages and states are not implied to be verified.',report:prefix+'strand/probe-report.json'},
 {title:'Slate — original Home and navigation',rows:[1440,390].flatMap(width=>[{width,opening:prefix+`slate-navigation/source-home-${width}.png`,name:'Home'},{width,opening:prefix+`slate-navigation/${width===390?'source-menu-mobile-corrected-390':'source-menu-1440'}.png`,name:'Actual open source menu'}]),note:'The mobile menu uses the corrected actual tap capture. The earlier closed-wrapper attempt remains in the artifact directory and is not substituted as an open menu.',report:prefix+'slate-navigation/source-report.json'},
 {title:'Focus Brand Studio — original Journal',rows:focus.views.map(v=>({width:v.width,opening:v.file,name:'Journal'})),note:'A brand/design agency source, not an AI/SaaS product. The selected Journal is genuine. An uncaptured external Pexels homepage video remains blocked by private self-only media policy; the public Journal port does not use it.',report:prefix+'focusbrand-inspection/report.json'},
];
for(const group of sourceGroups){
 html+=`<details${group.title.startsWith('Platform')?' open':''}><summary>${h(group.title)}</summary><p>${h(group.note)}</p><p>${reportLink(group.report,'Open actual source report')}</p><div class="grid">`;
 for(const row of group.rows)html+=await capture(row.opening,`${group.title}${row.name?' · '+row.name:''} — ${row.width}px`,{full:row.full||row.opening,width:row.width,caption:`${row.name||'Actual original'} · ${row.width}px. Donor reference content.`});
 html+='</div></details>';
}
html+='</section><section id="components"><h2>Actual source / native adaptations</h2><p>Selected component captures make the reused hierarchy, geometry and visual behavior inspectable. These targeted records complement the final page ledger; their capture runs are not silently presented as the final full-site survey.</p>';
const componentGroups=[
 {title:'Platform hero and four-stage process',note:'Source hero grid/sidebar/product-feature and process composition are reused. Brand, copy, responsive sizing, four-state control and finite native transitions are adaptations. Strand supplies the new bounded atmosphere.',pairs:[
  ...[1440,390].map(w=>['Hero',prefix+`independent-finish/source-platform-${w}-hero.png`,prefix+`independent-finish/final-home-${w}-hero.png`,w]),
  [ 'Four-stage process',prefix+'independent-finish/source-platform-1440-story-section.png',prefix+'independent-finish/home-1440--data-platform-process-.png',1440],
  [ 'Process / full source context',prefix+'platform-original/platform-390-full.png',prefix+'independent-finish/home-390--data-platform-process-.png',390],
 ]},
 {title:'Accrue capabilities, prepared Ask and documents',note:'Actual persistent-card/sticky-rail, conversation/answer and document-grid structures. Source component crops come from the earlier scoped source-capture run; the corrected full Home/Solutions context and zero-error four-view report are above. Native prepared answers retain only supplied Bramvox/Splendrel aggregates. No AI request, fabricated evidence passage, uploaded record or approval runs.',pairs:[
  ...[1440,390].flatMap(w=>[
   ['Four capabilities',prefix+`accrue-port-anchor-final/original-capabilities-${w}.png`,prefix+`independent-finish/atlas-${w}--data-accrue-process-.png`,w],
   ['Prepared Ask',prefix+`accrue-port-anchor-final/original-ask-${w}.png`,prefix+`independent-finish/atlas-${w}--data-accrue-ask-.png`,w],
   ['Document composition',prefix+`accrue-port-anchor-final/original-documents-${w}.png`,prefix+`independent-finish/signet-${w}--accrue-documents.png`,w],
  ]),
 ]},
 {title:'Accrue corrected Solutions / native industry story',note:'The original Solutions context uses the fresh four-view corrected mapper report. The native pages reuse selected alternating source compositions and photographs while preserving STONEWARD development statuses; this is not a donor business-capability claim.',pairs:[
  ...[1440,390].map(w=>['Solutions / Private Credit',prefix+`private-adapter/solutions-${w}-opening.png`,prefix+`independent-finish/industry-private-credit-${w}-section.png`,w]),
  ...[1440,390].map(w=>['Insurance source geometry',prefix+`accrue-port-anchor-final/original-industry-insurance-${w}.png`,prefix+`independent-finish/final-industry-insurance-${w}-section.png`,w]),
 ]},
 {title:'Strand GLSL atmosphere and Pulse',note:'Original GLSL/grid authority is retained with native bindings, lower density, silver texture conversion, finite 12-second playback and fallback/lifecycle controls. Pulse is a partial source DOM/CSS transfer using one existing fictional Aegis record. No exact pixel fidelity or live risk detection is claimed.',pairs:[
  ...[1440,390].map(w=>['Heightfield / bounded native renderer',prefix+`strand/original--features-ask-${w}-particle-section.png`,prefix+`strand/native-atmosphere-${w}.png`,w]),
  ...[1440,390].map(w=>['Pulse / Aegis observation',prefix+`strand/original--features-pulse-${w}-accordion.png`,prefix+`strand/integrated/aegis-${w}-no-preference-pulse.png`,w]),
 ]},
 {title:'Slate navigation',note:'Actual header/menu/item/footer hierarchy and declarations; the existing accessible pn controller remains. Source spring/portal/backdrop behavior is not asserted as native animation reuse.',pairs:[
  ...[1440,390].map(w=>['Open navigation',prefix+`slate-navigation/${w===390?'source-menu-mobile-corrected-390':'source-menu-1440'}.png`,prefix+`independent-finish/final-navigation-${w}-platform.png`,w]),
 ]},
 {title:'Focusbrand Journal / Insights',note:'Actual lead-plus-rows and CSS reveal. Three existing articles and approved Augment photographs replace agency content. No new JavaScript or invented author/date/read-time is added.',pairs:[
  ...[1440,390].map(w=>['Journal composition',prefix+`focusbrand-inspection/journal-${w}.png`,prefix+`focusbrand-public-shipping/insights-${w}.png`,w]),
  ['Hover reveal',prefix+'focusbrand-inspection/journal-hover-1440.png',prefix+'focusbrand-public-shipping/insights-hover-1440.png',1440],
 ]},
];
for(const group of componentGroups){html+=`<details><summary>${h(group.title)}</summary><p>${h(group.note)}</p>`;for(const args of group.pairs)html+=await pair(...args);html+='</details>'}
html+='<details><summary>Actual public Strand control correction</summary><p>The integrated main-preview retest records 23 lifecycle groups, then two corrected Home control-layer captures. These images show the shade below the accessible pause control after the real stacking correction; the earlier dimmed captures remain available.</p><div class="grid">';
for(const w of[1440,390])html+=await capture(prefix+`strand/integrated-main/home-${w}-default-control-fixed.png`,`Corrected actual Home atmosphere control — ${w}px`,{width:w});
html+=`</div><p>${reportLink(prefix+'strand/integrated-main/report.json','23-group actual-route report')} · ${reportLink(prefix+'strand/integrated-main/control-layer-fixed-report.json','Corrected control-layer report')}</p></details></section>`;

html+='<section id="before-after"><h2>Previous milestone / selected current pages</h2><p>Before is the actual 82-view pre-integration capture set. After comes only from the new selected ledger. The source comparisons above explain where the new implementation comes from; these pairs show how the public pages changed.</p>';
const majorRoutes=['/','/platform','/products','/atlas','/products/meridian','/products/aegis','/products/strata','/products/signet','/products/relay','/products/nexus','/products/ai-workforce','/solutions/private-credit','/solutions/sports-finance','/solutions/digital-assets','/insights','/company','/contact'];
for(const route of majorRoutes){
 html+=`<details${route==='/'?' open':''}><summary>${h(label(route))}<small>${h(route)}</small></summary>`;
 for(const width of[1440,390]){
  const prior=beforeViews.find(v=>v.route===route&&v.width===width);
  html+=`<h3>${width}px</h3><div class="grid">${await capture(prior?.opening,`${label(route)} — actual before ${width}px`,{full:prior?.full,width,caption:`Before · ${before.phase||'recorded baseline'} · ${width}px.`})}${await currentCapture(route,width)}</div>`;
 }
 html+='</details>';
}
html+='</section><section id="all-pages"><h2>All public pages</h2><p>Every baseline route remains listed, including the intended 404 response. Final opening previews and opening/full PNG links at all five widths appear after the selected ledger is available. Pending slots below remain explicit until then. A screenshot ledger establishes capture coverage; it does not mean every pixel or interaction state was manually inspected.</p><div class="table-wrap"><table><caption>Actual evidence inventory</caption><thead><tr><th scope="col">Set</th><th scope="col">Routes</th><th scope="col">Widths</th><th scope="col">Unique views</th></tr></thead><tbody>';
html+=`<tr><th scope="row">Pre-integration</th><td>${routes.length}</td><td>${h((before.widths||[1440,390]).join(', '))}</td><td>${beforeViews.length}</td></tr><tr><th scope="row">Selected current</th><td>${ledger?routes.length:'Pending'}</td><td>${ledger?h(widths.join(', ')):'Pending ledger'}</td><td>${ledger?views.length:'Pending ledger'}</td></tr></tbody></table></div><div class="toc">`;
for(const[index,route]of routes.entries())html+=`<a href="#page-${index}">${h(label(route))}</a>`;
html+='</div>';
for(const[index,route]of routes.entries()){
 html+=`<details id="page-${index}"><summary>${h(label(route))}<small>${h(route)}</small></summary><div class="grid">`;
 for(const width of[1440,390])html+=await currentCapture(route,width);
 html+='</div><div class="width-links">';
 if(ledger)for(const width of widths){const view=current(route,width);await png(view.opening);await png(view.full);html+=`<span>${reportLink(view.opening,`${width}px opening`)} · ${reportLink(view.full,'full PNG')}</span>`}
 else html+='<p class="pending">All-width final links await the selected ledger. Re-run the generator after it is written.</p>';
 html+=`</div><p><a href="http://127.0.0.1:3000${h(route)}" target="_blank" rel="noopener">Open actual local ${h(label(route))} page</a></p></details>`;
}
html+='</section><section id="evidence"><h2>Evidence and retained limits</h2><ul><li>All screenshot paths are existing project artifacts with verified PNG signatures and nonzero dimensions. No screenshots are generated or fabricated by this gallery script.</li><li>The five exports contain 2,089 immutable files and 177 captured HTML pages. Fresh SHA256/size/tree checks and five ZIP CRC scans pass; source completeness and all-state runtime coverage are separate questions.</li><li>Platform’s two uncaptured Phosphor Arrow imports and Focusbrand’s uncaptured external Pexels video remain private-source limitations. The private policy is not weakened to fetch them.</li><li>Accrue’s fresh corrected Home/Solutions probe passes four actual views. Earlier malformed relative-asset and blob-policy failures remain in raw evidence; they are not blamed on source archive integrity.</li><li>Browser evidence uses Chromium viewport emulation and synthesized input. Physical devices, other browsers, native screen readers, release performance and complete donor runtime fidelity are not certified.</li><li>Contact prepares an unsent local draft. Product concepts, fictional examples and donor source content do not establish deployed institutional capabilities. No commit, push or deployment is performed by this generator.</li></ul><p>Provenance, native adaptations and known omissions: <code>docs/four-template/SOURCE_MAP.json</code>, <code>IMPLEMENTATION.md</code> and <code>SOURCE_PREVIEW_AND_STRAND_FINISH.md</code>.</p><nav aria-label="Evidence reports">';
const evidence=[
 [baselineFile,'82-view before report'],
 [prefix+'preservation.json','Preservation audit'],
 [prefix+'private-adapter/report.json','Corrected Accrue original views'],
 [prefix+'private-adapter/main-policy-report.json','Private preview policy'],
 [prefix+'accrue-integrated-3257/report.json','Accrue integrated component views'],
 [prefix+'strand/probe-report.json','Strand original/native probe'],
 [prefix+'strand/native-final-report.json','Strand isolated lifecycle'],
 [prefix+'strand/integrated-main/report.json','Strand actual-route lifecycle'],
 [prefix+'navigation-slate-final/report.json','Slate navigation checks'],
 [prefix+'focusbrand-public-shipping/report.json','Insights shipping checks'],
];
for(const[file,title]of evidence)if(await present(file))html+=reportLink(file,title);
if(ledger?.sourceRuns)for(const run of ledger.sourceRuns)if(run.report&&await present(run.report))html+=reportLink(run.report,`Selected ledger run: ${run.name||run.report}`);
html+='</nav><p class="caption">A static HTML gallery: no JavaScript, frames, external images, donor engines or form transport. All image targets remain within <code>/artifacts/</code>.</p></section></main></body></html>';
await writeFile(path.resolve(root,outputFile),html);
console.log(JSON.stringify({output:outputFile,ledger:ledger?ledgerFile:'missing; explicitly preliminary',routes:routes.length,widths,selectedViews:views.length,verifiedUniquePNGFiles:pngs.size,sourceGroups:sourceGroups.length,componentGroups:componentGroups.length,javaScript:false}));
