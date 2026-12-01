/** Local, read-only delivery for the actual supplied Framer captures.
 * A separate URL namespace isolates each runtime, assets and route table.
 * Only captured public modules/media are served; account/editor/telemetry
 * payloads in a browser capture are never made available.
 */
import path from 'node:path';
import {readFile,realpath,stat} from 'node:fs/promises';
const forbidden=p=>/(?:^|\/)(?:api\.framer\.com|events\.framer\.com|app\.framerstatic\.com|framer\.com|[^/]*\.framercanvas\.com)(?:\/|$)|(?:^|\/)(?:f2c-sw|service-worker|sw)\.js$/.test(p);
const types={'.js':'text/javascript; charset=utf-8','.mjs':'text/javascript; charset=utf-8','.css':'text/css; charset=utf-8','.json':'application/json','.png':'image/png','.jpg':'image/jpeg','.jpeg':'image/jpeg','.webp':'image/webp','.avif':'image/avif','.svg':'image/svg+xml','.woff2':'font/woff2','.woff':'font/woff','.mp4':'video/mp4'};
export async function createReferenceSite({sourceDir,prefix,transformModule=(s)=>s,extraHead='',preserveSSR=false}){
 if(!/^\/(?:__reference|__design-source|__design-adapted)\/[a-z0-9-]+$/.test(prefix))throw Error('Invalid private reference prefix');
 const root=await realpath(sourceDir),source=await readFile(path.join(root,'index.html'),'utf8');
 const map=JSON.parse(source.match(/var M=(\{.*?\});/s)?.[1]||'{}');
 const mainPath=source.match(/data-framer-bundle="main"[^>]*src="([^"]+)"/)?.[1];
 if(!mainPath)throw Error('No actual Framer main bundle in '+sourceDir);
 const main=await readFile(path.join(root,mainPath),'utf8');
 const routes=[...main.matchAll(/page:\w+\(\(\)=>import\(`([^`]+)`\)\),path:`([^`]+)`/g)].map(m=>({path:m[2],module:path.posix.normalize(path.posix.join(path.posix.dirname(mainPath),m[1]))}));
 const modules=new Set(),missing=[];
 async function walk(file){if(modules.has(file)||forbidden(file))return;modules.add(file);let s;try{s=await readFile(path.join(root,file),'utf8')}catch{missing.push(file);return}for(const m of s.matchAll(/(?:from\s*|import\s*\(\s*)['"`]([^'"`]+)['"`]/g)){if(m[1].startsWith('.'))await walk(path.posix.normalize(path.posix.join(path.posix.dirname(file),m[1])))}}
 await walk(mainPath);for(const f of [...modules])if(/editorbar|canvas-sandbox|PX9hIOIVM/.test(f))modules.delete(f);
 const allowed=new Set(Object.values(map).filter(v=>!forbidden(v)));
 const runtimeFiles=new Map();
 try{
  const manifest=JSON.parse(await readFile(path.join(root,'../runtime-resources/MANIFEST.json'),'utf8'));
  for(const item of manifest.resources||[])if(item.template===path.basename(root)&&item.status==='FETCHED_PUBLIC_ORIGINAL')runtimeFiles.set('assets/framerusercontent.com'+new URL(item.url).pathname,path.resolve(root,'..',item.file.replace(/^references\//,'')));
 }catch{}
 // Framer also imports chunk names through generated loader tables rather than
 // literal import() calls. Admit only captured public browser modules, never
 // private/editor endpoints or arbitrary files in the source directory.
 for(const file of allowed)if(/^assets\/framerusercontent\.com\//.test(file)&&/\.(?:mjs|js)$/.test(file)&&!/editorbar|canvas-sandbox|PX9hIOIVM/.test(file))modules.add(file);
 const url=value=>{try{const u=new URL(value);const file=map[u.pathname+u.search]||map[u.pathname]||Object.entries(map).find(([k])=>k.split('?')[0]===u.pathname&&!k.includes('scale-down-to='))?.[1];if(file&&!forbidden(file))return prefix+'/'+file;const direct='assets/'+u.hostname+u.pathname;if(allowed.has(direct)&&!forbidden(direct))return prefix+'/'+direct;}catch{}return value};
 const rewrite=s=>s.replace(/https?:\/\/[^\s"'`<>\\)]+/g,url).replace(/(["'`(])(?:\.?\.?\/)*assets\//g,'$1'+prefix+'/assets/');
 function moduleText(s,file){
  s=transformModule(s,file);
  if(file===mainPath){s=s.replace(/EditorBar:[\s\S]*?,adaptLayoutToTextDirection:/,'EditorBar:void 0,adaptLayoutToTextDirection:').replace(/path:`(\/[^`]*)`/g,(_,route)=>'path:`'+prefix+route+'`')
    .replace(/([a-zA-Z_$]+)\.__framer_events=\1\.__framer_events\|\|\[\],\w+\(\);/,'$1.__framer_events={push:()=>0};')
    .replace(/\(function\(\)\{X&&i\(\(\)=>\{[\s\S]*?\}\)\}\)\(\)/,'');}
  // CMS data contains original remote image URLs inside binary records. Route
  // native image props through the captured-resource map before React creates
  // their DOM nodes. Binary records and source render/state logic stay intact.
  if(/\/react\.[^/]+\.mjs$/.test(file)){
   const wrappers=[];
   s=s.replace(/([\w$]+) as ([old])(?=,|\})/g,(entry,original,alias)=>{const name='__SWImageFactory_'+alias;wrappers.push(`function ${name}(type,props,...rest){return ${original}(type,__SWImageProps(type,props),...rest)}`);return name+' as '+alias});
   if(wrappers.length)s+='\nfunction __SWImageProps(type,props){if(!props||!["img","source","image"].includes(type))return props;const p={...props},local=globalThis.__swLocalImageURL||((v)=>v);for(const k of["src","href","xlinkHref"])if(typeof p[k]==="string")p[k]=local(p[k]);if(typeof p.srcSet==="string")p.srcSet=p.srcSet.split(",").map(part=>{const m=part.trim().match(/^(\\S+)(.*)$/);return m?local(m[1])+m[2]:part}).join(", ");return p}\n'+wrappers.join('\n');
  }
  // Captured module base URLs become local paths. URL's second argument must
  // remain absolute; normalize it against the actual loopback origin.
  return rewrite(s).replace(/new URL\(([^,]+),\s*([`"])(\/[^`"]+)\2\)/g,'new URL($1,new URL($2$3$2,globalThis.location.origin))');
 }
 let head=rewrite(source.match(/<head>([\s\S]*?)<\/head>/i)?.[1]||'').replace(/<script\b[^>]*>[\s\S]*?<\/script>/gi,'').replace(/<link\b[^>]*(?:modulepreload|preconnect|canonical)[^>]*>/gi,'').replace(/<meta\b[^>]*name="robots"[^>]*>/gi,'');
 head+='<meta name="robots" content="noindex,nofollow">'+extraHead;
 const svgStart=source.indexOf('<div id="svg-templates"'),svgEnd=source.indexOf('\n\t<!-- Start of bodyEnd -->');
 const svg=svgStart>=0?rewrite(source.slice(svgStart,svgEnd>svgStart?svgEnd:source.indexOf('</body>',svgStart))):'';
 const ssrBody=preserveSSR?rewrite(source.match(/<body[^>]*>([\s\S]*?)<\/body>/i)?.[1]||'').replace(/<script\b([^>]*)>[\s\S]*?<\/script>/gi,(whole,attrs)=>/type="(?:application\/json|framer\/[^\"]+)"/.test(attrs)?whole:''):null;
 const html=`<!doctype html><html lang="en"><head>${head}</head><body>${ssrBody??'<div id="main"></div>'+svg}<script src="${prefix}/__bootstrap.js"></script><script type="module" src="${prefix}/${mainPath}"></script></body></html>`;
 const imageMap=Object.fromEntries(Object.entries(map).filter(([,file])=>!forbidden(file)));
 for(const [key,file]of Object.entries(imageMap))if(!key.includes('?')||!imageMap[key.split('?')[0]])imageMap[key.split('?')[0]]=file;
 const bootstrap=`window.process={env:{NODE_ENV:'production'}};window.__framer_events={push:()=>0};navigator.sendBeacon=()=>false;
 const resourceMap=${JSON.stringify(imageMap)},referencePrefix=${JSON.stringify(prefix)};
 globalThis.__swLocalImageURL=value=>{if(value.startsWith('/assets/'))return referencePrefix+value;try{const u=new URL(value,location.href);if(u.hostname!=='framerusercontent.com'&&u.hostname!=='fonts.gstatic.com')return value;const file=resourceMap[u.pathname+u.search]||resourceMap[u.pathname];return referencePrefix+'/'+(file||'assets/'+u.hostname+u.pathname)}catch{return value}};
 // Inherited template games/loaders may use Storage. Preserve their local
 // interaction while containing every write to this disposable document.
 function memoryStorage(){const values=new Map(),api={getItem:k=>values.has(String(k))?values.get(String(k)):null,setItem:(k,v)=>values.set(String(k),String(v)),removeItem:k=>values.delete(String(k)),clear:()=>values.clear(),key:i=>[...values.keys()][i]??null,get length(){return values.size}};return new Proxy(api,{get:(t,k)=>k in t?Reflect.get(t,k):values.get(String(k)),set:(t,k,v)=>(values.set(String(k),String(v)),true),deleteProperty:(t,k)=>values.delete(String(k))})}
 for(const name of ['localStorage','sessionStorage'])Object.defineProperty(window,name,{configurable:true,value:memoryStorage()});
 Object.defineProperty(document,'cookie',{configurable:true,get:()=>'',set:()=>{}});
 document.addEventListener('submit',e=>{e.preventDefault();e.stopImmediatePropagation()},true);document.addEventListener('click',e=>{const a=e.target.closest?.('a[href]');if(!a)return;const u=new URL(a.href,location.href);if(u.origin!==location.origin){e.preventDefault();e.stopImmediatePropagation()}},true);`;
 async function handle(pathname,searchParams=new URLSearchParams()){
  if(pathname!==prefix&&!pathname.startsWith(prefix+'/'))return null;
  const relative=pathname.slice(prefix.length).replace(/^\//,'');
  if(relative.includes('..')||relative.includes('\\')||relative.includes('\0')||forbidden(relative))return{status:403,type:'text/plain',body:'Not available in the public source reference.'};
  if(relative==='__bootstrap.js')return{status:200,type:types['.js'],body:bootstrap};
  if(runtimeFiles.has(relative)){
   let body=await readFile(runtimeFiles.get(relative));
   const requested=searchParams.get('range');
   if(requested){
    const ranges=requested.split(',').map(value=>/^(\d+)-(\d+)$/.exec(value));
    if(ranges.some(range=>!range||Number(range[1])>Number(range[2])||Number(range[2])>=body.length))return{status:416,type:'text/plain',body:'Range unavailable'};
    body=Buffer.concat(ranges.map(range=>body.subarray(Number(range[1]),Number(range[2])+1)));
   }
   return{status:200,type:types[path.extname(relative)]||'application/octet-stream',body};
  }
  if(!relative||routes.some(r=>new RegExp('^'+r.path.replace(/[.*+?^${}()|[\]\\]/g,'\\$&').replace(/:[^/]+/g,'[^/]+')+'/?$').test('/'+relative)))return{status:relative==='404'?404:200,type:'text/html; charset=utf-8',body:html};
  try{const file=await realpath(path.join(root,relative));if(!file.startsWith(root+path.sep)||(await stat(file)).isDirectory())return{status:404,type:'text/plain',body:'Missing captured resource.'};const key=path.relative(root,file).split(path.sep).join('/'),ext=path.extname(file);if(!types[ext]||(['.mjs','.js'].includes(ext)?!modules.has(key):!allowed.has(key)&&!/^assets\/(?:framerusercontent\.com|fonts\.gstatic\.com)\//.test(key)))return{status:404,type:'text/plain',body:'Resource excluded.'};let body=await readFile(file);if(['.js','.mjs','.css','.svg','.json'].includes(ext))body=moduleText(body.toString(),key);return{status:200,type:types[ext],body};}catch{return{status:404,type:'text/plain',body:'Not present in supplied export.'}}
 }
 return{handle,html,moduleText,routes,mainPath,modules:[...modules],missing};
}
