import test from './helpers/test-with-references.mjs';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {createHash} from 'node:crypto';
import {renderTraceViewer,traceViewerSource} from '../lib/trace-viewer.mjs';
import {TRACE_STAGES,TRACE_CONTEXTS,createTraceState,transitionTrace,canApproveTrace,traceStageContent} from '../content/trace-samples.mjs';
import {workshopRecords,relayInstruction,signetProfiles} from '../content/workflow-samples.mjs';

test('Cairn source provenance points to actual retrieved diagram/node source and retained SVG geometry',()=>{
 const source=readFileSync(traceViewerSource.file);assert.equal(createHash('sha256').update(source).digest('hex'),traceViewerSource.sha256);
 for(const selector of ['framer-hALNQ','framer-2ad2Z','framer-28djrp','framer-tx8k1g','framer-6zv9fw'])assert.ok(source.toString().includes(selector));
 const symbols=readFileSync('references/cairn-public/trace-symbols.svg','utf8'),html=renderTraceViewer();
 const paths=[...html.matchAll(/\bd="([^"]+)"/g)].map(m=>m[1]);assert.ok(paths.length>16);
 for(const path of paths.filter(p=>p!=='M3 10h13m-5-5 5 5-5 5'))assert.ok(symbols.includes(`d="${path}"`),path);
 assert.match(traceViewerSource.status,/not supplied Qarin ZIP/);
});
test('five contexts reuse existing synthetic notes without attaching them to canonical cases',()=>{
 assert.equal(TRACE_STAGES.length,8);assert.equal(Object.keys(TRACE_CONTEXTS).length,5);
 assert.deepEqual(TRACE_CONTEXTS.credit.records,workshopRecords);assert.equal(TRACE_CONTEXTS.relay.records[0].text,relayInstruction.records[0].text);assert.equal(TRACE_CONTEXTS.signet.records[0].text,signetProfiles[0].documents[0].text);
 for(const kind of Object.keys(TRACE_CONTEXTS)){for(let i=0;i<8;i++){const content=traceStageContent(kind,i);assert.equal(content.id,TRACE_STAGES[i].id);assert.ok(content.body.length>10)}assert.doesNotMatch(JSON.stringify(TRACE_CONTEXTS[kind]),/Bramvox|Splendrel|\$502|\$116/)}
});
test('completion selection cannot fabricate a review outcome and approval requires every basis note plus acknowledgement',()=>{
 let state=createTraceState();state=transitionTrace(state,{type:'SELECT',value:7});assert.equal(state.phase,'exploring');assert.match(state.notice,/No local review decision/);assert.equal(canApproveTrace(state),false);
 state=transitionTrace(state,{type:'SELECT',value:6});assert.equal(state.phase,'review');state=transitionTrace(state,{type:'DECISION',value:'approved'});assert.equal(state.phase,'review');assert.equal(state.stage,6);
 state=transitionTrace(state,{type:'ACKNOWLEDGE',value:true});assert.equal(canApproveTrace(state),false);
 for(const record of workshopRecords)state=transitionTrace(state,{type:'INSPECT',value:record.id});assert.equal(canApproveTrace(state),true);
 state=transitionTrace(state,{type:'DECISION',value:'approved'});assert.equal(state.phase,'approved');assert.equal(state.stage,7);assert.match(state.notice,/No institutional approval or source verification/);assert.equal(canApproveTrace(state),false);
});
test('reject, further review, reopen and reset remain reversible local states',()=>{
 for(const decision of ['rejected','changes']){let state=createTraceState('relay');state=transitionTrace(state,{type:'SELECT',value:6});state=transitionTrace(state,{type:'NOTE',value:'Keep the missing schedule visible.'});state=transitionTrace(state,{type:'DECISION',value:decision});assert.equal(state.phase,decision);assert.equal(state.stage,7);state=transitionTrace(state,{type:'REOPEN'});assert.equal(state.phase,'review');assert.equal(state.note,'Keep the missing schedule visible.');assert.ok(state.history.length>0);state=transitionTrace(state,{type:'RESET'});assert.deepEqual(state,createTraceState('relay'))}
});
test('invalid actions cannot escape the model and notes stay bounded',()=>{
 const state=createTraceState();assert.equal(transitionTrace(state,{type:'SELECT',value:99}),state);assert.equal(transitionTrace(state,{type:'SELECT',value:'6'}),state);assert.equal(transitionTrace(state,{type:'DECISION',value:'approved'}),state);assert.equal(transitionTrace(state,{type:'INSPECT',value:'unknown'}),state);assert.equal(transitionTrace(state,{type:'NOTE',value:'x'.repeat(1000)}).note.length,500);assert.throws(()=>createTraceState('unknown'),RangeError);
});
test('rendered trace has complete accessible linked stages and clear nonoperational boundaries',()=>{
 for(const kind of Object.keys(TRACE_CONTEXTS)){const html=renderTraceViewer({kind});assert.equal((html.match(/data-trace-stage="\d"/g)||[]).length,8);assert.equal((html.match(/aria-selected="true"/g)||[]).length,1);assert.equal((html.match(/data-trace-record=/g)||[]).length,3);assert.match(html,/Scripted local illustration\. No AI execution/);assert.match(html,/Refresh clears its local state/);assert.match(html,new RegExp(`id="trace-${kind}-panel"`));assert.doesNotMatch(html,/<iframe|<script|src="https?:/);}
 assert.throws(()=>renderTraceViewer({idPrefix:'"><script>'}),RangeError);
});
