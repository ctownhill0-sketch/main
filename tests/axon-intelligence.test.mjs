import test from 'node:test';
import assert from 'node:assert/strict';
import {createAxonExecutionState,reduceAxonExecution,axonStages} from '../runtime/axon-intelligence.js';
import {renderAxonWorkforce,renderAxonEvidence,axonIntelligenceAssets} from '../lib/axon-intelligence.mjs';

test('Axon sequence ends at an outstanding human requirement, never an approved result',()=>{
 let state=reduceAxonExecution(createAxonExecutionState(),{type:'PLAY'});
 for(let i=0;i<4;i++)state=reduceAxonExecution(state,{type:'TICK'});
 assert.deepEqual(state,{index:4,phase:'review'});
 for(let i=0;i<10;i++)state=reduceAxonExecution(state,{type:'TICK'});
 assert.deepEqual(state,{index:4,phase:'review'});
 assert.match(axonStages[state.index].body,/cannot satisfy/);
 assert.equal(reduceAxonExecution(state,{type:'APPROVE'}),state);
});
test('Axon pause freezes the same stage and play resumes it rather than restarting',()=>{
 const start=createAxonExecutionState();let state=reduceAxonExecution(start,{type:'PLAY'});
 state=reduceAxonExecution(state,{type:'TICK'});state=reduceAxonExecution(state,{type:'PAUSE'});
 const paused=state;assert.equal(paused.index,1);
 assert.equal(reduceAxonExecution(paused,{type:'TICK'}),paused);
 state=reduceAxonExecution(paused,{type:'PLAY'});assert.equal(state.index,1);
 state=reduceAxonExecution(state,{type:'TICK'});assert.equal(state.index,2);
 assert.deepEqual(start,{index:0,phase:'ready'});
});
test('Axon selection stops playback and malformed stage values cannot create a state',()=>{
 const playing=reduceAxonExecution(createAxonExecutionState(),{type:'PLAY'});
 const selected=reduceAxonExecution(playing,{type:'SELECT',index:3});assert.deepEqual(selected,{index:3,phase:'paused'});
 for(const index of[-1,5,NaN,1.2,'2'])assert.equal(reduceAxonExecution(selected,{type:'SELECT',index}),selected);
 assert.throws(()=>reduceAxonExecution({index:9,phase:'playing'},{type:'NEXT'}),TypeError);
 assert.deepEqual(reduceAxonExecution(selected,{type:'RESET'}),createAxonExecutionState());
 assert.ok(Object.isFrozen(selected));
});
test('Axon evidence renders the supplied aggregate distinction and missing-record limits',()=>{
 const html=renderAxonEvidence();for(const amount of['502.0','242.0','260.0'])assert.match(html,new RegExp('\\$'+amount.replace('.','\\.')+'m'));
 assert.match(html,/No underlying facilities, records, source passages or verification status were supplied/);
 assert.match(html,/Splendrel is a separate supplied illustration/);assert.match(html,/\$116\.0m/);assert.match(html,/21\.62%/);assert.match(html,/It is not part of this reconciliation/);
 assert.match(html,/button type="button" data-axon-correct/);assert.doesNotMatch(html,/<form|<canvas|fetch\(/);
 assert.deepEqual(axonIntelligenceAssets,{});
});
test('Axon scripted disclosure is server-rendered and no-JavaScript reading path remains',()=>{
 const html=renderAxonWorkforce();assert.match(html,/Scripted walkthrough/);assert.match(html,/no AI model runs/);assert.match(html,/<noscript>/);
 for(const stage of axonStages)assert.ok(html.includes(stage.title.replace('&','&amp;')));
 assert.match(html,/cannot complete or authorize that review/);assert.doesNotMatch(html,/Read codebase|Run test suite|Open pull request|GPT|Claude/);
});

test('Atlas evidence preserves incoming reconciliation anchor',()=>{assert.match(renderAxonEvidence(),/id="reconciliation"/)});
