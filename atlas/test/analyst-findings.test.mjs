/** Real HTTP, maintained auth, immutable source/review history; new synthetic stores only. */
import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { randomUUID } from "node:crypto";
import { fileURLToPath } from "node:url";
import { createAtlasServer } from "../src/server.mjs";
import { localClient } from "../src/client.mjs";
import { sha256 } from "../src/domain.mjs";

const csv = await readFile(new URL("../fixtures/principal-register.csv", import.meta.url));
async function using(fn) {
  const app = await createAtlasServer({directory:fileURLToPath(new URL("../.local/analyst-review-"+randomUUID(),import.meta.url)),port:0});
  try { await fn(app); } finally { await app.close(); }
}
async function actor(app,{tenantId,role="owner"}={}) {
  const email=randomUUID()+"@example.test",password=randomUUID()+"Aa1!";
  const identity=await app.identity.provision(app.domain,{email,password,name:"Synthetic analyst review",role,...(tenantId?{tenantId}:{tenantName:"Synthetic review organization"})});
  const c=localClient(app.origin);await c.signIn(email,password);return{...identity,c};
}
async function seed(a,{source=csv,review=true}={}) {
  const base="/api/tenants/"+a.tenantId+"/investigations",inv=(await a.c.call(base,{method:"POST",expected:201,body:{title:"Synthetic reviewed analyst finding",question:"Which actual sources support this synthetic analytical note?",lenderId:"synthetic-fund",currency:"USD",asOf:"2026-11-01"}})).value,at=base+"/"+inv.id;
  const imported=(await a.c.call(at+"/documents",{method:"POST",expected:201,body:{name:"synthetic-review.csv",mime:"text/csv",contentBase64:source.toString("base64")}})).value;
  const initial=(await a.c.call(at)).value;
  if(review)for(const r of initial.records){const n=r.sourceKey.endsWith("-a")?1:r.sourceKey.endsWith("-b")?2:3;await a.c.call(at+"/records/"+r.id+"/review",{method:"POST",body:{expectedRevision:0,decision:"accept",reason:"Explicit authored synthetic classification after inspecting the supplied row.",obligationId:"review-obligation-"+n,positionId:"review-position-"+n,facilityId:r.obligationHint}});}
  const run=review?(await a.c.call(at+"/calculations",{method:"POST",expected:201,body:{}})).value:null;
  return{at,inv,imported,run};
}
async function job(a,x,role="credit") {
  const created=(await a.c.call(x.at+"/workflows",{method:"POST",expected:201,body:{role}})).value;
  return(await a.c.call(x.at+"/workflows/"+created.id)).value;
}
const taskOf=j=>j.output.tasks.find(t=>t.kind==="compare-representations"&&t.evidenceIds.length)||j.output.tasks.find(t=>t.evidenceIds.length);
const note=(j,t,extra={})=>({taskId:t.id,expectedInputHash:j.inputHash,expectedOutputHash:j.outputHash,kind:"question",text:"Inspect the actual source references before relying on this synthetic finding.",recordIds:t.recordIds,passageIds:t.evidenceIds,...extra});
const post=(a,x,j,body,expected=201)=>a.c.call(x.at+"/workflows/"+j.id+"/findings",{method:"POST",expected,body});
function tamper(app,table,id,change){app.domain.exec("DROP TRIGGER "+table+"_update_immutable");const value=JSON.parse(app.domain.prepare("SELECT payload_json FROM "+table+" WHERE id=?").get(id).payload_json);change(value);app.domain.prepare("UPDATE "+table+" SET payload_json=? WHERE id=?").run(JSON.stringify(value),id);}

test("A verified task becomes a human finding with pinned sources and calculation, without accepting or changing financial facts",()=>using(async app=>{
  const a=await actor(app),x=await seed(a),before=(await a.c.call(x.at)).value,j=await job(a,x),t=taskOf(j);
  assert.equal(j.currentInputMatches,true);assert.equal(j.outputIntegrityVerified,true);assert.equal(j.reproducedOnCurrentBasis,true);
  const f=(await post(a,x,j,note(j,t,{runId:x.run.id}))).value;
  assert.equal(f.basis,"human-authored");assert.equal(f.independentlyVerified,false);assert.equal(f.provenance.kind,"deterministic-task-review");assert.equal(f.provenance.jobId,j.id);assert.equal(f.provenance.outputHash,j.outputHash);assert.equal(f.provenance.calculation.resultHash,x.run.resultHash);assert.equal(f.provenance.coverage.complete,true);
  assert.deepEqual(f.provenance.evidenceReferences.map(p=>p.id).sort(),f.passageIds);assert.ok(f.provenance.recordRevisions.every(r=>r.revision===1));
  const after=(await a.c.call(x.at)).value;assert.deepEqual(after.records,before.records);assert.equal(after.runs.length,before.runs.length);
  const b=(await a.c.call(x.at+"/bundles",{method:"POST",expected:201,body:{runId:x.run.id}})).value;
  assert.equal(b.findingEvidence.format,"atlas.finding-evidence/1");assert.equal(b.findingEvidence.workflowTasks.length,1);assert.ok(b.findingEvidence.passages.every(p=>sha256(p.text)===p.hash));
  const exported=(await a.c.call(x.at+"/bundles/"+b.id)).value;assert.equal(exported.findingEvidenceVerified,true);assert.equal(exported.reproduced,true);
  assert.equal((await a.c.call(x.at+"/runs/"+x.run.id+"/report")).value.result.countedOnce,"110000.00");
}));

test("A PDF-only analyst citation exports actual text and source hashes even when it supplies no financial calculation record",()=>using(async app=>{
  const a=await actor(app),x=await seed(a),pdf=await readFile(new URL("../fixtures/synthetic-terms.pdf",import.meta.url));
  const imported=(await a.c.call(x.at+"/documents",{method:"POST",expected:201,body:{name:"synthetic-only-source.pdf",mime:"application/pdf",contentBase64:pdf.toString("base64")}})).value;
  const s=(await a.c.call(x.at)).value,p=s.passages.find(p=>p.versionId===imported.versionId),j=await job(a,x,"document"),t=j.output.tasks.find(t=>t.evidenceIds.includes(p.id));assert.ok(t);
  await post(a,x,j,note(j,t,{recordIds:[],passageIds:[p.id],runId:x.run.id}));
  const b=(await a.c.call(x.at+"/bundles",{method:"POST",expected:201,body:{runId:x.run.id}})).value,quoted=b.findingEvidence.passages.find(e=>e.id===p.id);
  assert.equal(quoted.text,p.text);assert.equal(quoted.versionId,imported.versionId);assert.equal(quoted.hash,sha256(p.text));assert.ok(quoted.documentHash);assert.equal(b.core.input.records.some(r=>r.evidence.id===p.id),false);
  assert.equal((await a.c.call(x.at+"/bundles/"+b.id)).value.findingEvidenceVerified,true);
}));

test("Historical tasks disclose changed input and reject a new current review until the workflow and calculation are refreshed",()=>using(async app=>{
  const a=await actor(app),x=await seed(a),j=await job(a,x),t=taskOf(j),s=(await a.c.call(x.at)).value,r=s.records.find(r=>t.recordIds.includes(r.id));
  await a.c.call(x.at+"/records/"+r.id+"/review",{method:"POST",body:{expectedRevision:1,decision:"accept",obligationId:r.obligationId,positionId:r.positionId,reason:"A second explicit synthetic review preserves the values but changes the accepted input revision."}});
  const old=(await a.c.call(x.at+"/workflows/"+j.id)).value;assert.equal(old.currentInputMatches,false);assert.equal(old.outputIntegrityVerified,true);assert.equal(old.reproducedOnCurrentBasis,false);
  await post(a,x,j,note(j,t),409);const refreshed=await job(a,x),task=taskOf(refreshed);await post(a,x,refreshed,note(refreshed,task,{runId:x.run.id}),409);
  await post(a,x,refreshed,note(refreshed,task));assert.equal((await a.c.call(x.at+"/command")).value.findings.length,1);
}));

test("Task findings reject viewer roles, cross-tenant jobs, wrong-task citations and client-supplied provenance",()=>using(async app=>{
  const a=await actor(app),x=await seed(a),j=await job(a,x),t=taskOf(j),viewer=await actor(app,{tenantId:a.tenantId,role:"viewer"}),foreign=await actor(app);
  await a.c.call(x.at+"/grants",{method:"POST",body:{userId:viewer.userId,documentId:x.imported.documentId}});
  await post(viewer,x,j,note(j,t),403);await post(foreign,x,j,note(j,t),404);
  await post(a,x,j,note(j,t,{taskId:"unknown-task"}),404);
  const outside=(await a.c.call(x.at)).value.records.find(r=>!t.recordIds.includes(r.id));assert.ok(outside);await post(a,x,j,note(j,t,{recordIds:[outside.id]}),404);await post(a,x,j,note(j,t,{recordIds:[],passageIds:[outside.evidence.id]}),404);
  await post(a,x,j,{...note(j,t),provenance:{verified:true}},400);await post(a,x,j,note(j,t,{recordIds:[],passageIds:[]}),422);
  app.domain.prepare("UPDATE memberships SET active=0 WHERE tenant_id=? AND user_id=?").run(a.tenantId,a.userId);await post(a,x,j,note(j,t),404);
  assert.equal(app.domain.prepare("SELECT COUNT(*) n FROM atlas_findings").get().n,0);
}));

test("Task evidence and tool metadata corruption fail before they can become finding provenance",()=>using(async app=>{
  const a=await actor(app),x=await seed(a),j=await job(a,x),t=taskOf(j);
  tamper(app,"atlas_workflow_jobs",j.id,v=>{v.toolVersions["build-analyst-tasks"]="invented-version"});
  await a.c.call(x.at+"/workflows/"+j.id,{expected:422});await post(a,x,j,note(j,t),422);assert.equal(app.domain.prepare("SELECT COUNT(*) n FROM atlas_findings").get().n,0);
}));

test("Explicit partial citation coverage is preserved and a derived citation union above50 fails instead of truncating",()=>using(async app=>{
  const header=csv.toString().split("\n")[0],source=Buffer.from(header+"\n"+Array.from({length:51},(_,i)=>`review-row-${i},synthetic-elm,synthetic-fund,outstanding_principal,1000.00,1.000000,USD,2026-10-01,shared-synthetic-facility`).join("\n")+"\n"),a=await actor(app),x=await seed(a,{source,review:false}),j=await job(a,x),t=j.output.tasks.find(t=>t.recordIds.length===51);assert.ok(t);
  const s=(await a.c.call(x.at)).value,ids=t.recordIds.slice(0,50),extra=s.records.find(r=>!ids.includes(r.id)).evidence.id;
  await post(a,x,j,note(j,t,{recordIds:ids,passageIds:[extra]}),422);await post(a,x,j,note(j,t),400);
  const f=(await post(a,x,j,note(j,t,{recordIds:ids,passageIds:[]}))).value;assert.equal(f.provenance.coverage.complete,false);assert.equal(f.provenance.coverage.taskRecordCount,51);assert.equal(f.provenance.coverage.citedRecordCount,50);assert.equal(f.passageIds.length,50);assert.ok((await a.c.call(x.at)).value.records.every(r=>r.state==="unverified"));
}));

test("New evidence closures reject fabricated review revisions, while legacy ID-only bundles preserve their shape and hash",()=>using(async app=>{
  const a=await actor(app),x=await seed(a),j=await job(a,x),t=taskOf(j),f=(await post(a,x,j,note(j,t))).value;
  const original=(await a.c.call(x.at+"/bundles",{method:"POST",expected:201,body:{runId:x.run.id}})).value;
  tamper(app,"atlas_bundles",original.id,v=>{delete v.findingEvidence;const{hash,...body}=v;v.hash=sha256(body);});
  const legacy=(await a.c.call(x.at+"/bundles/"+original.id)).value;assert.equal(legacy.reproduced,true);assert.equal(Object.hasOwn(legacy,"findingEvidence"),false);
  tamper(app,"atlas_findings",f.id,v=>{v.provenance.recordRevisions[0].revision=500;});await a.c.call(x.at+"/bundles",{method:"POST",expected:422,body:{runId:x.run.id}});
}));
