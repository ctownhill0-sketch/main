/** Actual product pixels from a fresh authored synthetic store. No owner workspace or API mocks. */
import assert from 'node:assert/strict';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { randomUUID, randomBytes, createHash } from 'node:crypto';
import { readFile, writeFile, mkdir, copyFile } from 'node:fs/promises';
import playwright from 'playwright';
import { createAtlasServer } from '../atlas/src/server.mjs';
import { localClient } from '../atlas/src/client.mjs';
const repo=fileURLToPath(new URL('../',import.meta.url));
const arg=(name,fallback)=>{const i=process.argv.indexOf(name);return i<0?fallback:process.argv[i+1]};
const out=path.resolve(repo,arg('--out','artifacts/product-integration-20261129/capture-'+randomUUID()));
await mkdir(out,{recursive:false});
const app=await createAtlasServer({directory:path.join(repo,'atlas/.local/public-capture-'+randomUUID()),port:0});
const password=randomBytes(30).toString('base64url'),email='authored-preview@example.test';
const report={syntheticOnly:true,date:'2026-11-29',checks:[],views:[],errors:[],externalRequests:[]};
const check=(name,details={})=>{report.checks.push({name,passed:true,...details});console.log('PASS',name)};
let browser,activePage;
const hash=bytes=>createHash('sha256').update(bytes).digest('hex');
async function capture(p,name,{element}={}){
  await p.evaluate(()=>window.scrollTo(0,0));
  await p.evaluate(()=>document.fonts.ready);
  const target=element?p.locator(element):p,file=path.join(out,name+'.png');
  await target.screenshot({path:file,...(element?{}:{fullPage:false}),caret:'initial'});
  const bytes=await readFile(file),width=bytes.readUInt32BE(16),height=bytes.readUInt32BE(20);
  const value={file:path.relative(repo,file),width,height,bytes:bytes.length,sha256:hash(bytes)};
  report.views.push(value);return value;
}
async function ready(p){await p.locator('#workspace-main h1').waitFor();await p.locator('.loading-block').waitFor({state:'hidden'});}
async function openSavedWorkflow(p,id){
  const button=p.locator('[data-open-workflow="'+id+'"]').first();
  if(!await button.isVisible())await p.getByText(/^Analyst workflows ·/).click();
  await button.click();
}
try{
  const operator=await app.identity.provision(app.domain,{email,password,name:'Synthetic preview operator',tenantName:'STONEWARD · Synthetic preview',role:'owner'});
  const c=localClient(app.origin);await c.signIn(email,password);
  const root='/api/tenants/'+operator.tenantId+'/investigations';
  const inv=(await c.call(root,{method:'POST',expected:201,body:{title:'Synthetic product walkthrough',question:'Which authored source representations count once for the preview holder?',lenderId:'preview-holder',currency:'USD',asOf:'2026-11-01'}})).value;
  const at=root+'/'+inv.id,fixture=await readFile(path.join(repo,'scripts/fixtures/atlas-public-preview.csv'));
  await c.call(at+'/documents',{method:'POST',expected:201,body:{name:'authored-synthetic-register.csv',mime:'text/csv',contentBase64:fixture.toString('base64')}});
  const imported=(await c.call(at)).value;assert.equal(imported.records.length,3);
  for(const r of imported.records){const group=r.sourceKey.endsWith('-b')?'b':'a';await c.call(at+'/records/'+r.id+'/review',{method:'POST',body:{expectedRevision:0,decision:'accept',reason:'Authored synthetic demonstration setup after inspecting the row. This is not independent financial verification.',obligationId:'preview-obligation-'+group,positionId:'preview-position-'+group,facilityId:r.obligationHint}})}
  const run=(await c.call(at+'/calculations',{method:'POST',expected:201,body:{}})).value;
  assert.equal(run.gross,'159000.00');assert.equal(run.duplicateExclusions,'66000.00');assert.equal(run.countedOnce,'93000.00');
  check('Separate authored public case calculates159000−66000=93000 with explicit synthetic review');
  const created=(await c.call(at+'/workflows',{method:'POST',expected:201,body:{role:'credit'}})).value;
  const job=(await c.call(at+'/workflows/'+created.id)).value;
  assert.equal(job.reproducedOnCurrentBasis,true);assert.equal(job.execution.externalRequests,0);
  const task=job.output.tasks.find(t=>t.kind==='compare-representations'&&t.evidenceIds.length)||job.output.tasks.find(t=>t.evidenceIds.length);assert.ok(task);
  browser=await playwright.chromium.launch();
  const context=await browser.newContext({viewport:{width:1600,height:1000},reducedMotion:'reduce'}),p=activePage=await context.newPage();p.setDefaultTimeout(15000);
  p.on('pageerror',e=>report.errors.push(e.message));p.on('console',m=>{if(m.type()==='error')report.errors.push(m.text())});
  p.on('request',r=>{if(new URL(r.url()).origin!==app.origin)report.externalRequests.push(r.url())});
  await p.goto(app.origin+'/app/command?tenant='+operator.tenantId+'&inv='+inv.id);
  await p.locator('[data-login-form]').waitFor();await p.locator('[name=email]').fill(email);await p.locator('[name=password]').fill(password);await p.locator('[data-login-form] button[type=submit]').click();await ready(p);
  await p.goto(app.origin+'/app/command?tenant='+operator.tenantId+'&inv='+inv.id);await ready(p);
  check('Real Better Auth browser sign-in reaches the scoped investigation');
  await openSavedWorkflow(p,job.id);
  await p.locator('[data-workflow-basis]').getByText('Current source and review basis',{exact:true}).waitFor();
  await p.locator('[data-task-finding="'+task.id+'"]').click();
  const form=p.locator('[data-workflow-finding-form]');await form.waitFor();
  const note='Authored synthetic review: repeated representations of facility A are grouped once. Confirm the exact quoted rows and the explicit classification before relying on this demonstration.';
  await form.locator('[name=text]').fill(note);
  await form.locator('[name=attachCalculation]').check();
  assert.ok(await form.locator('[name=recordIds]:checked').count());
  await capture(p,'task-finding-editor');
  const pending=p.waitForResponse(r=>r.url().endsWith('/workflows/'+job.id+'/findings')&&r.request().method()==='POST');
  await form.locator('[data-record-task-finding]').click();const savedResponse=await pending;assert.equal(savedResponse.status(),201);const finding=await savedResponse.json();
  await form.waitFor({state:'hidden'});await p.locator('.finding-list').getByText(note,{exact:true}).waitFor();
  assert.equal(finding.basis,'human-authored');assert.equal(finding.independentlyVerified,false);assert.equal(finding.provenance.jobId,job.id);assert.equal(finding.provenance.calculation.resultHash,run.resultHash);assert.ok(finding.passageIds.length>0);
  await p.reload();await ready(p);await p.locator('.finding-list').getByText(note,{exact:true}).waitFor();
  const snapshot=(await c.call(at)).value;assert.deepEqual(snapshot.records.map(r=>[r.id,r.revision,r.state]),imported.records.map(r=>[r.id,1,'reviewed']));assert.equal(snapshot.runs.length,1);
  check('Browser records and reloads a cited human task finding without mutating financial facts');
  const bundle=(await c.call(at+'/bundles',{method:'POST',expected:201,body:{runId:run.id}})).value,exported=(await c.call(at+'/bundles/'+bundle.id)).value;
  assert.equal(exported.reproduced,true);assert.equal(exported.findingEvidenceVerified,true);assert.ok(bundle.findingEvidence.findings.some(f=>f.findingId===finding.id));assert.ok(bundle.findingEvidence.passages.every(p=>hash(p.text)===p.hash));
  check('The exported bundle reproduces and closes the actual cited source text and task lineage');
  await p.locator('[data-command-basis=included]').click();
  for(const selector of ['.source-facts','.source-review'])if(await p.locator(selector).getAttribute('open')!==null)await p.locator(selector+' > summary').click();
  if(await p.locator('[data-action=dismiss]').count())await p.locator('[data-action=dismiss]').first().click();
  const desktop=await capture(p,'atlas-workspace-desktop');
  assert.equal(desktop.width,1600);assert.equal(desktop.height,1000);
  const mobileContext=await browser.newContext({viewport:{width:390,height:900},storageState:await context.storageState(),reducedMotion:'reduce'}),mobile=await mobileContext.newPage();
  mobile.on('pageerror',e=>report.errors.push(e.message));
  await mobile.goto(app.origin+'/app/command?tenant='+operator.tenantId+'&inv='+inv.id);await ready(mobile);await mobile.locator('[data-command-basis=included]').click();
  assert.equal(await mobile.evaluate(()=>document.documentElement.scrollWidth>innerWidth),false);
  const mobileImage=await capture(mobile,'atlas-source-mobile',{element:'.command-source'});
  check('Desktop workspace and mobile source close-up captured from actual product DOM',{desktop,mobile:mobileImage});
  // Exercise stale state with a draft after capture, so the public images remain a coherent current case.
  await openSavedWorkflow(p,job.id);await p.locator('[data-task-finding="'+task.id+'"]').click();
  const staleForm=p.locator('[data-workflow-finding-form]');await staleForm.locator('[name=text]').fill('Preserve this synthetic draft when the underlying source review changes.');
  const selected=snapshot.records.find(r=>task.recordIds.includes(r.id));
  await c.call(at+'/records/'+selected.id+'/review',{method:'POST',body:{expectedRevision:1,decision:'accept',reason:'A second authored review changes the input revision for the stale-task browser check.',obligationId:selected.obligationId,positionId:selected.positionId,facilityId:selected.facilityId}});
  await p.locator('[data-workflow-basis] [data-open-workflow]').click();
  await p.locator('[data-workflow-basis]').getByText('Historical workflow basis',{exact:true}).waitFor();
  assert.equal(await staleForm.locator('[name=text]').inputValue(),'Preserve this synthetic draft when the underlying source review changes.');assert.equal(await staleForm.locator('[data-record-task-finding]').isDisabled(),true);
  await staleForm.locator('[data-action=discard-task-finding]').click();await staleForm.waitFor({state:'hidden'});
  check('A changed review marks the job historical, preserves draft text and disables a stale finding');
  assert.deepEqual(report.externalRequests,[]);assert.deepEqual(report.errors,[]);
  const manifest={date:report.date,syntheticOnly:true,source:'Native Playwright Chromium screenshots of the working local Atlas application',fixture:{path:'scripts/fixtures/atlas-public-preview.csv',sha256:hash(fixture)},classification:'Explicit authored demonstration; not independent verification',totals:{currency:'USD',represented:'159000.00',duplicateExclusions:'66000.00',countedOnce:'93000.00'},externalModelRequests:0,checks:report.checks.map(x=>x.name),assets:[{...desktop,file:'brand/product/atlas-workspace-desktop.png'},{...mobileImage,file:'brand/product/atlas-source-mobile.png'}],software:[]};
  for(const file of ['atlas/ui/app.js','atlas/ui/app.css','atlas/src/phase2-service.mjs','atlas/src/domain.mjs'])manifest.software.push({file,sha256:hash(await readFile(path.join(repo,file)))});
  await writeFile(path.join(out,'public-capture-manifest.json'),JSON.stringify(manifest,null,2)+'\n');
  if(process.argv.includes('--publish')){
    await mkdir(path.join(repo,'brand/product'),{recursive:true});
    await copyFile(path.join(repo,desktop.file),path.join(repo,'brand/product/atlas-workspace-desktop.png'));
    await copyFile(path.join(repo,mobileImage.file),path.join(repo,'brand/product/atlas-source-mobile.png'));
    await writeFile(path.join(repo,'docs/product-integration/PUBLIC_CAPTURE_MANIFEST.json'),JSON.stringify(manifest,null,2)+'\n');
    check('Only two validated authored synthetic PNGs and a credential-free provenance manifest published');
  }
}catch(error){report.errors.push(String(error.stack||error).replaceAll(password,'[redacted]'));process.exitCode=1;console.error(report.errors.at(-1));if(activePage&&!activePage.isClosed()){await activePage.screenshot({path:path.join(out,'failure.png'),fullPage:true}).catch(()=>{});report.failureURL=activePage.url().replaceAll(password,'[redacted]')}}
finally{await browser?.close();await app.close();await writeFile(path.join(out,'report.json'),JSON.stringify(report,null,2)+'\n')}
