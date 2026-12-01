/** Public interface paint adapter. Never changes photos, URLs, identifiers or geometry.
 * Original supplied files remain immutable; private references bypass this adapter. */
export const MONOCHROME=Object.freeze({ground:'#0B0B0B',deep:'#050505',surface:'#111111',panel:'#151515',raised:'#1C1C1C',rule:'#303030',heading:'#FFFFFF',text:'#F1F1F1',secondary:'#A8A8A8',muted:'#777777'});
function channels(value){
 if(value.startsWith('#')){let h=value.slice(1);if(h.length===3||h.length===4)h=[...h].map(c=>c+c).join('');if(![6,8].includes(h.length))return null;return [parseInt(h.slice(0,2),16),parseInt(h.slice(2,4),16),parseInt(h.slice(4,6),16),h.length===8?parseInt(h.slice(6,8),16)/255:1]}
 const m=value.match(/^rgba?\(\s*([\d.]+)[, ]+([\d.]+)[, ]+([\d.]+)(?:\s*[,/]\s*([\d.]+))?\s*\)$/);return m?[+m[1],+m[2],+m[3],m[4]===undefined?1:+m[4]]:null;
}
export function neutralPaint(value,{text=false,background=false}={}){
 const c=channels(value);if(!c||c[3]===0||c[0]===c[1]&&c[1]===c[2])return value;
 const light=.2126*c[0]+.7152*c[1]+.0722*c[2];
 let n=text?(light<40?11:light>180?241:light>90?210:168):light<14?11:light<23?21:light<34?28:light<53?48:light<92?102:light<150?150:light<205?190:228;
 if(background)n=Math.min(n,28);
 if(c[3]<1)return `rgba(${n},${n},${n},${c[3]})`;
 return '#'+n.toString(16).padStart(2,'0').repeat(3);
}
const paints=/#(?:[\da-f]{8}|[\da-f]{6}|[\da-f]{4}|[\da-f]{3})(?![\da-f])|rgba?\([\d.,\s/]+\)/gi;
export function adaptMonochromeCSS(css){
 return css.replace(/(^|[;{"'`])((?:--[\w-]+|(?:background(?:-color)?|color|border(?:-[\w-]+)?|fill|stroke|outline(?:-[\w-]+)?|box-shadow|stop-color|accent-color|caret-color))\s*:\s*)([^;}<>]+)/gi,(whole,prefix,key,value)=>{
  // Quoted JS style values are handled by the property-aware adapter below;
  // they must not be mistaken for a suffix such as backgroundColor -> color.
  if(/^[`"']/.test(value))return whole;
  return prefix+key+value.replace(paints,color=>neutralPaint(color,{text:/^color\s*:/i.test(key),background:/^background/i.test(key)}));
 });
}
export function adaptMonochromeSource(source){
 let out=adaptMonochromeCSS(source);
 out=out.replace(/((?:backgroundColor|borderColor|color|fill|stroke|stopColor|outlineColor)\s*:\s*[`"'])(#[\da-f]{3,8}|rgba?\([\d.,\s/]+\))([`"'])/gi,(whole,key,value,end)=>key+neutralPaint(value,{text:/^color\s*:/i.test(key),background:/^background/i.test(key)})+end);
 return out.replace(/((?:fill|stroke|stop-color|color)=")(#[\da-f]{3,8}|rgba?\([\d.,\s/]+\))(")/gi,(whole,key,value,end)=>key+neutralPaint(value)+end);
}
