/** Verify actual served source scenes. Never injects markup, styles or modules. */
import {chromium,expect} from '@playwright/test';
import {mkdir,writeFile} from 'node:fs/promises';
import path from 'node:path';
import {flagshipAnalystRoles} from '../lib/flagship-source-scenes.mjs';

const argument=(key,fallback)=>{const at=process.argv.indexOf(key);return at<0?fallback:process.argv[at+1]};
const base=new URL(argument('--base','http://127.0.0.1:3218')).origin;
if(!['127.0.0.1','localhost'].includes(new URL(base).hostname))throw Error('Use an existing loopback preview.');
const out=argument('--out','artifacts/flagship-source-scenes/integrated-final');
if(!path.resolve(out).startsWith(path.resolve('artifacts/flagship-source-scenes')+path.sep))throw Error('Evidence output must remain in the flagship artifact directory.');
await mkdir(out,{recursive:false});
const report={started:new Date().toISOString(),base,scope:'Actual server-rendered integrated routes and their delivered CSS/module. No markup/style/module injection or source endpoint overrides.',checks:[],behaviorChecks:[],aliasChecks:[],geometry:[],motion:[],views:[],screenshots:[],pageErrors:[],consoleErrors:[],resourceFailures:[],failedRequests:[],externalRequests:[],mutationRequests:[],limitations:['Chromium emulated viewports, not physical devices or Safari/Firefox/native screen readers.','The145main state checks use reduced motion; separate actual normal-motion/interrupt/reduced-motion groups are recorded.','Native financial/workflow preservation is presence-checked here; their full operational interactions belong to the existing ecosystem suite.']};
const browser=await chromium.launch();

async function open(width,route,id,motion='reduce'){
 const context=await browser.newContext({viewport:{width,height:width<=390?844:1000},deviceScaleFactor:1,reducedMotion:motion,...(width<=390?{isMobile:true,hasTouch:true}:{})});
 const page=await context.newPage();
 page.on('pageerror',error=>report.pageErrors.push({width,route,error:error.message}));
 page.on('console',message=>{if(message.type()==='error')report.consoleErrors.push({width,route,error:message.text()})});
 page.on('response',response=>{if(response.status()>=400)report.resourceFailures.push({width,route,url:response.url(),status:response.status()})});
 page.on('requestfailed',request=>report.failedRequests.push({width,route,url:request.url(),error:request.failure()?.errorText}));
 const resources=new Set();page.on('response',response=>{if(response.ok())resources.add(new URL(response.url()).pathname)});
 await context.route('**/*',routeRequest=>{
  const request=routeRequest.request(),url=new URL(request.url());
  if(!['GET','HEAD'].includes(request.method())){report.mutationRequests.push({width,route,url:request.url(),method:request.method()});return routeRequest.abort()}
  if(url.origin!==base&&!['blob:','data:','about:'].includes(url.protocol)){report.externalRequests.push({width,route,url:request.url()});return routeRequest.abort()}
  return routeRequest.continue();
 });
 const response=await page.goto(base+route);expect(response.status()).toBe(200);await page.locator('h1').waitFor();await page.evaluate(()=>document.fonts.ready);
 const root=page.locator(`[data-flagship-scene="${id}"]`);await expect(root).toHaveCount(1);await root.scrollIntoViewIfNeeded();
 await expect.poll(()=>resources.has('/runtime/flagship-source-scenes.css')&&resources.has('/runtime/flagship-source-scenes.js')).toBe(true);
 return{context,page,root,resources};
}
async function capture(page,root,file){
 await root.scrollIntoViewIfNeeded();await page.waitForTimeout(120);
 await page.evaluate(()=>scrollTo({top:0,behavior:'instant'}));await page.waitForTimeout(80);
 const clip=await root.boundingBox();expect(clip?.height).toBeGreaterThan(0);
 await page.screenshot({path:file,fullPage:true,clip});report.screenshots.push(file);
}
async function geometryCheck(root,width){
 if(width<=540)return;
 const measurements=await root.locator('[data-fs-mode-panel="evidence"]').evaluate(panel=>{
  const map=panel.querySelector('.fs-workflow-map'),svg=map.querySelector('svg.fs-workflow-lines'),matrix=svg.getScreenCTM();
  return[...svg.querySelectorAll('path')].map(edge=>{
   const from=map.querySelector(`[data-fs-node="${edge.dataset.fsEdgeFrom}"]`).getBoundingClientRect(),to=map.querySelector(`[data-fs-node="${edge.dataset.fsEdgeTo}"]`).getBoundingClientRect(),start=edge.getPointAtLength(0),end=edge.getPointAtLength(edge.getTotalLength()),a=new DOMPoint(start.x,start.y).matrixTransform(matrix),z=new DOMPoint(end.x,end.y).matrixTransform(matrix);
   return{from:edge.dataset.fsEdgeFrom,to:edge.dataset.fsEdgeTo,startGap:Math.hypot(a.x-(from.x+from.width/2),a.y-from.bottom),endGap:Math.hypot(z.x-(to.x+to.width/2),z.y-to.top)};
  });
 });
 for(const edge of measurements){expect(edge.startGap).toBeLessThan(1.2);expect(edge.endGap).toBeLessThan(1.2)}
 report.geometry.push({width,measurements});
}

try{
 for(const width of[1440,1024,768,390,320])for(const id of['atlas','ai-workforce']){
  const route=id==='atlas'?'/atlas':'/products/ai-workforce',{context,page,root,resources}=await open(width,route,id);
  if(id==='atlas'){
   await expect(page.locator('#atlas-workshop')).toHaveCount(1);await expect(page.locator('[data-sw-atlas]')).toHaveCount(1);
   for(const mode of['evidence','scenario']){
    await root.locator(`[data-fs-mode="${mode}"]`).click();const panel=root.locator(`[data-fs-mode-panel="${mode}"]`);await expect(panel).toBeVisible();
    for(let node=0;node<7;node++){
     await panel.locator(`[data-fs-node="${node}"]`).click();await expect(panel.locator(`[data-fs-node="${node}"]`)).toHaveAttribute('aria-pressed','true');await expect(panel.locator(`[data-fs-node-detail="${node}"]`)).toBeVisible();await expect(panel.locator('[data-fs-node-detail]:visible')).toHaveCount(1);
     report.checks.push({width,route,mode,node,passed:true});
    }
    if([1440,390].includes(width))await capture(page,root,`${out}/atlas-${mode}-${width}.png`);
   }
   await root.locator('[data-fs-reset]').click();await expect(root.locator('[data-fs-mode="evidence"]')).toHaveAttribute('aria-selected','true');await expect(root.locator('[data-fs-mode-panel="evidence"] [data-fs-node="0"]')).toHaveAttribute('aria-pressed','true');
   await root.locator('[data-fs-mode="evidence"]').focus();await page.keyboard.press('End');await expect(root.locator('[data-fs-mode="scenario"]')).toBeFocused();await page.keyboard.press('Home');await expect(root.locator('[data-fs-mode="evidence"]')).toBeFocused();
   await geometryCheck(root,width);report.behaviorChecks.push({width,route,reset:true,keyboard:true,preservedWorkshopAndAggregateInstrument:true});
  }else{
   for(const role of flagshipAnalystRoles){
    await root.locator(`[data-fs-role="${role.id}"]`).click();const panel=root.locator(`[data-fs-role-panel="${role.id}"]`);await expect(panel).toBeVisible();await expect(panel.locator('h3')).toHaveText(role.name);
    for(let source=0;source<3;source++){await panel.locator(`[data-fs-source="${source}"]`).click();await expect(panel.locator(`[data-fs-source-detail="${source}"]`)).toBeVisible();await expect(panel.locator('[data-fs-source-detail]:visible')).toHaveCount(1);report.checks.push({width,route,role:role.id,source,passed:true})}
    if([1440,390].includes(width))await capture(page,root,`${out}/ai-${role.id}-${width}.png`);
   }
   await root.locator('[data-fs-role="operations"]').focus();await page.keyboard.press('Home');await expect(root.locator('[data-fs-role="credit"]')).toBeFocused();await page.keyboard.press('ArrowRight');await expect(root.locator('[data-fs-role="risk"]')).toBeFocused();
   await expect(page.locator('#ai-workforce-demo')).toHaveCount(1);await expect(root.locator('.fs-workflow-link:visible')).toHaveAttribute('href','#ai-workforce-demo');
   report.behaviorChecks.push({width,route,keyboard:true,realWorkflowDestination:true,preservedScriptedWorkflow:true});
  }
  const file=`${out}/${id}-${width}.png`;await capture(page,root,file);
  expect(await page.evaluate(()=>document.documentElement.scrollWidth)).toBeLessThanOrEqual(width);expect(await context.cookies()).toEqual([]);
  report.views.push({width,route,file,overflow:false,actualCSSAndModuleDelivered:true,resources:[...resources].filter(url=>url.includes('flagship-source-scenes'))});await context.close();console.log('PASS',route,width);
 }
 for(const width of[1440,390]){
  const route='/products/ai-analysts',{context,page,root}=await open(width,route,'ai-workforce');
  await root.locator('[data-fs-role="research"]').click();await expect(root.locator('[data-fs-role-panel="research"]')).toBeVisible();await root.locator('[data-fs-role-panel="research"] [data-fs-source="1"]').click();await expect(root.locator('[data-fs-role-panel="research"] [data-fs-source-detail="1"]')).toBeVisible();
  expect(await page.evaluate(()=>document.documentElement.scrollWidth)).toBeLessThanOrEqual(width);await capture(page,root,`${out}/ai-analysts-alias-${width}.png`);report.aliasChecks.push({width,route,researchAndSourceSelection:true});await context.close();console.log('PASS alias',width);
 }
 for(const id of['atlas','ai-workforce']){
  const route=id==='atlas'?'/atlas':'/products/ai-workforce',{context,page,root}=await open(1440,route,id,'no-preference');
  if(id==='atlas'){
   await root.locator('[data-fs-mode="scenario"]').click();await root.locator('[data-fs-mode-panel="scenario"] [data-fs-node="5"]').click();await root.locator('[data-fs-mode-panel="scenario"] [data-fs-node="6"]').click();await expect(root.locator('[data-fs-mode-panel="scenario"] [data-fs-node-detail="6"]')).toBeVisible();
   await page.emulateMedia({reducedMotion:'reduce'});await expect(root.locator('[data-fs-mode-panel="scenario"] [data-fs-node-detail="6"]')).toHaveCSS('animation-name','none');
  }else{
   await root.evaluate(element=>element.querySelectorAll('[data-fs-role]').forEach(button=>button.click()));await expect(root.locator('[data-fs-role-panel]:visible')).toHaveCount(1);await expect(root.locator('[data-fs-role-panel="operations"]')).toBeVisible();
   await page.emulateMedia({reducedMotion:'reduce'});await expect(root.locator('[data-fs-role-panel="operations"]')).toHaveCSS('animation-name','none');
  }
  report.motion.push({route,rapidSelection:true,reducedMotionCancellation:true});await context.close();console.log('PASS normal/reduced motion',route);
 }
}catch(error){report.fatal=String(error);process.exitCode=1}finally{
 await browser.close();report.finished=new Date().toISOString();report.passed=report.checks.filter(check=>check.passed).length;
 await writeFile(out+'/report.json',JSON.stringify(report,null,2)+'\n');
 const errors=['pageErrors','consoleErrors','resourceFailures','failedRequests','externalRequests','mutationRequests'].reduce((total,key)=>total+report[key].length,0);
 console.log(JSON.stringify({out,passed:report.passed,expectedStateChecks:145,mainViews:report.views.length,behaviorGroups:report.behaviorChecks.length,aliasViews:report.aliasChecks.length,geometryViews:report.geometry.length,motionGroups:report.motion.length,screenshots:report.screenshots.length,errors,fatal:report.fatal||null}));
 if(errors||report.fatal||report.passed!==145||report.views.length!==10)process.exitCode=1;
}
