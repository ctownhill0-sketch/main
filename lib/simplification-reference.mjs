/** Private read-only published-source previews for the fifteen supplied exports.
 * Source DOM/CSS/browser engines remain isolated here; public pages never import
 * these complete engines. Original files and SW/launchers are never executed.
 */
import path from 'node:path';
import{fileURLToPath}from'node:url';
import{readFile,realpath}from'node:fs/promises';
const here=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'..');
export const simplificationSlugs=Object.freeze(['salix','fuse','nerdstack','agentlab','ballance','verkas','flowpath','fantom','sluice','autonoma','crewmate','fluxo','minimum-elements','augment','avra']);
const blockedURL=/api\.framer\.com|events\.framer\.com|framer\.com\/edit|app\.framerstatic\.com|framercanvas|editorbar|canvas-sandbox|\/account(?:\/|\?|$)|\/api\//i;
const blockedPath=/(?:^|\/)(?:sw|f2c-sw|service-worker)\.js$|(?:^|\/)(?:preview-[^/]*|README\.txt)$|(?:^|\/)(?:login|sign-?in|sign-?up|register|account|checkout|auth)(?:\/|$)/i;
const types={'.js':'text/javascript; charset=utf-8','.mjs':'text/javascript; charset=utf-8','.css':'text/css; charset=utf-8','.json':'application/json','.svg':'image/svg+xml','.png':'image/png','.jpg':'image/jpeg','.jpeg':'image/jpeg','.webp':'image/webp','.avif':'image/avif','.woff2':'font/woff2','.woff':'font/woff','.mp4':'video/mp4','.webm':'video/webm'};
/** Generated export aliases differ between captures: an alias can be Component,
 * Fragment, a JSX factory or a lazy initializer. Intercept only semantic factory
 * assignments when they run; never replace an export or snapshot a lazy binding. */
export function adaptSourceReactImageFactories(text){
 let changes=0;
 const adapted=text.replace(/(\b[\w$]+\s*=\s*)([\w$]+\.(?:jsx|jsxs|createElement))(?=\s*[,;}])/g,(_whole,assignment,factory)=>{changes++;return assignment+'__SWSourceImageFactory('+factory+')'});
 if(!changes)return text;
 return adapted+'\nvar __SWSourceFactoryCache;\nfunction __SWSourceImageFactory(factory){if(typeof factory!=="function")return factory;const cache=__SWSourceFactoryCache||(__SWSourceFactoryCache=new WeakMap());if(cache.has(factory))return cache.get(factory);const wrapped=new Proxy(factory,{apply(target,thisArg,args){if(args.length>1&&["img","source","image"].includes(args[0])){args=[...args];args[1]=__SWSourceImageProps(args[0],args[1])}return Reflect.apply(target,thisArg,args)}});cache.set(factory,wrapped);return wrapped}\nfunction __SWSourceImageProps(type,props){if(!props||typeof props!=="object"||!["img","source","image"].includes(type))return props;const p={...props},local=globalThis.__sourceLocalURL||((v)=>v);for(const k of["src","href","xlinkHref"])if(typeof p[k]==="string")p[k]=local(p[k]);if(typeof p.srcSet==="string")p.srcSet=p.srcSet.split(",").map(part=>{const m=part.trim().match(/^(\\S+)(.*)$/);return m?local(m[1])+m[2]:part}).join(", ");return p}\n';
}
/** Source-scoped image mapping. Relative captured assets must not inherit a
 * document route's missing trailing slash or escape into a sibling namespace. */
export function createSourceURLResolver(sourceMap,sourcePrefix,sourceAssetFiles,sourceLocation){
 const allowed=new Set(sourceAssetFiles),byPath=new Map();
 for(const [url,file]of Object.entries(sourceMap)){try{const u=new URL(url);if(!byPath.has(u.origin+u.pathname))byPath.set(u.origin+u.pathname,file);}catch{}}
 const group=sourcePrefix.slice(0,sourcePrefix.lastIndexOf('/'));
 const own=file=>allowed.has(file)?sourcePrefix+'/'+file:null;
 return value=>{
  if(typeof value!=='string')return value;
  if(sourceMap[value])return own(sourceMap[value])||value;
  const relative=/^(?:\.{1,2}\/)*assets\/([^/?#]+)(?:[?#].*)?$/.exec(value);
  if(relative){const mapped=own('assets/'+relative[1]);if(mapped)return mapped;}
  try{
   const u=new URL(value,sourceLocation.href);
   const original=byPath.get(u.origin+u.pathname);if(original){const mapped=own(original);if(mapped)return mapped;}
   if(u.origin!==sourceLocation.origin)return value;
   for(const base of ['/assets/',group+'/assets/',sourcePrefix+'/assets/'])if(u.pathname.startsWith(base)){
    const name=u.pathname.slice(base.length);if(!name||name.includes('/'))continue;
    const mapped=own('assets/'+name);if(mapped)return mapped;
   }
  }catch{}
  return value;
 };
}
export async function createSimplificationReference(slug){
 if(!simplificationSlugs.includes(slug))throw Error('Unknown supplied source');
 const inventory=JSON.parse(await readFile(path.join(here,'docs/simplification/archive-'+slug+'.json'),'utf8'));
 return createCapturedSourceReference({slug,inventory,rootPath:'references/simplification/'+slug,prefix:'/__source-15/'+slug});
}
/** Shared bounded delivery for inspected published captures. Caller options are
 * code-owned; no request can choose a filesystem root or supply an inventory. */
export async function createCapturedSourceReference({slug,inventory,rootPath,prefix}){
 if(!/^references\/[a-z0-9-]+\/[a-z0-9-]+$/.test(rootPath)||!/^\/__[a-z0-9-]+\/[a-z0-9-]+$/.test(prefix))throw Error('Invalid private source namespace');
 const root=await realpath(path.join(here,rootPath));
 if(!root.startsWith(path.join(here,'references')+path.sep))throw Error('Source root escapes references');
 const source=await readFile(path.join(root,'index.html'),'utf8');
 const sw=await readFile(path.join(root,'sw.js'),'utf8'),match=sw.match(/const M=(\{.*?\});/s);
 if(!match)throw Error('Source resource map is absent: '+slug);
 const mapping=JSON.parse(match[1]);
 const excluded=new Set(Object.entries(mapping).filter(([url])=>blockedURL.test(url)).map(([,file])=>file));
 const allowed=new Set(inventory.manifest.map(f=>f.file).filter(f=>f.startsWith('assets/')&&!excluded.has(f)&&!blockedPath.test(f)));
 const aliases=new Map(),byPath=new Map(),binaryFiles=new Set(),reactModules=new Set();
 for(const[url,file]of Object.entries(mapping)){
  if(blockedURL.test(url)||!allowed.has(file))continue;
  const u=new URL(url);aliases.set(u.pathname.split('/').at(-1),file);
  if(!byPath.has(u.pathname)||!u.search)byPath.set(u.pathname,file);
  if(u.pathname.endsWith('.framercms'))binaryFiles.add(file);
  if(/\/react\.[^/]+\.mjs$/.test(u.pathname))reactModules.add(file);
 }
 const main=source.match(/data-framer-bundle="main"[^>]*src="([^"]+)"/)?.[1]?.replace(/^\.\//,'');
 if(!main||!allowed.has(main))throw Error('Captured main browser module missing: '+slug);
 const pages=new Map(inventory.pages.filter(p=>!blockedPath.test(p.file)).map(p=>[p.file==='index.html'?'':p.file.replace(/\/index\.html$/,'').replace(/\.html$/,''),p.file]));
 function localURL(value){
  try{const u=new URL(value);const file=mapping[value]||byPath.get(u.pathname);if(file&&allowed.has(file))return prefix+'/'+file;}catch{}
  return value;
 }
 function rewrite(text,file=''){
  text=text.replace(/https?:\/\/[^\s"'`<>\\)]+/g,localURL).replace(/(^|[\s,"'`(]|&quot;)((?:\.{1,2}\/)*assets\/)([a-zA-Z0-9._-]+)(?=[\s"'`),;&?]|$)/g,(_whole,lead,_relative,name)=>{const asset='assets/'+name;return allowed.has(asset)?lead+prefix+'/'+asset:_whole;});
  if(file===main){
   text=text.replace(/path:`(\/[^`]*)`/g,(_,p)=>'path:`'+prefix+p+'`').replace(/EditorBar:[\s\S]*?,adaptLayoutToTextDirection:/,'EditorBar:void 0,adaptLayoutToTextDirection:');
   text=text.replace(/([a-zA-Z_$]+)\.__framer_events=\1\.__framer_events\|\|\[\],\w+\(\);/,'$1.__framer_events={push:()=>0};');
  }
  if(reactModules.has(file))text=adaptSourceReactImageFactories(text);
  return text.replace(/new URL\(([^,]+),\s*([`"])(\/[^`"]+)\2\)/g,'new URL($1,new URL($2$3$2,globalThis.location.origin))');
 }
 const safeMap=Object.fromEntries(Object.entries(mapping).filter(([url,file])=>!blockedURL.test(url)&&allowed.has(file)));
 const bootstrap=`window.process={env:{NODE_ENV:'production'}};window.__framer_events={push:()=>0};navigator.sendBeacon=()=>false;const sourceMap=${JSON.stringify(safeMap)},sourcePrefix=${JSON.stringify(prefix)};globalThis.__sourceLocalURL=(${createSourceURLResolver.toString()})(sourceMap,sourcePrefix,${JSON.stringify([...allowed])},location);document.addEventListener('submit',e=>{e.preventDefault();e.stopImmediatePropagation()},true);document.addEventListener('click',e=>{const a=e.target.closest?.('a[href]');if(a){const u=new URL(a.href,location.href);if(u.origin!==location.origin||!u.pathname.startsWith(sourcePrefix+'/')){e.preventDefault();e.stopImmediatePropagation()}}},true);for(const name of['localStorage','sessionStorage']){const values=new Map();Object.defineProperty(window,name,{configurable:true,value:{getItem:k=>values.get(String(k))??null,setItem:(k,v)=>values.set(String(k),String(v)),removeItem:k=>values.delete(String(k)),clear:()=>values.clear(),key:i=>[...values.keys()][i]??null,get length(){return values.size}}})}Object.defineProperty(document,'cookie',{configurable:true,get:()=>'',set:()=>{}});`;
 function documentFor(pageSource){
  const head=rewrite(pageSource.match(/<head>([\s\S]*?)<\/head>/i)?.[1]||'').replace(/<script\b[^>]*>[\s\S]*?<\/script>/gi,'').replace(/<link\b[^>]*(?:modulepreload|preconnect|canonical)[^>]*>/gi,'');
  const body=rewrite(pageSource.match(/<body[^>]*>([\s\S]*?)<\/body>/i)?.[1]||'').replace(/<script\b([^>]*)>[\s\S]*?<\/script>/gi,(whole,attrs)=>/type="(?:application\/json|framer\/[^\"]+)"/.test(attrs)?whole:'');
  return `<!doctype html><html lang="en"><head>${head}<meta name="robots" content="noindex,nofollow"></head><body>${body}<script src="${prefix}/bootstrap.js"></script><script type="module" src="${prefix}/${main}"></script></body></html>`;
 }
 return async(pathname,searchParams=new URLSearchParams())=>{
  if(pathname!==prefix&&!pathname.startsWith(prefix+'/'))return null;
  const relative=pathname.slice(prefix.length).replace(/^\//,'');
  if(relative.includes('..')||relative.includes('\\')||relative.includes('\0')||blockedPath.test(relative))return null;
  if(relative==='bootstrap.js')return{status:200,body:bootstrap,type:types['.js']};
  const page=pages.get(relative.replace(/\/$/,''));
  if(page)return{status:relative.replace(/\/$/,'')==='404'?404:200,body:documentFor(await readFile(path.join(root,page),'utf8')),type:'text/html; charset=utf-8'};
  const file=allowed.has(relative)?relative:relative.startsWith('assets/')?aliases.get(relative.slice(7)):null;
  if(!file||!allowed.has(file))return null;
  let body=await readFile(path.join(root,file));const ext=path.extname(file);
  if(/\.framercms$/.test(relative)||binaryFiles.has(file)){
   const range=searchParams.get('range');if(range){const ranges=range.split(',').map(r=>/^(\d+)-(\d+)$/.exec(r));if(ranges.some(r=>!r||+r[1]>+r[2]||+r[2]>=body.length))return{status:416,type:'text/plain',body:'Range unavailable'};body=Buffer.concat(ranges.map(r=>body.subarray(+r[1],+r[2]+1)))}
   return{status:200,body,type:'application/octet-stream'};
  }
  if(!types[ext])return null;
  if(['.js','.mjs','.css','.svg','.json'].includes(ext))body=rewrite(body.toString(),file);
  return{status:200,body,type:types[ext]};
 };
}
