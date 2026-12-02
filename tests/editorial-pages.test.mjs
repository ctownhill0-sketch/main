import {productSignatureMedia} from '../lib/refinement-media.mjs';
import test from './helpers/test-with-references.mjs';
import assert from 'node:assert/strict';
import{readFile}from'node:fs/promises';
import{createHash}from'node:crypto';
import{editorialRoutes,editorialExistingRoutes,editorialPageMeta,editorialAssets,renderEditorialPage,renderIndustryEditorial}from'../lib/editorial-pages.mjs';
import{industries}from'../content/industry-solutions.mjs';

test('editorial pages preserve actual source identities and bounded layout declarations',async()=>{
 const sources=[['references/simplification/augment/about/index.html','1b3cb28593f3f62749a231d7374b1a8dd5ec9ca3099bd2c45c7eb27072db8d39'],['references/simplification/ballance/company/index.html','3a6cdcd98a1f7233f2697768cd46bdc9b8cf379f3115491ebe344e8c532a307d']];
 for(const[file,hash]of sources)assert.equal(createHash('sha256').update(await readFile(file)).digest('hex'),hash);
 const css=await readFile('runtime/editorial-pages.css','utf8');
 assert.match(css,/gap:120px/);assert.match(css,/max-width:1440px/);assert.match(css,/max-width:680px/);
 const motion=await readFile('references/simplification/augment/assets/05e9200e.js','utf8');
 assert.match(motion,/duration:1,ease:\[\.12,\.23,\.17,\.99\]/);
 for(const asset of editorialAssets){assert.equal((await readFile(asset.path)).byteLength>1000,true);assert.match(asset.url,/^\/__story-asset\/augment\/[a-f0-9]+\.jpg$/)}
});
test('new institutional pages are substantive accessible editorial presentations with working local destinations',()=>{
 assert.equal(editorialRoutes.length,6);assert.equal(editorialExistingRoutes.length,3);
 for(const path of[...editorialRoutes,...editorialExistingRoutes]){
  const page=editorialPageMeta(path),html=renderEditorialPage(path);assert.ok(page.title&&page.description);
  assert.equal((html.match(/<h1>/g)||[]).length,1,path);assert.match(html,/<figure/);{/* 22 Nov 2026: a hero may be a product-signature rendition; its declared size must then equal the generated file's. */const sig=html.match(/<img src="(\/media\/r\/[^"]+)"[^>]*width="(\d+)" height="(\d+)"/);if(sig){const r=Object.values(productSignatureMedia).flatMap(m=>m.renditions).find(x=>x.url===sig[1]);assert.ok(r&&r.width===+sig[2]&&r.height===+sig[3],path+' declared size matches the rendition')}else assert.match(html,/width="(?:1024|2048|2560)" height="(?:576|1152|1440|1920)"/);}assert.match(html,/<h2>/);assert.match(html,/href="\/contact/);
  assert.doesNotMatch(html,/data-atlas-workshop|data-sw-atlas|data-product-experience|data-trace-viewer|data-wf-console|<canvas|<table/);
  assert.doesNotMatch(html,/customer logos|SOC 2 certified|ISO 27001 certified|live institutional data|data-marketing-placeholder/i);
 }
 assert.throws(()=>renderEditorialPage('/missing'),/Unknown editorial/);
});
test('industry presentations retain existing content boundaries without mounting their technical canvases',()=>{
 for(const industry of industries){const html=renderIndustryEditorial(industry.id);assert.match(html,new RegExp(industry.title.replace(/[.*+?^${}()|[\]\\]/g,'\\$&')));assert.doesNotMatch(html,/data-industry-lens|data-product-experience|data-sw-concept|<canvas|<table/)}
 for(const id of['private-equity','insurance']){const html=renderIndustryEditorial(id);assert.match(html,/Atlas in development/);assert.match(html,/intended|future|development/i)}
 assert.match(renderIndustryEditorial('asset-management'),/\$116\.0m/);assert.match(renderIndustryEditorial('asset-management'),/21\.62%/);assert.doesNotMatch(renderIndustryEditorial('asset-management'),/502\.0|242\.0|260\.0/);
 assert.throws(()=>renderIndustryEditorial('unknown'),/Unknown industry/);
});
