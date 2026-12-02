import test from './helpers/test-with-references.mjs';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {createHash} from 'node:crypto';
import {renderAssetFooter} from '../lib/asset-chrome.mjs';
import {createReferenceSite} from '../lib/reference-site.mjs';

test('all source footer variants preserve source layout while visible labels match actual destinations',()=>{
 const html=renderAssetFooter();
 for(const variant of ['desktop','tablet','mobile'])assert.ok(html.includes(`data-asset-footer-variant="${variant}"`));
 for(const cls of ['framer-1uh3pi8','framer-25ffa8','framer-c7usok'])assert.equal((html.match(new RegExp('class="'+cls+'"','g'))||[]).length,3);
 const anchors=[...html.matchAll(/<a\b([^>]*)>([\s\S]*?)<\/a>/g)].map(m=>({href:m[1].match(/href="([^"]+)"/)?.[1],text:m[2].replace(/<[^>]*>/g,'').trim()}));
 for(const [label,href]of [['Platform','/platform'],['Atlas','/atlas'],['Meridian','/products/meridian'],['Aegis','/products/aegis'],['Nexus','/products/nexus'],['Terms','/terms']])assert.equal(anchors.filter(a=>a.text===label&&a.href===href).length,3,label);
 for(const old of ['Twitter (X)','Instagram','LinkedIn','Use Template','Overview','Pricing'])assert.ok(!anchors.some(a=>a.text===old),old);
 assert.ok(html.includes('Atlas is in development.'));
});

test('source footer generation provenance points to the unchanged actual captured page',async()=>{
 const manifest=JSON.parse(await readFile('docs/asset-integrity/FOOTER_SOURCE.json','utf8'));
 assert.equal(createHash('sha256').update(await readFile(manifest.source)).digest('hex'),manifest.sourceSha256);
 const originalPort=await readFile('components/asset-footer.html','utf8');
 assert.equal(createHash('sha256').update(originalPort).digest('hex'),manifest.generatedSha256);
 assert.ok(renderAssetFooter().startsWith(originalPort),'the generated source variants remain byte-for-byte before the separate institutional utility links');
 for(const href of ['/security','/enterprise','/documentation','/resources','/integrations'])assert.ok(renderAssetFooter().slice(originalPort.length).includes(`href="${href}"`));
});

test('private reference serves exact original multi-range CMS bytes and rejects private or traversed paths',async()=>{
 const manifest=JSON.parse(await readFile('references/runtime-resources/MANIFEST.json','utf8'));
 const item=manifest.resources.find(r=>r.template==='saro'&&r.url.endsWith('.framercms'));
 const original=await readFile(item.file),reference=await createReferenceSite({sourceDir:'references/saro',prefix:'/__reference/saro'});
 const url='/__reference/saro/assets/framerusercontent.com'+new URL(item.url).pathname;
 const response=await reference.handle(url,new URLSearchParams('range=0-15,100-127'));
 assert.equal(response.status,200);assert.deepEqual(response.body,Buffer.concat([original.subarray(0,16),original.subarray(100,128)]));
 assert.equal((await reference.handle(url,new URLSearchParams('range=20-2'))).status,416);
 assert.equal((await reference.handle('/__reference/saro/../package.json')).status,403);
 assert.equal((await reference.handle('/__reference/saro/assets/api.framer.com/auth/web/access-token')).status,403);
});
