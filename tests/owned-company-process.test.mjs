import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {createHash} from 'node:crypto';
import {renderOwnedCompanyProcess,ownedCompanyProcessSource as source,ownedCompanyProcessSteps as steps} from '../lib/owned-company-process.mjs';

const html = renderOwnedCompanyProcess();
const css = readFileSync(new URL('../runtime/owned-company-process.css',import.meta.url),'utf8');

test('owned Company process has exact Lumière source provenance and retained hierarchy',()=>{
  for (const [file,hash] of [[source.html,source.htmlSHA256],[source.module,source.moduleSHA256]]) {
    assert.equal(createHash('sha256').update(readFileSync(file)).digest('hex'),hash);
  }
  const original=readFileSync(source.html,'utf8');
  assert.match(original,/<section class="framer-du3eot" data-framer-name="Process"/);
  for (const cls of ['framer-23xqdr','framer-nu7mel','framer-1gl394r','framer-138nau6','framer-1s5y8k2','framer-4bT9G','framer-jn5t0b','framer-govpnb','framer-zj3do','framer-xQoRC','framer-5vu023','framer-15rquoh','framer-1x7wrvz']) {
    assert.ok(original.includes(cls),cls+' exists in the original composition');
    assert.ok(html.includes(cls),cls+' retained in the bounded port');
  }
});

test('all three actual source SVG geometries remain exact and independent of Framer',()=>{
  const original=readFileSync(source.module,'utf8');
  for (const variable of ['yn','un','Dt']) {
    const raw=original.match(new RegExp('\\b'+variable+'=`(<svg[\\s\\S]*?)`'))?.[1];
    assert.ok(raw,variable+' identifies a real source SVG');
    for (const path of raw.matchAll(/<path\b[^>]*\bd="([^"]+)"[^>]*\btransform="([^"]+)"/g)) {
      assert.ok(html.includes('d="'+path[1]+'"'),variable+' retains path coordinates');
      assert.ok(html.includes('transform="'+path[2]+'"'),variable+' retains path placement');
    }
  }
  assert.equal((html.match(/<svg\b/g)||[]).length,6);
  assert.doesNotMatch(html,/<use\b|<script\b|<iframe\b|(?:src|href)="https?:\/\//);
  assert.doesNotMatch(html,/\bid="(?:HGYa|cfaag|rSeP|PQ2N|OFeR|xAWL)/);
});

test('three native disclosure phases connect to genuine public actions with honest content',()=>{
  assert.equal((html.match(/<details\b/g)||[]).length,3);
  assert.equal((html.match(/<summary\b/g)||[]).length,3);
  assert.equal((html.match(/name="stoneward-company-process"/g)||[]).length,3);
  assert.equal((html.match(/name="stoneward-company-process" open/g)||[]).length,1);
  assert.deepEqual(steps.map(step=>step.href),['/atlas','/methodology','/contact#briefing-form']);
  for (const step of steps) {
    assert.ok(html.includes('data-company-process-phase="'+step.id+'"'));
    assert.ok(html.includes('href="'+step.href+'"'));
    assert.ok(html.includes(step.title));
  }
  assert.match(html,/Atlas is in development/);
  assert.match(html,/public workshops are local illustrations/);
  assert.doesNotMatch(html,/\$[0-9]|\d+\.[0-9]+%|customer|license|zero latency|deploy|audit complete|live feed/i);
});

test('Company port styles remain confined, neutral, responsive and reduced-motion aware',()=>{
  assert.match(css,/\.owned-company-process \.framer-jn5t0b[^}]*height: 68px/);
  assert.match(css,/@media \(max-width: 900px\)/);
  assert.match(css,/@media \(max-width: 500px\)/);
  assert.match(css,/@media \(prefers-reduced-motion: reduce\)/);
  assert.match(css,/:focus-visible/);
  assert.doesNotMatch(css,/(?:^|\n)(?:html|body|:root|\.framer-)[^{]*\{/);
  for (const hex of css.matchAll(/#([a-f0-9]{6})\b/gi)) {
    assert.equal(hex[1].slice(0,2),hex[1].slice(2,4));
    assert.equal(hex[1].slice(2,4),hex[1].slice(4,6));
  }
});
