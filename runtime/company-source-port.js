/** Native staged movement of the actual eight Saro context cards. No analysis runs. */
const descriptions=[
'Define the unit, date and counting rule before interpreting a total. An unscoped figure remains a question, not a conclusion.',
'Several references may describe one economic obligation. Organizing those references does not verify the underlying claim.',
'A visual connection needs an identified basis. Keep an inferred relationship distinct from a supported record.',
'Names can be ambiguous. Identity matching requires appropriate records and human review.',
'The agreement is not supplied. A structured review should preserve that gap rather than invent terms.',
'Different versions may describe different states. Date and version context remain part of the analytical boundary.',
'Human responsibility must be explicit. A local demonstration is not an institutional approval.',
'Make inclusion and exclusion visible. A tidy layout does not establish that the scope is correct.'
];
const phases=['scattered','uncertainty','organizing','bounded','inspection'];
const labels=['Scattered information','Unresolved questions','Organizing the review','A boundary, not a verification','Inspect the remaining questions'];
const preference=matchMedia('(prefers-reduced-motion: reduce)');
for(const root of document.querySelectorAll('[data-company-source-port]')){
 const cards=[...root.querySelectorAll('[data-context-item]')],pile=root.querySelector('.framer-gnl4au');if(cards.length!==8||!pile)continue;
 const cleanup=new AbortController(),timers=new Set(),active=new Set(),base=cards.map(card=>card.style.transform),q=s=>root.querySelector(s);
 let phase=0,page=0,seen=false,visible=false,epoch=0,keyboardMode=false,pendingReplay=false;
 const board=root.querySelector('.framer-gyl6jp')||pile;
 const boundary=document.createElement('div');boundary.className='cs-analytical-boundary';boundary.innerHTML='<span>Questions within review</span><small>Evidence remains unresolved</small>';boundary.setAttribute('aria-hidden','true');pile.prepend(boundary);
 function metrics(){root.dataset.contextActiveAnimations=String(active.size);root.dataset.contextPendingTimers=String(timers.size)}
 function cancel(){epoch++;for(const t of timers)clearTimeout(t);timers.clear();for(const a of active)a.cancel();active.clear();root.dataset.contextPlaying='false';metrics()}
 function animate(node,frames,options){if(preference.matches||!visible||document.hidden)return;const a=node.animate(frames,options);active.add(a);metrics();a.finished.catch(()=>{}).finally(()=>{active.delete(a);metrics()})}
 function layout(organized,motion){
  const mobile=matchMedia('(max-width:600px)').matches,frame=pile.getBoundingClientRect();
  cards.forEach((card,index)=>{
   const shown=!mobile||Math.floor(index/4)===page;card.classList.toggle('cs-card-hidden',!shown);card.setAttribute('aria-hidden',String(!shown));card.tabIndex=shown?0:-1;
   const old=getComputedStyle(card).transform;card.style.transform=base[index];
   if(organized||mobile){const box=card.getBoundingClientRect(),at=mobile?index%4:index,col=mobile?0:at%2,row=mobile?at:Math.floor(at/2),slotW=mobile?frame.width:frame.width/2,slotH=frame.height/4;
    const x=frame.left+col*slotW+slotW/2-(box.left+box.width/2),y=frame.top+row*slotH+slotH/2-(box.top+box.height/2);
    card.style.transform=`translate(${x}px,${y}px) rotate(${organized?0:index%2?3:-3}deg)`;
   }
   if(motion&&shown)animate(card,[{transform:old,opacity:.8},{transform:card.style.transform,opacity:1}],{duration:620,delay:index*28,easing:'cubic-bezier(.16,1,.3,1)'});
  });
 }
 function inspect(index){const card=cards[index];if(!card)return;cards.forEach((c,i)=>c.setAttribute('aria-pressed',String(i===index)));q('[data-context-inspect-title]').textContent=card.querySelector('[data-framer-name="Title"]')?.textContent||card.getAttribute('aria-label');q('[data-context-inspect-body]').textContent=descriptions[index]}
 function show(index,{motion=true}={}){phase=index;root.dataset.contextPhase=phases[index];root.querySelectorAll('[data-context-stage]').forEach(b=>b.setAttribute('aria-pressed',String(+b.dataset.contextStage===index)));q('[data-context-stage-label]').textContent=labels[index];layout(index>=2,motion);boundary.classList.toggle('is-visible',index>=3);
  if(index===0&&motion)cards.forEach((card,i)=>{if(card.classList.contains('cs-card-hidden'))return;animate(card,[{transform:`translate(${i%2?14:-14}px,18px) rotate(${i%2?9:-9}deg)`,opacity:.3},{transform:card.style.transform,opacity:1}],{duration:650,delay:i*55,easing:'cubic-bezier(.16,1,.3,1)'})});
  if(index===1&&motion)cards.forEach((card,i)=>{if(card.classList.contains('cs-card-hidden'))return;const pose=card.style.transform;animate(card,[{transform:pose},{transform:pose+` translate(${i%2?3:-3}px,-4px)`},{transform:pose}],{duration:1000,delay:i*22,easing:'ease-in-out'})});
  if(index>=3&&motion)root.querySelectorAll('.framer-16rs1oj>div').forEach((row,i)=>animate(row,[{opacity:.4,transform:'translateX(-12px)'},{opacity:1,transform:'translateX(0)'}],{duration:420,delay:i*35,easing:'cubic-bezier(.16,1,.3,1)'}));
 }
 function schedule(fn,delay,token){const id=setTimeout(()=>{timers.delete(id);metrics();if(token===epoch)fn()},delay);timers.add(id);metrics()}
 function play(){cancel();const token=epoch;root.dataset.contextPlaying='true';root.dataset.contextSequence='scattered';show(0);[[1,850],[2,1900],[3,2800],[4,3700]].forEach(([i,delay])=>schedule(()=>{show(i);root.dataset.contextSequence+=','+phases[i];if(i===4){root.dataset.contextPlaying='false';q('[data-context-announcement]').textContent='The questions are organized within a review. No evidence was verified. Select any item to inspect its limitation.'}},delay,token))}
 root.addEventListener('click',event=>{const stage=event.target.closest('[data-context-stage]'),card=event.target.closest('[data-context-item]');if(stage){cancel();show(+stage.dataset.contextStage)}else if(card)inspect(+card.dataset.contextItem);else if(event.target.closest('[data-context-replay]')){if(preference.matches){cancel();show(4,{motion:false})}else{const r=board.getBoundingClientRect();if(r.top<innerHeight&&r.bottom>0)play();else{pendingReplay=true;board.scrollIntoView({block:'center',behavior:'smooth'})}}}else if(event.target.closest('[data-context-page]')){page=1-page;layout(phase>=2,false);inspect(page*4);q('[data-context-page]').textContent=page?'Earlier context':'More context'}},{signal:cleanup.signal});
 root.addEventListener('keydown',event=>{const card=event.target.closest('[data-context-item]');if(card&&['Enter',' '].includes(event.key)){keyboardMode=true;event.preventDefault();inspect(+card.dataset.contextItem)}},{signal:cleanup.signal});
 root.addEventListener('pointerdown',()=>{keyboardMode=false},{signal:cleanup.signal});
 root.addEventListener('pointerover',event=>{const card=event.target.closest('[data-context-item]');if(card&&event.pointerType==='mouse'&&!keyboardMode)inspect(+card.dataset.contextItem)},{signal:cleanup.signal});
 root.addEventListener('focusin',event=>{const card=event.target.closest('[data-context-item]');if(card)inspect(+card.dataset.contextItem)},{signal:cleanup.signal});
 const observer=new IntersectionObserver(entries=>{for(const e of entries){visible=e.isIntersecting;if(!visible)cancel()}},{threshold:.05});observer.observe(root);
 const stageObserver=new IntersectionObserver(entries=>{for(const e of entries)if(e.isIntersecting&&(!seen||pendingReplay)){seen=true;pendingReplay=false;if(preference.matches)show(4,{motion:false});else play()}},{threshold:.2});stageObserver.observe(board);
 const reduce=()=>{if(preference.matches){cancel();show(4,{motion:false})}};preference.addEventListener('change',reduce);
 document.addEventListener('visibilitychange',()=>{if(document.hidden)cancel()},{signal:cleanup.signal});
 let resize;addEventListener('resize',()=>{clearTimeout(resize);resize=setTimeout(()=>layout(phase>=2,false),120)},{signal:cleanup.signal});
 addEventListener('pagehide',()=>{cancel();clearTimeout(resize);observer.disconnect();stageObserver.disconnect();preference.removeEventListener('change',reduce);cleanup.abort()},{once:true});
 root.dataset.contextPlaying='false';root.dataset.contextReady='true';show(preference.matches?4:0,{motion:false});metrics();
}
