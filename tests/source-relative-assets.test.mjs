import test from 'node:test';
import assert from 'node:assert/strict';
import {createSourceURLResolver} from '../lib/simplification-reference.mjs';
const map={'https://framerusercontent.com/images/original.png?width=100':'assets/80db9e1e.png','https://framerusercontent.com/images/original.svg':'assets/b4511387.svg'};
const files=['assets/80db9e1e.png','assets/b4511387.svg'];
for(const href of ['http://127.0.0.1:3262/__four-source/accrue/solutions','http://127.0.0.1:3262/__four-source/accrue/solutions/']){
 test('source-owned assets resolve regardless of trailing slash: '+href,()=>{
  const local=createSourceURLResolver(map,'/__four-source/accrue',files,new URL(href));
  for(const asset of ['assets/80db9e1e.png','./assets/80db9e1e.png','../assets/80db9e1e.png','../../assets/80db9e1e.png','/assets/80db9e1e.png','/__four-source/assets/80db9e1e.png','http://127.0.0.1:3262/__four-source/assets/80db9e1e.png'])assert.equal(local(asset),'/__four-source/accrue/assets/80db9e1e.png');
  assert.equal(local('https://framerusercontent.com/images/original.png?width=100'),'/__four-source/accrue/assets/80db9e1e.png');
  assert.equal(local('https://framerusercontent.com/images/original.png?width=300'),'/__four-source/accrue/assets/80db9e1e.png');
 });
}
test('source asset fallback is exact, source-scoped and never a global basename alias',()=>{
 const local=createSourceURLResolver(map,'/__four-source/accrue',files,new URL('http://127.0.0.1:3262/__four-source/accrue/solutions'));
 for(const value of ['../assets/not-captured.png','/assets/not-captured.png','/__four-source/strand/assets/80db9e1e.png','https://other.example/assets/80db9e1e.png','//other.example/assets/80db9e1e.png','/__four-source/assets/nested/80db9e1e.png','/__four-source/assets/%2e%2e/80db9e1e.png','blob:http://127.0.0.1:3262/example','data:image/svg+xml,<svg/>'])assert.equal(local(value),value);
 assert.equal(local(null),null);
 const other=createSourceURLResolver({},'/__four-source/strand',['assets/60295035.png'],new URL('http://127.0.0.1:3262/__four-source/strand/'));
 assert.equal(other('/__four-source/assets/80db9e1e.png'),'/__four-source/assets/80db9e1e.png');
});

test('served original HTML maps all srcset candidates and encoded CSS masks before parser requests',async()=>{
 const {createFourTemplateReference}=await import('../lib/four-template-reference.mjs');
 const handler=await createFourTemplateReference('accrue');
 const result=await handler('/__four-source/accrue/solutions');
 assert.equal(result.status,200);
 for(const name of ['80db9e1e.png','b4511387.svg','41728a11.png','3d10d9b9.png','f7434e69.png','a407fb2f.png','4a9373d7.png']){
  assert.ok(result.body.includes('/__four-source/accrue/assets/'+name));
  assert.ok(!result.body.includes('../assets/'+name));
 }
 assert.ok(result.body.includes('&quot;/__four-source/accrue/assets/b4511387.svg&quot;'));
 assert.ok(!result.body.includes('events.framer.com/script'));
 assert.equal(await handler('/__four-source/assets/80db9e1e.png'),null);
});
