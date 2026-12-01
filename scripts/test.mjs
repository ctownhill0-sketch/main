// `npm test`: start the website in-process on an ephemeral loopback port, run the
// public test suite against it, then stop it. Several HTTP/browser tests read
// STONEWARD_TEST_ORIGIN / STONEWARD_ORIGIN; set STONEWARD_TEST_ORIGIN yourself to
// test an already-running server instead (no server is started in that case).
// Extra arguments are passed to `node --test` (e.g. a single test file).
import {spawn} from 'node:child_process';
import path from 'node:path';
import {fileURLToPath} from 'node:url';

const project=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'..');
const args=process.argv.slice(2);
const files=args.some(a=>!a.startsWith('-'))?[]:['tests/*.test.mjs','nexus/test/*.test.mjs'];

let server,origin=process.env.STONEWARD_TEST_ORIGIN;
if(!origin){
 const {createAssetSite}=await import('../server.mjs');
 ({server}=await createAssetSite());
 await new Promise((resolve,reject)=>{server.once('error',reject);server.listen(0,'127.0.0.1',resolve)});
 origin=`http://127.0.0.1:${server.address().port}`;
 console.log(`Test website: ${origin}`);
}

const close=()=>server?new Promise(resolve=>{server.closeAllConnections?.();server.close(()=>resolve())}):Promise.resolve();
let code=1;
try{
 const child=spawn(process.execPath,['--test',...args,...files],{cwd:project,stdio:'inherit',env:{...process.env,STONEWARD_TEST_ORIGIN:origin,STONEWARD_ORIGIN:origin}});
 for(const signal of['SIGINT','SIGTERM'])process.once(signal,()=>child.kill(signal));
 code=await new Promise(resolve=>child.once('exit',(status,signal)=>resolve(status??(signal?1:0))));
}finally{await close()}
process.exitCode=code;
