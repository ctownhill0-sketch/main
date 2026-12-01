import {
  workforceRoles, workshopRecords, getRole, getTask, createWorkforceState, transitionWorkforce,
  relayInstruction, relayPhases, createRelayState, transitionRelay, relayCanAdvance,
  getSignetProfile, createSignetState, transitionSignet,
} from '../content/workflow-samples.mjs';

// The browser uses textContent/DOM nodes for every sample and user-entered note.
// There are no timers, model requests, storage writes, uploads or form actions.
const bound = new WeakSet();
const find = (root, selector) => root.querySelector(selector);
const each = (root, selector, callback) => root.querySelectorAll(selector).forEach(callback);
const text = (element, value = '') => { if (element && element.textContent !== String(value)) element.textContent = String(value); };
const put = (root, selector, value) => text(find(root, selector), value);
const visible = (root, selector, value) => each(root, selector, (element) => { element.hidden = !value; });
const disabled = (root, selector, value) => each(root, selector, (element) => { element.disabled = value; });
const phaseLabels = { ready: 'Ready to start', working: 'Manual walkthrough', interrupted: 'Interrupted', review: 'Human review', approved: 'Approved locally', rejected: 'Rejected locally', changes: 'Changes requested', prepared: 'Prepared', checked: 'Records checked', exception: 'Exception review', recorded: 'Recorded locally' };

function updateHistory(root, state) {
  const list = find(root, '[data-wf-history-list]');
  const signature = state.history.map((item) => item.label).join('\u001f');
  if (list.dataset.signature === signature) return;
  list.dataset.signature = signature;
  const fragment = document.createDocumentFragment();
  state.history.forEach((item, index) => {
    const li = document.createElement('li');
    const number = document.createElement('span');
    number.textContent = String(index + 1).padStart(2, '0');
    const copy = document.createElement('p');
    copy.textContent = item.label;
    li.append(number, copy);
    fragment.append(li);
  });
  list.replaceChildren(fragment);
  visible(root, '[data-wf-history-empty]', state.history.length === 0);
  put(root, '[data-wf-history-count]', `${state.history.length} ${state.history.length === 1 ? 'event' : 'events'}`);
}

function updateStages(root, current, complete = false) {
  each(root, '[data-wf-stage]', (element) => {
    const index = Number(element.dataset.wfStage);
    const done = index < current || (complete && index === current);
    element.dataset.state = done ? 'complete' : index === current ? 'current' : 'upcoming';
    if (index === current) element.setAttribute('aria-current', 'step'); else element.removeAttribute('aria-current');
    text(find(element, '[data-wf-stage-status]'), done ? 'Complete locally' : index === current ? 'Current' : 'Upcoming');
  });
}

function updateNote(root, note, terminal) {
  const input = find(root, '[data-wf-note]');
  if (input && input.value !== note) input.value = note;
  if (input) input.readOnly = terminal;
  visible(root, '[data-wf-saved-note]', terminal && Boolean(note.trim()));
  put(root, '[data-wf-saved-note-text]', note);
}

function updateAI(root, state) {
  const role = getRole(state.role), task = getTask(state);
  put(root, '[data-wf-role-name]', role.name);
  put(root, '[data-wf-role-scope]', role.scope);
  put(root, '[data-wf-role-boundary]', role.boundary);
  put(root, '[data-wf-task-question]', task.question);
  each(root, '[data-wf-action="ROLE"]', (button) => {
    const selected = button.dataset.value === role.id;
    button.setAttribute('aria-pressed', String(selected));
    text(find(button, 'small'), selected ? 'Selected analyst' : 'Explore role');
  });
  const taskSelect = find(root, '[data-wf-task]');
  if (taskSelect.dataset.role !== role.id) {
    taskSelect.replaceChildren(...role.tasks.map((item) => {
      const option = document.createElement('option'); option.value = item.id; option.textContent = item.label; return option;
    }));
    taskSelect.dataset.role = role.id;
  }
  taskSelect.value = state.task;
  each(root, '[data-wf-permission]', (input) => {
    input.checked = state.scope.includes(input.value);
    input.disabled = state.phase !== 'ready';
  });
  each(root, '[data-wf-required]', (element) => {
    const required = task.records.includes(element.dataset.wfRequired);
    text(element, required ? 'Required for this task' : 'Optional for this task');
    element.dataset.required = String(required);
  });
  const selectedRecord = workshopRecords.find((record) => record.id === state.record && state.scope.includes(record.id)) || workshopRecords.find((record) => state.scope.includes(record.id));
  each(root, '[data-wf-action="RECORD"]', (button) => {
    button.disabled = !state.scope.includes(button.dataset.value);
    button.setAttribute('aria-pressed', String(button.dataset.value === selectedRecord?.id));
  });
  put(root, '[data-wf-record-reference]', selectedRecord?.reference || 'PERMISSION SCOPE EMPTY');
  put(root, '[data-wf-record-label]', selectedRecord?.label || 'No sample record permitted');
  put(root, '[data-wf-record-text]', selectedRecord?.text || 'Permit at least the source notes required for the selected task. The walkthrough cannot start without them.');
  put(root, '[data-wf-record-limitation]', selectedRecord?.limitation || 'No external source can be accessed from this demonstration.');
  const proposalOpen = ['review', 'approved', 'rejected', 'changes'].includes(state.phase);
  visible(root, '[data-wf-proposal-empty]', !proposalOpen);
  visible(root, '[data-wf-proposal-body]', proposalOpen);
  put(root, '[data-wf-finding]', task.finding);
  put(root, '[data-wf-inference]', task.inference);
  put(root, '[data-wf-missing]', task.missing);
  const citations = find(root, '[data-wf-citations]');
  if (citations.dataset.task !== `${role.id}:${task.id}`) {
    citations.dataset.task = `${role.id}:${task.id}`;
    citations.replaceChildren(...task.records.map((id) => {
      const button = document.createElement('button'); button.type = 'button'; button.dataset.wfAction = 'RECORD'; button.dataset.value = id; button.textContent = workshopRecords.find((record) => record.id === id).reference; return button;
    }));
  }
  updateStages(root, state.stage, ['approved', 'rejected', 'changes'].includes(state.phase));
  visible(root, '[data-wf-action="START"]', state.phase === 'ready');
  visible(root, '[data-wf-action="NEXT"]', state.phase === 'working');
  put(root, '[data-wf-action="NEXT"]', state.stage === 0 ? 'Inspect sample evidence' : 'Open prewritten proposal');
  visible(root, '[data-wf-action="INTERRUPT"]', state.phase === 'working');
  visible(root, '[data-wf-action="RESUME"]', state.phase === 'interrupted');
  visible(root, '[data-wf-action="DECISION"]', state.phase === 'review');
  visible(root, '[data-wf-action="REVISE"]', state.phase === 'changes');
  visible(root, '[data-wf-action="REOPEN"]', ['approved', 'rejected'].includes(state.phase));
  const terminal = ['approved', 'rejected'].includes(state.phase);
  updateNote(root, state.notes, terminal);
  visible(root, '.sw-wf-note', !terminal);
  root.dataset.phase = state.phase;
  put(root, '[data-wf-notice]', state.notice);
  updateHistory(root, state);
}

function updateRelay(root, state) {
  const record = relayInstruction.records.find((item) => item.id === state.record);
  put(root, '[data-wf-record-label]', record.label);
  put(root, '[data-wf-record-text]', record.text);
  put(root, '.sw-wf-current-state', phaseLabels[state.phase]);
  put(root, '[data-wf-phase]', phaseLabels[state.phase]);
  each(root, '[data-wf-action="RECORD"]', (button) => button.setAttribute('aria-pressed', String(button.dataset.value === state.record && state.inspected.includes(state.record))));
  each(root, '[data-wf-check-label]', (element) => {
    const id = element.dataset.wfCheckLabel;
    text(element, state.checks.includes(id) ? 'Reviewed locally' : state.inspected.includes(id) ? 'Inspected · Review acknowledgement needed' : 'Not yet inspected');
  });
  each(root, '[data-wf-action="CHECK"]', (button) => {
    button.disabled = state.phase !== 'prepared' || !state.inspected.includes(button.dataset.value) || state.checks.includes(button.dataset.value);
    text(button, state.checks.includes(button.dataset.value) ? 'Reviewed' : 'Mark reviewed');
  });
  updateStages(root, Math.max(0, relayPhases.indexOf(state.phase)), state.phase === 'recorded');
  if (['review', 'recorded'].includes(state.phase)) put(root, '[data-wf-stage="2"] [data-wf-stage-status]', 'Reviewed · Gap remains open');
  visible(root, '[data-wf-exception]', state.phase === 'exception');
  put(root, '[data-wf-disposition]', state.disposition === 'carry' ? 'Exception retained. Continue to the review-only handoff.' : 'No disposition selected.');
  each(root, '[data-wf-action="DISPOSITION"]', (button) => { button.setAttribute('aria-pressed', String(button.dataset.value === state.disposition)); });
  visible(root, '[data-wf-action="ADVANCE"]', ['prepared', 'checked', 'exception'].includes(state.phase));
  disabled(root, '[data-wf-action="ADVANCE"]', !relayCanAdvance(state));
  put(root, '[data-wf-action="ADVANCE"]', state.phase === 'checked' ? 'Review the open exception' : state.phase === 'exception' ? 'Prepare review-only handoff' : 'Complete record checks');
  visible(root, '[data-wf-action="DECISION"]', state.phase === 'review');
  visible(root, '[data-wf-action="REOPEN"]', state.phase === 'recorded');
  updateNote(root, state.note, state.phase === 'recorded');
  visible(root, '.sw-wf-note', state.phase !== 'recorded');
  root.dataset.phase = state.phase;
  put(root, '[data-wf-notice]', state.notice);
  updateHistory(root, state);
}

function updateSignet(root, state) {
  const profile = getSignetProfile(state), record = profile.documents.find((item) => item.id === state.document);
  each(root, '[data-wf-action="PROFILE"]', (button) => button.setAttribute('aria-pressed', String(button.dataset.value === state.profile)));
  put(root, '[data-wf-profile-name]', profile.name);
  put(root, '[data-wf-profile-type]', profile.type);
  put(root, '[data-wf-parent]', profile.parent);
  const parentNode = find(root, '[data-wf-parent]')?.parentElement;
  if (parentNode) parentNode.hidden = profile.parent === 'Not supplied';
  visible(root, '.sw-wf-relationship-line', profile.parent !== 'Not supplied');
  put(root, '.sw-wf-entity-relationship>div:last-child small', profile.parent === 'Not supplied' ? 'Parent and ownership not supplied' : 'No ownership percentage supplied');
  put(root, '[data-wf-entity-name]', profile.name);
  put(root, '[data-wf-identifier]', profile.identifier);
  put(root, '[data-wf-ownership]', profile.ownership);
  put(root, '[data-wf-representatives]', profile.representatives);
  put(root, '[data-wf-profile-status]', state.phase === 'incomplete' ? 'Incomplete review recorded · Evidence outstanding' : 'Review open · Evidence outstanding');
  profile.documents.forEach((item) => {
    put(root, `[data-wf-document-label="${item.id}"]`, item.label);
    put(root, `[data-wf-document-status="${item.id}"]`, `${item.status}${state.checked.includes(item.id) ? ' · Reviewed locally' : ''}`);
  });
  each(root, '[data-wf-action="DOCUMENT"]', (button) => button.setAttribute('aria-pressed', String(button.dataset.value === state.document && state.inspected.includes(state.document))));
  each(root, '[data-wf-action="CHECK"]', (button) => {
    button.disabled = state.phase !== 'open' || !state.inspected.includes(button.dataset.value) || state.checked.includes(button.dataset.value);
    text(button, state.checked.includes(button.dataset.value) ? 'Reviewed' : 'Mark reviewed');
  });
  put(root, '[data-wf-document-category]', record.category);
  put(root, '[data-wf-document-text]', record.text);
  put(root, '[data-wf-document-limitation]', `${record.status} · ${record.status === 'Missing evidence' ? 'No verification conclusion is possible' : 'Not an authenticated institutional document'}`);
  visible(root, '[data-wf-action="REVIEW"]', state.phase === 'open');
  disabled(root, '[data-wf-action="REVIEW"]', !profile.documents.every((item) => state.checked.includes(item.id)));
  visible(root, '[data-wf-action="REOPEN"]', state.phase === 'incomplete');
  updateNote(root, state.note, state.phase === 'incomplete');
  visible(root, '.sw-wf-note', state.phase !== 'incomplete');
  root.dataset.phase = state.phase;
  put(root, '[data-wf-notice]', state.notice);
  updateHistory(root, state);
}

function bind(root) {
  if (bound.has(root)) return;
  bound.add(root);
  const kind = root.dataset.workflow;
  const config = kind === 'ai' ? [createWorkforceState, transitionWorkforce, updateAI] : kind === 'relay' ? [createRelayState, transitionRelay, updateRelay] : [createSignetState, transitionSignet, updateSignet];
  let state = config[0]();
  const update = () => config[2](root, state);
  const dispatch = (action) => { state = config[1](state, action); update(); };
  root.addEventListener('click', (event) => {
    const button = event.target.closest('button[data-wf-action]');
    if (!button || !root.contains(button) || button.disabled || button.hidden) return;
    const action = button.dataset.wfAction;
    dispatch({ type: action, value: button.dataset.value });
    if (button.hidden || button.disabled) {
      const next = [...root.querySelectorAll('.sw-wf-control-strip button')].find((item) => !item.hidden && !item.disabled);
      if (next) next.focus({ preventScroll: true });
      else if (button.disabled) {
        const related = button.closest('.sw-wf-review-records > div')?.querySelector('button:not([disabled])');
        related?.focus({ preventScroll: true });
      }
    }
  });
  root.addEventListener('change', (event) => {
    const target = event.target;
    if (target.matches('[data-wf-task]')) dispatch({ type: 'TASK', value: target.value });
    if (target.matches('[data-wf-permission]')) dispatch({ type: 'SCOPE', value: target.value });
  });
  root.addEventListener('input', (event) => {
    if (event.target.matches('[data-wf-note]')) dispatch({ type: 'NOTE', value: event.target.value });
  });
  update();
  root.dataset.workflowBound = 'true';
}

function scan(node = document) {
  if (node.nodeType === Node.ELEMENT_NODE && node.matches('[data-workflow]')) bind(node);
  node.querySelectorAll?.('[data-workflow]').forEach(bind);
}
scan();
new MutationObserver((mutations) => {
  for (const mutation of mutations) for (const node of mutation.addedNodes) if (node.nodeType === Node.ELEMENT_NODE) scan(node);
}).observe(document.documentElement, { childList: true, subtree: true });
