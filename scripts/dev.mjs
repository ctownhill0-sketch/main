import path from 'node:path';
import {fileURLToPath} from 'node:url';
import {realpath} from 'node:fs/promises';
import {createHash} from 'node:crypto';
import {spawn} from 'node:child_process';
import net from 'node:net';

const project=await realpath(path.resolve(path.dirname(fileURLToPath(import.meta.url)),'..'));
const identity=createHash('sha256').update(project).digest('hex').slice(0,24);
const port=Number(process.env.PORT||3000);
if(!Number.isInteger(port)||port<1024||port>65535)throw Error('Invalid local port');
const origin=`http://127.0.0.1:${port}`;
let response;
try{response=await fetch(origin,{method:'HEAD',signal:AbortSignal.timeout(1500)})}catch{}
if(response?.status===200&&response.headers.get('x-stoneward-project')===identity){
 console.log(`STONEWARD is already running from this repository: ${origin}\nReusing the existing preview; no duplicate watcher was started.`);
}else{
 const available=await new Promise((resolve,reject)=>{const probe=net.createServer();probe.once('error',error=>error.code==='EADDRINUSE'?resolve(false):reject(error));probe.listen(port,'127.0.0.1',()=>probe.close(()=>resolve(true)))});
 if(!available){console.error(`Port ${port} is occupied by a different or unrecognized service. No process was stopped. Inspect it before choosing another port.`);process.exitCode=1}
 else{
  const child=spawn(process.execPath,['--watch','server.mjs'],{cwd:project,env:process.env,stdio:'inherit'});
  for(const signal of['SIGINT','SIGTERM'])process.once(signal,()=>child.kill(signal));
  child.once('exit',(code,signal)=>{process.exitCode=code??(signal==='SIGINT'||signal==='SIGTERM'?0:1)});
 }
}
