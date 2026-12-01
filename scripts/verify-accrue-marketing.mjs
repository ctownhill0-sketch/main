/** Isolated native-port acceptance + controlled original-export comparisons.
 * Does not alter/restart the working website or execute source launchers/SW. */
import {createServer} from 'node:http';
import {readFile,mkdir,writeFile} from 'node:fs/promises';
import {chromium,expect} from '@playwright/test';
import {renderAccrueProcess,renderAccrueAskAtlas,renderAccrueDocumentStory,renderAccrueIndustryStory,accrueQuestionFixtures,accrueMarketingAssets,accrueIndustryIds} from '../lib/accrue-marketing.mjs';
const arg=(name,fallback)=>{const i=process.argv.indexOf(name);return i<0?fallback:process.argv[i+1]};
const phase=arg('--phase','accrue-port-'+Date.now()),sourceBase=arg('--source','http://127.0.0.1:3253');
if(!/^[a-z0-9-]+$/.test(phase))throw Error('Invalid phase');
const out='artifacts/four-template-20261117/'+phase;await mkdir(out,{recursive:false});
const report={phase,checks:[],errors:[],sources:[],limits:['Isolated component rendering is not integrated public-page acceptance.','Published source selectors and generated DOM may differ from editable source; original copies are immutable.','Chromium emulation, not real-device/cross-browser/screen-reader certification.']};
const html=await readFile('site/index.html','utf8'),fonts=html.match(/<style data-framer-font-css[^>]*>([\s\S]*?)<\/style>/)?.[1]?.replaceAll('url(assets/','url(/assets/')||'';
const css=await readFile('runtime/accrue-marketing.css','utf8');
const types={png:'image/png',svg:'image/svg+xml',woff2:'font/woff2',js:'text/javascript',css:'text/css'};
const server=createServer(async(req,res)=>{try{
 if(req.method!=='GET'&&req.method!=='HEAD'){res.writeHead(405).end();return}
 const path=new URL(req.url,'http://localhost').pathname;let file;
 if(path==='/runtime.js')file='runtime/accrue-marketing.js';
 else if(accrueMarketingAssets[path])file=accrueMarketingAssets[path];
 else if(/^\/assets\/fonts\.gstatic\.com\/[a-zA-Z0-9/_.-]+\.woff2$/.test(path))file='site'+path;
 if(file){const data=await readFile(file);res.writeHead(200,{'content-type':types[file.split('.').pop()]||'application/octet-stream'}).end(req.method==='HEAD'?undefined:data);return}
 const content=path==='/process'?renderAccrueProcess():path==='/ask'?renderAccrueAskAtlas():path==='/documents'?renderAccrueDocumentStory({context:'signet'}):path.startsWith('/industry/')?renderAccrueIndustryStory(path.split('/').at(-1)):null;
 if(!content){res.writeHead(404).end('Not found');return}
 res.writeHead(200,{'content-type':'text/html; charset=utf-8','content-security-policy':"default-src 'self'; style-src 'self' 'unsafe-inline'; script-src 'self'; img-src 'self'; font-src 'self'; connect-src 'none'; form-action 'none'; worker-src 'none'"}).end(`<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><style>${fonts}html{color-scheme:dark;background:#0b0b0b}body{margin:0;font-family:'Host Grotesk',sans-serif}.sw-button{display:inline-flex;align-items:center;gap:18px;padding:16px 24px;border:1px solid #666;border-radius:12px;text-decoration:none;font-size:16px}${css}</style><script type="module" src="/runtime.js"></script></head><body><main>${content}</main></body></html>`);
}catch(error){res.writeHead(500).end(String(error))}});
await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve));const base='http://127.0.0.1:'+server.address().port;report.isolatedBase=base;
const browser=await chromium.launch();
async function check(name,fn){try{await fn();report.checks.push({name,passed:true});console.log('PASS',name)}catch(error){report.checks.push({name,passed:false,error:String(error)});console.log('FAIL',name,error.message)}}
try{
 for(const width of [1440,1024,768,390,375]){
  const context=await browser.newContext({viewport:{width,height:width<400?844:1000},reducedMotion:width===375?'reduce':'no-preference',...(width<400?{isMobile:true,hasTouch:true}:{})});
  await context.route('**/*',route=>{const req=route.request();if(new URL(req.url()).origin!==base||req.method()!=='GET'){report.errors.push({width,unexpectedRequest:req.url(),method:req.method()});return route.abort()}return route.continue()});
  const p=await context.newPage();p.on('pageerror',e=>report.errors.push({width,pageerror:e.message}));p.on('console',m=>{if(m.type()==='error')report.errors.push({width,console:m.text()})});p.on('response',r=>{if(r.status()>=400)report.errors.push({width,url:r.url(),status:r.status()})});
  const open=async route=>{await p.goto(base+route);await p.evaluate(()=>document.fonts.ready);expect(await p.evaluate(()=>document.documentElement.scrollWidth)).toBeLessThanOrEqual(width);expect(await p.locator('img').evaluateAll(images=>images.every(i=>i.complete&&i.naturalWidth>0))).toBe(true)};
  await check('Four persistent capability areas, anchors and source assets '+width,async()=>{await open('/process');await expect(p.locator('[data-accrue-stage]')).toHaveCount(4);for(const a of await p.locator('.framer-a9g80o a').all()){const id=(await a.getAttribute('href')).slice(1);await a.click();await expect(p.locator('#'+id)).toBeInViewport();await expect(a).toHaveAttribute('aria-current','step')}await p.evaluate(()=>scrollTo(0,0));await expect(p.locator('.framer-a9g80o a').first()).toHaveAttribute('aria-current','step');await p.screenshot({path:out+'/capabilities-'+width+'.png',fullPage:true})});
  await check('Five exact Ask explanations, basis, keyboard, rapid selection, reset '+width,async()=>{await open('/ask');for(const fixture of accrueQuestionFixtures){const b=p.locator(`[data-accrue-question="${fixture.id}"]`);await b.focus();await p.keyboard.press('Enter');await expect(p.locator('[data-accrue-answer-title]')).toHaveText(fixture.answer);await expect(b).toHaveAttribute('aria-pressed','true');await p.locator('[data-accrue-basis] summary').click();await expect(p.locator('[data-accrue-limit-text]')).toHaveText(fixture.limitation)}await p.locator('[data-accrue-question]').first().click();await p.locator('[data-accrue-question]').last().click();await expect(p.locator('[data-accrue-answer-title]')).toHaveText('21.62%');await p.screenshot({path:out+'/ask-'+width+'.png',fullPage:true});await p.locator('[data-accrue-reset]').click();await expect(p.locator('[data-accrue-question][aria-pressed=true]')).toHaveCount(0);await expect(p.locator('[data-accrue-status]')).toHaveText('Illustration reset');if(width===375)expect(await p.evaluate(()=>document.getAnimations().length)).toBe(0)});
  if(width!==375)await check('Cancellation suppresses pending explanation '+width,async()=>{await p.locator('[data-accrue-question]').first().click();await p.locator('[data-accrue-cancel]').click();await expect(p.locator('[data-accrue-status]')).toHaveText('Preparation cancelled');await p.waitForTimeout(500);await expect(p.locator('[data-accrue-answer-title]')).toHaveText('A question with a clear boundary.')});
  await check('Document format composition contains no source counts '+width,async()=>{await open('/documents');for(const label of ['PDF','XLSX','DOCX','CSV'])await expect(p.locator('.framer-1ck9rc')).toContainText(label);await expect(p.locator('.framer-1ck9rc')).not.toContainText(/412|308|266|154/);await p.screenshot({path:out+'/documents-'+width+'.png',fullPage:true})});
  if([1440,1024,390].includes(width))for(const id of accrueIndustryIds)await check('Source industry composition '+id+' '+width,async()=>{await open('/industry/'+id);await expect(p.locator('[data-accrue-industry]')).toContainText('Atlas is in development');await expect(p.locator('.accrue-industry-question')).toBeVisible();await p.screenshot({path:out+'/industry-'+id+'-'+width+'.png',fullPage:true})});
  await context.close();
 }
 for(const width of[1440,390]){
  const c=await browser.newContext({viewport:{width,height:1000},reducedMotion:'reduce'}),p=await c.newPage();const errors=[];p.on('response',r=>{if(r.status()>=400)errors.push({url:r.url(),status:r.status()})});p.on('pageerror',e=>errors.push(e.message));p.on('console',m=>{if(m.type()==='error')errors.push(m.text())});
  for(const[route,selector,label]of [['/','.framer-13tn0kf','capabilities'],['/','.framer-nQxqX:visible','ask'],['/solutions','.framer-mLsPS:visible','documents'],['/solutions','.framer-1m23ur8','industry-mergers'],['/solutions','.framer-1jsn1ca','industry-insurance']]){
   try{await p.goto(sourceBase+'/__four-source/accrue'+route);await p.evaluate(()=>document.fonts.ready);const locator=p.locator(selector).first();await locator.waitFor({state:'visible',timeout:15000});await locator.scrollIntoViewIfNeeded();await p.waitForTimeout(250);const file=out+'/original-'+label+'-'+width+'.png';await locator.screenshot({path:file,animations:'disabled'});report.sources.push({width,route,selector,file,captured:true})}catch(error){report.sources.push({width,route,selector,captured:false,error:String(error)})}
  }
  report.sources.push({width,runtimeErrors:errors});await c.close();
 }
}finally{await browser.close();await new Promise(resolve=>server.close(resolve));report.passed=report.checks.filter(x=>x.passed).length;report.failed=report.checks.length-report.passed;await writeFile(out+'/report.json',JSON.stringify(report,null,2));console.log(JSON.stringify({passed:report.passed,failed:report.failed,errors:report.errors.length,sourceCaptures:report.sources.filter(s=>s.captured).length}));if(report.failed||report.errors.length)process.exitCode=1}
