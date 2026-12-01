/** Delivery-boundary checks against an actual export, not the development server. */
import http from 'node:http';
import path from 'node:path';
import {readFile, mkdir, writeFile} from 'node:fs/promises';
import {chromium, expect} from '@playwright/test';
import {createPublicExportServer, verifyPublicExport, PUBLIC_EXPORT_ROUTES} from '../lib/public-export.mjs';

const arg=(name,fallback)=>{const i=process.argv.indexOf(name);return i<0?fallback:process.argv[i+1]};
const directory=arg('--dir',null),out=arg('--out',null);
if(!directory||!out)throw Error('Use --dir <export directory> --out <new report directory>');
await mkdir(out,{recursive:false});
const report={directory:path.resolve(directory),started:new Date().toISOString(),checks:[],errors:[],limits:['Local Chromium emulation, not physical devices or cross-browser certification.','This verifies an export candidate; it does not approve publication, legal wording or asset licensing.']};
let server,browser;
async function check(name,run){try{await run();report.checks.push({name,passed:true})}catch(e){report.checks.push({name,passed:false,error:String(e)});process.exitCode=1}}
try{
 const manifest=await verifyPublicExport(directory);
 report.release=manifest.release;report.files=Object.keys(manifest.files).length;report.bytes=Object.values(manifest.files).reduce((n,f)=>n+f.bytes,0);
 await check('All exported files match their recorded final byte count and SHA256',async()=>{expect(manifest.publicRoutes).toHaveLength(41)});
 server=await createPublicExportServer(directory);await new Promise(r=>server.listen(0,'127.0.0.1',r));const base='http://127.0.0.1:'+server.address().port;
 for(const route of PUBLIC_EXPORT_ROUTES)await check('Public HTML '+route,async()=>{const r=await fetch(base+route),html=await r.text();expect(r.status).toBe(route==='/404'?404:200);expect(r.headers.get('x-robots-tag')).toBe('noindex, nofollow');expect(r.headers.get('cache-control')).toBe('no-cache');expect(r.headers.get('strict-transport-security')).toBeNull();expect(html).toMatch(/<h1\b/);expect(html).not.toContain('TEMPORARY DIAGNOSTIC CONTROL')});
 const privatePaths=['/__engineering/atlas','/__source/asset','/__reference','/__story-asset/augment/a.jpg','/references','/references/asset/index.html','/artifacts/report.json','/docs/GENESIS_HANDOFF.md','/.env','/.git/config','/server.mjs','/package.json','/atlas/src/server.mjs','/atlas/.local/auth.sqlite','/atlas/node_modules/a.js','/app','/api/auth/session','/export-manifest.json','/_headers','/runtime/public-site.js','/content/atlas-cases.mjs'];
 for(const route of privatePaths)await check('Private delivery refused '+route,async()=>{expect((await fetch(base+route)).status).toBe(404)});
 await check('Raw and encoded traversal rejected before URL normalization',async()=>{for(const rawPath of['/atlas/../','/%2e%2e/atlas','/assets%2f..%2fserver.mjs'])expect(await new Promise((resolve,reject)=>{const req=http.request(base,{path:rawPath},r=>{r.resume();resolve(r.statusCode)});req.on('error',reject);req.end()})).toBe(400)});
 await check('Mutation and foreign Host refused',async()=>{expect((await fetch(base+'/atlas',{method:'POST'})).status).toBe(405);expect(await new Promise((resolve,reject)=>{const req=http.request(base+'/',{headers:{Host:'unapproved.example'}},r=>{r.resume();resolve(r.statusCode)});req.on('error',reject);req.end()})).toBe(421)});
 await check('Hashed assets are immutable and no diagnostic control entered their text',async()=>{for(const[url,file]of Object.entries(manifest.files)){if(!url.startsWith('/assets/'))continue;const r=await fetch(base+url);expect(r.status).toBe(200);expect(r.headers.get('cache-control')).toBe('public, max-age=31536000, immutable');if(/\.(?:js|mjs|css|html|json)$/.test(file.file))expect(await readFile(path.join(directory,file.file),'utf8')).not.toContain('TEMPORARY DIAGNOSTIC CONTROL')}});
 browser=await chromium.launch();report.browserVersion=browser.version();
 for(const width of[1440,390]){
  await check('Visible homepage without JavaScript '+width,async()=>{const c=await browser.newContext({javaScriptEnabled:false,viewport:{width,height:1000}}),p=await c.newPage();try{await p.goto(base+'/');await expect(p.locator('h1')).toHaveText('The intelligence behind institutional finance.');expect(await p.locator('#sw-main').count()).toBe(1);expect(await p.evaluate(()=>document.documentElement.scrollWidth)).toBe(width);await p.screenshot({path:path.join(out,'home-no-javascript-'+width+'.png'),fullPage:false})}finally{await c.close()}});
  await check('Home original engine and native controls after remount '+width,async()=>{const c=await browser.newContext({viewport:{width,height:1000},reducedMotion:'reduce'}),p=await c.newPage(),failures=[];p.on('pageerror',e=>failures.push(e.message));p.on('requestfailed',r=>failures.push(r.url()+': '+r.failure()?.errorText));p.on('request',r=>{const u=new URL(r.url());if(u.origin!==base&&!['data:','blob:','about:'].includes(u.protocol))failures.push('Off-origin request: '+r.url())});try{await p.goto(base+'/');const nav=p.locator('[data-premium-nav]');await expect(nav).toHaveAttribute('data-pn-ready','true');await expect(p.locator('#sw-main')).toHaveCount(1);await expect(p.locator('[data-export-snapshot]')).toHaveCount(0);if(width<980)await nav.locator('[data-pn-mobile-toggle]').click();await nav.locator('[data-pn-trigger="products"]').click();await expect(nav.locator('[data-pn-trigger="products"]')).toHaveAttribute('aria-expanded','true');await p.keyboard.press('Escape');await expect(nav.locator('[data-pn-trigger="products"]')).toHaveAttribute('aria-expanded','false');await p.screenshot({path:path.join(out,'home-interactive-'+width+'.png')});expect(failures).toEqual([])}finally{await c.close()}});
 }
}catch(e){report.fatal=String(e);process.exitCode=1}
finally{await browser?.close();if(server)await new Promise(r=>server.close(r));report.finished=new Date().toISOString();report.passed=report.checks.filter(c=>c.passed).length;report.failed=report.checks.length-report.passed;await writeFile(path.join(out,'report.json'),JSON.stringify(report,null,2)+'\n');console.log(JSON.stringify({passed:report.passed,failed:report.failed,fatal:report.fatal,report:path.join(out,'report.json')}));if(report.failed||report.fatal)process.exitCode=1}
