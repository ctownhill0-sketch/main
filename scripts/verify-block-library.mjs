/** Browser evidence for the local-only compiled block library.
 * node scripts/verify-block-library.mjs --base-url http://127.0.0.1:3000
 * Optional: --ids comma,separated --widths 1440,390 --phase unique-name
 * No passing claim is inferred from a successful HTTP response. */
import {chromium} from '@playwright/test';
import {mkdir,writeFile} from 'node:fs/promises';
import path from 'node:path';
import {getSupplementalBlocks,supplementalSourceURL} from '../lib/supplemental-library.mjs';
const args=process.argv.slice(2),arg=(k,fallback)=>{const i=args.indexOf('--'+k);return i<0?fallback:args[i+1]};
const base=arg('base-url','http://127.0.0.1:3000'),phase=arg('phase','block-library-'+new Date().toISOString().replace(/[:.]/g,'-'));
if(!/^[a-zA-Z0-9_-]+$/.test(phase))throw Error('Use a unique alphanumeric phase name');
const ids=arg('ids','').split(',').filter(Boolean),widths=arg('widths','1440,390').split(',').map(Number),limit=Number(arg('limit','0'));
let blocks=getSupplementalBlocks().filter(b=>!ids.length||ids.includes(b.id));if(limit)blocks=blocks.slice(0,limit);
const out=path.resolve('artifacts/asset-integrity',phase);await mkdir(out,{recursive:false});
const browser=await chromium.launch({headless:true});
const report={startedAt:new Date().toISOString(),base,phase,blocks:blocks.length,widths,checks:[],errors:[],limits:['Chromium emulation only. Captures are original generated component runtime and scoped CSS adaptations; no pixel-perfect claim.','Missing captured CMS binary chunks remain missing. A blank block is a failing/blocked item, not successful integration.','Network mutations and offsite activity are observed and blocked during this local verification.']};
try{
 const gallery=await browser.newPage({viewport:{width:1440,height:1000}});await gallery.goto(base+'/__design-lab',{waitUntil:'domcontentloaded'});await gallery.locator('[data-library-pick]').first().waitFor();const count=await gallery.locator('[data-library-pick]').count();report.checks.push({type:'index',count,expected:getSupplementalBlocks().length,pass:count===getSupplementalBlocks().length});await gallery.screenshot({path:path.join(out,'gallery-desktop.png'),fullPage:true});await gallery.close();
 // Four workers keep source runtimes isolated without mounting hundreds at once.
 const queue=blocks.flatMap(b=>widths.flatMap(width=>[false,true].map(adapted=>({b,width,adapted}))));
 async function worker(){while(queue.length){const item=queue.shift(),{b,width,adapted}=item,mode=adapted?'adapted':'source';const context=await browser.newContext({viewport:{width,height:900},reducedMotion:'reduce'}),page=await context.newPage(),errors=[],responses=[],requests=[];
  page.on('pageerror',e=>errors.push(e.message));page.on('console',m=>{if(m.type()==='error')errors.push(m.text())});page.on('response',r=>{if(r.status()>=400)responses.push({url:r.url(),status:r.status()})});
  await context.route('**/*',route=>{const r=route.request(),u=new URL(r.url());if(u.origin!==new URL(base).origin&&!['data:','blob:'].includes(u.protocol)){requests.push({url:r.url(),reason:'external'});return route.abort()}if(!['GET','HEAD'].includes(r.method())){requests.push({url:r.url(),reason:r.method()});return route.abort()}return route.continue()});
  const check={id:b.id,source:b.source,label:b.label,level:b.level,width,mode,url:supplementalSourceURL(b,{adapted}),errors,responses,requests,pass:false};
  try{const response=await page.goto(base+check.url,{waitUntil:'domcontentloaded',timeout:30000});check.status=response.status();await page.waitForFunction(()=>['true','missing','empty'].includes(document.body.dataset.blockMounted),{timeout:18000});await page.waitForTimeout(400);check.metrics=await page.evaluate(selector=>{const target=selector?document.querySelector('#main '+selector):document.querySelector('#main > *'),r=target?.getBoundingClientRect();return {mounted:document.body.dataset.blockMounted,mainElements:document.querySelector('#main')?.querySelectorAll('*').length||0,text:document.querySelector('#main')?.innerText?.trim().slice(0,220)||'',target:target?{width:r.width,height:r.height,opacity:getComputedStyle(target).opacity}:null,width:innerWidth,scrollWidth:document.documentElement.scrollWidth,fonts:[...document.querySelectorAll('#main p,#main h1,#main h2')].slice(0,4).map(e=>getComputedStyle(e).fontFamily)}},b.selector);check.pass=check.status<400&&check.metrics.mounted==='true'&&check.metrics.target?.width>0&&check.metrics.target?.height>0&&!errors.length&&!requests.length&&!responses.length;check.screenshot=`${b.id}-${mode}-${width}.png`;await page.screenshot({path:path.join(out,check.screenshot),fullPage:true,timeout:15000});
  }catch(e){check.failure=e.message}
  report.checks.push(check);process.stdout.write(`${check.pass?'PASS':'FAIL'} ${b.id} ${mode} ${width}${check.failure?' '+check.failure.split('\n')[0]:''}\n`);await context.close();await writeFile(path.join(out,'report.json'),JSON.stringify(report,null,2));
 }}
 await Promise.all([worker(),worker(),worker(),worker()]);
}catch(e){report.errors.push(e.stack||String(e))}finally{await browser.close();report.finishedAt=new Date().toISOString();report.passed=report.checks.filter(c=>c.pass).length;report.failed=report.checks.filter(c=>!c.pass).length;await writeFile(path.join(out,'report.json'),JSON.stringify(report,null,2));console.log(JSON.stringify({out,passed:report.passed,failed:report.failed,errors:report.errors},null,2));if(report.failed||report.errors.length)process.exitCode=1}
