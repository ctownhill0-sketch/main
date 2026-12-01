/** Corelith AskDemo's cancellable timer/typing/staged-reveal architecture,
 * adapted to authored native controls and explicitly prepared explanations. */
const mounted=new WeakSet();

// Actual source helper T from AskDemo.i1uHKuNk.mjs, unchanged.
export const askAtlasRevealStyle=(e,t=0)=>({opacity:+!!e,transform:e?`translateY(0)`:`translateY(10px)`,transition:`opacity .5s ease `+t+`s, transform .6s cubic-bezier(.22,1,.36,1) `+t+`s`});

export function bindAskAtlas(root){
 if(mounted.has(root))return;
 const q=selector=>root.querySelector(selector),all=selector=>[...root.querySelectorAll(selector)];
 let records;try{records=JSON.parse(q('[data-aa-records]').textContent)}catch{return}
 const byID=new Map(records.map(record=>[record.id,record]));
 if(byID.size!==5||!byID.has('duplicates'))return;
 mounted.add(root);
 const reduce=window.matchMedia('(prefers-reduced-motion: reduce)'),notes=new Map(),timers=[];
 let current='duplicates',generation=0;
 const clear=()=>{generation++;timers.forEach(clearTimeout);timers.length=0};
 const later=(callback,ms,token)=>timers.push(setTimeout(()=>{if(generation===token&&root.isConnected)callback()},ms));
 const reveal=(element,visible)=>{Object.assign(element.style,askAtlasRevealStyle(visible));if(reduce.matches)element.style.transition='none';element.setAttribute('aria-hidden',String(!visible))};
 function stage(value){
  root.dataset.aaPhase=value===3?'ready':value===0?'typing':value===1?'scope':'basis';
  q('[data-aa-stage-status]').querySelectorAll(':scope > span').forEach(span=>reveal(span,value>=1));
  reveal(q('.aa-basis'),value>=2);
  reveal(q('[data-aa-answer-panel]'),value>=3);
  q('[data-aa-answer-panel]').setAttribute('aria-busy',String(value<3));
  q('[data-aa-cursor]').hidden=value!==0;
  all('[data-aa-prepared]:not([hidden]) .aa-bar').forEach(bar=>bar.style.width=value>=3?'var(--aa-bar-width)':'4%');
  q('[data-aa-status]').textContent=value===1?'Showing the prepared scope…':value===2?'Showing the stated basis…':'Prepared explanation · no live query or AI execution';
  // Invisible staged panels are not interactive while a prepared answer is
  // revealing; reset remains available in the always-operable question group.
  q('.aa-basis').inert=value<2;
  if(value===3)q('[data-aa-announcement]').textContent=byID.get(current).case+'. Prepared explanation: '+byID.get(current).result+'. '+byID.get(current).resultLabel;
 }
 function choose(id,{animate=true}={}){
  const record=byID.get(id);if(!record)return;
  clear();const token=generation;
  current=id;root.dataset.aaCurrent=id;
  all('[data-aa-question]').forEach(button=>button.setAttribute('aria-pressed',String(button.dataset.aaQuestion===id)));
  all('[data-aa-prepared]').forEach(panel=>panel.hidden=panel.dataset.aaPrepared!==id);
  q('[data-aa-query-accessible]').textContent=record.question;
  q('[data-aa-scope]').textContent=record.scope;
  const values=q('[data-aa-known]');values.replaceChildren(...record.known.map(([label,value])=>{const row=document.createElement('div'),dt=document.createElement('dt'),dd=document.createElement('dd');dt.textContent=label;dd.textContent=value;row.append(dt,dd);return row}));
  q('[data-aa-calculation]').textContent=record.calculation;
  q('[data-aa-missing]').textContent=record.missing;
  q('[data-aa-review]').textContent=record.review;
  if(q('[data-aa-note]'))q('[data-aa-note]').value=notes.get(id)||'';
  if(!animate||reduce.matches){q('[data-aa-query]').textContent=record.question;stage(3);return}
  q('[data-aa-query]').textContent='';stage(0);
  // Source emits a character every28ms and cancels all outstanding timers on a
  // new choice. Keep that scheduling pattern with a bounded18ms cadence and a
  // shorter sequence. Unlike the original, no autoplay loop is started.
  for(let i=1;i<=record.question.length;i++)later(()=>{q('[data-aa-query]').textContent=record.question.slice(0,i)},i*18,token);
  const typed=record.question.length*18;
  later(()=>stage(1),typed+100,token);later(()=>stage(2),typed+350,token);later(()=>stage(3),typed+650,token);
 }
 root.addEventListener('click',event=>{
  const choice=event.target.closest('[data-aa-question]');if(choice){choose(choice.dataset.aaQuestion);return}
  if(event.target.closest('[data-aa-reset]')){notes.clear();q('[data-aa-basis]').open=true;choose('duplicates',{animate:false});q('[data-aa-announcement]').textContent='Illustration reset. Local review notes cleared. Bramvox duplicate representation selected.'}
 });
 root.addEventListener('input',event=>{if(event.target.matches('[data-aa-note]'))notes.set(current,event.target.value.slice(0,500))});
 root.addEventListener('keydown',event=>{
  const button=event.target.closest('[data-aa-question]');if(!button)return;
  const buttons=all('[data-aa-question]'),index=buttons.indexOf(button);let next;
  if(event.key==='ArrowRight'||event.key==='ArrowDown')next=(index+1)%buttons.length;
  else if(event.key==='ArrowLeft'||event.key==='ArrowUp')next=(index-1+buttons.length)%buttons.length;
  else if(event.key==='Home')next=0;else if(event.key==='End')next=buttons.length-1;else return;
  event.preventDefault();buttons[next].focus();choose(buttons[next].dataset.aaQuestion);
 });
 reduce.addEventListener('change',()=>{if(reduce.matches)choose(current,{animate:false})});
 window.addEventListener('pagehide',clear,{once:true});
 root.dataset.aaReady='true';
}
if(typeof document!=='undefined'){
 const scan=()=>document.querySelectorAll('[data-ask-atlas]').forEach(bindAskAtlas);
 scan();if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',scan,{once:true});
 // Home is mounted by the retained Asset runtime after this module loads.
 const observer=new MutationObserver(scan);observer.observe(document.documentElement,{childList:true,subtree:true});
 window.addEventListener('pagehide',()=>observer.disconnect(),{once:true});
}
