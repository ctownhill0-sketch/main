import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {createHash} from 'node:crypto';
import {getSupplementalBlocks,getSupplementalRegistry,transformSupplementalBlock,renderDesignLab,designLabRoute,compiledSelectionHelper,supplementalSourceURL} from '../lib/supplemental-library.mjs';

test('every canonical supplemental block has a mount and source provenance',()=>{
 const blocks=getSupplementalBlocks(),registry=getSupplementalRegistry();
 for(const source of ['saro','verity'])assert.equal(blocks.filter(b=>b.source===source).length,registry.totals[source].canonicalSubstantiveBlocks);
 assert.equal(new Set(blocks.map(b=>b.id)).size,blocks.length);
 for(const b of blocks){assert.ok(b.pageModule,b.id);assert.ok(b.sourceFile,b.id);assert.match(supplementalSourceURL(b),/^\/__design-source\/[a-z0-9-]+\//);const bytes=readFileSync(b.sourceFile);assert.equal(createHash('sha256').update(bytes).digest('hex'),b.sourceSha256,b.id);for(const file of new Set([b.sourceFile,b.pageModule]))assert.doesNotThrow(()=>transformSupplementalBlock(readFileSync(file,'utf8'),file,b),b.id)}
});
test('compiled tree selection excludes sibling blocks while preserving source ancestors',()=>{
 const pick=Function(compiledSelectionHelper()+';return __SWTrim')();
 const chosen={type:'section',props:{className:'framer-picked',children:'Real source text'}};
 const original={type:'main',props:{className:'framer-source-root',children:[{type:'section',props:{children:'Must not mount'}},chosen]}};
 const result=pick(original,['framer-picked']);assert.equal(result.props.className,'framer-source-root');assert.deepEqual(result.props.children,[chosen]);assert.equal(original.props.children.length,2);
});
test('local workbench indexes canonical blocks and keeps source/adapted namespaces separate',()=>{
 const blocks=getSupplementalBlocks(),html=renderDesignLab({id:blocks[0].id});assert.equal((html.match(/data-library-pick=/g)||[]).length,blocks.length);assert.match(html,/sandbox="allow-scripts allow-same-origin"/);assert.match(html,/__design-source\//);assert.match(html,/__design-adapted\//);assert.match(html,/Nothing entered here is sent or saved/);assert.equal(designLabRoute('/atlas'),null);assert.equal(designLabRoute('/__design-lab').kind,'index');assert.equal(designLabRoute('/__design-lab/source/missing-block'),null);
});
