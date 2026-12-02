import test from './helpers/test-with-references.mjs';
import assert from 'node:assert/strict';
import http from 'node:http';
import {readFile} from 'node:fs/promises';
import {chromium,expect} from '@playwright/test';
import {renderCinematicHeroMedia,renderCinematicHomeStory,cinematicHomeAssets} from '../lib/cinematic-home.mjs';
import {renderAnalystMarketingStory,analystMarketingAssets} from '../lib/analyst-marketing-story.mjs';

test('compiled Home can mount marketing components after their scripts, once, with cleanup and remount',async()=>{
 const routes=new Map([
  ['/cinematic-home.js','runtime/cinematic-home.js'],['/analyst-marketing-story.js','runtime/analyst-marketing-story.js'],
  ['/cinematic-home.css','runtime/cinematic-home.css'],['/analyst-marketing-story.css','runtime/analyst-marketing-story.css'],
  ['/brand/symbol-light.svg','brand/symbol-light.svg'],
  ...cinematicHomeAssets.map(a=>[`/__story-asset/${a.slug}/${a.file}`,`references/simplification/${a.slug}/assets/${a.file}`]),
  ...Object.values(analystMarketingAssets).map(file=>['/__story-asset/crewmate/'+file,'references/simplification/crewmate/assets/'+file]),
 ]);
 const server=http.createServer(async(req,res)=>{try{
  if(req.url==='/'){res.setHeader('Content-Type','text/html; charset=utf-8');return res.end('<!doctype html><html><meta charset="utf-8"><link rel="stylesheet" href="/cinematic-home.css"><link rel="stylesheet" href="/analyst-marketing-story.css"><style>body{margin:24px;background:#0b0b0b;color:#fff;font:16px sans-serif}main{max-width:1000px}main>section{margin-top:40px}</style><main id="late-mount"></main><script type="module">import "/cinematic-home.js";import "/analyst-marketing-story.js";globalThis.componentsImported=true;</script></html>')}
  const file=routes.get(req.url);if(!file){res.writeHead(404);return res.end()}
  res.setHeader('Content-Type',file.endsWith('.js')?'text/javascript; charset=utf-8':file.endsWith('.css')?'text/css':file.endsWith('.svg')?'image/svg+xml':'image/jpeg');res.end(await readFile(file));
 }catch{res.writeHead(500);res.end()}});
 await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve));
 let browser;const errors=[];
 try{
  // Launch inside try so the HTTP server still closes when Chromium cannot start.
  browser=await chromium.launch();const page=await browser.newPage({viewport:{width:1440,height:1000}});
  page.on('pageerror',e=>errors.push(e.message));
  await page.goto('http://127.0.0.1:'+server.address().port);await page.waitForFunction(()=>globalThis.componentsImported===true);
  assert.equal(await page.locator('[data-cinematic-products]').count(),0);
  // Actual source HTML arrives after both actual browser modules have executed.
  await page.evaluate(html=>document.querySelector('#late-mount').innerHTML=html,renderCinematicHeroMedia()+renderCinematicHomeStory('ecosystem')+renderCinematicHomeStory('trust')+renderAnalystMarketingStory());
  const products=page.locator('[data-cinematic-products]'),trust=page.locator('[data-cinematic-trust]'),analysts=page.locator('[data-analyst-marketing-story]');
  await expect(products).toHaveAttribute('data-cinematic-ready','true');await expect(trust).toHaveAttribute('data-cinematic-ready','true');await expect(analysts).toHaveAttribute('data-ams-ready','true');
  const hero=page.locator('[data-cinematic-hero]');await hero.scrollIntoViewIfNeeded();await expect(hero).toHaveAttribute('data-cinematic-seen','true');
  // Child mutations must not add a second set of handlers to the same root.
  await page.evaluate(()=>{for(const selector of['[data-cinematic-products]','[data-cinematic-trust]','[data-analyst-marketing-story]']){const n=document.querySelector(selector);for(let i=0;i<3;i++)n.append(document.createElement('span'))}});
  // Observe actual native animation invocations; an active-animation count races
  // completion when unrelated test workers saturate the host for longer than its duration.
  await page.evaluate(()=>{globalThis.selectionAnimations=[];const animate=Element.prototype.animate;Element.prototype.animate=function(...args){selectionAnimations.push(this);return animate.apply(this,args)}});
  await products.locator('[data-ch-product="strata"]').click();await expect(products).toHaveAttribute('data-cinematic-selected','strata');
  assert.equal(await products.locator('[data-ch-product-panel="strata"]').evaluate(n=>selectionAnimations.filter(element=>element===n).length),1,'one actual selection animation proves one listener');
  await products.locator('[data-ch-product="strata"]').focus();await page.keyboard.press('ArrowRight');await expect(products).toHaveAttribute('data-cinematic-selected','nexus');
  await trust.locator('[data-ch-trust="boundaries"]').click();await expect(trust.locator('[data-ch-trust-panel="boundaries"]')).toBeVisible();
  await analysts.locator('[data-ams-role="risk"]').click();await expect(analysts).toHaveAttribute('data-ams-current','risk');
  assert.equal(await analysts.locator('[data-ams-panel="risk"]').evaluate(n=>selectionAnimations.filter(element=>n.contains(element)).length),2,'one pair of actual selection animations proves one handler');
  await analysts.locator('[data-ams-role="risk"]').focus();await page.keyboard.press('End');await expect(analysts).toHaveAttribute('data-ams-current','operations');
  // Detached roots release document/media/viewport work and bind safely if reused.
  await page.evaluate(()=>{globalThis.savedStories=[document.querySelector('[data-cinematic-products]'),document.querySelector('[data-analyst-marketing-story]')];savedStories.forEach(n=>n.remove())});
  await expect.poll(()=>page.evaluate(()=>savedStories.every(n=>!n.dataset.cinematicReady&&!n.dataset.amsReady&&n.getAnimations({subtree:true}).length===0))).toBe(true);
  await page.evaluate(()=>savedStories.forEach(n=>document.querySelector('#late-mount').append(n)));
  await expect(products).toHaveAttribute('data-cinematic-ready','true');await expect(analysts).toHaveAttribute('data-ams-ready','true');
  await page.emulateMedia({reducedMotion:'reduce'});await products.locator('[data-ch-product="meridian"]').click();await analysts.locator('[data-ams-role="credit"]').click();
  await expect(products).toHaveAttribute('data-cinematic-selected','meridian');await expect(analysts).toHaveAttribute('data-ams-current','credit');
  assert.equal(await products.locator('[data-ch-product-panel="meridian"]').evaluate(n=>n.getAnimations().length),0);
  assert.equal(await analysts.locator('[data-ams-panel="credit"]').evaluate(n=>n.getAnimations({subtree:true}).length),0);
  assert.deepEqual(errors,[]);
 }finally{try{await browser?.close()}finally{await new Promise(resolve=>server.close(resolve))}}
});
