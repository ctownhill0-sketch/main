// The supplied Framer Showcase still owns clicks, variants, image opacity and
// spring/layout transitions. This adapter only exposes those actual states to
// keyboard and assistive technology; it never maintains a parallel selection.
const selector='[data-asset-intelligence]';
function reconcile(){
 for(const section of document.querySelectorAll(selector)){
  const panels=[...section.querySelectorAll('.framer-XpDN5')];
  for(const [index,item]of panels.entries()){
   const open=item.getAttribute('data-framer-name')==='Open';
   item.setAttribute('role','button');item.setAttribute('aria-expanded',String(open));item.setAttribute('aria-controls','asset-intelligence-visual');
   const heading=item.querySelector('[data-framer-name=Title]');if(heading)item.setAttribute('aria-label',heading.textContent.trim());
   item.dataset.assetFeature=String(index);
  }
  const visual=section.querySelector('.framer-tx3rvy');if(visual){visual.id='asset-intelligence-visual';visual.setAttribute('role','region');visual.setAttribute('aria-label','Illustrative financial intelligence presentation')}
 }
}
document.addEventListener('keydown',event=>{
 const item=event.target.closest?.('[data-asset-feature]');if(!item||!event.target.closest(selector))return;
 const list=[...item.closest(selector).querySelectorAll('[data-asset-feature]')],i=list.indexOf(item);let next;
 if(event.key==='ArrowDown'||event.key==='ArrowRight')next=(i+1)%list.length;
 else if(event.key==='ArrowUp'||event.key==='ArrowLeft')next=(i-1+list.length)%list.length;
 else if(event.key==='Home')next=0;else if(event.key==='End')next=list.length-1;
 if(next!==undefined){event.preventDefault();list[next].focus();return}
 // Native Framer already maps Enter to its onTap. Add Space as the equivalent
 // without introducing a second click/selection handler.
 if((event.key===' '||event.key==='Spacebar')&&!event.repeat){event.preventDefault();for(const type of ['keydown','keyup'])item.dispatchEvent(new KeyboardEvent(type,{key:'Enter',code:'Enter',bubbles:true,cancelable:true}))}
},true);
new MutationObserver(reconcile).observe(document.body,{subtree:true,childList:true,attributes:true,attributeFilter:['data-framer-name']});reconcile();
