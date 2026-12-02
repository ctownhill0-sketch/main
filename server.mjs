import {renderSixTemplateLibrary} from './lib/six-template-library.mjs';
import {adaptMonochromeCSS,adaptMonochromeSource} from './lib/monochrome-palette.mjs';
import http from 'node:http';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { readFile, realpath, stat } from 'node:fs/promises';
import { createHash } from 'node:crypto';
import { adaptCompiledSource } from './lib/compiled-port.mjs';
import {adaptAssetInfrastructure} from './lib/asset-infrastructure-port.mjs';
import {adaptAssetIntelligenceSection,adaptAssetIntelligenceModule} from './lib/asset-intelligence-port.mjs';
import {createReferenceSite} from './lib/reference-site.mjs';
import {adaptAssetRestorationSection,adaptAssetRestorationModule} from './lib/asset-restoration.mjs';
import {renderDesignLab,getSupplementalBlock,transformSupplementalBlock,supplementalShellInjection,supplementalSourceURL} from './lib/supplemental-library.mjs';
import { renderHeader,renderFooter,renderHomeSections,renderPublicSuite,renderPage,pageMeta,publicRoutes,renderEngineeringPage } from './lib/public-site.mjs';
import {renderAtlasHero}from'./lib/ecosystem-pages.mjs';
import {institutionalRoutes} from './lib/institutional-pages.mjs';
import {renderAskAtlas} from './lib/ask-atlas.mjs';
import {createOwnedTemplateReference} from './lib/owned-template-reference.mjs';
import {renderOwnedTemplateGallery} from './lib/owned-template-gallery.mjs';
import {marketingAssets} from './lib/marketing-assets.mjs';
import {createSimplificationReference,simplificationSlugs} from './lib/simplification-reference.mjs';
import {createFourTemplateReference,fourTemplateSlugs,renderFourTemplateGallery} from './lib/four-template-reference.mjs';
import {createFiveNewReference,fiveNewSlugs,renderFiveNewGallery} from './lib/five-new-reference.mjs';
import {renderSimplificationGallery} from './lib/simplification-gallery.mjs';
import {renderCinematicHeroMedia} from './lib/cinematic-home.mjs';
import {renderPlatformHomeHero} from './lib/platform-marketing.mjs';
import {fourTemplateAssets,fourTemplatePageAssets} from './lib/four-template-assets.mjs';
import {fiveNewAssets,fiveNewPageAssets} from './lib/five-new-assets.mjs';
import {libraryMedia} from './lib/library-media.mjs';
import {renderHomeTransformation} from './lib/transformation-content.mjs';
import {refinementMediaFiles,withResponsiveImages} from './lib/refinement-media.mjs';

export const project = path.dirname(fileURLToPath(import.meta.url));
const types = { '.html':'text/html; charset=utf-8','.mjs':'text/javascript; charset=utf-8','.js':'text/javascript; charset=utf-8','.css':'text/css; charset=utf-8','.json':'application/json','.png':'image/png','.jpg':'image/jpeg','.jpeg':'image/jpeg','.webp':'image/webp','.avif':'image/avif','.svg':'image/svg+xml','.woff2':'font/woff2','.woff':'font/woff','.mp4':'video/mp4' };
const blocked = value => /(?:^|\/)(?:api\.framer\.com|events\.framer\.com|app\.framerstatic\.com|framer\.com|[^/]*\.framercanvas\.com)(?:\/|$)|(?:^|\/)(?:f2c-sw|service-worker|sw)\.js$/.test(value);

export async function createAssetSite({sourceDir=path.join(project,'site'), brand=true, enhancements=true}={}) {
  const buildout=brand&&enhancements;
  const projectIdentity=createHash('sha256').update(await realpath(project)).digest('hex').slice(0,24);
  const root = await realpath(sourceDir);
  const source = await readFile(path.join(root,'index.html'),'utf8');
  const resourceMap = JSON.parse(source.match(/var M=(\{.*?\});/s)[1]);
  const mainPath = source.match(/data-framer-bundle="main"[^>]*src="([^"]+)"/)[1];
  const main = await readFile(path.join(root,mainPath),'utf8');
  const routes = [...main.matchAll(/page:D\(\(\)=>import\(`([^`]+)`\)\),path:`([^`]+)`/g)].map(match=>({path:match[2],module:path.posix.normalize(path.posix.join(path.posix.dirname(mainPath),match[1]))}));
  const graph = new Set(), missing=[];
  async function walk(relative) {
    if(graph.has(relative)||blocked(relative))return;
    graph.add(relative);
    const text=await readFile(path.join(root,relative),'utf8');
    for(const match of text.matchAll(/(?:from\s*|import\s*\(\s*)['"`]([^'"`]+)['"`]/g)) {
      if(!match[1].startsWith('.'))continue;
      const next=path.posix.normalize(path.posix.join(path.posix.dirname(relative),match[1]));
      if(blocked(next))continue;
      try{await stat(path.join(root,next));await walk(next)}catch{missing.push({from:relative,dependency:match[1]})}
    }
  }
  await walk(mainPath);
  for(const file of [...graph])if(/PX9hIOIVM|editorbar|canvas-sandbox/.test(file))graph.delete(file);
  if(missing.length)throw Error('An original website module is missing: '+JSON.stringify(missing));
  const config=JSON.parse(await readFile(path.join(project,'branding/stoneward.json'),'utf8'));
  const symbol=await readFile(path.join(project,'brand/symbol-light.svg'),'utf8');
  const localFiles=new Set(Object.values(resourceMap).filter(value=>!blocked(value)));
  function localURL(value){
    try{
      const url=new URL(value);
      const exact=resourceMap[url.pathname+url.search]||resourceMap[url.pathname];
      const fallback=Object.entries(resourceMap).find(([key])=>key.split('?')[0]===url.pathname&&!key.includes('scale-down-to='));
      const mapped=exact||fallback?.[1];
      if(mapped&&!blocked(mapped))return'/'+mapped;
      if(['framerusercontent.com','fonts.gstatic.com'].includes(url.hostname)){
        const direct='assets/'+url.hostname+url.pathname;if(localFiles.has(direct))return'/'+direct;
      }
    }catch{}
    return value;
  }
  const rewrite=text=>text.replace(/https?:\/\/[^\s"'`<>\\)]+/g,localURL).replace(/(["'(])assets\//g,'$1/assets/');
  function literalBranding(text){
    return text.replace(/`(?:\\.|[^`\\])*`|"(?:\\.|[^"\\])*"|'(?:\\.|[^'\\])*'/g,literal=>{
      const quote=literal[0],raw=literal.slice(1,-1);
      // Injected authored HTML is already STONEWARD content. Re-escaping a
      // JSON-encoded HTML literal after matching a word such as Digital Asset
      // would double its quote escapes and corrupt image/link attributes.
      if(/^\s*</.test(raw))return literal;
      // The supplied capture deliberately hides its commercial template links
      // by href selector. Repointing them would reveal extra source buttons.
      if(/^https?:\/\/framer\.link\//.test(raw))return literal;
      if(!Object.hasOwn(config.replacements,raw)&&(raw.includes('${')||/^(?:https?:|\/|assets\/)|<svg\b/.test(raw)))return literal;
      const replacement=config.replacements[raw]??raw.replace(/\b(?:Asset|Aion)\b/g,'STONEWARD');
      if(replacement===raw)return literal;
      return quote+replacement.replaceAll('\\','\\\\').replaceAll(quote,'\\'+quote).replaceAll('${','\\${')+quote;
    });
  }
  function moduleText(text,relative){
    if(buildout){
      text=adaptCompiledSource(text,relative,{header:renderHeader('/'),footer:renderFooter(),hero:withResponsiveImages(adaptMonochromeSource(renderCinematicHeroMedia())),homeHero:withResponsiveImages(adaptMonochromeSource(renderPlatformHomeHero())),sections:Object.fromEntries(Object.entries(renderHomeSections()).map(([key,html])=>[key,withResponsiveImages(adaptMonochromeSource(html))])),assetSections:{intelligence:adaptAssetIntelligenceSection,infrastructure:adaptAssetInfrastructure,restore:(original,key)=>{if(key==='faq')return adaptAssetRestorationSection(original,key);const html=renderHomeTransformation(key);if(html===null)throw Error('No cinematic source slot: '+key);if(html==='')return 'h("span",{id:'+JSON.stringify(key)+',className:"sw-retired-anchor","aria-hidden":"true"})';return 'h("section",{id:'+JSON.stringify(key)+',className:"sw-section sw-source-section",dangerouslySetInnerHTML:{__html:'+JSON.stringify(withResponsiveImages(adaptMonochromeSource(html)))+'}})'}},afterSections:{}});
      text=adaptAssetIntelligenceModule(text,relative);
      text=adaptAssetRestorationModule(text,relative);
    }
    if(relative===mainPath)text=text.replace(/EditorBar:[\s\S]*?,adaptLayoutToTextDirection:/,'EditorBar:void 0,adaptLayoutToTextDirection:').replace('b.__framer_events=b.__framer_events||[],I();','b.__framer_events={push:()=>0};').replace(/\(function\(\)\{X&&i\(\(\)=>\{v\([\s\S]*?\}\)\}\)\(\)/,'');
    if(brand&&/toplevel-deps\./.test(relative)){
      text=text.replace(/svg:`<svg[\s\S]*?<\/svg>`,svgContentId:(8969767239|10927535637)/g,(_,id)=>'svg:`'+symbol.trim()+'`,svgContentId:'+id);
      text=text.replaceAll('children:`Asset`','children:s("img",{src:"/brand/wordmark-light.svg",alt:"STONEWARD",style:{height:"16px",width:"auto",display:"block"}})');
    }
    if(brand&&/shared-lib\./.test(relative))text=text.replace(/favicon:`[^`]*`/g,'favicon:`/brand/symbol-light.svg`').replace(/socialImage:`[^`]*`/g,'socialImage:`/brand/lockup-light.svg`');
    if(brand&&/searchIndex.*\.json$/i.test(relative)){
      const entries=Object.entries(config.replacements).sort((a,b)=>b[0].length-a[0].length);
      const visit=value=>{
        if(typeof value==='string'){
          if(/^(?:https?:|\/|data:)/.test(value))return config.replacements[value]??value;
          let output=value;for(const[from,to]of entries)if(from.length>7)output=output.replaceAll(from,to);
          return output.replace(/\b(?:Asset|Aion)\b/g,'STONEWARD');
        }
        if(Array.isArray(value))return value.map(visit);
        if(value&&typeof value==='object')return Object.fromEntries(Object.entries(value).map(([key,val])=>[key,visit(val)]));
        return value;
      };
      text=JSON.stringify(visit(JSON.parse(text)));
    }else if(brand&&(!/\/(?:react|framer|motion|rolldown-runtime)\./.test(relative)))text=literalBranding(text);
    return rewrite(buildout?adaptMonochromeSource(text):text);
  }
  let head=rewrite(source.match(/<head>([\s\S]*?)<\/head>/i)[1].replace(/<script\b[^>]*>[\s\S]*?<\/script>/gi,'').replace(/<link\b[^>]*(?:modulepreload|preconnect|canonical)[^>]*>/gi,'').replace(/<meta\b[^>]*name="robots"[^>]*>/gi,''));
  if(brand){head=head.replace(/<title>[\s\S]*?<\/title>/i,'<title>STONEWARD — Built to endure.</title>').replace(/(<meta\b[^>]*content=")[^"]*("[^>]*(?:name|property)="(?:description|og:description|twitter:description)"[^>]*>)/gi,'$1'+config.description+'$2').replaceAll('Asset','STONEWARD');head=head.replace(/(<meta\b[^>]*(?:property|name)="(?:og:title|twitter:title)"[^>]*content=")[^"]*/g,'$1STONEWARD — Built to endure.').replace(/(<meta\b[^>]*(?:property|name)="(?:og:description|twitter:description|description)"[^>]*content=")[^"]*/g,'$1'+config.description).replace(/<meta\b[^>]*(?:property|name)="(?:og:image|twitter:image|og:url)"[^>]*>/gi,'');head+='<link rel="icon" type="image/svg+xml" href="/brand/symbol-light.svg">';}
  if(buildout)head=adaptMonochromeCSS(head);
  const svgTemplates=source.slice(source.indexOf('<div id="svg-templates"'),source.indexOf('\n\t<!-- Start of bodyEnd -->'));
  if(brand)head=head.replace(/<link\b[^>]*rel="(?:shortcut )?icon"[^>]*>/gi,'')+'<link rel="icon" type="image/svg+xml" href="/brand/symbol-light.svg">';
  // 20 Nov 2026: preload the one Host Grotesk file every page uses (Latin subset, variable 400-700).
  // Measured: without it the font arrived after first paint on throttled mobile and the swap from the
  // fallback face shifted hero content (Aegis CLS 0.038, one shift of 0.15 in the shift window).
  if(buildout)head+='<link rel="preload" href="/assets/fonts.gstatic.com/s/hostgrotesk/v5/co3BmWBnlCJ3U42vbbfdwMjZpFjm.woff2" as="font" type="font/woff2" crossorigin>';
  const publicStyles=buildout?['source-components','public-site','industry-pages','atlas-experience','workflow-experiences','product-experiences','atlas-instrument','asset-chrome','six-chrome','premium-navigation','product-marketing','product-journeys','analyst-marketing-story','cinematic-home','editorial-pages','transformation-content'].map(name=>`<link rel="stylesheet" href="/runtime/${name}.css">`).join(''):'';
  const publicScript=buildout?['public-site','industry-pages','atlas-experience','workflow-experiences','product-experiences','premium-navigation','product-marketing','product-journeys','analyst-marketing-story','cinematic-home','editorial-pages'].map(name=>`<script type="module" src="/runtime/${name}.js"></script>`).join(''):'';
  const homeStyles=buildout?['asset-intelligence','asset-infrastructure','asset-restoration','home-proof'].map(name=>`<link rel="stylesheet" href="/runtime/${name}.css">`).join(''):'';
  const homeScripts=buildout?['asset-intelligence','asset-infrastructure','asset-restoration','home-proof'].map(name=>`<script type="module" src="/runtime/${name}.js"></script>`).join(''):'';
  const suiteStyles='<link rel="stylesheet" href="/runtime/saro-suite-source.css"><link rel="stylesheet" href="/runtime/public-suite.css">';
  const sceneAssets=(pathname,engineering=false)=>{if(!engineering&&/^\/products\/(meridian|aegis|strata|signet|relay|nexus)$/.test(pathname))return {styles:'',script:''};const name=pathname==='/company'?'company-source-port':pathname==='/atlas'||['/products/ai-workforce','/products/ai-analysts'].includes(pathname)?'flagship-source-scenes':/^\/products\/(meridian|aegis|strata|signet|relay|nexus)$/.test(pathname)?'product-source-scenes':null;return name?{styles:`<link rel="stylesheet" href="/runtime/${name}.css">`,script:`<script type="module" src="/runtime/${name}.js"></script>`}:{styles:'',script:''}};
  const html=`<!doctype html><html lang="en"><head>${head}${publicStyles}<link rel="stylesheet" href="/runtime/monochrome-system.css">${homeStyles}<meta name="robots" content="noindex,nofollow"></head><body><noscript>These source pages require JavaScript for their interactive layout. Nothing is submitted without it. <a href="/atlas">Read about Atlas</a> or <a href="/company">explore STONEWARD</a>.</noscript><div id="main"></div>${rewrite(svgTemplates)}<script src="/__site/bootstrap.js"></script><script type="module" src="/${mainPath}"></script>${publicScript}${homeScripts}</body></html>`;
  const compiledDocument=pathname=>{
    pathname=pathname||'/';
    const title=pathname==='/contact'?'Request a briefing':pathname==='/privacy-policy'?'Privacy notice':pathname==='/404'?'Page not found':null;
    const previousAssets=fourTemplatePageAssets(pathname),newAssets=fiveNewPageAssets(pathname),currentAssets={styles:previousAssets.styles+newAssets.styles,scripts:previousAssets.scripts+newAssets.scripts},currentHTML=html.replace('</head>',currentAssets.styles+'</head>').replace('</body>',currentAssets.scripts+'</body>');
    if(!title)return currentHTML;
    const description=pathname==='/contact'?'Prepare an institutional briefing request locally. No message is transmitted.':pathname==='/privacy-policy'?'Provisional notice describing the local public website and browser-memory drafts.':'This STONEWARD address is unavailable. Explore Atlas or return home.';
    const fallback=pathname==='/contact'?'<h1>Request a briefing</h1><p>JavaScript is required to prepare, copy or download a local draft. Nothing is submitted. You can write a request in a local document; a verified delivery destination is not configured.</p>':pathname==='/privacy-policy'?'<h1>Privacy notice</h1><p>Provisional notice. This local public website provides illustrative development concepts. Contact drafts stay in browser memory and are not transmitted or stored by STONEWARD. No production account, analytics or advertising service is integrated. The full notice requires JavaScript; legal review remains pending.</p>':'<h1>Page not found</h1><p>This address is unavailable.</p>';
    return currentHTML.replace(suiteStyles,'').replace('<link rel="stylesheet" href="/runtime/ask-atlas.css">','').replace('<script type="module" src="/runtime/ask-atlas.js"></script>','').replace('<link rel="stylesheet" href="/runtime/principle-icons.css">','').replace('<link rel="stylesheet" href="/runtime/methodology-miniatures.css">','').replace('<script type="module" src="/runtime/methodology-miniatures.js"></script>','').replace(/<title>[\s\S]*?<\/title>/i,`<title>${title} — STONEWARD</title>`).replace(/<meta\b[^>]*(?:property|name)="(?:og:title|twitter:title|description|og:description|twitter:description)"[^>]*>/gi,'').replace('</head>',`<meta name="description" content="${description}"><meta property="og:title" content="${title} — STONEWARD"><meta property="og:description" content="${description}"></head>`).replace(/<noscript>[\s\S]*?<\/noscript>/,`<noscript><main id="source-fallback">${fallback}<nav aria-label="Fallback navigation"><a href="/">STONEWARD home</a> · <a href="/atlas">Read about Atlas</a> · <a href="/company">Company</a></nav></main></noscript>`);
  };
  const ownedAssets=pathname=>{const names=pathname==='/platform'?['owned-platform-orbit']:pathname==='/company'?['owned-company-process']:pathname==='/methodology'?['owned-governance']:pathname==='/atlas'?['owned-scenario-control']:['/products/ai-workforce','/products/ai-analysts'].includes(pathname)?['owned-workforce-icons']:[];return {styles:names.map(n=>`<link rel="stylesheet" href="/runtime/${n}.css">`).join(''),script:pathname==='/platform'?'<script type="module" src="/runtime/owned-platform-orbit.js"></script>':pathname==='/atlas'?'<script type="module" src="/runtime/owned-scenario-control.js"></script>':''}};
  const sixAssets=(pathname,engineering=false)=>{let names=['/atlas'].includes(pathname)?['ask-atlas','financial-visualizations']:['/products/meridian','/products/aegis','/products/strata'].includes(pathname)?['financial-visualizations']:institutionalRoutes.includes(pathname)?['institutional-pages']:[];if(!engineering)names=names.filter(n=>n!=='financial-visualizations');const trace=['/atlas','/products/ai-workforce','/products/ai-analysts','/products/aegis','/products/relay','/products/signet'].includes(pathname);if(trace)names.push('trace-viewer');if(['/products/ai-workforce','/products/ai-analysts'].includes(pathname))names.push('ask-atlas','analyst-role-details');return {styles:(institutionalRoutes.includes(pathname)?'<link rel="stylesheet" href="/runtime/institutional-source.css">':'')+names.map(n=>`<link rel="stylesheet" href="/runtime/${n}.css">`).join(''),scripts:names.map(n=>`<script type="module" src="/runtime/${n}.js"></script>`).join('')}};
  const nativeDocument=(pathname,engineering=false)=>{const meta=engineering?{title:'Retained development workshop',description:'Local retained engineering and synthetic teaching data, separate from public marketing.'}:pageMeta(pathname);const title=String(meta.title).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('"','&quot;');const description=String(meta.description).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('"','&quot;');const nativeHead=head.replace(/<title>[\s\S]*?<\/title>/i,`<title>${title} — STONEWARD</title>`).replace(/<meta\b[^>]*(?:property|name)="(?:og:title|twitter:title|og:description|twitter:description|description)"[^>]*>/gi,'');return `<!doctype html><html lang="en"><head>${nativeHead}${publicStyles}${engineering?'':fourTemplatePageAssets(pathname).styles+fiveNewPageAssets(pathname).styles}<link rel="stylesheet" href="/runtime/monochrome-system.css">${sceneAssets(pathname,engineering).styles}${ownedAssets(pathname).styles}${sixAssets(pathname,engineering).styles}${engineering&&pathname==='/atlas'?'<link rel="stylesheet" href="/runtime/homepage-story.css">':''}<meta name="description" content="${description}"><meta property="og:title" content="${title} — STONEWARD"><meta property="og:description" content="${description}"><meta property="og:image" content="/brand/lockup-light.svg"><meta name="robots" content="noindex,nofollow"></head><body>${withResponsiveImages(adaptMonochromeSource(engineering?renderEngineeringPage(pathname):renderPage(pathname)))}<script src="/__site/bootstrap.js"></script>${publicScript}${engineering?'':fourTemplatePageAssets(pathname).scripts+fiveNewPageAssets(pathname).scripts}<script type="module" src="/runtime/institutional-motion.js"></script>${sceneAssets(pathname,engineering).script}${ownedAssets(pathname).script}${sixAssets(pathname,engineering).scripts}${engineering&&pathname==='/atlas'?'<script type="module" src="/runtime/homepage-story.js"></script>':''}</body></html>`};
  const bootstrap=`window.process={env:{NODE_ENV:"production"}};window.__framer_events={push:()=>0};window.__assetSite={blocked:[],brand:${brand},enhancements:${enhancements}};document.addEventListener('submit',e=>{if(e.target.matches('[data-briefing-form]')){e.preventDefault();return}e.preventDefault();e.stopImmediatePropagation();window.__assetSite.blocked.push('form');alert('Contact delivery is not configured. Nothing has been sent.');},true);navigator.sendBeacon=()=>false;document.addEventListener('click',e=>{const a=e.target.closest?.('a[href]');if(!a)return;let u;try{u=new URL(a.href,location.href)}catch{return}if(a.hasAttribute('data-external-reference')&&u.protocol==='https:'&&['www.bis.org','www.gleif.org','www.w3.org'].includes(u.hostname))return;if(a.hasAttribute('download')&&u.protocol==='blob:'&&u.origin===location.origin)return;if(u.origin!==location.origin||!['http:','https:'].includes(u.protocol)){e.preventDefault();e.stopImmediatePropagation();window.__assetSite.blocked.push('external-link');}},true);${brand?'import("/runtime/branding.js");':''}${enhancements&&brand?'import("/runtime/enhancements.js");':''}`;
  const report={format:'Preserved Asset compiled website with a source-ported native cinematic hero, scoped marketing transfers and supporting pages',routes,publicRoutes:buildout?['/',...publicRoutes,'/404']:routes.map(r=>r.path),mainPath,modules:[...graph],missing,sourceHTMLSHA256:createHash('sha256').update(source).digest('hex')};
  const references=new Map();
  const ownedReferences=new Map();
  const simplificationReferences=new Map(),fourReferences=new Map(),fiveReferences=new Map();
  const blockReferences=new Map();
  async function referenceFor(template){
    if(!['asset','saro','verity','qarin','corelith','ovalux'].includes(template))return null;
    if(!references.has(template))references.set(template,createReferenceSite({sourceDir:template==='asset'?path.join(project,'site'):path.join(project,'references',template),prefix:'/__reference/'+template,preserveSSR:template==='qarin'}));
    return references.get(template);
  }
  async function blockReferenceFor(id,adapted){
    const block=getSupplementalBlock(id);if(!block)return null;
    const prefix=(adapted?'/__design-adapted/':'/__design-source/')+id;
    if(!blockReferences.has(prefix))blockReferences.set(prefix,createReferenceSite({sourceDir:path.join(project,'references',block.source),prefix,transformModule:(text,file)=>transformSupplementalBlock(text,file,id,{adapted}),extraHead:supplementalShellInjection(block,{adapted})}));
    return blockReferences.get(prefix);
  }
  const server=http.createServer(async(req,res)=>{
    const port=server.address()?.port;
    res.setHeader('X-Stoneward-Project',projectIdentity);
    res.setHeader('Content-Security-Policy',"default-src 'self'; script-src 'self'; style-src 'self' 'unsafe-inline'; img-src 'self' data:; font-src 'self' data:; connect-src 'self'; form-action 'none'; object-src 'none'; frame-src 'none'; worker-src 'none'; base-uri 'self'; frame-ancestors 'none'");res.setHeader('X-Robots-Tag','noindex, nofollow');res.setHeader('X-Content-Type-Options','nosniff');res.setHeader('Cache-Control','no-store');res.setHeader('Referrer-Policy','no-referrer');
    if(![`localhost:${port}`,`127.0.0.1:${port}`].includes(req.headers.host)){res.writeHead(421);res.end();return}
    if(!['GET','HEAD'].includes(req.method)){res.writeHead(405);res.end();return}
    try{
      const pathname=decodeURIComponent(new URL(req.url,'http://localhost').pathname);
      if(pathname.includes('..')||pathname.includes('\\')||pathname.includes('\0')||blocked(pathname)){res.writeHead(403);res.end();return}
      let body;
      if(buildout&&pathname==='/__source-library'){
        res.setHeader('Content-Security-Policy',"default-src 'self'; script-src 'none'; style-src 'unsafe-inline'; img-src 'self'; frame-src 'self'; object-src 'none'; base-uri 'self'; form-action 'none'; frame-ancestors 'none'");res.setHeader('Content-Type',types['.html']);body=renderSimplificationGallery();
      }
      else if(buildout&&pathname==='/__five-library'){
        res.setHeader('Content-Security-Policy',"default-src 'self'; script-src 'none'; style-src 'unsafe-inline'; img-src 'self'; frame-src 'self'; object-src 'none'; base-uri 'self'; form-action 'none'; frame-ancestors 'none'");res.setHeader('Content-Type',types['.html']);body=await renderFiveNewGallery();
      }
      else if(buildout&&pathname.startsWith('/__five-source/')){
        const slug=pathname.split('/')[2];if(!fiveNewSlugs.includes(slug)){res.writeHead(404);res.end();return}
        res.setHeader('Content-Security-Policy',"default-src 'self'; script-src 'self'; style-src 'self' 'unsafe-inline'; img-src 'self' data: blob:; font-src 'self' data:; connect-src 'self'; media-src 'self'; form-action 'none'; object-src 'none'; frame-src 'none'; worker-src 'none'; base-uri 'self'; frame-ancestors 'self'");
        if(!fiveReferences.has(slug))fiveReferences.set(slug,createFiveNewReference(slug));
        const result=await(await fiveReferences.get(slug))(pathname,new URL(req.url,'http://localhost').searchParams);if(!result){res.writeHead(404);res.end();return}res.statusCode=result.status||200;res.setHeader('Content-Type',result.type);body=result.body;
      }
      else if(buildout&&pathname==='/__four-library'){
        res.setHeader('Content-Security-Policy',"default-src 'self'; script-src 'none'; style-src 'unsafe-inline'; img-src 'self'; frame-src 'self'; object-src 'none'; base-uri 'self'; form-action 'none'; frame-ancestors 'none'");res.setHeader('Content-Type',types['.html']);body=await renderFourTemplateGallery();
      }
      else if(buildout&&pathname.startsWith('/__four-source/')){
        const slug=pathname.split('/')[2];if(!fourTemplateSlugs.includes(slug)){res.writeHead(404);res.end();return}
        res.setHeader('Content-Security-Policy',"default-src 'self'; script-src 'self'; style-src 'self' 'unsafe-inline'; img-src 'self' data: blob:; font-src 'self' data:; connect-src 'self'; media-src 'self'; form-action 'none'; object-src 'none'; frame-src 'none'; worker-src 'none'; base-uri 'self'; frame-ancestors 'self'");
        if(!fourReferences.has(slug))fourReferences.set(slug,createFourTemplateReference(slug));
        const result=await(await fourReferences.get(slug))(pathname,new URL(req.url,'http://localhost').searchParams);if(!result){res.writeHead(404);res.end();return}res.statusCode=result.status||200;res.setHeader('Content-Type',result.type);body=result.body;
      }
      else if(buildout&&pathname.startsWith('/__source-15/')){
        const slug=pathname.split('/')[2];if(!simplificationSlugs.includes(slug)){res.writeHead(404);res.end();return}
        res.setHeader('Content-Security-Policy',"default-src 'self'; script-src 'self'; style-src 'self' 'unsafe-inline'; img-src 'self' data:; font-src 'self' data:; connect-src 'self'; form-action 'none'; object-src 'none'; frame-src 'none'; worker-src 'none'; base-uri 'self'; frame-ancestors 'self'");
        if(!simplificationReferences.has(slug))simplificationReferences.set(slug,createSimplificationReference(slug));
        const result=await(await simplificationReferences.get(slug))(pathname,new URL(req.url,'http://localhost').searchParams);if(!result){res.writeHead(404);res.end();return}res.statusCode=result.status||200;res.setHeader('Content-Type',result.type);body=result.body;
      }
      else if(buildout&&pathname.startsWith('/__engineering/')){
        const id=pathname.slice('/__engineering/'.length),canonical=['atlas','company','platform','methodology','hero'].includes(id)?'/'+id:['meridian','aegis','strata','signet','relay','nexus','ai-workforce','ai-analysts'].includes(id)?'/products/'+id:/^solutions\/(?:private-credit|investment-banking|asset-management|digital-assets|sports-finance|corporate-finance)$/.test(id)?'/'+id:null;
        if(!canonical){res.writeHead(404);res.end();return}res.setHeader('Content-Type',types['.html']);body=nativeDocument(canonical,true);
      }
      else if(buildout&&pathname.startsWith('/template-assets/five-new/')){
        const file=fiveNewAssets[pathname];if(!file){res.writeHead(404);res.end();return}res.setHeader('Content-Type',types[path.extname(file)]);body=await readFile(path.join(project,file));
      }
      else if(buildout&&pathname.startsWith('/__four-asset/')){
        const file=fourTemplateAssets[pathname];if(!file){res.writeHead(404);res.end();return}res.setHeader('Content-Type',types[path.extname(file)]);body=await readFile(path.join(project,file));
      }
      else if(buildout&&pathname.startsWith('/media/r/')){
        const file=refinementMediaFiles[pathname];if(!file){res.writeHead(404);res.end();return}res.setHeader('Content-Type','image/jpeg');body=await readFile(path.join(project,file));
      }
      else if(buildout&&pathname.startsWith('/library-media/')){
        const entry=libraryMedia[pathname];if(!entry){res.writeHead(404);res.end();return}res.setHeader('Content-Type','image/jpeg');body=await readFile(path.join(project,entry.file));
      }
      else if(buildout&&pathname.startsWith('/__story-asset/')){
        const file=marketingAssets[pathname];if(!file){res.writeHead(404);res.end();return}res.setHeader('Content-Type',types[path.extname(file)]);body=await readFile(path.join(project,file));
      }
      else if(buildout&&pathname==='/__six-library'){
        res.setHeader('Content-Security-Policy',"default-src 'self'; script-src 'none'; style-src 'unsafe-inline'; img-src 'self'; frame-src 'self'; object-src 'none'; base-uri 'self'; form-action 'none'; frame-ancestors 'none'");res.setHeader('Content-Type','text/html; charset=utf-8');body=renderSixTemplateLibrary();
      }
      else if(buildout&&['/__six-capture/cairn-desktop.png','/__six-capture/cairn-mobile.png'].includes(pathname)){
        res.setHeader('Content-Type','image/png');body=await readFile(path.join(project,'artifacts/six-template-20261116/cairn-live',pathname.endsWith('desktop.png')?'trace-desktop.png':'trace-mobile.png'));
      }
      else if(buildout&&pathname==='/__owned-library'){
        res.setHeader('Content-Security-Policy',"default-src 'self'; script-src 'none'; style-src 'unsafe-inline'; img-src 'self'; frame-src 'self'; object-src 'none'; base-uri 'self'; form-action 'none'; frame-ancestors 'none'");
        res.setHeader('Content-Type','text/html; charset=utf-8');body=renderOwnedTemplateGallery();
      }
      else if(buildout&&pathname.startsWith('/__owned/')){
        res.setHeader('Content-Security-Policy',"default-src 'self'; script-src 'self'; style-src 'self' 'unsafe-inline'; img-src 'self' data:; font-src 'self' data:; connect-src 'self'; form-action 'none'; object-src 'none'; frame-src 'none'; worker-src 'none'; base-uri 'self'; frame-ancestors 'self'");
        const slug=pathname.split('/')[2];
        if(!['plainrate','lumiere','lumora','dreelio','payflux'].includes(slug)){res.writeHead(404);res.end();return}
        if(!ownedReferences.has(slug))ownedReferences.set(slug,createOwnedTemplateReference(slug));
        const result=await (await ownedReferences.get(slug))(pathname,new URL(req.url,'http://localhost').searchParams);
        if(!result){res.writeHead(404);res.end('Not an allowlisted owned-template resource.');return}
        res.setHeader('Content-Type',result.type);body=result.body;
      }
      else if(buildout&&(/^\/__(?:reference|design-source|design-adapted)\//.test(pathname)||pathname==='/__design-lab'||pathname==='/__design-lab/')){
        res.setHeader('Content-Security-Policy',"default-src 'self'; script-src 'self'; style-src 'self' 'unsafe-inline'; img-src 'self' data:; font-src 'self' data:; connect-src 'self'; form-action 'none'; object-src 'none'; frame-src 'self'; worker-src 'none'; base-uri 'self'; frame-ancestors 'self'");
        if(pathname==='/__design-lab'||pathname==='/__design-lab/'){res.setHeader('Content-Type',types['.html']);body=renderDesignLab({id:new URL(req.url,'http://localhost').searchParams.get('block')});}
        else{
        const kind=pathname.split('/')[1],id=pathname.split('/')[2],reference=kind==='__reference'?await referenceFor(id):await blockReferenceFor(id,kind==='__design-adapted'),result=reference&&await reference.handle(pathname,new URL(req.url,'http://localhost').searchParams);
        if(!result){res.writeHead(404);res.end('Unknown local reference.');return}
        res.statusCode=result.status;res.setHeader('Content-Type',result.type);body=result.body;
        }
      }
      else if(pathname==='/robots.txt'){res.setHeader('Content-Type','text/plain');body='User-agent: *\nDisallow: /\n'}
      else if(pathname==='/__site/bootstrap.js'){res.setHeader('Content-Type',types['.js']);body=bootstrap}
      else if(buildout&&['/content/atlas-cases.mjs','/content/workshop-model.mjs','/content/workflow-samples.mjs','/content/product-samples.mjs','/content/trace-samples.mjs'].includes(pathname)){res.setHeader('Content-Type',types['.mjs']);body=await readFile(path.join(project,pathname.slice(1)))}
      else if(buildout&&pathname==='/privacy'){res.writeHead(301,{Location:'/privacy-policy'});res.end();return}
      else if(buildout&&publicRoutes.includes(pathname.replace(/\/$/,''))&&pathname.replace(/\/$/,'')!=='/privacy-policy'){res.setHeader('Content-Type',types['.html']);body=nativeDocument(pathname.replace(/\/$/,''))}
      else if(pathname.startsWith('/brand/')||pathname.startsWith('/runtime/')){
        const base=pathname.startsWith('/brand/')?path.join(project,'brand'):path.join(project,'runtime');const file=await realpath(path.join(project,pathname.slice(1)));if(!file.startsWith(base+path.sep))throw Error('Invalid resource');res.setHeader('Content-Type',types[path.extname(file)]||'application/octet-stream');body=await readFile(file);
      }else if(routes.some(r=>pathname.replace(/\/$/,'')===r.path.replace(/\/$/,''))||pathname==='/'){
        res.setHeader('Content-Type',types['.html']);if(pathname==='/404')res.statusCode=404;body=compiledDocument(pathname.replace(/\/$/,''));
      }else{
        const relative=resourceMap[pathname]||pathname.replace(/^\//,'');const file=await realpath(path.resolve(root,relative));if(!file.startsWith(root+path.sep)||blocked(relative)){res.writeHead(403);res.end();return}
        const ext=path.extname(file).toLowerCase(),key=path.relative(root,file).split(path.sep).join('/');
        const capturedMedia=/^assets\/(?:framerusercontent\.com|fonts\.gstatic\.com)\//.test(key)&&['.css','.json','.png','.jpg','.jpeg','.webp','.avif','.svg','.woff','.woff2','.mp4'].includes(ext);
        if((['.js','.mjs'].includes(ext)&&!graph.has(key))||(!['.js','.mjs'].includes(ext)&&!localFiles.has(key)&&!capturedMedia)){res.writeHead(404);res.end();return}
        res.setHeader('Content-Type',types[ext]||'application/octet-stream');body=await readFile(file);if(['.js','.mjs','.css','.svg','.json'].includes(ext))body=moduleText(body.toString(),key);
      }
      res.end(req.method==='HEAD'?undefined:body);
    }catch{res.writeHead(404);res.end('Not present in the supplied Asset website.')}
  });
  return {server,report,moduleText,html};
}
if(process.argv[1]&&path.resolve(process.argv[1])===fileURLToPath(import.meta.url)){
  const get=(flag,fallback)=>{const index=process.argv.indexOf(flag);return index<0?fallback:process.argv[index+1]};
  const port=Number(get('--port',process.env.PORT||3000));if(!Number.isInteger(port)||port<1024||port>65535)throw Error('Invalid local port');
  const {server}=await createAssetSite({sourceDir:get('--source',path.join(project,'site')),brand:!process.argv.includes('--original'),enhancements:!process.argv.includes('--baseline')});
  server.listen(port,'127.0.0.1',()=>console.log(`STONEWARD Asset source website: http://127.0.0.1:${port}`));
  process.on('SIGTERM',()=>server.close());process.on('SIGINT',()=>server.close());
}
