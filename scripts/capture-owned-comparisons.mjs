import{chromium}from'@playwright/test';
import{mkdir,writeFile}from'node:fs/promises';
const arg=(n,f)=>{const i=process.argv.indexOf(n);return i<0?f:process.argv[i+1]},mode=arg('--mode','source'),base=arg('--base','http://127.0.0.1:3221');
if(!['source','before','after'].includes(mode))throw Error('Invalid capture mode');
const out=`artifacts/owned-templates-20261116/${mode}`;await mkdir(out,{recursive:false});
const browser=await chromium.launch(),report={mode,base,views:[],errors:[],limits:['Actual Chromium rendering; source and adapted state/wording intentionally differ.','No CSS visibility, opacity, image-loading or motion endpoint overrides.']};
const sources=[['plainrate','/loan-studio','section.framer-1gqvjba'],['lumiere','/','section.framer-du3eot'],['lumora','/security','.framer-v4907q'],['dreelio','/','.framer-1fyijrh'],['payflux','/','.framer-yyh9cw']];
try{for(const width of[1440,390])for(const [slug,route,selector]of mode==='source'?sources:[['company','/company','[data-owned-company-process]'],['methodology','/methodology','[data-owned-source="lumora-security-pillars"]'],['atlas','/atlas','[data-owned-scenario-control]'],['ai','/products/ai-workforce','.sw-wf-roles'],['platform','/platform','[data-owned-platform-orbit]']]){
 const context=await browser.newContext({viewport:{width,height:width===390?844:1000},deviceScaleFactor:1,reducedMotion:'reduce'});await context.route('**/*',r=>{const q=r.request(),u=new URL(q.url());if(!['GET','HEAD'].includes(q.method())||u.origin!==base&&!['blob:','data:','about:'].includes(u.protocol)){report.errors.push({slug,width,url:q.url(),method:q.method()});return r.abort()}return r.continue()});
 const page=await context.newPage();page.on('pageerror',e=>report.errors.push({slug,width,page:e.message}));page.on('console',m=>{if(m.type()==='error')report.errors.push({slug,width,console:m.text()})});page.on('response',r=>{if(r.status()>=400)report.errors.push({slug,width,status:r.status(),url:r.url()})});
 const url=base+(mode==='source'?'/__owned/'+slug:'')+route;await page.goto(url);await page.locator('h1').first().waitFor();await page.evaluate(()=>document.fonts.ready);
 const target=page.locator(selector).first();if(mode!=='before')await target.waitFor();
 const height=await page.evaluate(()=>document.documentElement.scrollHeight);for(let y=0;y<height;y+=500){await page.evaluate(y=>scrollTo(0,y),y);await page.waitForTimeout(85)}await page.waitForTimeout(550);await page.evaluate(()=>scrollTo(0,0));
 const file=`${out}/${slug}-${width}.png`;
 if(mode==='source'){
  await target.scrollIntoViewIfNeeded();await page.waitForTimeout(900);
  const box=await target.boundingBox();if(box.height>1800){await page.screenshot({path:file});report.views.push({slug,width,file,url,capture:'Actual source viewport; scroll-driven section exceeds a static viewport'})}
  else{await page.evaluate(()=>scrollTo(0,0));await page.screenshot({path:file,fullPage:true,clip:await target.boundingBox()});report.views.push({slug,width,file,url,capture:'Original source component region'})}
 }else{
  await page.screenshot({path:file,fullPage:true});const record={slug,width,file,url};
  if(mode==='after'){const section=`${out}/${slug}-section-${width}.png`;await page.screenshot({path:section,fullPage:true,clip:await target.boundingBox()});record.section=section}report.views.push(record);
 }
 await page.waitForLoadState('networkidle');await context.close();console.log('CAPTURE',mode,slug,width);
}}finally{await browser.close();await writeFile(out+'/report.json',JSON.stringify(report,null,2));console.log(JSON.stringify({views:report.views.length,errors:report.errors.length}));if(report.errors.length)process.exitCode=1}
