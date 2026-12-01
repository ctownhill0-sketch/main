import test from 'node:test';
import assert from 'node:assert/strict';
import {renderAnalystMarketingStory} from '../lib/analyst-marketing-story.mjs';
import {renderProductJourney} from '../lib/product-journeys.mjs';
import {reservedForPeople, workspaceKinds} from '../lib/analyst-workspace.mjs';
import {workforceRoles, workshopRecords} from '../content/workflow-samples.mjs';
import {escape as e} from '../lib/html.mjs';

// 27-library milestone (19 Nov 2026): AI Workforce gets an illustrative analyst workspace.
// Each analyst has a distinct composition built only from the authored synthetic records and
// tasks, a "reserved for people" rule list (Crewmate "asks first"), and a local on-the-record
// log of the visitor's own actions (Crewmate/AVRA ledger). No model runs; nothing is sent.
const full = renderAnalystMarketingStory({workspace: true});
const section = id => {const i = full.indexOf(`data-analyst-workspace="${id}"`); return full.slice(i, full.indexOf('data-ws-end', i));};

test('every analyst has a distinct workspace composition', () => {
  const kinds = workforceRoles.map(r => workspaceKinds[r.id]);
  assert.equal(new Set(kinds).size, workforceRoles.length, 'five different compositions');
  for (const r of workforceRoles) assert.match(section(r.id), new RegExp(`data-ws-kind="${workspaceKinds[r.id]}"`));
});

test('workspaces use only authored records and tasks', () => {
  for (const r of workforceRoles) {
    const s = section(r.id);
    for (const t of r.tasks) for (const text of [t.question, t.finding, t.inference, t.missing]) assert.ok(s.includes(e(text)), `${r.id}: ${text.slice(0, 40)}`);
    for (const id of new Set(r.tasks.flatMap(t => t.records))) assert.ok(s.includes(e(workshopRecords.find(w => w.id === id).reference)), `${r.id} cites ${id}`);
    assert.doesNotMatch(s, /\$\d|%|Bramvox|Splendrel|approved|sent to|AI generated|model (?:found|says)/i);
  }
});

test('credit workspace highlights terms that exist verbatim in the authored note', () => {
  const s = section('credit'), terms = workshopRecords.find(w => w.id === 'terms').text;
  const marks = [...s.matchAll(/<mark[^>]*>([^<]+)<\/mark>/g)].map(m => m[1]);
  assert.ok(marks.length >= 2);
  for (const m of marks) assert.ok(terms.includes(m), `"${m}" must be quoted from the record`);
});

test('reserved-for-people rules are derived from each authored boundary', () => {
  assert.deepEqual(reservedForPeople('Cannot grant credit, determine covenant compliance or approve a facility.'), ['Grant credit', 'Determine covenant compliance', 'Approve a facility']);
  for (const r of workforceRoles) for (const rule of reservedForPeople(r.boundary)) assert.ok(section(r.id).includes(e(rule)), `${r.id}: ${rule}`);
});

test('workspace states its limits and keeps an empty local record until the visitor acts', () => {
  for (const r of workforceRoles) {
    const s = section(r.id);
    assert.match(s, /Illustrative workspace · authored synthetic records · no model ran · nothing is sent/);
    assert.match(s, /data-ws-log[^>]*>[\s\S]*No actions recorded yet/);
    assert.match(s, /data-ws-action="hold"/); assert.match(s, /data-ws-action="open"/); assert.match(s, /data-ws-action="reset"/);
  }
});

test('Home keeps the compact index; the workspace renders only when requested', () => {
  assert.doesNotMatch(renderAnalystMarketingStory(), /data-analyst-workspace/);
  const panels = [...full.matchAll(/<div class="ams-panel"[^>]*>/g)].length;
  assert.equal(panels, 5);
});

test('AI Workforce keeps the Axon walkthrough but drops the duplicated stock-photo document story', () => {
  const page = renderProductJourney('ai-workforce');
  assert.match(page, /data-analyst-workspace="credit"/);
  assert.match(page, /An analyst.s question\./, 'Axon walkthrough preserved');
  assert.doesNotMatch(page, /A conclusion is only as clear as its basis|e602e853/);
});
