import test from 'node:test';
import assert from 'node:assert/strict';
import {
  workforceRoles, workshopRecords, getTask, createWorkforceState, transitionWorkforce,
  createRelayState, transitionRelay, relayCanAdvance,
  signetProfiles, createSignetState, transitionSignet,
} from '../content/workflow-samples.mjs';
import { renderAIWorkforce, renderRelayExperience, renderSignetExperience, renderWorkflowHero } from '../lib/workflow-experiences.mjs';

function run(reducer, state, ...actions) { return actions.reduce((current, action) => reducer(current, action), state); }
const action = (type, value) => ({ type, value });
function checkedRelay() {
  return ['instruction', 'authority', 'exception'].reduce((state, id) => run(transitionRelay, state, action('RECORD', id), action('CHECK', id)), createRelayState());
}
function reviewedSignet(profile = 'alder') {
  const initial = transitionSignet(createSignetState(), action('PROFILE', profile));
  return ['structure', 'mandate', 'beneficial'].reduce((state, id) => run(transitionSignet, state, action('DOCUMENT', id), action('CHECK', id)), initial);
}

test('all five AI roles have distinct responsibilities and source-backed prewritten tasks', () => {
  assert.equal(workforceRoles.length, 5);
  assert.equal(new Set(workforceRoles.map((role) => role.id)).size, 5);
  for (const role of workforceRoles) for (const task of role.tasks) {
    assert.ok(task.finding && task.inference && task.missing);
    assert.ok(task.records.every((id) => workshopRecords.some((record) => record.id === id)));
    let state = transitionWorkforce(createWorkforceState(), action('ROLE', role.id));
    state = transitionWorkforce(state, action('TASK', task.id));
    state = run(transitionWorkforce, state, action('START'), action('NEXT'), action('NEXT'));
    assert.equal(state.phase, 'review');
    assert.equal(getTask(state).id, task.id);
    assert.equal(transitionWorkforce(state, action('DECISION', 'approved')).phase, 'approved');
  }
});

test('AI source permissions block the task and stay locked during an active workflow', () => {
  const empty = run(transitionWorkforce, createWorkforceState(), action('SCOPE', 'packet'), action('SCOPE', 'terms'));
  const denied = transitionWorkforce(empty, action('START'));
  assert.equal(denied.phase, 'ready');
  assert.match(denied.notice, /needs the records/);
  const working = transitionWorkforce(createWorkforceState(), action('START'));
  assert.equal(transitionWorkforce(working, action('SCOPE', 'terms')), working);
  assert.equal(transitionWorkforce(working, action('DECISION', 'approved')), working);
});

test('AI interruption freezes its stage and preserves the same manual resume point', () => {
  const working = run(transitionWorkforce, createWorkforceState(), action('START'), action('NEXT'));
  const paused = transitionWorkforce(working, action('INTERRUPT'));
  assert.equal(paused.phase, 'interrupted');
  assert.equal(paused.stage, 1);
  assert.equal(transitionWorkforce(paused, action('NEXT')), paused);
  const resumed = transitionWorkforce(paused, action('RESUME'));
  assert.equal(resumed.stage, working.stage);
  assert.equal(transitionWorkforce(resumed, action('NEXT')).phase, 'review');
});

test('AI decisions can be reversed without inventing a new generated output', () => {
  const malicious = '<img src=x onerror=alert(1)> & "review"';
  const review = run(transitionWorkforce, createWorkforceState(), action('START'), action('NEXT'), action('NEXT'), action('NOTE', malicious));
  const changed = transitionWorkforce(review, action('DECISION', 'changes'));
  const revised = transitionWorkforce(changed, action('REVISE'));
  assert.equal(revised.phase, 'review');
  assert.equal(revised.notes, malicious);
  assert.equal(getTask(revised).finding, getTask(review).finding);
  const approved = transitionWorkforce(revised, action('DECISION', 'approved'));
  assert.equal(transitionWorkforce(approved, action('REOPEN')).phase, 'review');
  assert.equal(transitionWorkforce(approved, action('DECISION', 'rejected')), approved);
  assert.deepEqual(transitionWorkforce(approved, action('RESET')), createWorkforceState());
});

test('unknown AI roles, records and decisions cannot create capabilities', () => {
  const state = createWorkforceState();
  for (const invalid of [action('ROLE', '__proto__'), action('TASK', 'trade'), action('SCOPE', 'external'), action('RECORD', 'external'), action('DECISION', 'execute')]) assert.equal(transitionWorkforce(state, invalid), state);
  const longNote = transitionWorkforce(state, action('NOTE', 'x'.repeat(1000)));
  assert.equal(longNote.notes.length, 800);
});

test('Relay cannot acknowledge unread records or skip source and exception checks', () => {
  const state = createRelayState();
  assert.equal(relayCanAdvance(state), false);
  assert.equal(transitionRelay(state, action('CHECK', 'instruction')), state);
  assert.equal(transitionRelay(state, action('ADVANCE')), state);
  assert.equal(transitionRelay(state, action('DECISION', 'record')), state);
  const checked = checkedRelay();
  assert.equal(relayCanAdvance(checked), true);
  const exception = run(transitionRelay, checked, action('ADVANCE'), action('ADVANCE'));
  assert.equal(exception.phase, 'exception');
  assert.equal(transitionRelay(exception, action('ADVANCE')), exception);
});

test('Relay allowed review path carries the open exception through its reversible local record', () => {
  let state = run(transitionRelay, checkedRelay(), action('ADVANCE'), action('ADVANCE'), action('DISPOSITION', 'carry'), action('ADVANCE'));
  assert.equal(state.phase, 'review');
  state = transitionRelay(state, action('DECISION', 'record'));
  assert.equal(state.phase, 'recorded');
  assert.equal(state.disposition, 'carry');
  assert.match(state.notice, /no transaction or settlement occurred/);
  assert.ok(state.history.some((event) => /Exception remains unresolved/.test(event.label)));
  assert.equal(transitionRelay(state, action('REOPEN')).phase, 'review');
  assert.deepEqual(transitionRelay(state, action('RESET')), createRelayState());
});

test('Relay returning a packet clears review acknowledgements and retains the missing dependency', () => {
  const exception = run(transitionRelay, checkedRelay(), action('ADVANCE'), action('ADVANCE'));
  const returned = transitionRelay(exception, action('DISPOSITION', 'return'));
  assert.equal(returned.phase, 'prepared');
  assert.deepEqual(returned.checks, []);
  assert.match(returned.notice, /still missing/);
  assert.equal(relayCanAdvance(returned), false);
});

test('Signet requires review of missing evidence and only records an incomplete outcome', () => {
  const initial = createSignetState();
  assert.equal(transitionSignet(initial, action('CHECK', 'structure')), initial);
  assert.equal(transitionSignet(initial, action('REVIEW')).phase, 'open');
  for (const profile of signetProfiles) {
    let state = reviewedSignet(profile.id);
    assert.ok(profile.documents.some((document) => document.status === 'Missing evidence'));
    state = transitionSignet(state, action('REVIEW'));
    assert.equal(state.phase, 'incomplete');
    assert.match(state.notice, /not verified or certified/);
    assert.equal(transitionSignet(state, action('VERIFY')), state);
    assert.equal(transitionSignet(state, action('REOPEN')).phase, 'open');
  }
});

test('Signet changing entities reopens a distinct review and clears per-entity acknowledgements', () => {
  const complete = transitionSignet(reviewedSignet(), action('REVIEW'));
  const holding = transitionSignet(complete, action('PROFILE', 'holding'));
  assert.equal(holding.phase, 'open');
  assert.deepEqual(holding.checked, []);
  assert.deepEqual(holding.inspected, []);
  assert.ok(holding.history.length > complete.history.length);
  assert.deepEqual(transitionSignet(holding, action('RESET')), createSignetState());
});

test('workspaces disclose synthetic data and local review boundaries in server-rendered HTML', () => {
  for (const html of [renderAIWorkforce(), renderRelayExperience(), renderSignetExperience()]) {
    assert.match(html, /data-workflow="(?:ai|relay|signet)"/);
    assert.match(html, /Reset demonstration/);
    assert.match(html, /role="status"/);
    assert.match(html, /future concept|Future concept/);
    assert.match(html, /fictional|fiction/);
    assert.doesNotMatch(html, /<form|type="file"|contenteditable|https?:\/\//);
    assert.doesNotMatch(html, /Bramvox|Splendrel|502\.0|242\.0|260\.0|116\.0|21\.62/);
  }
  assert.match(renderWorkflowHero('relay'), /Financial workflows with clearer context and control\./);
  assert.match(renderWorkflowHero('signet'), /Know which institution, entity, and record you are working with\./);
});
