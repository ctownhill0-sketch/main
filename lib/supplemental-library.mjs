/** Local-only, source-addressed block workbench. Source exports remain read-only.
 * Selection happens in the compiled React tree before DOM mount; no screenshot
 * reproduction and no complete foreign page embedded in a public route. */
import {readFileSync, existsSync, statSync} from 'node:fs';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
import {escape, jsonScript} from './html.mjs';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
export const supplementalRegistryPath = path.join(root, 'docs/asset-integrity/SOURCE_BLOCK_INVENTORY.json');
let registryCache,registryMtime;
export function getSupplementalRegistry() {
  if (!existsSync(supplementalRegistryPath)) return {blocks:[],templates:[],pending:true};
  const mtime=statSync(supplementalRegistryPath).mtimeMs;
  if(mtime!==registryMtime){registryCache=JSON.parse(readFileSync(supplementalRegistryPath, 'utf8'));registryMtime=mtime}
  return registryCache;
}
const observedSourceRoutes={
 // Observed from the actual source-rendered careers listing, not authored data.
 // 2026-11-15: /__reference/verity/careers, source CMS item link.
 'verity:/careers/:DzqtL19hP':'/careers/senior-product-engineer',
};
let previewRouteCache=new Map();
export function resolveSupplementalRoute(block){
 if(!block.route||block.route==='/404')return '/';
 if(!block.route.includes(':'))return block.route;
 const key=block.source+':'+block.route;
 if(observedSourceRoutes[key])return observedSourceRoutes[key];
 if(previewRouteCache.has(key))return previewRouteCache.get(key);
 const prefix=block.route.split('/:')[0].slice(1),template=getSupplementalRegistry().templates.find(t=>t.source===block.source);
 for(const file of template?.htmlFiles||[]){
  const relative=String(file.path).replace(/^artifacts\/buildout\/sources\//,'references/');
  if(!existsSync(path.join(root,relative)))continue;
  const html=readFileSync(path.join(root,relative),'utf8');
  const match=new RegExp('href="(?:\\.\\.?/)*('+prefix+'/[^"#?]+)').exec(html);
  if(match){const route='/'+match[1].replace(/\/$/,'');previewRouteCache.set(key,route);return route}
 }
 return '/';
}
export function getSupplementalBlocks() { return getSupplementalRegistry().blocks.filter(b=>['saro','verity'].includes(b.source)&&!b.duplicateOf).map(b=>({...b,previewRoute:resolveSupplementalRoute(b)})); }
export function getSupplementalBlock(id) { return getSupplementalBlocks().find(b=>b.id===id) ?? null; }
export function designLabRoute(pathname) {
  if (pathname === '/__design-lab' || pathname === '/__design-lab/') return {kind:'index'};
  const match = /^\/__design-lab\/(source|adapted)\/([a-zA-Z0-9_-]+)\/?$/.exec(pathname);
  return match && getSupplementalBlock(match[2]) ? {kind:match[1],id:match[2]} : null;
}
const sourceName = b=>b.source==='saro'?'Saro':'Verity';
export function sourceEnumControls(block){
 const controls=[];
 for(const m of (block.propertyControls?.source||'').matchAll(/([\w$]+):\{type:[\w$.]+\.Enum,([\s\S]*?)\}(?=,|$)/g)){
  const values=[...(m[2].match(/options:\[([^\]]+)\]/)?.[1]||'').matchAll(/`([^`]+)`/g)].map(x=>x[1]);
  if(values.length)controls.push({key:m[1],values});
 }
 return controls;
}
export const supplementalSourceURL = (block,{adapted=false,variant=''}={}) => `${adapted?'/__design-adapted/':'/__design-source/'}${encodeURIComponent(block.id)}${block.previewRoute||resolveSupplementalRoute(block)}${variant ? '?variant='+encodeURIComponent(variant):''}`;
function row(block) {
  return `<li data-library-row data-source="${escape(block.source)}" data-category="${escape(block.category||'other')}" data-search="${escape([block.id,block.label,block.category,block.route,block.component].join(' ').toLowerCase())}"><a href="/__design-lab?block=${escape(block.id)}" data-library-pick="${escape(block.id)}"><span>${escape(block.label||block.component||block.id)}</span><small>${sourceName(block)} · ${escape(block.category||block.level||'block')}</small></a></li>`;
}
export function renderDesignLab({id}={}) {
  const blocks=getSupplementalBlocks(), selected=blocks.find(b=>b.id===id)||blocks[0];
  const categories=[...new Set(blocks.map(b=>b.category||'other'))].sort();
  return `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="robots" content="noindex,nofollow"><title>STONEWARD · Source block library</title><link rel="stylesheet" href="/runtime/supplemental-library.css"></head><body class="sbl-body"><a class="sbl-skip" href="#library-comparison">Skip block index</a><header class="sbl-header"><a href="/" class="sbl-home"><img src="/brand/symbol-light.svg" alt="" width="28" height="28">STONEWARD</a><h1>Source block library</h1><p>Local development reference · ${blocks.length} canonical blocks</p></header><main class="sbl-workbench"><aside class="sbl-index" aria-label="Block index"><div class="sbl-filters"><label for="library-search">Find a block</label><input id="library-search" type="search" placeholder="Name, route or source"><div class="sbl-filter-pair"><label>Template<select id="library-source"><option value="all">Both templates</option><option value="saro">Saro</option><option value="verity">Verity</option></select></label><label>Category<select id="library-category"><option value="all">All categories</option>${categories.map(c=>`<option>${escape(c)}</option>`).join('')}</select></label></div><p id="library-count" role="status">${blocks.length} blocks</p></div><ol class="sbl-block-list">${blocks.map(row).join('')}</ol></aside><section class="sbl-comparison" id="library-comparison" tabindex="-1">${selected?renderBlockComparison(selected):'<h2>Source inventory is being generated.</h2><p>The gallery waits for its source-addressed register rather than inventing component coverage.</p>'}</section></main><script id="supplemental-registry" type="application/json">${jsonScript(blocks)}</script><script type="module" src="/runtime/supplemental-library.js"></script></body></html>`;
}
export function renderBlockComparison(block) {
  const variants=(block.variants||[]).flatMap((v,i)=>typeof v==='string'?[{id:v,name:v}]:v.options?v.options.map((id,n)=>({id,name:v.optionTitles?.[n]||id})):[{id:v.id||v.value||v.variant||String(i),name:v.name||v.label||v.id||String(i)}]);
  return `<div class="sbl-block-heading" data-library-current="${escape(block.id)}"><h2>${escape(block.label||block.component||block.id)}</h2><p>${sourceName(block)} · ${escape(block.route||'/')} · ${escape(block.level||block.category||'Canonical block')}</p><code>${escape(block.sourceFile||'Source path pending')}</code><details><summary>Source and adaptation boundaries</summary><p>The reference executes the supplied compiled source component with its original style and state machine. The Asset-style port uses that same component structure and motion with scoped Host Grotesk typography and Asset surfaces. Template content and artwork remain labelled teaching material in this private workbench; they are not company facts or an operational service.</p><dl><dt>Selector</dt><dd><code>${escape(block.selector||block.component||'Component export')}</code></dd><dt>Implementation</dt><dd>Compiled-source component isolation; scoped adaptation stylesheet. Native public instances, where linked, retain their separately documented implementation.</dd><dt>Public destination</dt><dd>${block.publicDestination?`<a href="${escape(block.publicDestination)}" target="_blank" rel="noopener">${escape(block.publicDestination)}</a>`:'Private gallery: inappropriate or redundant source marketing content.'}</dd></dl></details></div><div class="sbl-preview-controls"><label>Preview width<select id="library-width"><option value="fluid">Responsive</option><option value="1440">1440px desktop</option><option value="1024">1024px tablet</option><option value="768">768px tablet</option><option value="390">390px phone</option><option value="320">320px phone</option></select></label>${variants.length?`<label>Source variant<select id="library-variant"><option value="">Responsive default</option>${variants.map(v=>`<option value="${escape(v.id)}">${escape(v.name)}</option>`).join('')}</select></label>`:''}<button type="button" id="library-reset">Reset both previews</button><a href="/__reference/${escape(block.source)}${escape(block.route?.includes(':')?resolveSupplementalRoute(block):(block.route||'/'))}" target="_blank" rel="noopener">Open complete source page</a></div><div class="sbl-previews"><article><div class="sbl-preview-title"><h3>Source reference</h3><a data-library-open="source" href="${supplementalSourceURL(block)}" target="_blank" rel="noopener">Open independently</a></div><p class="sbl-preview-note">Original template content · confined local reference</p><div class="sbl-viewport"><iframe title="${escape(block.label)} original ${sourceName(block)} source block" data-library-frame="source" src="${supplementalSourceURL(block)}" sandbox="allow-scripts allow-same-origin" loading="eager"></iframe></div></article><article><div class="sbl-preview-title"><h3>Asset-style adaptation</h3><a data-library-open="adapted" href="${supplementalSourceURL(block,{adapted:true})}" target="_blank" rel="noopener">Open independently</a></div><p class="sbl-preview-note">STONEWARD typography/surfaces · local teaching material</p><div class="sbl-viewport"><iframe title="${escape(block.label)} Asset-style adapted block" data-library-frame="adapted" src="${supplementalSourceURL(block,{adapted:true})}" sandbox="allow-scripts allow-same-origin" loading="eager"></iframe></div></article></div><p class="sbl-boundary">Nothing entered here is sent or saved. Source prices, names, provider marks, account screens and example records are template material. They do not describe STONEWARD.</p>`;
}

/** React-tree selection retains all ancestor classes required by scoped source
 * CSS while discarding nonselected siblings before they ever mount. */
export function compiledSelectionHelper() {
 return `function __SWTrim(node,selectors){if(node==null||typeof node!=="object")return null;if(Array.isArray(node)){const a=node.map(n=>__SWTrim(n,selectors)).filter(Boolean);return a.length?a:null}const p=node.props;if(!p)return null;const names=[p["data-framer-name"],p.id,...String(p.className||"").split(/\\s+/)].filter(Boolean);if(selectors.some(s=>names.includes(s)||names.includes(s.replace(/^\\./,""))))return node;let children=p.children;if(typeof children==="function")return null;const kept=__SWTrim(children,selectors);if(!kept)return null;return {...node,props:{...p,style:{...p.style,height:"auto",minHeight:0},children:kept}}}function __SWIsolate(C,selectors){if(C&&typeof C.render==="function"){const old=C.render;C.render=function(...args){return __SWTrim(old.apply(this,args),selectors)};return C}if(typeof C==="function"){const next=function(...args){return __SWTrim(C.apply(this,args),selectors)};Object.assign(next,C);return next}return C}`;
}

function basename(file=''){return String(file).replaceAll('\\','/').split('/').at(-1)}
function componentInfo(block){
 const componentVariable=block.level==='section'?null:block.componentVariable||block.variable;
 const route=getSupplementalRegistry().templates.find(t=>t.source===block.source)?.routes.find(r=>r.path===block.route);
 return {componentVariable,initializerFunction:block.initializerFunction||block.initializer, pageModule:basename(block.pageModule||block.routeModule||route?.sourceFile||block.sourceFile)};
}
function selectorTokens(block) {
 const a=[];
 if(block.framerName)a.push(block.framerName);
 if(block.sectionName)a.push(block.sectionName);
 if(block.dataFramerName)a.push(block.dataFramerName);
 if(block.selector) {
   for(const m of String(block.selector).matchAll(/data-framer-name\s*=\s*["']([^"']+)["']/g)) a.push(m[1]);
   const classes=[...String(block.selector).matchAll(/\.([a-zA-Z0-9_-]+)/g)].map(m=>m[1]);
   if(classes.length)a.push(classes.at(-1));
 }
 if(!a.length&&block.label)a.push(block.label);
 return [...new Set(a)];
}
/** Called after (or before) the root's URL transport transform, on every module.
 * It never writes to supplied source files. The source register is the authority
 * for module, initialized variable, section selector and every named variant. */
export function transformSupplementalBlock(text,relative,id,{adapted=false}={}) {
 const block=typeof id==='object'?id:getSupplementalBlock(id);
 if(!block)return text;
 const current=basename(relative),source=basename(block.sourceFile),info=componentInfo(block);
 // The source layout normally adds the source navbar/footer. Block previews
 // mount the selected route component directly within its real Framer context.
 if(current.startsWith('script_main.')) {
   text=text.replace(/return ([\w$]+)\(([\w$]+),\{\.\.\.([\w$]+),key:`[^`]+`,style:([\w$]+)\},([\w$]+)\(!0\)\)/g,'return $5(!1)');
   // A CMS detail cannot be addressed at its :parameter pattern. The private
   // preview root loads the selected real page module, never the home module.
   // Its missing record/CMS dependencies remain explicit runtime limitations.
   text=text.replace(/(page:[\w$]+\(\(\)=>import\(`)([^`]+)(`\)\),path:`\/`)/g,(_,a,b,c)=>a+'./'+info.pageModule+c);
 }
 if(info.componentVariable&&current===source) {
   const init=info.initializerFunction&&/^[\w$]+$/.test(info.initializerFunction)?`${info.initializerFunction}();`:'';
   text+=`\n${init}export{${info.componentVariable} as __SWComponent};\n`;
 }
 if(current!==info.pageModule)return text;
 const defaults=/export\{([^}]+)\}/g;
 let exportMatch;for(const m of text.matchAll(defaults))if(/ as default(?:,|$)/.test(m[1]))exportMatch=m;
 if(!exportMatch)return text;
 const original=/([\w$]+) as default/.exec(exportMatch[1])?.[1];
 if(!original)return text;
 const reactImport=/from["'`](\.\/react\.[^"'`]+)["'`]/.exec(text)?.[1];
 if(!reactImport)throw Error(`No source React import for ${block.id}`);
 const variant=`new URLSearchParams(globalThis.location?.search||"").get("variant")||undefined`;
 if(info.componentVariable) {
   const same=current===source;
   const selected=same?info.componentVariable:'__SWSelectedComponent';
   const options=(block.variants||[]).flatMap(v=>v.options?v.options.map((id,i)=>({id,name:v.optionTitles?.[i]||''})):[]);
   const responsive=Object.fromEntries(['desktop','tablet','phone'].map(name=>[name,options.find(v=>v.name.toLowerCase()===name)?.id]).filter(([,id])=>id));
   const behaviorHost=['Smooth Scroll','Lenis'].includes(block.label);
   const storyHost=['Story autoplay controller','Story progress tick'].includes(block.label);
   const codeHost=!block.selector&&!behaviorHost&&!storyHost;
   const signature=block.id==='verity-code-animated-signature-image-047f86c';
   // An isolated component owns its intrinsic dimensions. The surrounding page
   // width/height props must never turn an absolute-child card into a zero-height
   // box. Responsive variant names come only from actual source property controls.
   const enums=sourceEnumControls(block).filter(c=>c.key!=='variant');
   const extraControls=`Object.fromEntries(${JSON.stringify(enums)}.flatMap(c=>c.values.includes(v)?[[c.key,v]]:[]))`;
   const mounted=`__SWjsx(${selected},{...${selected}.defaultProps,...${extraControls},style:{maxWidth:"100%",${codeHost||storyHost?'width:"100%",height:"100%",':''}},${signature?'image:{src:"/assets/framerusercontent.com/images/9szodhrSHzUyVMVAHd0nxIZGXo.1ib8qt8.svg",alt:"Source signature artwork"},':''}...(v?{variant:v}:{})})`;
   const scrollHost=`__SWjsx("main",{"data-source-behavior":"smooth-scroll",style:{fontFamily:"Host Grotesk, sans-serif",padding:"40px",background:"#090b09",color:"#fff"},children:[${mounted},__SWjsx("h1",{children:"Smooth scroll behavior"}),__SWjsx("p",{children:"The original source module runs on this authored scroll surface. Scroll with a wheel or trackpad. Reduced motion retains normal browser scrolling."}),...["Source module mounted","Scroll through the host","Motion respects reduced preference","End of local behavior sample"].map((text,i)=>__SWjsx("section",{style:{minHeight:"65vh",borderTop:"1px solid #ffffff30",paddingTop:"24px"},children:__SWjsx("h2",{children:text})},i))]})`;
   const storyObserver=storyHost?`function __SWStoryHost({v}){const active=hl(),state=gl();return __SWjsx("main",{"data-source-behavior":"story",style:{fontFamily:"Host Grotesk, sans-serif",padding:32,color:"#fff",background:"#13110f",minHeight:200},children:[${mounted},__SWjsx("h1",{children:"Source story state"}),__SWjsx("p",{role:"status","data-source-story-active":active,children:"Story "+(active+1)+" · "+state.duration+" seconds"}),__SWjsx("button",{type:"button",onClick:()=>ml.set((active+1)%3),children:"Next source story"}),...[1,2,3].map(index=>__SWjsx("div",{style:{width:"100%",height:8,background:"#ffffff20",marginTop:16},children:__SWjsx(vu,{index,color:"#e4e4e4",style:{width:"100%",height:"100%"}})},index))]})}`:'';
   const framed=`__SWjsx("div",{"data-source-component-stage":true,style:{width:"min(100%,640px)",height:${signature?'150':'Math.min(480,innerWidth*.8)'},position:"relative",background:"#13110f"},children:${mounted}})`;
   const host=behaviorHost?scrollHost:storyHost?'__SWjsx(__SWStoryHost,{v})':codeHost?framed:mounted;
   const added=`\nimport{o as __SWjsx}from${JSON.stringify(reactImport)};${same?'':`import{__SWComponent as __SWSelectedComponent}from${JSON.stringify('./'+source)};`}${storyObserver}function __SWMountedBlock(props){const responsive=${JSON.stringify(responsive)},v=${variant}||(innerWidth<810?responsive.phone:innerWidth<1200?responsive.tablet:responsive.desktop);return ${host}}\n`;
   text=text.slice(0,exportMatch.index)+text.slice(exportMatch.index).replace(`${original} as default`,'__SWMountedBlock as default');
   return text+added;
 }
 // Inline page section: locate the exact source CSS wrapper assignment, keeping
 // the initialized render closure (state, hooks and motion definitions) intact.
 const escaped=original.replace(/[.*+?^${}()|[\]\\]/g,'\\$&');
 const assignment=new RegExp(`(${escaped}=)([\\w$]+)\\(([\\w$]+),([\\w$]+),([\x60"'][^\x60"']+[\x60"'])\\)`);
 const match=assignment.exec(text);
 if(!match)throw Error(`Source style-wrapper anchor missing for ${block.id} (${original})`);
 text=text.replace(assignment,`$1$2(__SWIsolate($3,${JSON.stringify(selectorTokens(block))}),$4,$5)`);
 text+=`\n${compiledSelectionHelper()}\n`;
 return text;
}

/** Injected into the root's original reference shell for isolated block routes. */
export function supplementalShellInjection(block,{adapted=false}={}) {
 return `<meta name="robots" content="noindex,nofollow"><link rel="stylesheet" href="/runtime/supplemental-library.css"><script type="application/json" id="supplemental-block">${jsonScript({id:block.id,source:block.source,label:block.label,adapted,hasSourceSelector:!!block.selector,selectors:selectorTokens(block)})}</script><script type="module" src="/runtime/supplemental-library.js"></script>`;
}
