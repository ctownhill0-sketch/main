import test from './helpers/test-with-references.mjs';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {createHash} from 'node:crypto';
import {renderPremiumNavigation,premiumNavigationGroups,premiumNavigationLinks} from '../lib/premium-navigation.mjs';

test('premium navigation transfers genuine Slate header, menu and item source without dropping its established controller hooks',async()=>{
 const original=await readFile('references/four-template/slate/assets/76475e25.js');
 assert.equal(createHash('sha256').update(original).digest('hex'),'e148165d5f78d770a333752f4d9b1bdc8bfda4a19f41d18f7aca2d0bcf1f06fa');
 const source=original.toString();for(const component of ['Product Menu','Dropdown Menu Item','Product Dropdown'])assert(source.includes('displayName=`'+component+'`'));
 const html=renderPremiumNavigation();for(const cls of ['framer-iiqAk','framer-fqblf3','framer-3vqdrq','framer-zfr357','framer-1qzk4k','framer-ulWwX','framer-4jw3tu','framer-6qp91a','framer-17petno','framer-11jschj','framer-a0ftpc','framer-fw2fmy']){assert(source.includes(cls),cls+' genuinely exists in supplied source');assert(html.includes(cls),cls+' is transferred');}
 assert.equal((html.match(/data-pn-source="slate-product-menu"/g)||[]).length,5);
 assert.match(html,/framer-nN2Qb framer-d4m2b5/);assert.match(html,/framer-19i3jpx/);assert.match(html,/framer-q8y6m2/);assert.match(html,/framer-1wk6sx/);
 const css=await readFile('runtime/premium-navigation.css','utf8');
 assert(source.includes('gap: 12px; height: min-content; justify-content: center; overflow: visible; padding: 8px;'));
 assert.match(css,/\.pn-panel\.framer-ulWwX\.framer-4jw3tu\{[^}]*gap:12px;[^}]*padding:8px/);
 assert(source.includes('gap: 4px; height: min-content; justify-content: center; overflow: visible; padding: 0px;'));
 assert.match(css,/\.pn-panel \.framer-wj7zay,\.pn-panel \.framer-1sl95ar\{[^}]*gap:4px/);
 assert.match(css,/\.pn-panel \.framer-a0ftpc\{[^}]*padding:12px 14px/);
});
test('public navigation has coherent disclosure controls, labelled panels and a usable script-free route fallback',()=>{
 const html=renderPremiumNavigation('/products/strata');
 const ids=[...html.matchAll(/\bid="([^"]+)"/g)].map(m=>m[1]);assert.equal(new Set(ids).size,ids.length);
 const controls=[...html.matchAll(/aria-controls="([^"]+)"/g)].map(m=>m[1]);for(const id of controls)assert(ids.includes(id),id);
 assert.equal(premiumNavigationGroups.length,5);assert.equal((html.match(/data-pn-panel=/g)||[]).length,5);
 assert.match(html,/<noscript><nav/);assert.match(html,/data-sw-bound="true"/);assert.doesNotMatch(html,/role="menu(?:item)?"/);
 assert.match(html,/href="\/products\/strata" aria-current="page"/);
});
test('navigation exposes the institutional routes without activating private tools or misrepresenting product status',()=>{
 for(const path of premiumNavigationLinks){assert(path.startsWith('/'));assert(!path.startsWith('//'));assert.doesNotMatch(path,/^\/(?:__|api|app|login)/)}
 for(const needed of ['/atlas','/solutions/private-credit','/solutions/private-equity','/solutions/insurance','/platform/intelligence-infrastructure','/company/principles','/company/vision','/company/design-partnerships','/resources/demonstrations'])assert(premiumNavigationLinks.includes(needed),needed);
 const html=renderPremiumNavigation();assert.match(html,/Atlas · In development/);assert.match(html,/Capital intelligence · Future concept/);assert.match(html,/Shared infrastructure · Planned/);assert.match(html,/Institutional analysts · Future capability/);
 assert.doesNotMatch(html,/Book a Demo|Sign Up|Pricing|Flowpath|Customers|\bAUM\b/);
});
