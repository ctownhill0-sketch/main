// Content/identity only. Original Asset source pixels and layout remain intact.
const marks = new Map();
function brandIllustration(image) {
  if (!image.src.includes('Sh880sHyNnkevnmfd0Pd1wSthI') || marks.has(image)) return;
  const wrapper = image.parentElement;
  const mark = document.createElement('span');
  mark.dataset.stonewardArtMark = 'true';
  mark.setAttribute('aria-hidden','true');
  Object.assign(mark.style,{position:'absolute',display:'block',pointerEvents:'none',background:'#f8f9fa',overflow:'hidden'});
  const symbol = document.createElement('img');symbol.src='/brand/symbol-dark.svg';symbol.alt='';
  Object.assign(symbol.style,{display:'block',width:'100%',height:'100%'});mark.append(symbol);wrapper.append(mark);
  const position = () => {
    const width=wrapper.clientWidth,height=wrapper.clientHeight;
    const ratio=(image.naturalWidth||7136)/(image.naturalHeight||3840);
    const renderedWidth=Math.max(width,height*ratio),renderedHeight=renderedWidth/ratio;
    const markWidth=renderedWidth*(96/7136),markHeight=renderedHeight*(96/3840);
    // Original mark bounds463,560…540,635 in the supplied7136×3840 PNG.
    Object.assign(mark.style,{left:((width-renderedWidth)/2+renderedWidth*(501.5/7136)-markWidth/2)+'px',top:((height-renderedHeight)/2+renderedHeight*(597.5/3840)-markHeight/2)+'px',width:markWidth+'px',height:markHeight+'px'});
  };
  const resize=new ResizeObserver(position);resize.observe(wrapper);image.addEventListener('load',position);position();marks.set(image,{resize,position,mark});
}
const apply = () => {
  for(const [image,state]of marks)if(!image.isConnected){state.resize.disconnect();image.removeEventListener('load',state.position);marks.delete(image)}
  for (const image of document.images) {
    if (image.src.includes('/brand/') || new URL(image.currentSrc || image.src, location.href).pathname.match(/^\/(?:__(?:story|four)-asset|template-assets|library-media|media\/r)\//)) continue; // native modules carry authored alt text (19 Nov 2026; /media/r/ responsive renditions added 20 Nov 2026)
    image.alt = 'Illustrative template artwork; not live STONEWARD financial data or customer evidence.';
    brandIllustration(image);
  }
  for (const link of document.querySelectorAll('a[href]')) {
    const href = link.getAttribute('href');
    if (/framer\.link/i.test(href)) continue; // Preserve the export's hidden commercial slots.
    if (/^(?:mailto:|tel:)|framer\.com\/|(?:x\.com|instagram\.com|linkedin\.com)/i.test(href)) {
      link.href = '/contact';link.removeAttribute('target');
    }
  }
};
let pending=false;
new MutationObserver(()=>{if(pending)return;pending=true;queueMicrotask(()=>{pending=false;apply()})}).observe(document.documentElement,{childList:true,subtree:true});
apply();
