/** Prewritten teaching workflows. These reuse existing synthetic workshop notes,
 * never canonical financial cases. No model, institutional action or persistence. */
import {workshopRecords,workforceRoles,relayInstruction,signetProfiles} from './workflow-samples.mjs';

export const TRACE_STAGES=Object.freeze([
 ['received','Task received'],['scope','Authorized scope defined'],['documents','Documents inspected'],['terms','Relevant terms identified'],['gaps','Open questions surfaced'],['findings','Preliminary findings assembled'],['review','Human review requested'],['completion','Illustrative review completed']
].map(([id,title])=>Object.freeze({id,title})));
const credit=workforceRoles[0].tasks[0];
const generic={records:workshopRecords,finding:credit.finding,question:credit.inference,missing:credit.missing};
export const TRACE_CONTEXTS=Object.freeze({
 credit:{...generic,title:'A trace that stays open to review.',lead:'Follow a prewritten terms review from its permitted sample records to a local human decision.',task:'Review the synthetic terms packet',scope:'Workshop packet index, draft terms note and review-routing note. Read-only sample material.',status:'AI Workforce · Future concept'},
 atlas:{...generic,title:'From analytical question to human review.',lead:'Inspect how a source boundary and an unresolved document question travel with an illustrative finding.',task:'Inspect the basis of a workshop conclusion',scope:'Three authored workshop notes. Separate from all canonical financial examples.',status:'Atlas · In development'},
 aegis:{...generic,title:'Keep the exception in the trace.',lead:'An evidence gap should remain visible when a risk question is passed to a human reviewer.',task:'Review a missing-record exception',scope:'Three synthetic notes. No live alert, risk rating or financial magnitude is supplied.',status:'Aegis · Experimental / in development'},
 relay:{title:'A handoff with its boundary intact.',lead:'Follow an illustrative packet review without turning a local decision into an executable instruction.',task:relayInstruction.name,scope:'The existing instruction, authority-category and missing-schedule exercise notes. No payment authority.',status:'Relay · Future concept',records:relayInstruction.records.map(r=>({...r,reference:'RELAY · '+r.id.toUpperCase(),limitation:relayInstruction.dependency})),finding:relayInstruction.records[2].text,question:'Carry the missing-schedule exception into a review-only handoff, or request further preparation.',missing:relayInstruction.dependency},
 signet:{title:'Identity questions need a visible basis.',lead:'Follow a fictional structure review while keeping missing ownership and authority evidence explicit.',task:'Review the synthetic identity packet',scope:'The existing fictional structure and representative-category notes. No identity verification.',status:'Signet · Future concept',records:signetProfiles[0].documents.map(r=>({...r,reference:'SIGNET · '+r.id.toUpperCase(),limitation:r.status})),finding:signetProfiles[0].ownership,question:'Request the absent primary identity and authority evidence before drawing a conclusion.',missing:'Beneficial-owner evidence, official identifiers and actual representative authority are not supplied.'}
});
export function traceContext(kind='credit'){const value=TRACE_CONTEXTS[kind];if(!value)throw new RangeError('Unknown trace context');return value}
export function createTraceState(kind='credit'){traceContext(kind);return{kind,stage:0,phase:'exploring',inspected:[],acknowledged:false,note:'',history:[],notice:'Explore the stages. All text is prewritten; nothing runs in the background.'}}
export function canApproveTrace(state){const context=traceContext(state.kind);return state.stage===6&&state.phase==='review'&&state.acknowledged&&context.records.every(r=>state.inspected.includes(r.id))}
const log=(state,label,patch={})=>({...state,...patch,history:[...state.history,{sequence:state.history.length+1,label}].slice(-40)});
export function transitionTrace(state,action={}){
 const context=traceContext(state.kind);
 if(action.type==='RESET')return createTraceState(state.kind);
 if(action.type==='SELECT'&&Number.isInteger(action.value)&&action.value>=0&&action.value<TRACE_STAGES.length){const index=action.value;return log(state,'Opened '+TRACE_STAGES[index].title.toLowerCase()+'.',{stage:index,phase:index===6&&state.phase==='exploring'?'review':state.phase,notice:index===7&&['exploring','review'].includes(state.phase)?'Completion is a view, not a recorded outcome. No local review decision has been made.':'Viewing a prewritten stage. No AI or operational action is executing.'})}
 if(action.type==='INSPECT'&&context.records.some(r=>r.id===action.value)&&!state.inspected.includes(action.value))return log(state,'Opened sample basis: '+context.records.find(r=>r.id===action.value).label+'.',{inspected:[...state.inspected,action.value]});
 if(action.type==='ACKNOWLEDGE')return{...state,acknowledged:Boolean(action.value)};
 if(action.type==='NOTE')return{...state,note:String(action.value??'').slice(0,500)};
 if(action.type==='DECISION'&&state.stage===6&&state.phase==='review'&&['approved','rejected','changes'].includes(action.value)){
  if(action.value==='approved'&&!canApproveTrace(state))return{...state,notice:'Open every sample basis note and acknowledge the unresolved evidence before recording a local decision.'};
  const labels={approved:'Approved the illustrative review packet locally.',rejected:'Rejected the illustrative proposal locally.',changes:'Requested further review of the illustrative proposal.'};
  return log(state,labels[action.value],{phase:action.value,stage:7,notice:labels[action.value]+' No institutional approval or source verification occurred.'});
 }
 if(action.type==='REOPEN'&&['approved','rejected','changes'].includes(state.phase))return log(state,'Reopened the local review; prior disposition is reversed.',{phase:'review',stage:6,notice:'The same prewritten proposal is open again. No new output was generated.'});
 return state;
}
export function traceStageContent(kind,index){
 const c=traceContext(kind),values=[
  ['A bounded question enters the review.',c.task,'This is the sample assignment, not a live job.'],
  ['The permitted source set stays explicit.',c.scope,'Only the authored sample records shown below are available.'],
  ['Read the material, including its limits.',c.records.map(r=>r.label).join(' · '),'Opening a note records a local inspection, not authentication or verification.'],
  ['Distinguish the statement from its effect.',c.finding,'A statement in a teaching note does not establish an executed agreement or legal effect.'],
  ['Keep the unresolved dependency visible.',c.missing,'No absent wording, identity or financial relationship is inferred.'],
  ['A preliminary finding carries its question.',c.question,'The proposed interpretation is prewritten and remains subject to human challenge.'],
  ['A human decision belongs beside the basis.',c.finding,'Review every sample basis note before approving the demonstration packet. Missing evidence remains unresolved.'],
  ['Record the local disposition without overstating it.',c.missing,'A recorded demonstration outcome cannot authorize an institutional action or verify the underlying material.']
 ];
 if(!Number.isInteger(index)||index<0||index>=values.length)throw new RangeError('Unknown trace stage');
 const[title,body,boundary]=values[index];return{...TRACE_STAGES[index],title,body,boundary};
}
export function analystRoleDetails(id='credit'){
 const role=workforceRoles.find(r=>r.id===id);if(!role)throw new RangeError('Unknown analyst role');
 const ids=[...new Set(role.tasks.flatMap(task=>task.records))];
 return{id:role.id,name:role.name,role:role.short+' analysis',function:role.scope,status:'Future concept · No model connected',permittedData:ids.map(id=>workshopRecords.find(record=>record.id===id).label),responsibilities:role.tasks.map(task=>task.question),exampleTasks:role.tasks.map(task=>task.label),reviewRequirements:role.boundary+' A human reviews every illustrative proposal; source gaps remain explicit.'};
}
