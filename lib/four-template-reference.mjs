/** Private immutable-source previews. This is not public marketing delivery. */
import{readFile}from'node:fs/promises';
import path from'node:path';
import{fileURLToPath}from'node:url';
import{createCapturedSourceReference}from'./simplification-reference.mjs';
const root=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'..');
export const fourTemplateSlugs=Object.freeze(['platform','accrue','strand','slate','focusbrand']);
export async function fourTemplateInventory(slug){
 if(!fourTemplateSlugs.includes(slug))throw Error('Unknown supplied template');
 const raw=JSON.parse(await readFile(path.join(root,'docs/four-template/archive-'+slug+'.json'),'utf8'));
 const members=Array.isArray(raw.files)?raw.files:raw.manifest;
 if(!Array.isArray(members))throw Error('Missing source-file inventory: '+slug);
 const manifest=members.map(f=>({...f,file:f.file||f.path}));
 return{raw,manifest,pages:manifest.filter(f=>f.file.endsWith('.html'))};
}
export async function createFourTemplateReference(slug){
 const{manifest,pages}=await fourTemplateInventory(slug);
 return createCapturedSourceReference({slug,inventory:{manifest,pages},rootPath:'references/four-template/'+slug,prefix:'/__four-source/'+slug});
}
const e=v=>String(v).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;');
export async function renderFourTemplateGallery(){
 const sources=await Promise.all(fourTemplateSlugs.map(async slug=>({slug,...await fourTemplateInventory(slug)})));
 return `<!doctype html><html lang="en"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Source review — STONEWARD</title><meta name="robots" content="noindex,nofollow"><style>body{margin:0;background:#0b0b0b;color:#f1f1f1;font:16px/1.6 system-ui,sans-serif}main{max-width:1120px;margin:auto;padding:48px 24px}h1{font-size:clamp(36px,6vw,60px);line-height:1.1;font-weight:450;max-width:18ch}h2{font-weight:450;font-size:30px}p{color:#b8b8b8;max-width:80ch}a{color:inherit;text-underline-offset:4px}a:focus-visible,summary:focus-visible{outline:2px solid #e4e4e4;outline-offset:5px}section{padding:32px 0;border-top:1px solid #303030}summary{cursor:pointer;min-height:44px;display:flex;align-items:center}.pages{display:grid;grid-template-columns:repeat(3,1fr);gap:8px 24px;padding:20px 0}.pages a{overflow-wrap:anywhere;padding:6px 0}iframe{width:100%;height:760px;border:1px solid #303030;background:#111}@media(max-width:700px){.pages{grid-template-columns:1fr}main{padding:32px 20px}}</style><main><a href="/">STONEWARD home</a><h1>Original source. Selective integration.</h1><p>Private local review of the newly supplied Platform, Accrue, Strand and Focusbrand exports, plus Slate. These are published HTML/CSS/compiled browser modules and media, not recovered editable React/TypeScript projects. Template names, people, prices, financial values, integrations and claims below are donor reference content, not STONEWARD facts.</p><p>Raw ZIPs, launchers, workers, captured account/editor/telemetry endpoints and form transmission are excluded. Full original engines remain in this review context; public components use bounded documented source transfers. A source inventory alone does not establish that every page or state renders completely.</p>${sources.map(({slug,pages,manifest,raw})=>`<section><h2>${e(slug==='platform'?'Platform':slug==='accrue'?'Accrue Pro':slug==='focusbrand'?'Focus Brand Studio':slug==='slate'?'Slate':'Strand')}</h2><p>${pages.length} captured HTML files · ${manifest.length} files · CRC/path inspection recorded</p><p><a href="/__four-source/${slug}/">Open original homepage</a></p><details><summary>Original homepage preview</summary><iframe title="${e(slug)} original reference" src="/__four-source/${slug}/" loading="lazy"></iframe></details><details><summary>Captured original pages</summary><div class="pages">${pages.filter(p=>!/(?:^|\/)(?:login|sign-?in|sign-?up|register|account|checkout|auth)(?:\/|$)/i.test(p.file)).map(p=>{const route=p.file==='index.html'?'':p.file.replace(/\/index\.html$/,'').replace(/\.html$/,'');return `<a href="/__four-source/${slug}/${e(route)}">${e(route||'Home')}</a>`}).join('')}</div></details></section>`).join('')}</main></html>`;
}
