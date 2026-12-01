/** Read-only original-export capture. No source/style/visibility overrides. */
import { chromium } from '@playwright/test';
import { mkdir, writeFile } from 'node:fs/promises';

const arg=(name,fallback)=>{const i=process.argv.indexOf(name);return i<0?fallback:process.argv[i+1]};
const base=new URL(arg('--base','http://127.0.0.1:3000')).origin;
const phase=arg('--phase','originals');
if(!/^[a-z0-9-]+$/.test(phase))throw Error('Use a unique simple phase name.');
const out='artifacts/five-new-20261118/'+phase;
await mkdir(out,{recursive:false});
const selected=[
 ['lateral','home','/'],['lateral','product','/product'],
 ['axon','home','/'],
 ['vectura','product','/product'],['vectura','blog','/blog'],
 ['labrina','custom-ai-agents','/custom-ai-agents'],
 ['alphaos','home-v1','/'],['alphaos','home-v2','/landing-v2'],['alphaos','home-v3','/landing-v3'],
 ['alphaos','company-v1','/company-v1'],['alphaos','company-v2','/company-v2'],['alphaos','company-v3','/company-v3'],
 ['alphaos','contact-v1','/contact-v1'],['alphaos','contact-v2','/contact-v2'],['alphaos','contact-v3','/contact-v3'],
 ['alphaos','integration','/integration'],['alphaos','feature','/feature'],
].filter(([slug,name])=>!arg('--only','')||arg('--only','').split(',').includes(slug+'-'+name));
const widths=arg('--widths','1440,390').split(',').map(Number);
if(widths.some(w=>![1440,1024,768,390,320].includes(w)))throw Error('Unsupported width.');
const report={base,phase,started:new Date().toISOString(),views:[],errors:[],limits:[
 'Original exported HTML/CSS/compiled modules in the private source adapter; not editable donor TSX.',
 'Chromium viewport/touch emulation only; no physical-device, other-browser, full original-site or accessibility certification.',
 'Actual ordinary scrolling and original source motion. No CSS visibility/opacity, image-loading, animation-endpoint or GPU-disabling overrides.',
 'Missing resources and blocked remote services are recorded rather than fabricated or allowed globally.',
 'No external forms, accounts, services, telemetry or financial operation is invoked.',
]};
for(const width of widths)for(const[slug,name,route]of selected){
 const key=slug+'-'+name+'-'+width,view={slug,name,route,width,key,url:base+'/__five-source/'+slug+route,errors:[]};
 const browser=await chromium.launch();
 try{
  const context=await browser.newContext({viewport:{width,height:width===390?844:1000},deviceScaleFactor:1,reducedMotion:'no-preference',...(width<=390?{isMobile:true,hasTouch:true}:{})});
  await context.route('**/*',r=>{const q=r.request(),u=new URL(q.url());if(!['GET','HEAD'].includes(q.method())||u.origin!==base&&!['blob:','data:','about:'].includes(u.protocol)){view.errors.push({type:'blocked-transport',url:q.url(),method:q.method()});return r.abort('blockedbyclient')}return r.continue()});
  const page=await context.newPage();page.setDefaultTimeout(15000);
  page.on('pageerror',e=>view.errors.push({type:'pageerror',error:e.message}));
  page.on('console',m=>{if(m.type()==='error')view.errors.push({type:'console',error:m.text(),location:m.location()})});
  page.on('response',r=>{if(r.status()>=400)view.errors.push({type:'resource',status:r.status(),url:r.url()})});
  page.on('requestfailed',r=>view.errors.push({type:'requestfailed',url:r.url(),error:r.failure()?.errorText}));
  const response=await page.goto(view.url,{waitUntil:'domcontentloaded'});view.status=response?.status();
  await page.locator('h1').first().waitFor({state:'attached'});
  await page.evaluate(()=>Promise.race([document.fonts.ready,new Promise(resolve=>setTimeout(resolve,10000))]));
  await page.waitForTimeout(1400);
  await page.evaluate(()=>scrollTo({top:0,behavior:'instant'}));
  view.opening=out+'/'+key+'-opening.png';await page.screenshot({path:view.opening});
  // Natural lazy-media and scroll-reveal activation, without changing source styles.
  for(let y=0;y<Math.min(50000,await page.evaluate(()=>document.documentElement.scrollHeight));y+=650){await page.evaluate(y=>scrollTo({top:y,behavior:'instant'}),y);await page.waitForTimeout(110)}
  await page.waitForTimeout(500);await page.evaluate(()=>scrollTo({top:0,behavior:'instant'}));await page.waitForTimeout(200);
  view.fullpage=out+'/'+key+'-full.png';await page.screenshot({path:view.fullpage,fullPage:true});
  Object.assign(view,await page.evaluate(()=>({title:document.title,heading:[...document.querySelectorAll('h1')].map(e=>({text:e.innerText,visible:e.getClientRects().length>0,opacity:getComputedStyle(e).opacity,font:getComputedStyle(e).fontFamily})),headings:[...document.querySelectorAll('h2,h3')].map(e=>e.innerText).filter(Boolean),width:innerWidth,scrollWidth:document.documentElement.scrollWidth,height:document.documentElement.scrollHeight,bodyTextLength:document.body.innerText.length,images:[...document.images].map(e=>({source:e.currentSrc||e.src,alt:e.getAttribute('alt'),decoded:e.complete&&e.naturalWidth>0,width:e.getBoundingClientRect().width,height:e.getBoundingClientRect().height})),controls:[...document.querySelectorAll('button,[role="tab"],[role="button"],select,input,textarea')].filter(e=>e.getClientRects().length).map(e=>({tag:e.tagName,role:e.getAttribute('role'),text:(e.innerText||e.getAttribute('aria-label')||e.getAttribute('placeholder')||'').slice(0,180),type:e.getAttribute('type'),class:e.className})).slice(0,100)})));
  view.captured=true;
 }catch(e){view.captured=false;view.errors.push({type:'capture',error:String(e)})}
 finally{await browser.close()}
 report.views.push(view);report.errors.push(...view.errors.map(e=>({key,...e})));await writeFile(out+'/report.json',JSON.stringify(report,null,2)+'\n');console.log(JSON.stringify({key,captured:view.captured,status:view.status,errors:view.errors.length,opening:view.opening,fullpage:view.fullpage}));
}
report.finished=new Date().toISOString();report.summary={requested:selected.length*widths.length,captured:report.views.filter(v=>v.captured).length,errors:report.errors.length,overflow:report.views.filter(v=>v.scrollWidth>v.width).map(v=>({key:v.key,scrollWidth:v.scrollWidth,width:v.width}))};
await writeFile(out+'/report.json',JSON.stringify(report,null,2)+'\n');console.log(JSON.stringify(report.summary));
if(report.summary.captured!==report.summary.requested)process.exitCode=1;
