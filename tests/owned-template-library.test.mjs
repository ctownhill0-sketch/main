import test from './helpers/test-with-references.mjs';
import assert from 'node:assert/strict';
import{readFile}from'node:fs/promises';
import{createHash}from'node:crypto';
import{createOwnedTemplateReference}from'../lib/owned-template-reference.mjs';
import{ownedCandidates,renderOwnedTemplateGallery}from'../lib/owned-template-gallery.mjs';
import{renderPage}from'../lib/public-site.mjs';
const inventory=JSON.parse(await readFile('docs/owned-templates/ARCHIVE_INVENTORY.json','utf8'));
test('five supplied exports retain every original entry and CRC inventory',async()=>{
 assert.equal(inventory.templates.length,5);assert.equal(inventory.templates.reduce((n,t)=>n+t.pages.length,0),115);
 for(const t of inventory.templates){assert.equal(t.crc,'PASS');for(const f of t.manifest){const bytes=await readFile(t.sourceDirectory+'/'+f.file);assert.equal(createHash('sha256').update(bytes).digest('hex'),f.sha256,f.file)}}
});
test('private references serve all original pages and exclude export launchers/workers',async()=>{
 for(const t of inventory.templates){const handle=await createOwnedTemplateReference(t.slug),prefix='/__owned/'+t.slug;for(const page of t.pages){const r=await handle(prefix+page.route);assert.equal(r?.type,'text/html',page.file);assert.match(r.body,/noindex,nofollow/);assert.doesNotMatch(r.body,/<script\b[^>]*src="https?:/)}for(const file of['sw.js','preview-mac.command','README.txt','../../server.mjs'])assert.equal(await handle(prefix+'/'+file),null)}
});
test('private gallery distinguishes deployed ports from retained alternatives',()=>{
 const html=renderOwnedTemplateGallery();assert.equal(ownedCandidates.filter(c=>c[5].startsWith('Public')).length,5);assert.match(html,/Template customers, rates, integrations and certification claims are not STONEWARD facts/);assert.match(html,/Private alternative/);assert.match(html,/loading="lazy"/);
});
test('private CMS aliases retain binary bytes and inclusive range semantics',async()=>{
 const handle=await createOwnedTemplateReference('payflux');
 const file='assets/c9b73868.js',bytes=await readFile('references/owned-templates/payflux/'+file);
 const full=await handle('/__owned/payflux/'+file);assert.equal(full.type,'application/octet-stream');assert.deepEqual(full.body,bytes);
 const part=await handle('/__owned/payflux/assets/QXqmGTLQS-indexes-default-0.framercms',new URLSearchParams('range=0-15,20-23'));
 assert.deepEqual(part.body,Buffer.concat([bytes.subarray(0,16),bytes.subarray(20,24)]));
 assert.equal(await handle('/__owned/payflux/'+file,new URLSearchParams('range=999999999-9999999999')),null);
});
test('retained bounded engineering ports preserve maturity and do not embed foreign page engines',async()=>{
 const {renderEngineeringPage}=await import('../lib/public-site.mjs');
 for(const route of['/platform','/company','/methodology','/atlas','/products/ai-workforce']){const html=renderPage(route);assert.doesNotMatch(html,/<iframe|\/__owned\//);assert.match(html,/development|concept|planned/i)}
 assert.match(renderEngineeringPage('/platform'),/data-owned-platform-orbit/);assert.match(renderEngineeringPage('/atlas'),/data-owned-scenario-control/);assert.match(renderEngineeringPage('/company'),/data-owned-company-process/);assert.match(renderEngineeringPage('/methodology'),/lumora-security-pillars/);assert.equal((renderEngineeringPage('/products/ai-workforce').match(/sw-owned-workforce-icon/g)||[]).length,5);
});
