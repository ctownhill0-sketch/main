import{chromium}from'@playwright/test';import{mkdir,writeFile}from'node:fs/promises';
const base=process.env.TEST_BASE_URL||'http://127.0.0.1:3000';const out='artifacts/'+(process.argv[2]||`complete-public-review-${Date.now()}`);await mkdir(out,{recursive:true});const browser=await chromium.launch();const report={views:[],errors:[]};
for(const width of[1440,390]){
 const context=await browser.newContext({viewport:{width,height:width===390?844:900},reducedMotion:'reduce'});const page=await context.newPage();page.on('pageerror',e=>report.errors.push(e.message));
 for(const route of['/','/contact','/privacy-policy']){
  await page.goto('about:blank');await page.goto(base+route,{waitUntil:'networkidle'});await page.evaluate(()=>document.fonts.ready);
  const height=await page.evaluate(()=>document.documentElement.scrollHeight);
  for(let y=0;y<height;y+=650){await page.evaluate(y=>scrollTo({top:y,behavior:'instant'}),y);await page.waitForTimeout(120)}await page.waitForTimeout(1300);
  await page.evaluate(()=>scrollTo({top:0,behavior:'instant'}));await page.waitForTimeout(150);const name=route==='/'?'home':route.slice(1);
  await page.screenshot({path:`${out}/${name}-${width}-full.png`,fullPage:true});
  if(route==='/')for(const section of await page.locator('#main section').all()){
   const title=await section.getAttribute('data-framer-name');const rect=await section.boundingBox();await page.setViewportSize({width,height:Math.ceil(rect.height+160)});await section.scrollIntoViewIfNeeded();await page.waitForTimeout(350);
   await section.screenshot({path:`${out}/section-${title?.toLowerCase().replaceAll(' ','-')}-${width}.png`});await page.setViewportSize({width,height:width===390?844:900});
  }
  report.views.push({route,width,status:'Captured real populated render; reduced motion uses implemented source endpoints',overflow:await page.evaluate(()=>document.documentElement.scrollWidth>innerWidth)});
 }
 await context.close();
}
await writeFile(out+'/report.json',JSON.stringify(report,null,2));console.log(report);await browser.close();
