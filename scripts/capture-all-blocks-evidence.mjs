/** Matching original section captures and final wording/footer retakes. */
import {chromium} from '@playwright/test';
import {mkdir,writeFile} from 'node:fs/promises';
const out='artifacts/all-blocks/section-comparison-final';
await mkdir(out,{recursive:false});
const report={started:new Date().toISOString(),screenshots:[],errors:[],limitations:['Real Chromium captures, natural full-page lazy/appearance scrolling, no style or opacity overrides.','Copy and authorized raster wording/portrait/credential substitutions differ intentionally.']};
const browser=await chromium.launch();
const blocks={integrations:'#integrations',benefits:'#benefits',about:'#about',reviews:'#reviews',pricing:'#pricing',compliance:'#compliance',faq:'#faq',closing:'.framer-mr7o1o'};
for(const width of [1440,1024,768,390,320])for(const mode of ['source','stoneward']){
 const context=await browser.newContext({viewport:{width,height:width<=390?844:900},deviceScaleFactor:1,reducedMotion:'no-preference'});
 const page=await context.newPage(),base=mode==='source'?'http://127.0.0.1:3211':'http://127.0.0.1:3000';
 await context.route('**/*',r=>{const q=r.request(),u=new URL(q.url());if(!['GET','HEAD'].includes(q.method())||u.origin!==base&&!['data:','blob:','about:'].includes(u.protocol)){report.errors.push({width,mode,url:q.url(),method:q.method()});return r.abort()}return r.continue()});
 page.on('pageerror',e=>report.errors.push({width,mode,error:e.message}));
 page.on('console',m=>{if(m.type()==='error')report.errors.push({width,mode,console:m.text()})});
 await page.goto(base);await page.locator('h1').waitFor();await page.evaluate(()=>document.fonts.ready);
 // Trigger the original once-only entrances through real viewport scrolling.
 for(let y=0;y<await page.evaluate(()=>document.documentElement.scrollHeight);y+=650){await page.evaluate(y=>scrollTo({top:y,behavior:'instant'}),y);await page.waitForTimeout(65)}
 await page.waitForTimeout(1000);
 const selectors=mode==='source'?Object.entries(blocks):[['closing','[data-asset-restoration="closing"]']];
 selectors.push(['footer','footer:visible']);
 for(const [block,selector] of selectors){
  const target=page.locator(selector);await target.scrollIntoViewIfNeeded();await page.waitForTimeout(700);
  await page.evaluate(()=>scrollTo({top:0,behavior:'instant'}));await page.waitForTimeout(100);
  const clip=await target.boundingBox();if(!clip?.height)throw Error(`No geometry: ${mode}/${block}/${width}`);
  const file=`${out}/${mode}-${block}-${width}.png`;await page.screenshot({path:file,fullPage:true,clip});report.screenshots.push({mode,block,width,file});
 }
 await context.close();await writeFile(out+'/report.json',JSON.stringify(report,null,2)+'\n');console.log('CAPTURED',mode,width);
}
await browser.close();report.finished=new Date().toISOString();await writeFile(out+'/report.json',JSON.stringify(report,null,2)+'\n');console.log(JSON.stringify({screenshots:report.screenshots.length,errors:report.errors.length}));if(report.errors.length)process.exitCode=1;
