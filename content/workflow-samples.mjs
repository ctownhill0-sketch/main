/**
 * Authored synthetic workshop records, expressly authorized for this public
 * concept demonstration. None describes a real institution or person. These
 * records are unrelated to the canonical Bramvox and Splendrel aggregates.
 * State is deterministic and in-memory; it invokes no model or remote service.
 */
export const workshopRecords = [
  { id: 'packet', label: 'Workshop packet index', category: 'Synthetic source note', reference: 'WORKSHOP · PACKET', text: 'The exercise packet contains a draft terms note and a review-routing note. The referenced amendment is not included. This index is a prewritten sample, not an extracted institutional record.', limitation: 'Packet completeness cannot be established from this index.' },
  { id: 'terms', label: 'Draft terms note', category: 'Synthetic source note', reference: 'WORKSHOP · TERMS', text: 'The sample review cadence is quarterly. The note refers to an amendment for the final covenant definition. The amendment is absent from this exercise. No loan, financial amount or executed agreement is represented.', limitation: 'The final covenant wording and any binding obligation remain unknown.' },
  { id: 'routing', label: 'Review-routing note', category: 'Synthetic source note', reference: 'WORKSHOP · ROUTING', text: 'A preparer assembles the packet. A separate human reviewer considers open questions before any next step. This workshop authorizes read-only review and local notes only; it provides no transaction authority.', limitation: 'A role category is not proof of a person’s authority.' },
];
const task = (id, label, question, records, finding, inference, missing) => ({ id, label, question, records, finding, inference, missing });
export const workforceRoles = [
  { id: 'credit', name: 'AI Credit Analyst', short: 'Credit', scope: 'Read permitted terms, organize borrower context, compare provisions and prepare questions for a credit professional.', boundary: 'Cannot grant credit, determine covenant compliance or approve a facility.', tasks: [
    task('terms-review', 'Prepare a terms review', 'What can a reviewer conclude from the draft terms note?', ['packet', 'terms'], 'The terms note specifies a quarterly review cadence and references an absent amendment.', 'A reviewer should obtain the amendment before assessing the final covenant definition.', 'Final covenant wording and the amendment are not available.'),
    task('covenant-questions', 'Build covenant questions', 'Which questions should a credit reviewer resolve?', ['terms', 'routing'], 'The terms note defers the final covenant definition to an amendment. The routing note requires separate human review.', 'Ask which definition governs and who will review the missing amendment.', 'No covenant calculation or compliance assessment can be supported.'),
  ] },
  { id: 'risk', name: 'AI Risk Analyst', short: 'Risk', scope: 'Inspect permitted dependencies, organize unresolved risks and prepare bounded scenario questions.', boundary: 'Cannot issue a risk rating, independently validate exposure or make a risk decision.', tasks: [
    task('evidence-gap', 'Inspect an evidence gap', 'Where does the exercise depend on a missing record?', ['packet', 'terms'], 'The packet index and terms note both identify the referenced amendment as absent.', 'Treat the missing definition as an unresolved dependency for human review.', 'The effect of the missing amendment is unknown; no risk magnitude is inferred.'),
    task('review-dependency', 'Review an operational dependency', 'Which human review dependency remains open?', ['packet', 'routing'], 'The routing note calls for a separate reviewer after packet assembly.', 'Confirm the packet is complete before a reviewer considers the next step.', 'No reviewer identity or actual authorization is supplied.'),
  ] },
  { id: 'research', name: 'AI Research Analyst', short: 'Research', scope: 'Organize an approved source set, compare record categories and prepare preliminary findings.', boundary: 'Cannot browse external sources or treat preliminary research as a verified conclusion.', tasks: [
    task('source-map', 'Map the available sources', 'Which records are present and which are absent?', ['packet', 'terms', 'routing'], 'The workshop includes an index, a draft terms note and a routing note. The amendment is absent.', 'Separate the present notes from the missing primary record when summarizing the packet.', 'The notes do not establish an institution, an agreement or actual ownership.'),
    task('research-questions', 'Prepare research questions', 'What would a researcher request next?', ['packet', 'terms'], 'The packet lists a draft note with a reference to a record outside the sample.', 'Request the amendment and its provenance before extending the analysis.', 'No external research or new source discovery has been performed.'),
  ] },
  { id: 'document', name: 'AI Document Analyst', short: 'Document', scope: 'Locate permitted sample provisions, compare wording and retain explicit source references.', boundary: 'Cannot ingest private files, provide legal advice or infer absent contract language.', tasks: [
    task('clause-question', 'Review a clause reference', 'What supports the cadence statement and what is unresolved?', ['terms'], 'The sample terms note says the review cadence is quarterly and refers elsewhere for the final definition.', 'Keep the cadence statement distinct from the unresolved definition.', 'The referenced amendment and executed contract are unavailable.'),
    task('packet-consistency', 'Compare packet references', 'Do the index and draft note describe the same missing item?', ['packet', 'terms'], 'Both sample notes refer to the amendment as missing from the workshop.', 'The two references are consistent about absence; consistency does not authenticate either note.', 'No document authenticity or legal effect has been established.'),
  ] },
  { id: 'operations', name: 'AI Operations Analyst', short: 'Operations', scope: 'Assemble review packets, track exceptions and summarize local workflow status.', boundary: 'Cannot initiate a payment, route a real approval or change a settlement instruction.', tasks: [
    task('review-packet', 'Prepare a review packet', 'What should accompany the human-review handoff?', ['packet', 'routing'], 'The index records an absent amendment. The routing note requires separate human review.', 'Include the missing-record exception in the handoff and keep the packet in review.', 'No real assignment, approval or delivery is made.'),
    task('exception-summary', 'Summarize an exception', 'Which exception prevents a complete review packet?', ['packet', 'terms', 'routing'], 'The amendment is absent and no actual reviewer identity is provided.', 'Keep both gaps visible rather than presenting the packet as complete.', 'Document completeness and actual authority remain unresolved.'),
  ] },
];
const event = (state, label, patch = {}) => ({ ...state, ...patch, history: [...state.history, { sequence: state.history.length + 1, label }].slice(-80) });
export const getRole = (id) => workforceRoles.find((role) => role.id === id);
export const getTask = (state) => getRole(state.role)?.tasks.find((item) => item.id === state.task);
export function createWorkforceState() {
  return { role: 'credit', task: 'terms-review', phase: 'ready', stage: 0, scope: ['packet', 'terms'], record: 'packet', notes: '', history: [], notice: 'Choose a role and a task. Every output is prewritten; advance each stage yourself.' };
}
export function transitionWorkforce(state, action = {}) {
  const currentTask = getTask(state);
  if (action.type === 'RESET') return createWorkforceState();
  if (action.type === 'ROLE' && getRole(action.value)) {
    const next = getRole(action.value);
    return event(state, `Selected ${next.name}.`, { role: next.id, task: next.tasks[0].id, scope: [...next.tasks[0].records], record: next.tasks[0].records[0], phase: 'ready', stage: 0, notes: '', notice: 'Role changed. Review the source permissions before starting.' });
  }
  if (action.type === 'TASK' && getRole(state.role).tasks.some((item) => item.id === action.value)) {
    const next = getRole(state.role).tasks.find((item) => item.id === action.value);
    return event(state, `Selected task: ${next.label}.`, { task: next.id, scope: [...next.records], record: next.records[0], phase: 'ready', stage: 0, notes: '', notice: 'Task changed. Only the selected sample records are permitted.' });
  }
  if (action.type === 'SCOPE' && state.phase === 'ready' && workshopRecords.some((record) => record.id === action.value)) {
    const selected = state.scope.includes(action.value);
    return event(state, `${selected ? 'Removed' : 'Permitted'} sample record: ${workshopRecords.find((record) => record.id === action.value).label}.`, { scope: selected ? state.scope.filter((id) => id !== action.value) : [...state.scope, action.value], notice: 'Permission scope updated locally.' });
  }
  if (action.type === 'RECORD' && state.scope.includes(action.value)) return { ...state, record: action.value };
  if (action.type === 'NOTE') return { ...state, notes: String(action.value || '').slice(0, 800) };
  if (action.type === 'START' && state.phase === 'ready') {
    const missing = currentTask.records.filter((id) => !state.scope.includes(id));
    if (missing.length) return { ...state, notice: 'This task needs the records listed below. Permit them or select another task.' };
    return event(state, 'Started the manually advanced concept workflow. No model invoked.', { phase: 'working', stage: 0, notice: 'Scope checked locally. Continue to inspect the prewritten sample evidence.' });
  }
  if (action.type === 'NEXT' && state.phase === 'working') {
    const nextStage = Math.min(state.stage + 1, 2);
    return event(state, nextStage === 1 ? 'Opened the sample-evidence stage.' : 'Opened the prewritten proposal for human review.', { stage: nextStage, phase: nextStage === 2 ? 'review' : 'working', notice: nextStage === 2 ? 'Prewritten proposal ready. A human decision is required in this demonstration.' : 'Read the synthetic notes and their limitations, then open the proposal.' });
  }
  if (action.type === 'INTERRUPT' && state.phase === 'working') return event(state, 'Interrupted the local walkthrough.', { phase: 'interrupted', notice: 'Walkthrough paused. Nothing continues in the background.' });
  if (action.type === 'RESUME' && state.phase === 'interrupted') return event(state, 'Resumed the local walkthrough.', { phase: 'working', notice: 'Continue manually from the same stage.' });
  if (action.type === 'DECISION' && state.phase === 'review' && ['approved', 'rejected', 'changes'].includes(action.value)) {
    const labels = { approved: 'Approved the illustrative review packet locally.', rejected: 'Rejected the illustrative proposal locally.', changes: 'Requested changes to the illustrative proposal locally.' };
    return event(state, labels[action.value], { phase: action.value, notice: `${labels[action.value]} This is not a financial or institutional approval.` });
  }
  if (action.type === 'REVISE' && state.phase === 'changes') return event(state, 'Reopened the same prewritten proposal for review.', { phase: 'review', notice: 'The same prewritten proposal is open with your local note. No new text was generated.' });
  if (action.type === 'REOPEN' && ['approved', 'rejected'].includes(state.phase)) return event(state, 'Reversed the local decision and reopened review.', { phase: 'review', notice: 'Previous local decision reversed. Review the same prewritten proposal again.' });
  return state;
}

export const relayInstruction = {
  name: 'Workshop instruction review', reference: 'RELAY · EXERCISE', sender: 'Fictional preparation team', recipient: 'Fictional review team', purpose: 'Review a change to the sample review-routing packet.', dependency: 'Supporting schedule absent', settlement: 'Outside the demonstration',
  records: [
    { id: 'instruction', label: 'Instruction note', text: 'This fictional note requests a review of the packet-routing sequence. It contains no account, beneficiary, payment amount, settlement date or executable instruction.' },
    { id: 'authority', label: 'Authority category note', text: 'The workshop assigns separate preparer and reviewer categories. No real individual, signatory or institution is authorized by this sample.' },
    { id: 'exception', label: 'Missing schedule exception', text: 'The referenced supporting schedule is absent. The only permitted continuation is to carry this exception into a review-only handoff or return the packet to preparation.' },
  ],
};
export const relayPhases = ['prepared', 'checked', 'exception', 'review', 'recorded'];
export function createRelayState() { return { phase: 'prepared', record: 'instruction', inspected: [], checks: [], disposition: '', note: '', history: [], notice: 'Inspect each synthetic record before checking the packet.' }; }
export function relayCanAdvance(state) {
  if (state.phase === 'prepared') return relayInstruction.records.every((record) => state.inspected.includes(record.id) && state.checks.includes(record.id));
  if (state.phase === 'checked') return true;
  if (state.phase === 'exception') return state.disposition === 'carry';
  return false;
}
export function transitionRelay(state, action = {}) {
  if (action.type === 'RESET') return createRelayState();
  if (action.type === 'RECORD' && relayInstruction.records.some((record) => record.id === action.value)) return event(state, `Inspected ${relayInstruction.records.find((record) => record.id === action.value).label}.`, { record: action.value, inspected: [...new Set([...state.inspected, action.value])], notice: 'Synthetic record opened. You may record that you reviewed it.' });
  if (action.type === 'CHECK' && state.phase === 'prepared' && state.inspected.includes(action.value) && relayInstruction.records.some((record) => record.id === action.value)) return event(state, `Recorded review of ${relayInstruction.records.find((record) => record.id === action.value).label}.`, { checks: [...new Set([...state.checks, action.value])], notice: 'Review acknowledgement recorded locally. It does not authenticate the record.' });
  if (action.type === 'NOTE') return { ...state, note: String(action.value || '').slice(0, 800) };
  if (action.type === 'ADVANCE' && state.phase === 'prepared' && relayCanAdvance(state)) return event(state, 'Completed local supporting-record checks.', { phase: 'checked', notice: 'The packet still has an open exception. Review it before a handoff.' });
  if (action.type === 'ADVANCE' && state.phase === 'checked') return event(state, 'Opened the missing-schedule exception.', { phase: 'exception', record: 'exception', notice: 'Choose whether to carry the unresolved gap to a review-only handoff or return the packet.' });
  if (action.type === 'DISPOSITION' && state.phase === 'exception' && ['carry', 'return'].includes(action.value)) {
    if (action.value === 'return') return event(state, 'Returned the packet to preparation with the exception open.', { phase: 'prepared', checks: [], disposition: '', notice: 'Packet returned. Reinspect and acknowledge the sample records to continue. The schedule is still missing.' });
    return event(state, 'Retained the missing-schedule exception for review-only handoff.', { disposition: 'carry', notice: 'The gap will remain visible in the human-review packet.' });
  }
  if (action.type === 'ADVANCE' && state.phase === 'exception' && relayCanAdvance(state)) return event(state, 'Prepared a review-only handoff with the exception visible.', { phase: 'review', notice: 'Human review is now available. No external assignment or settlement action has occurred.' });
  if (action.type === 'DECISION' && state.phase === 'review' && ['record', 'return'].includes(action.value)) {
    if (action.value === 'return') return event(state, 'Reviewer returned the packet for changes.', { phase: 'prepared', checks: [], disposition: '', notice: 'Reopened preparation. The unresolved exception remains.' });
    return event(state, 'Recorded a local demonstration review. Exception remains unresolved.', { phase: 'recorded', notice: 'Local review recorded with an open exception. No instruction approved for execution; no transaction or settlement occurred.' });
  }
  if (action.type === 'REOPEN' && state.phase === 'recorded') return event(state, 'Reopened the local review record.', { phase: 'review', notice: 'Review reopened. The missing schedule remains unresolved.' });
  return state;
}

export const signetProfiles = [
  { id: 'alder', name: 'Alderpoint Workshop Entity', type: 'Fictional corporate-entity category', parent: 'Workshop Holding Entity', ownership: 'Parent relationship described in a synthetic structure note. No beneficial-owner evidence is supplied.', representatives: 'Representative category only; no real person, identifier or identity document.', identifier: 'No official identifier supplied', documents: [
    { id: 'structure', label: 'Structure note', category: 'Ownership documentation', text: 'This synthetic structure note associates Alderpoint Workshop Entity with Workshop Holding Entity. It supplies no ownership percentage, official registry extract or beneficial-owner identity.', status: 'Sample note present' },
    { id: 'mandate', label: 'Representative category note', category: 'Authorized representatives', text: 'The exercise includes a representative category to explain permission boundaries. It identifies no person and establishes no actual representation authority.', status: 'Sample note present' },
    { id: 'beneficial', label: 'Beneficial-ownership evidence', category: 'Beneficial ownership', text: 'No beneficial-ownership record is included. Keep the question open. The demonstration cannot establish control, beneficial ownership or identity.', status: 'Missing evidence' },
  ] },
  { id: 'holding', name: 'Workshop Holding Entity', type: 'Fictional holding-entity category', parent: 'Not supplied', ownership: 'The sample describes a relationship to Alderpoint Workshop Entity; the holding entity’s own ownership is not supplied.', representatives: 'No representative record supplied.', identifier: 'No official identifier supplied', documents: [
    { id: 'structure', label: 'Holding relationship note', category: 'Corporate structure', text: 'This synthetic note describes Workshop Holding Entity as the parent category in the workshop relationship. It is not a registry record, and it provides no ownership percentage.', status: 'Sample note present' },
    { id: 'mandate', label: 'Representative evidence', category: 'Authorized representatives', text: 'No representative or mandate record is included for this fictional holding entity. The absence is an open review question.', status: 'Missing evidence' },
    { id: 'beneficial', label: 'Beneficial-ownership evidence', category: 'Beneficial ownership', text: 'No beneficial-ownership record is included for this fictional holding entity. Its ownership and control remain unknown.', status: 'Missing evidence' },
  ] },
];
export function createSignetState() { return { profile: 'alder', document: 'structure', inspected: [], checked: [], phase: 'open', note: '', history: [], notice: 'Inspect the fictional structure and document provenance. Missing evidence remains open.' }; }
export const getSignetProfile = (state) => signetProfiles.find((profile) => profile.id === state.profile);
export function transitionSignet(state, action = {}) {
  if (action.type === 'RESET') return createSignetState();
  if (action.type === 'PROFILE' && signetProfiles.some((profile) => profile.id === action.value)) return event(state, `Selected ${signetProfiles.find((profile) => profile.id === action.value).name}.`, { profile: action.value, document: 'structure', inspected: [], checked: [], phase: 'open', note: '', notice: 'Entity changed. Review its distinct source gaps before recording an outcome.' });
  if (action.type === 'DOCUMENT' && getSignetProfile(state).documents.some((document) => document.id === action.value)) return event(state, `Inspected ${getSignetProfile(state).documents.find((document) => document.id === action.value).label}.`, { document: action.value, inspected: [...new Set([...state.inspected, action.value])], notice: 'Synthetic provenance and limitations are visible below.' });
  if (action.type === 'CHECK' && state.phase === 'open' && state.inspected.includes(action.value) && getSignetProfile(state).documents.some((document) => document.id === action.value)) return event(state, `Recorded review of ${getSignetProfile(state).documents.find((document) => document.id === action.value).label}; no identity verified.`, { checked: [...new Set([...state.checked, action.value])], notice: 'Review step recorded. Missing evidence remains missing.' });
  if (action.type === 'NOTE') return { ...state, note: String(action.value || '').slice(0, 800) };
  if (action.type === 'REVIEW' && state.phase === 'open') {
    if (!getSignetProfile(state).documents.every((document) => state.checked.includes(document.id))) return { ...state, notice: 'Open and acknowledge each document category, including the missing-evidence category, before recording a review.' };
    return event(state, 'Recorded an incomplete identity review with evidence outstanding.', { phase: 'incomplete', notice: 'Incomplete review recorded. This profile is not verified or certified; outstanding evidence is still required.' });
  }
  if (action.type === 'REOPEN' && state.phase === 'incomplete') return event(state, 'Reopened the incomplete identity review.', { phase: 'open', notice: 'Review reopened locally. No evidence was added or verified.' });
  return state;
}
