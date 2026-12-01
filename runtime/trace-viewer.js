import {TRACE_STAGES,createTraceState,transitionTrace,traceStageContent,canApproveTrace} from '/content/trace-samples.mjs';
const bound=new WeakSet();
const escape=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
export function bindTraceViewer(root){
 if(bound.has(root))return;bound.add(root);
 const reduced=matchMedia('(prefers-reduced-motion: reduce)');let reveal=null;
 let state=createTraceState(root.dataset.traceKind);const q=s=>root.querySelector(s),all=s=>[...root.querySelectorAll(s)];
 const statuses={exploring:'Exploring sample',review:'Awaiting local review',approved:'Local approval recorded',rejected:'Local rejection recorded',changes:'Further review requested'};
 function update(){
  const previous=root.dataset.traceCurrent+'|'+root.dataset.tracePhase;
  const content=traceStageContent(state.kind,state.stage);
  for(const button of all('[data-trace-stage]')){const selected=+button.dataset.traceStage===state.stage;button.setAttribute('aria-selected',String(selected));button.tabIndex=selected?0:-1;button.querySelector('.tv-step-state').textContent=selected?'Selected':'';if(selected)q('[data-trace-panel]').setAttribute('aria-labelledby',button.id)}
  q('[data-trace-position]').textContent=`Stage ${state.stage+1} of 8`;
  q('[data-trace-status]').textContent=statuses[state.phase];
  q('[data-trace-detail-title]').textContent=content.title;q('[data-trace-detail-body]').textContent=content.body;q('[data-trace-detail-boundary]').textContent=content.boundary;
  q('[data-trace-decision]').hidden=state.stage!==6;
  q('[data-trace-completion]').hidden=state.stage!==7;
  q('[data-trace-ack]').checked=state.acknowledged;
  if(document.activeElement!==q('[data-trace-note]'))q('[data-trace-note]').value=state.note;
  const terminal=['approved','rejected','changes'].includes(state.phase);
  for(const button of all('[data-trace-action]'))button.disabled=state.phase!=='review'||(button.dataset.traceAction==='approved'&&!canApproveTrace(state));
  q('[data-trace-gate-help]').textContent=canApproveTrace(state)?'All sample notes opened. Any approval remains local and does not resolve missing evidence.':'Open all sample basis notes and acknowledge the boundary to enable local approval.';
  q('[data-trace-outcome]').textContent=terminal?statuses[state.phase]+'. The underlying evidence gap remains unresolved.':'No decision has been recorded. Explore the human review stage to record a local disposition.';
  q('[data-trace-saved-note]').hidden=!terminal||!state.note.trim();q('[data-trace-saved-note]').textContent='Your local note: '+state.note;
  q('[data-trace-reopen]').hidden=!terminal;
  q('[data-trace-next]').disabled=state.stage===7||(state.stage===6&&!terminal);
  q('[data-trace-next]').firstChild.textContent=state.stage===5?'Open human review':'Next stage';
  q('[data-trace-activity-count]').textContent=String(state.history.length);
  q('[data-trace-history]').innerHTML=state.history.length?state.history.map(event=>`<li>${escape(event.label)}</li>`).join(''):'<li>No activity recorded.</li>';
  for(const details of all('[data-trace-record]'))details.querySelector('[data-trace-inspected]').textContent=state.inspected.includes(details.dataset.traceRecord)?'Opened locally':'Not opened';
  q('[data-trace-notice]').textContent=state.notice;root.dataset.traceCurrent=TRACE_STAGES[state.stage].id;root.dataset.tracePhase=state.phase;
  if(previous!==root.dataset.traceCurrent+'|'+state.phase&&root.dataset.traceReady==='true'&&!reduced.matches&&!document.hidden){const panel=q('[data-trace-panel]'),r=panel.getBoundingClientRect();if(r.bottom>0&&r.top<innerHeight){reveal?.cancel();reveal=panel.animate([{opacity:.75,transform:'translateY(5px)'},{opacity:1,transform:'translateY(0)'}],{duration:220,easing:'cubic-bezier(.16,1,.3,1)'})}}
 }
 const dispatch=action=>{state=transitionTrace(state,action);update()};
 root.addEventListener('click',event=>{
  const step=event.target.closest('button[data-trace-stage]');if(step){dispatch({type:'SELECT',value:+step.dataset.traceStage});return}
  const target=event.target.closest('[data-trace-action],[data-trace-next],[data-trace-reset],[data-trace-reopen]');if(!target)return;
  if(target.matches('[data-trace-reset]')){state=createTraceState(root.dataset.traceKind);for(const d of all('[data-trace-record]'))d.open=false;update()}
  else if(target.matches('[data-trace-next]'))dispatch({type:'SELECT',value:state.stage+1});
  else if(target.matches('[data-trace-reopen]'))dispatch({type:'REOPEN'});
  else dispatch({type:'DECISION',value:target.dataset.traceAction});
 });
 for(const details of all('[data-trace-record]'))details.addEventListener('toggle',()=>{if(details.open)dispatch({type:'INSPECT',value:details.dataset.traceRecord})});
 root.addEventListener('change',event=>{if(event.target.matches('[data-trace-ack]'))dispatch({type:'ACKNOWLEDGE',value:event.target.checked})});
 root.addEventListener('input',event=>{if(event.target.matches('[data-trace-note]'))state=transitionTrace(state,{type:'NOTE',value:event.target.value})});
 root.addEventListener('keydown',event=>{
  const current=event.target.closest('button[data-trace-stage]');if(!current)return;const buttons=all('[data-trace-stage]'),index=buttons.indexOf(current);let next;
  if(['ArrowRight','ArrowDown'].includes(event.key))next=(index+1)%buttons.length;else if(['ArrowLeft','ArrowUp'].includes(event.key))next=(index-1+buttons.length)%buttons.length;else if(event.key==='Home')next=0;else if(event.key==='End')next=buttons.length-1;else return;
  event.preventDefault();buttons[next].focus({preventScroll:true});dispatch({type:'SELECT',value:next});const strip=q('.tv-stage-list');if(strip.scrollWidth>strip.clientWidth){const a=buttons[next].getBoundingClientRect(),b=strip.getBoundingClientRect();strip.scrollTo({left:strip.scrollLeft+a.left-b.left,behavior:'instant'})}
 });
 const stop=()=>{if(reduced.matches)reveal?.cancel()};reduced.addEventListener('change',stop);addEventListener('pagehide',()=>{reveal?.cancel();reduced.removeEventListener('change',stop)},{once:true});
 update();root.dataset.traceReady='true';
}
if(typeof document!=='undefined'){const scan=()=>document.querySelectorAll('[data-trace-viewer]').forEach(bindTraceViewer);scan();if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',scan,{once:true});const observer=new MutationObserver(scan);observer.observe(document.documentElement,{subtree:true,childList:true});addEventListener('pagehide',()=>observer.disconnect(),{once:true})}
