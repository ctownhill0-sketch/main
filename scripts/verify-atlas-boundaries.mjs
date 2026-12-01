import {writeFile,mkdir} from 'node:fs/promises';
const out='artifacts/atlas-application-20261127/public-private-boundaries.json';
const checks=[];
for(const base of ['http://127.0.0.1:3000','http://127.0.0.1:3293'])for(const path of ['/app/overview','/login','/ui/app.js','/atlas/src/server.mjs','/atlas/.local/workspace/auth.sqlite','/api/auth/get-session']){
 const res=await fetch(base+path,{redirect:'manual'});await res.arrayBuffer();checks.push({base,path,status:res.status,passed:res.status===404});
}
await mkdir('artifacts/atlas-application-20261127',{recursive:true});await writeFile(out,JSON.stringify({date:'2026-11-27',checks,passed:checks.filter(x=>x.passed).length,failed:checks.filter(x=>!x.passed).length},null,2)+'\n');
if(checks.some(x=>!x.passed))process.exitCode=1;
console.log(checks.filter(x=>x.passed).length+'/'+checks.length+' actual public/private delivery checks passed.');
