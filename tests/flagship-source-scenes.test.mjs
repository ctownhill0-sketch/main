import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {createHash} from 'node:crypto';
import {flagshipSourceProvenance,sourceWorkflowNodes,sourceWorkflowEdges,sourceWorkflowGeometry,flagshipAnalystRoles,renderFlagshipSourceScene} from '../lib/flagship-source-scenes.mjs';

test('flagship source ports retain exact supplied-source identity and Verity topology',()=>{
 for(const source of flagshipSourceProvenance)assert.equal(createHash('sha256').update(readFileSync(source.file)).digest('hex'),source.sha256);
 const verity=readFileSync(flagshipSourceProvenance[0].file,'utf8');
 const table=verity.match(/gp=\[(.*?)\],_p=\[(.*?)\],vp=/s);assert.ok(table,'actual original node/edge tables exist');
 const nodes=[...table[1].matchAll(/icon:`([^`]+)`,col:(\d),row:(\d)/g)].map(([,icon,col,row])=>({icon,col:Number(col),row:Number(row)}));
 const edges=[...table[2].matchAll(/\[(\d),(\d),`([^`]*)`\]/g)].map(([,from,to,label])=>[Number(from),Number(to),label]);
 assert.deepEqual(sourceWorkflowNodes,nodes);assert.deepEqual(sourceWorkflowEdges,edges);
 assert.ok(verity.includes('M${n.x},${i} C${n.x},${o} ${r.x},${o} ${r.x},${a}'),'original cubic connector source remains inspectable');
 for(const path of ['M10 2.8 17.2 10 10 17.2 2.8 10z','M4 3.5h9.5a2 2 0 0 1 2 2V17H6a2 2 0 0 1-2-2z'])assert.ok(verity.includes(path));
});

test('transplanted connector geometry stays attached to the seven source node boundaries',()=>{
 for(const [width,height] of [[820,560],[640,520]]){
  const graph=sourceWorkflowGeometry(width,height);assert.equal(graph.nodes.length,7);assert.equal(graph.edges.length,7);
  for(const edge of graph.edges){const start=graph.nodes[edge.from],end=graph.nodes[edge.to];assert.ok(edge.d.startsWith(`M${start.x},${start.y+27} C`));assert.ok(edge.d.endsWith(`${end.x},${end.y-27}`))}
  assert.equal(graph.cardWidth,Math.min(240,width*.39));assert.ok(graph.nodes.every(n=>n.y-27>=0&&n.y+27<=height));
 }
});

test('Saro conversation source structure remains traceable to transferred public layout declarations',()=>{
 const source=readFileSync(flagshipSourceProvenance[1].file,'utf8'),css=readFileSync('runtime/flagship-source-scenes.css','utf8');
 for(const selector of ['framer-je27to','framer-119nvjp','framer-1cz22ih','framer-tu4y05','framer-1ymckly','framer-gq91af','framer-qwcdru','framer-ihb7bw'])assert.ok(source.includes(selector));
 assert.ok(source.includes('padding: 14px 18px 14px 18px'));assert.ok(css.includes('padding:14px 18px'));
 assert.ok(source.includes('gap: 18px;'));assert.ok(css.includes('gap:18px'));
 assert.ok(source.includes('padding: 28px 20px 28px 20px'));assert.ok(css.includes('padding:28px 20px'));
 assert.ok(css.includes('@media(prefers-reduced-motion:reduce)'));
});

test('both public scenes expose complete semantic controls without asserting operational activity or canonical records',()=>{
 for(const id of ['atlas','ai-workforce']){
  const html=renderFlagshipSourceScene(id),ids=new Set([...html.matchAll(/\bid="([^"]+)"/g)].map(x=>x[1]));
  assert.ok(html.includes(`data-flagship-scene="${id}"`));
  for(const [,target]of html.matchAll(/aria-controls="([^"]+)"/g))assert.ok(ids.has(target),'control target exists: '+target);
  assert.ok(!/\$(?:502|242|260|116)|21\.62|Bramvox|Splendrel/.test(html));
  assert.ok(!/runs today|Approved by Maya|app\.saro|Generated today|sources · 214|98%/i.test(html));
 }
 const atlas=renderFlagshipSourceScene('atlas');assert.equal((atlas.match(/data-fs-node="/g)||[]).length,14);assert.ok(atlas.includes('No numerical scenario output is produced.'));
 const ai=renderFlagshipSourceScene('ai-workforce');assert.equal(flagshipAnalystRoles.length,5);assert.equal((ai.match(/data-fs-role="/g)||[]).length,5);assert.equal((ai.match(/data-fs-source="/g)||[]).length,15);assert.ok(ai.includes('Future concept · Prewritten'));assert.ok(ai.includes('href="#ai-workforce-demo"'));
 assert.equal(renderFlagshipSourceScene('missing'),'');
});

test('new public adapters perform no transport, storage, automatic progression or generated output',()=>{
 const controller=readFileSync('runtime/flagship-source-scenes.js','utf8');
 assert.ok(!/fetch\s*\(|XMLHttpRequest|sendBeacon|localStorage|sessionStorage|setInterval\s*\(|setTimeout\s*\(/.test(controller));
 for(const key of ['ArrowRight','ArrowLeft','Home','End','aria-selected','aria-pressed'])assert.ok(controller.includes(key));
});
