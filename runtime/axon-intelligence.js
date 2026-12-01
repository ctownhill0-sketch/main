/** Source-port mechanics: Axon gr's sequential completed/current/pending rows,
 * timer stepping and .4 viewport gate, with finite native playback and cleanup.
 * Shared exported reducer is used by the browser and the meaningful state tests. */
export const axonStages=Object.freeze([
 Object.freeze({title:'Question received',heading:'Begin with a precise question.',body:'Why can the same economic exposure appear along more than one relationship path?',basis:'A prepared question, not a submitted institutional inquiry.'}),
 Object.freeze({title:'Relevant context identified',heading:'Keep the example within its scope.',body:'This walkthrough uses only the owner-supplied fictional Bramvox aggregate. It does not retrieve documents or identify underlying records.',basis:'Bramvox is separate from the Splendrel illustration.'}),
 Object.freeze({title:'Evidence basis reviewed',heading:'Make the counting basis explicit.',body:'$502.0m across every path, less $242.0m in duplicate representations, leaves $260.0m counted once.',basis:'Supplied aggregate arithmetic, not independent verification.'}),
 Object.freeze({title:'Open questions surfaced',heading:'State what is still missing.',body:'The aggregate does not establish individual facilities, source passages, dates or the legal basis of an obligation.',basis:'Missing context remains missing; no records are invented.'}),
 Object.freeze({title:'Human review required',heading:'The decision belongs to a person.',body:'A real investigation would require appropriate records and accountable specialist review. This public walkthrough cannot satisfy that requirement.',basis:'No financial approval, autonomous action or completed analyst review.'})
]);
export const createAxonExecutionState=()=>Object.freeze({index:0,phase:'ready'});
export function reduceAxonExecution(state,event){
 if(!state||!Number.isInteger(state.index)||state.index<0||state.index>=axonStages.length||!['ready','playing','paused','review'].includes(state.phase))throw new TypeError('Invalid walkthrough state');
 let next=state;
 switch(event?.type){
  case 'PLAY': if(state.index<4)next={...state,phase:'playing'};break;
  case 'PAUSE': if(state.phase==='playing')next={...state,phase:'paused'};break;
  case 'TICK': if(state.phase!=='playing')break; // source's timed sequential increment
  case 'NEXT': {const index=Math.min(4,state.index+1);next={index,phase:index===4?'review':state.phase==='playing'?'playing':'paused'};break;}
  case 'SELECT': if(Number.isInteger(event.index)&&event.index>=0&&event.index<5)next={index:event.index,phase:event.index===4?'review':'paused'};break;
  case 'RESET': next=createAxonExecutionState();break;
 }
 return Object.freeze(next);
}

// Node can import the shared model without creating a DOM or browser runtime.
if(typeof document!=='undefined'){
 const mounts=new Map(),reduce=matchMedia('(prefers-reduced-motion: reduce)');
 function bindExecution(root){
  let state=createAxonExecutionState(),timer=null,visible=false,ticks=0,animation=null;
  const $=s=>root.querySelector(s),buttons=[...root.querySelectorAll('[data-axon-stage]')],play=$('[data-axon-play]'),next=$('[data-axon-next]');
  const clear=()=>{if(timer!==null)clearInterval(timer);timer=null;ticks=0;animation?.cancel();animation=null;};
  function render(){
   const stage=axonStages[state.index];root.dataset.axonPhase=state.phase;root.dataset.axonIndex=String(state.index);
   $('[data-axon-stage-title]').textContent=stage.heading;$('[data-axon-stage-body]').textContent=stage.body;$('[data-axon-stage-basis]').textContent=stage.basis;
   $('[data-axon-count]').textContent=`${state.index+1} of 5`;
   $('[data-axon-status]').textContent=state.phase==='review'?'Human review remains required':state.phase==='playing'?'Playing scripted walkthrough':state.phase==='paused'?'Walkthrough paused':'Walkthrough ready';
   play.textContent=reduce.matches?'Advance walkthrough':state.phase==='playing'?'Pause walkthrough':state.phase==='paused'?'Resume walkthrough':'Play walkthrough';play.disabled=state.phase==='review';next.disabled=state.index===4;
   buttons.forEach((b,index)=>{const current=index===state.index;b.setAttribute('aria-pressed',String(current));b.closest('[data-axon-row]').dataset.state=index<state.index?'complete':current?'current':'pending';});
  }
  function dispatch(event){const previous=state;state=reduceAxonExecution(state,event);render();if(state.phase!=='playing')clear();if(previous.index!==state.index&&!reduce.matches){animation?.cancel();animation=$('[data-axon-stage-title]').animate([{opacity:.5,transform:'translateY(5px)'},{opacity:1,transform:'translateY(0)'}],{duration:220,easing:'cubic-bezier(.16,1,.3,1)'});}}
  function playTimer(){clear();if(reduce.matches||document.hidden||!visible){dispatch({type:'PAUSE'});return;}timer=setInterval(()=>{if(!root.isConnected){cleanup();return;}if(++ticks%3===0)dispatch({type:'TICK'});},480);}
  const click=event=>{const b=event.target.closest('button');if(!b||!root.contains(b))return;if(b.matches('[data-axon-stage]')){clear();dispatch({type:'SELECT',index:Number(b.dataset.axonStage)});}else if(b.matches('[data-axon-play]')){if(reduce.matches)dispatch({type:'NEXT'});else if(state.phase==='playing')dispatch({type:'PAUSE'});else{dispatch({type:'PLAY'});playTimer();}}else if(b.matches('[data-axon-next]'))dispatch({type:'NEXT'});else if(b.matches('[data-axon-reset]'))dispatch({type:'RESET'});};
  const keydown=event=>{const b=event.target.closest('[data-axon-stage]');if(!b||!['ArrowDown','ArrowUp','Home','End'].includes(event.key))return;event.preventDefault();const here=Number(b.dataset.axonStage),index=event.key==='Home'?0:event.key==='End'?4:event.key==='ArrowDown'?(here+1)%5:(here+4)%5;clear();dispatch({type:'SELECT',index});buttons[index].focus();};
  const observation=new IntersectionObserver(([entry])=>{visible=entry.isIntersecting;if(!visible&&state.phase==='playing')dispatch({type:'PAUSE'});},{threshold:.4});observation.observe($('.axon-execution-panel'));
  const visibility=()=>{if(document.hidden&&state.phase==='playing')dispatch({type:'PAUSE'});};const motion=()=>{if(reduce.matches)dispatch({type:'PAUSE'});};
  root.addEventListener('click',click);root.addEventListener('keydown',keydown);document.addEventListener('visibilitychange',visibility);reduce.addEventListener('change',motion);render();root.dataset.axonReady='true';
  function cleanup(){clear();observation.disconnect();root.removeEventListener('click',click);root.removeEventListener('keydown',keydown);document.removeEventListener('visibilitychange',visibility);reduce.removeEventListener('change',motion);}
  return cleanup;
 }
 function bindEvidence(root){
  const $=s=>root.querySelector(s),button=$('[data-axon-correct]');let animation=null;
  // Read the canonical server-rendered amounts; no new records or calculation
  // endpoint are created. A malformed basis disables the interactive correction.
  const amounts=[...root.querySelectorAll('.axon-source-context strong')].map(n=>n.textContent),once=root.querySelector('.axon-correction-change>span:last-child')?.textContent?.split(' counted')[0];
  if(amounts.length!==3||!amounts.every(v=>/^\$[0-9]+\.[0-9]m$/.test(v))||!/^\$[0-9]+\.[0-9]m$/.test(once||'')){button.disabled=true;$('[data-axon-evidence-status]').textContent='Supplied basis unavailable. Reload to try again.';return()=>{};}
  function show(corrected,animateChange=true){root.dataset.axonCorrected=String(corrected);button.setAttribute('aria-pressed',String(corrected));button.disabled=corrected;$('[data-axon-measure-label]').textContent=corrected?'Counted-once exposure':'Every-path total';$('[data-axon-measure]').textContent=corrected?once:amounts[0];$('[data-axon-before]').style.textDecoration=corrected?'line-through':'none';$('[data-axon-evidence-status]').textContent=corrected?'Counting correction shown · illustrative':'Counting distinction ready';$('[data-axon-correction-copy]').textContent=corrected?`${amounts[1]} of repeated representation is excluded. The unique economic amount in this supplied example is ${once}.`:'Show how excluding duplicate representations changes the measure to counted-once exposure.';animation?.cancel();if(animateChange&&!reduce.matches)animation=$('[data-axon-measure]').animate([{opacity:.45},{opacity:1}],{duration:180,easing:'ease-out'});}
  const click=event=>{if(event.target.closest('[data-axon-correct]'))show(true);if(event.target.closest('[data-axon-evidence-reset]')){show(false);root.querySelector('details').open=false;}};root.addEventListener('click',click);root.dataset.axonReady='true';show(root.dataset.axonCorrected==='true',false);return()=>{animation?.cancel();root.removeEventListener('click',click);};
 }
 function mount(){for(const[root,cleanup]of mounts)if(!root.isConnected){cleanup();mounts.delete(root);}document.querySelectorAll('[data-axon-execution],[data-axon-evidence]').forEach(root=>{if(!mounts.has(root))mounts.set(root,root.matches('[data-axon-execution]')?bindExecution(root):bindEvidence(root));});}
 const mutation=new MutationObserver(mount);const resume=()=>{mutation.observe(document.documentElement,{subtree:true,childList:true});mount();};resume();
 addEventListener('pagehide',()=>{mutation.disconnect();for(const cleanup of mounts.values())cleanup();mounts.clear();});
 addEventListener('pageshow',event=>{if(event.persisted)resume();});
}
