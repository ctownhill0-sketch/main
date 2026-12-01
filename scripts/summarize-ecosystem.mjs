import{readFile,writeFile}from'node:fs/promises';
const phases=['buildout-ecosystem-verified-20261114','buildout-ecosystem-tablet-correction-20261114'];
const reports=await Promise.all(phases.map(name=>readFile(`artifacts/buildout/${name}/report.json`,'utf8').then(JSON.parse)));
const interactions=JSON.parse(await readFile('artifacts/ecosystem/interactions-corrected-20261114/report.json','utf8'));
const checks=new Map(),views=new Map();for(const r of reports){for(const c of r.checks)checks.set(c.name,{...c,phase:r.phase});for(const v of r.views)views.set(`${v.route}:${v.width}`,{...v,phase:r.phase})}
const expected=reports[0].routes.flatMap(route=>[1440,1024,768,390,320].map(width=>`${route}:${width}`));
const health=Object.fromEntries(['pageErrors','consoleErrors','resourceFailures','externalRequests','mutationRequests'].map(key=>[key,reports.reduce((n,r)=>n+r[key].length,0)+(interactions[key]?.length||0)]));
const missing=expected.filter(k=>!views.has(k));const failed=[...checks.values()].filter(c=>!c.passed);const interactionFailed=interactions.checks.filter(c=>!c.passed);
const summary={publicChecks:checks.size,publicFailed:failed.length,views:views.size,expectedViews:expected.length,interactionGroups:interactions.checks.length,interactionFailed:interactionFailed.length,...health,failedRequests:interactions.failedRequests.length,success:!missing.length&&!failed.length&&!interactionFailed.length&&Object.values(health).every(v=>v===0)&&!interactions.failedRequests.length};
const report={completed:new Date().toISOString(),summary,phases,interactions:interactions.phase,checks:[...checks.values()],views:[...views.values()],missing,correction:'All 28 tablet views were recaptured after the sole finish-review finding: Products was unavailable at 900–1199px. The original run is retained. Separate settled 900/1024/1199/1200 menu captures confirm keyboard operation, visibility and focus; 899px uses mobile navigation.',limitations:reports[0].limitations};
await writeFile('artifacts/ecosystem/final-verification.json',JSON.stringify(report,null,2)+'\n');console.log(summary);if(!summary.success)process.exitCode=1;
