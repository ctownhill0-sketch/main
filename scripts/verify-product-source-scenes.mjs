/** Actual served-route checks. Does not construct, inject or proxy page HTML/assets. */
import {chromium,expect} from '@playwright/test';
import {mkdir,writeFile} from 'node:fs/promises';
import path from 'node:path';
const argument=(name,fallback)=>{const index=process.argv.indexOf(name);return index<0?fallback:process.argv[index+1]};
const base=new URL(argument('--base','http://127.0.0.1:3000')).origin;
const output=argument('--out','artifacts/complete-site-product-sources/integrated-final');
if(!output.startsWith('artifacts/')||output.includes('..'))throw Error('Evidence must use a new artifacts/ directory.');
await mkdir(output,{recursive:false});
const products=['meridian','aegis','strata','signet','relay','nexus'],widths=[1440,1024,768,390,320];
const report={started:new Date().toISOString(),base,scope:'Actual integrated public routes and server-delivered source scene HTML/CSS/JS. No renderer/asset injection.',checks:[],views:[],errors:[],limitations:['Chromium viewport emulation, not physical devices/Safari/Firefox/native screen readers.','Focused source lenses/geometry/keyboard/reset plus existing native-workshop presence. This does not replace the separate complete native workflow suites.']};
const browser=await chromium.launch();
let active='';
try{
for(const product of products)for(const width of widths){
 active=product+' '+width;
 const context=await browser.newContext({viewport:{width,height:width<=390?844:1000},deviceScaleFactor:1,reducedMotion:width===320?'reduce':'no-preference',...(width<=390?{hasTouch:true,isMobile:true}:{})});
 const page=await context.newPage();page.setDefaultTimeout(12000);
 await context.route('**/*',route=>{const request=route.request(),url=new URL(request.url());if(!['GET','HEAD'].includes(request.method())||url.origin!==base&&!['data:','blob:','about:'].includes(url.protocol)){report.errors.push({view:active,type:'unexpected-request',url:request.url(),method:request.method()});return route.abort()}return route.continue()});
 page.on('pageerror',error=>report.errors.push({view:active,type:'page',error:error.message}));
 page.on('console',message=>{if(message.type()==='error')report.errors.push({view:active,type:'console',error:message.text()})});
 page.on('response',response=>{if(response.status()>=400)report.errors.push({view:active,type:'resource',status:response.status(),url:response.url()})});
 const route='/products/'+product,response=await page.goto(base+route);expect(response.status()).toBe(200);
 await page.locator('h1').waitFor();await page.evaluate(()=>document.fonts.ready);
 const native=page.locator(['signet','relay'].includes(product)?'#'+product+'-demo':'[data-product-experience="'+product+'"]');
 await expect(native).toHaveCount(1);await expect(native).toBeVisible();expect(await native.locator('button').count()).toBeGreaterThan(0);
 const root=page.locator('[data-product-source-scene="'+product+'"]'),geometry=root.locator('[data-hairline]'),tabs=root.locator('[data-ps-choice]');
 await expect(root).toHaveCount(1);await expect(tabs).toHaveCount(4);await geometry.waitFor();
 await expect(geometry.locator('svg')).toHaveCount(1);await expect(geometry.locator('svg path').first()).toBeAttached();
 await expect(page.locator('link[href="/runtime/product-source-scenes.css"]')).toHaveCount(1);
 await expect(page.locator('script[src="/runtime/product-source-scenes.js"]')).toHaveCount(1);
 await expect(root.locator('.ps-bottom')).toContainText('on this page');
 const selectedTitles=[];
 for(let lens=0;lens<4;lens++){
  const tab=tabs.nth(lens);await tab.click();await expect(tab).toHaveAttribute('aria-selected','true');
  await expect(root.locator('[role="tab"][aria-selected=true]')).toHaveCount(1);
  await expect(root.locator('[data-ps-panel]')).toHaveAttribute('aria-labelledby',await tab.getAttribute('id'));
  await expect(root.locator('[data-ps-panel] h3')).toHaveText(await tab.getAttribute('data-ps-title'));
  await expect(root.locator('[data-ps-panel] [data-ps-body]')).toHaveText(await tab.getAttribute('data-ps-body'));
  await expect(root.locator('[data-ps-panel] [data-ps-limit]')).toHaveText(await tab.getAttribute('data-ps-limit'));
  selectedTitles.push(await root.locator('[data-ps-panel] h3').innerText());
  report.checks.push({route,width,lens,passed:true,title:selectedTitles.at(-1)});
 }
 expect(new Set(selectedTitles).size).toBe(4);
 await tabs.last().focus();await page.keyboard.press('Home');await expect(tabs.first()).toBeFocused();await expect(tabs.first()).toHaveAttribute('aria-selected','true');
 await page.keyboard.press('ArrowRight');await expect(tabs.nth(1)).toBeFocused();await expect(tabs.nth(1)).toHaveAttribute('aria-selected','true');
 await page.keyboard.press('End');await expect(tabs.last()).toBeFocused();await expect(tabs.last()).toHaveAttribute('aria-selected','true');
 await root.locator('[data-ps-reset]').click();await expect(tabs.first()).toHaveAttribute('aria-selected','true');await expect(geometry.locator('svg')).toHaveCount(1);
 const before=await geometry.locator('svg').innerHTML();await root.locator('[data-ps-illustration]').click();
 await expect.poll(()=>geometry.locator('svg').innerHTML()).not.toBe(before);
 await expect(root.locator('[data-ps-live]')).toContainText('illustration explored');
 await root.locator('[data-ps-reset]').click();await expect(geometry.locator('svg')).toHaveCount(1);await expect(tabs.first()).toHaveAttribute('aria-selected','true');
 expect(await page.evaluate(()=>document.documentElement.scrollWidth)).toBeLessThanOrEqual(width);
 await root.scrollIntoViewIfNeeded();await page.waitForTimeout(350);await page.evaluate(()=>scrollTo({top:0,behavior:'instant'}));await page.waitForTimeout(70);
 const clip=await root.boundingBox(),file=path.join(output,product+'-'+width+'-source-scene.png');
 await page.screenshot({path:file,fullPage:true,clip});
 report.views.push({route,width,status:response.status(),nativeWorkshopPresent:true,nativeControls:await native.locator('button').count(),sourceSceneFromServer:true,sourceAssetsFromServer:true,lenses:4,keyboardHomeEndArrow:true,reset:true,oneSVGAfterReset:true,actualOriginalGeometryChanged:true,overflow:false,reducedMotion:width===320,file});
 console.log('PASS',route,width);await context.close();
 await writeFile(path.join(output,'report.json'),JSON.stringify(report,null,2)+'\n');
}
}catch(error){report.fatal={view:active,error:String(error)};process.exitCode=1}finally{
 await browser.close();report.finished=new Date().toISOString();report.passed=report.checks.filter(check=>check.passed).length;report.expectedLensChecks=120;report.expectedViews=30;
 report.success=report.passed===120&&report.views.length===30&&!report.fatal&&!report.errors.length;
 await writeFile(path.join(output,'report.json'),JSON.stringify(report,null,2)+'\n');
 console.log(JSON.stringify({output,views:report.views.length,passedLensChecks:report.passed,errors:report.errors.length,fatal:report.fatal,success:report.success}));if(!report.success)process.exitCode=1;
}
