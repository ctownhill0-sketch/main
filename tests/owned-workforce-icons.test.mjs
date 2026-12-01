import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {createHash} from 'node:crypto';
import {renderOwnedWorkforceIcon,ownedWorkforceIconProvenance as provenance} from '../lib/owned-workforce-icons.mjs';
import {workforceRoles} from '../content/workflow-samples.mjs';

test('Dreelio role icon port retains the four actual symbol path and transform sets',()=>{
 const source=readFileSync(provenance.sourceFile,'utf8');
 assert.equal(createHash('sha256').update(source).digest('hex'),provenance.sourceSha256);
 assert.equal(createHash('sha256').update(readFileSync(provenance.compiledModule)).digest('hex'),provenance.compiledModuleSha256);
 for(const index of[0,1,2,3]){
  const icon=renderOwnedWorkforceIcon(index),id=provenance.sourceSymbolIds[index];
  const original=source.match(new RegExp('<svg[^>]*id="'+id+'"[\\s\\S]*?<\\/svg>'))?.[0];
  assert.ok(original,'symbol exists in actual Dreelio source');
  for(const attribute of['d','transform']){
   const values=markup=>[...markup.matchAll(new RegExp('(?:<path[^>]*\\s)'+attribute+'="([^"]+)"','g'))].map(x=>x[1]);
   assert.deepEqual(values(icon),values(original));
  }
 }
});

test('all five existing roles remain represented by decorative self-contained source icons',()=>{
 assert.deepEqual(workforceRoles.map(x=>x.id),provenance.roleOrder);
 const icons=workforceRoles.map((_,i)=>renderOwnedWorkforceIcon(i));
 assert.equal(icons.length,5);assert.equal(new Set(icons).size,4);
 for(const svg of icons){
  assert.ok(svg.includes('width="24" height="24" viewBox="0 0 24 24"'));
  assert.ok(svg.includes('aria-hidden="true" focusable="false"'));
  assert.ok(!/<image\b|<use\b|<script\b|<foreignObject\b|\shref=|\sid=|\son[a-z]+=/.test(svg));
 }
 for(const invalid of[-1,5,1.5,NaN,'credit',null])assert.throws(()=>renderOwnedWorkforceIcon(invalid),RangeError);
});

test('icon CSS is scoped to the existing role controls without changing workflow surfaces',()=>{
 const css=readFileSync('runtime/owned-workforce-icons.css','utf8');
 assert.ok(css.includes('.sw-wf-roles>button[data-wf-action="ROLE"]>.sw-owned-workforce-icon'));
 assert.ok(css.includes('--21h8s6:currentColor'));
 assert.ok(css.includes('width:24px;height:24px'));
 assert.ok(!/background:|animation:|transition:|@import|url\(/.test(css));
});
