/** Native controller for actual Accrue published structures. Five prepared
 * explanations only; no fetch/model/storage/financial action. */
const reduce=matchMedia('(prefers-reduced-motion: reduce)'),mounts=new Map(),animations=new Set();
const stopAnimations=()=>{for(const a of animations)a.cancel();animations.clear()};
function animateAnswer(element){
 if(reduce.matches||document.hidden||!element.animate)return;
 // Actual AI Chat Card Ge/We endpoints/timing from assets/3a72f6c9.js.
 // Its perpetual spinner/typewriter are intentionally not transferred.
 const a=element.animate([{opacity:.35,transform:'translateY(-4px) scale(.85)'},{opacity:1,transform:'none'}],{duration:450,easing:'cubic-bezier(.42,0,.58,1)'});
 animations.add(a);a.finished.catch(()=>{}).finally(()=>animations.delete(a));
}
function bindProcess(root){
 const cards=[...root.querySelectorAll('[data-accrue-stage]')],links=[...root.querySelectorAll('.framer-a9g80o a')];
 const select=id=>links.forEach(a=>a.hash==='#'+id?a.setAttribute('aria-current','step'):a.removeAttribute('aria-current'));
 const header=root.querySelector('.framer-1e45dax');
 const observer=new IntersectionObserver(entries=>{for(const entry of entries)if(entry.isIntersecting)select(entry.target===header?cards[0].id:entry.target.id)},{rootMargin:'-15% 0px -55% 0px',threshold:0});cards.forEach(c=>observer.observe(c));if(header)observer.observe(header);
 const click=event=>{const a=event.target.closest('a');if(a&&links.includes(a))select(a.hash.slice(1))};root.addEventListener('click',click);
 return()=>{observer.disconnect();root.removeEventListener('click',click)};
}
function bindAsk(root){
 const $=selector=>root.querySelector(selector),buttons=[...root.querySelectorAll('[data-accrue-question]')];
 const status=$('[data-accrue-status]'),answer=$('[data-accrue-answer]'),title=$('[data-accrue-answer-title]'),copy=$('[data-accrue-answer-copy]'),question=$('[data-accrue-question-text]'),basis=$('[data-accrue-basis-text]'),limit=$('[data-accrue-limit-text]'),cancel=$('[data-accrue-cancel]');
 const initial={question:question.textContent,title:title.textContent,copy:copy.textContent,basis:basis.textContent,limit:limit.textContent};
 let fixtures,timer=null,generation=0;
 try{fixtures=JSON.parse($('[data-accrue-fixtures]').textContent);if(!Array.isArray(fixtures)||fixtures.length!==5||fixtures.some(q=>!q.id||!q.question||!q.answer||!q.explanation||!q.basis||!q.limitation))throw Error('Invalid prepared examples')}
 catch{status.textContent='Prepared examples unavailable. Reload to try again.';buttons.forEach(b=>b.disabled=true);return()=>{}};
 const clear=()=>{generation++;if(timer!==null){clearTimeout(timer);timer=null}cancel.disabled=true;answer.setAttribute('aria-busy','false')};
 const reset=(message='Prepared illustration')=>{clear();buttons.forEach(b=>b.setAttribute('aria-pressed','false'));question.textContent=initial.question;title.textContent=initial.title;copy.textContent=initial.copy;basis.textContent=initial.basis;limit.textContent=initial.limit;$('[data-accrue-basis]').open=false;status.textContent=message};
 const choose=id=>{
  const fixture=fixtures.find(q=>q.id===id);if(!fixture)return;clear();const ownGeneration=generation;
  buttons.forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.accrueQuestion===id)));
  question.textContent=fixture.question;title.textContent='Preparing the supplied explanation.';copy.textContent='This local demonstration uses only the approved fictional aggregate summary.';basis.textContent=fixture.basis;limit.textContent=fixture.limitation;$('[data-accrue-basis]').open=false;answer.setAttribute('aria-busy','true');cancel.disabled=false;status.textContent='Preparing explanation…';
  timer=setTimeout(()=>{if(ownGeneration!==generation||!root.isConnected)return;timer=null;answer.setAttribute('aria-busy','false');cancel.disabled=true;title.textContent=fixture.answer;copy.textContent=fixture.explanation;status.textContent='Prepared explanation ready';animateAnswer(answer);if(matchMedia('(max-width: 809.98px)').matches)root.querySelector('.accrue-chat').scrollIntoView({block:'start',behavior:reduce.matches?'instant':'smooth'})},reduce.matches?0:450);
 };
 const click=event=>{const button=event.target.closest('button');if(!button||!root.contains(button))return;if(button.matches('[data-accrue-question]'))choose(button.dataset.accrueQuestion);else if(button.matches('[data-accrue-cancel]'))reset('Preparation cancelled');else if(button.matches('[data-accrue-reset]')){reset('Illustration reset');buttons[0]?.focus()}};
 root.addEventListener('click',click);return()=>{clear();root.removeEventListener('click',click)};
}
function mount(){
 for(const[root,cleanup]of mounts)if(!root.isConnected){cleanup();mounts.delete(root)}
 document.querySelectorAll('[data-accrue-process],[data-accrue-ask]').forEach(root=>{if(!mounts.has(root))mounts.set(root,root.matches('[data-accrue-ask]')?bindAsk(root):bindProcess(root))});
}
const mutation=new MutationObserver(mount);mutation.observe(document.documentElement,{childList:true,subtree:true});mount();
const motionChange=()=>{if(reduce.matches)stopAnimations()};reduce.addEventListener('change',motionChange);
const visibility=()=>{if(document.hidden)stopAnimations()};document.addEventListener('visibilitychange',visibility);
function teardown(){mutation.disconnect();for(const cleanup of mounts.values())cleanup();mounts.clear();stopAnimations();reduce.removeEventListener('change',motionChange);document.removeEventListener('visibilitychange',visibility)}
addEventListener('pagehide',teardown,{once:true});
addEventListener('pageshow',event=>{if(event.persisted){mutation.observe(document.documentElement,{childList:true,subtree:true});reduce.addEventListener('change',motionChange);document.addEventListener('visibilitychange',visibility);mount();addEventListener('pagehide',teardown,{once:true})}});
