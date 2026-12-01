import {createAssetSite} from '../server.mjs';
import {mkdir,writeFile,readdir} from 'node:fs/promises';
import {spawnSync} from 'node:child_process';
const site=await createAssetSite();
const ownModules=(await Promise.all(['lib','runtime','content','scripts'].map(async dir=>(await readdir(dir)).filter(file=>/\.(?:mjs|js)$/.test(file)).map(file=>dir+'/'+file)))).flat();
for(const file of ['server.mjs',...ownModules,...site.report.modules.map(file=>'site/'+file)]){
 const result=spawnSync(process.execPath,['--check',file],{encoding:'utf8'});
 if(result.status)throw Error('JavaScript check failed: '+file+'\n'+result.stderr);
}
// Validate the actual served modules too, including the narrow compiled JSX
// transplant. Checking only the untouched archive would miss integration errors.
const {readFile}=await import('node:fs/promises');
await mkdir('artifacts/build-check',{recursive:true});
for(const relative of site.report.modules){
 const text=site.moduleText(await readFile('site/'+relative,'utf8'),relative);
 const file='artifacts/build-check/'+relative.split('/').at(-1);
 await writeFile(file,text);
 const result=spawnSync(process.execPath,['--check',file],{encoding:'utf8'});
 if(result.status)throw Error('Served module check failed: '+relative+'\n'+result.stderr);
}
await mkdir('artifacts',{recursive:true});await writeFile('artifacts/build-manifest.json',JSON.stringify(site.report,null,2)+'\n');
console.log(`Validated ${site.report.publicRoutes.length} public document routes, ${site.report.modules.length} original and served browser modules, and the native buildout modules. No framework compilation is required.`);
