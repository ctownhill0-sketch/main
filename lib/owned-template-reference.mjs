/** Private offline references for the five owner-authorized published exports.
 * Full Framer engines exist only in these private documents, never public pages.
 */
import path from 'node:path';
import {readFile} from 'node:fs/promises';
const slugs=['plainrate','lumiere','lumora','dreelio','payflux'];
const blocked=/api\.framer\.com|events\.framer\.com|framer\.com\/edit|app\.framerstatic\.com|framercanvas|editorbar|canvas-sandbox/;
const types={'.js':'text/javascript','.css':'text/css','.json':'application/json','.svg':'image/svg+xml','.png':'image/png','.jpg':'image/jpeg','.webp':'image/webp','.avif':'image/avif','.woff2':'font/woff2','.woff':'font/woff','.mp4':'video/mp4'};
export async function createOwnedTemplateReference(slug){
 if(!slugs.includes(slug))throw Error('Unknown owned template');
 const root=path.resolve('references/owned-templates',slug),prefix='/__owned/'+slug;
 const inventory=JSON.parse(await readFile('docs/owned-templates/ARCHIVE_INVENTORY.json','utf8')).templates.find(t=>t.slug===slug);
 const source=await readFile(path.join(root,'index.html'),'utf8');
 const sw=await readFile(path.join(root,'sw.js'),'utf8');
 const mapping=JSON.parse(sw.match(/const M=(\{.*?\});/s)[1]);
 const excluded=new Set(Object.entries(mapping).filter(([url])=>blocked.test(url)).map(([,file])=>file));
 const allowed=new Set(inventory.manifest.map(f=>f.file).filter(f=>f.startsWith('assets/')&&!excluded.has(f)));
 const aliases=new Map(Object.entries(mapping).filter(([url,file])=>!blocked.test(url)&&allowed.has(file)).map(([url,file])=>[new URL(url).pathname.split('/').at(-1),file]));
 const binaryFiles=new Set(Object.entries(mapping).filter(([url])=>new URL(url).pathname.endsWith('.framercms')).map(([,file])=>file));
 const main=source.match(/data-framer-bundle="main"[^>]*src="([^"]+)"/)[1].replace(/^\.\//,'');
 function rewrite(text,file=''){
  text=text.replace(/https?:\/\/[^\s"'`<>\\)]+/g,url=>mapping[url]&&!excluded.has(mapping[url])?prefix+'/'+mapping[url]:url);
  // Every nested HTML page uses export-relative resource paths. All assets are
  // delivered through the same strict allowlist; launchers and SW are excluded.
  text=text.replace(/(["'`(])(?:\.\.?\/)*assets\//g,'$1'+prefix+'/assets/');
  if(file===main)text=text.replace(/path:`(\/[^`]*)`/g,(_,p)=>'path:`'+prefix+p+'`').replace(/EditorBar:[\s\S]*?,adaptLayoutToTextDirection:/,'EditorBar:void 0,adaptLayoutToTextDirection:');
  return text.replace(/new URL\(([^,]+),\s*([`"])(\/[^`"]+)\2\)/g,'new URL($1,new URL($2$3$2,globalThis.location.origin))');
 }
 const documentFor=pageSource=>{
  const head=rewrite(pageSource.match(/<head>([\s\S]*?)<\/head>/i)[1]).replace(/<script\b[^>]*>[\s\S]*?<\/script>/gi,'').replace(/<link\b[^>]*(?:modulepreload|preconnect|canonical)[^>]*>/gi,'');
  const body=rewrite(pageSource.match(/<body[^>]*>([\s\S]*?)<\/body>/i)[1]).replace(/<script\b([^>]*)>[\s\S]*?<\/script>/gi,(whole,attrs)=>/type="(?:application\/json|framer\/[^\"]+)"/.test(attrs)?whole:'');
  return `<!doctype html><html lang="en"><head>${head}<meta name="robots" content="noindex,nofollow"></head><body>${body}<script src="${prefix}/bootstrap.js"></script><script type="module" src="${prefix}/${main}"></script></body></html>`;
 };
 const bootstrap=`window.process={env:{NODE_ENV:'production'}};window.__framer_events={push:()=>0};navigator.sendBeacon=()=>false;document.addEventListener('submit',e=>{e.preventDefault();e.stopImmediatePropagation()},true);document.addEventListener('click',e=>{const a=e.target.closest?.('a[href]');if(a){const u=new URL(a.href,location.href);if(u.origin!==location.origin)e.preventDefault()}},true);for(const name of['localStorage','sessionStorage']){const m=new Map();Object.defineProperty(window,name,{value:{getItem:k=>m.get(k)??null,setItem:(k,v)=>m.set(k,String(v)),removeItem:k=>m.delete(k),clear:()=>m.clear()},configurable:true})}`;
 return async (pathname,searchParams=new URLSearchParams())=>{
  const relative=pathname.slice(prefix.length).replace(/^\//,'');
  if(relative==='bootstrap.js')return{body:bootstrap,type:'text/javascript'};
  const page=inventory.pages.find(p=>p.route.replace(/^\//,'')===relative.replace(/\/$/,''));
  if(page)return{body:documentFor(await readFile(path.join(root,page.file),'utf8')),type:'text/html'};
  const file=allowed.has(relative)?relative:relative.startsWith('assets/')?aliases.get(relative.slice(7)):null;
  if(!file)return null;
  let body=await readFile(path.join(root,file));const ext=path.extname(file);
  if(/\.framercms$/.test(relative)||binaryFiles.has(file)){
   const range=searchParams.get('range');if(range){const ranges=range.split(',').map(r=>/^(\d+)-(\d+)$/.exec(r));if(ranges.some(r=>!r||+r[1]>+r[2]||+r[2]>=body.length))return null;body=Buffer.concat(ranges.map(r=>body.subarray(+r[1],+r[2]+1)))}
   return{body,type:'application/octet-stream'};
  }
  if(['.js','.css','.svg','.json'].includes(ext))body=rewrite(body.toString(),relative);
  return{body,type:types[ext]||'application/octet-stream'};
 };
}
