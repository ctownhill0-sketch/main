import test from 'node:test';
import {escape as e} from '../lib/html.mjs';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {createHash} from 'node:crypto';
import {renderAnalystMarketingStory,analystMarketingAssets,analystMarketingCopy} from '../lib/analyst-marketing-story.mjs';
import {workforceRoles} from '../content/workflow-samples.mjs';

test('analyst story preserves the five existing roles with one visible conceptual preview',()=>{
 const html=renderAnalystMarketingStory();
 assert.equal((html.match(/role="tab"/g)||[]).length,5);
 assert.equal((html.match(/role="tabpanel"/g)||[]).length,5);
 assert.equal((html.match(/tabindex="0"[^>]* hidden/g)||[]).length,4);
 for(const role of workforceRoles){assert.ok(html.includes(`data-ams-role="${role.id}"`));assert.ok(analystMarketingCopy[role.id].steps.length===3);assert.ok(analystMarketingAssets[role.id])}
 assert.match(html,/Illustrative preview/);assert.match(html,/Future capability/);
 assert.doesNotMatch(html,/<(?:table|input|textarea|select)\b|live autonomous|messages sent|running now/i);
});

test('actual source declarations, imagery and module bytes remain attributable',async()=>{
 const registry=JSON.parse(await readFile('docs/simplification/AI_SOURCE_PORT.json','utf8'));
 for(const item of [...registry.assets,...registry.source,registry.crewBadgeModule])assert.equal(createHash('sha256').update(await readFile(item.file)).digest('hex'),item.sha256);
 const html=renderAnalystMarketingStory(),css=await readFile('runtime/analyst-marketing-story.css','utf8');
 // 19 Nov 2026: the 3D Crewmate emblems and corded rail are retired (owner review). Their
 // source bytes stay attributable above; the tablist keeps the Crewmate badge/tab classes.
 for(const cls of ['framer-14jgx0c','framer-10dnn1w','framer-q2z9ga']){assert.ok(html.includes(cls));assert.ok(css.includes('.'+cls))}
 assert.match(html,/M 20 9 L 10 14 L 0 9/);
 assert.doesNotMatch(html,/__story-asset\/crewmate|ams-emblem|ams-cord/);
 assert.doesNotMatch(css,/(?:^|\})\s*(?:img|body|html)\s*\{[^}]*filter:/);
});

test('analyst index presents each direction with its authored scope, question and human boundary',()=>{
 const html=renderAnalystMarketingStory();
 assert.match(html,/class="[^"]*ams-index[^"]*"[^>]*role="tablist"[^>]*aria-orientation="vertical"/);
 for(const role of workforceRoles){
  const panel=html.slice(html.indexOf(`id="ams-panel-${role.id}"`),html.indexOf('</section>',html.indexOf(`id="ams-panel-${role.id}"`)));
  for(const text of [role.scope,role.boundary,role.tasks[0].question])assert.ok(panel.includes(e(text)),`${role.id}: ${text.slice(0,30)}`);
  for(const label of ['Starts from','Works within','Prepares','Stays with people'])assert.ok(panel.includes(label),label);
 }
});
