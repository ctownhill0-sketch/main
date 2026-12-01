/** Current public verification. Legacy applications have separate opt-in tests. */
import{spawn}from'node:child_process';
const args=process.argv.slice(2),arg=(n,f)=>{const i=args.indexOf(n);return i<0?f:args[i+1]},base=arg('--base','http://127.0.0.1:3000'),phase=arg('--phase','transformation-'+Date.now());
async function run(file,more){const code=await new Promise((resolve,reject)=>{const p=spawn(process.execPath,[file,'--base',base,...more],{stdio:'inherit'});p.on('error',reject);p.on('exit',resolve)});if(code!==0)throw Error(file+' failed with status '+code)}
await run('scripts/verify-public-buildout.mjs',['--views-only','--fresh-context-per-route','--phase',phase.startsWith('buildout-')?phase:'buildout-'+phase]);
if(!args.includes('--views-only'))await run('scripts/verify-four-template-interactions.mjs',['--phase',phase.replace(/^buildout-/,'' )+'-interactions']);
