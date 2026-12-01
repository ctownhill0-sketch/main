import test from 'node:test';
import assert from 'node:assert/strict';
import{readFileSync}from'node:fs';
import{createHash}from'node:crypto';
import{renderCompanySourcePort,companySourceProvenance as source}from'../lib/company-source-port.mjs';

const html=renderCompanySourcePort();
const css=readFileSync(new URL('../runtime/company-source-port.css',import.meta.url),'utf8');

test('Company source port retains the actual supplied Saro Calm source identity and card structure',()=>{
 const original=readFileSync(source.sourceFile,'utf8');
 assert.equal(createHash('sha256').update(original).digest('hex'),source.sourceSha256);
 const section=original.slice(source.sourceRange.start,source.sourceRange.end);
 assert.match(section,/className:`framer-1a8wj0c`/);
 for(const cls of ['framer-s3koc8','framer-1ffreyt','framer-gnl4au','framer-1g06t60','framer-182i5ls','framer-1rk85a6','framer-15obbqm','framer-foauxi','framer-4wouog','framer-1to39u1','framer-1qt7x6c']){
  assert.ok(section.includes(cls),cls+' originates in the actual source call');
  assert.ok(html.includes(cls),cls+' remains in the public port');
 }
 const pile=section.slice(section.indexOf('"data-framer-name":`Pile`'),section.indexOf('className:`framer-1ffreyt`'));
 const rotations=[...pile.matchAll(/className:`(framer-[^` ]+)(?: hidden-16043lf)?`,[\s\S]{0,250}?style:\{rotate:([^}]+)\}/g)].map(m=>[m[1],Number(m[2])]);
 assert.equal(rotations.length,8);
 for(const[cls,angle]of rotations)assert.match(html,new RegExp('class="'+cls+'[^\"]*"[^>]*style="[^\"]*rotate\\('+angle+'deg\\)'),cls+' preserves its source base pose');
});

test('all original Company SVG instances resolve to isolated copied definitions',()=>{
 const uses=[...html.matchAll(/<use\b[^>]*(?:href|xlink:href)="#([^"]+)"/g)].map(m=>m[1]);
 assert.equal(uses.length,25);
 assert.equal(new Set(uses).size,13);
 for(const id of uses){assert.ok(id.startsWith('sw-company-'));assert.ok(html.includes('id="'+id+'"'),id+' has its actual SVG definition');}
 assert.equal((html.match(/<symbol\b/g)||[]).length,13);
});

test('source styling is scoped and every used source color token is supplied',()=>{
 assert.doesNotMatch(css,/(?:^|\n)(?:html|body|:root|\.framer-)[^{]*\{/);
 const names=[...new Set([...css.matchAll(/var\((--token-[a-z0-9-]+)/g),...html.matchAll(/var\((--token-[a-z0-9-]+)/g)].map(m=>m[1]))];
 assert.ok(names.length>=19);
 for(const name of names)assert.ok(css.includes(name+':'),name+' remains available after leaving the source document');
 assert.match(css,/font-family:var\(--sw-font,"Host Grotesk",sans-serif\)!important/);
});

test('public Company copy describes an illustrative development thesis without source operational claims',()=>{
 const text=html.replace(/<!--[\s\S]*?-->/g,'').replace(/<[^>]+>/g,' ');
 assert.match(text,/STONEWARD is developing Atlas/);
 assert.match(text,/Illustrative review concept\. Atlas is in development\./);
 for(const term of ['Entities','Obligations','Exposure','Evidence','Assumptions','Scope','Review','Limits'])assert.ok(text.includes(term));
 assert.doesNotMatch(text,/Saro|invoice|live panel|matched automatically|\$[\d,.]+|\d+(?:\.\d+)?%|payroll|overdue/i);
 assert.doesNotMatch(html,/<(?:iframe|script|form)\b/);
});
