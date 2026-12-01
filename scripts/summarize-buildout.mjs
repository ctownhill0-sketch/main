import {readFile,writeFile} from 'node:fs/promises';
import {publicRoutes} from '../lib/public-site.mjs';
const phases=['buildout-resume-final-20261114','buildout-resume-1024-retry-20261114'];
const reports=await Promise.all(phases.map(p=>readFile(`artifacts/buildout/${p}/report.json`,'utf8').then(JSON.parse)));
const checks=new Map(),views=new Map();
for(const report of reports){for(const check of report.checks)checks.set(check.name,{...check,phase:report.phase});for(const view of report.views)views.set(`${view.route}:${view.width}`,{...view,phase:report.phase})}
const required=['/',...publicRoutes,'/404'].flatMap(route=>[1440,1024,768,390,320].map(width=>`${route}:${width}`));
const missing=required.filter(key=>!views.has(key));
const failures=[...checks.values()].filter(c=>!c.passed);
const health=Object.fromEntries(['pageErrors','consoleErrors','resourceFailures','externalRequests','mutationRequests'].map(key=>[key,reports.reduce((sum,r)=>sum+r[key].length,0)]));
const result={
 completed:new Date().toISOString(),phases,scope:'Public Asset-based website only; not the archived authenticated application.',
 summary:{checks:checks.size,passed:checks.size-failures.length,failed:failures.length,views:views.size,requiredViews:required.length,...health,success:!missing.length&&!failures.length&&Object.values(health).every(n=>n===0)},
 correctedCaptureInterruptions:reports[0].checks.filter(c=>!c.passed).map(c=>({name:c.name,originalError:c.error,retry:checks.get(c.name)?.passed?'passed':'unresolved',cause:'Development watch restarted during a metadata edit. The same unchanged rendered surface was recaptured after the server settled.'})),
 missing,checks:[...checks.values()],views:[...views.values()],limitations:reports[0].limitations,
};
await writeFile('artifacts/buildout/final-verification.json',JSON.stringify(result,null,2)+'\n');
console.log(JSON.stringify(result.summary));if(!result.summary.success)process.exitCode=1;
