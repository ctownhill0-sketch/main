import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {createHash} from 'node:crypto';
import {renderPublicSuite} from '../lib/public-suite.mjs';
test('public Suite retains actual source HTML/SVG classes with a verified immutable origin',()=>{
 const origin=JSON.parse(readFileSync('docs/complete-site/SARO_SUITE_SOURCE.json','utf8'));
 const hash=value=>createHash('sha256').update(value).digest('hex');
 assert.equal(hash(readFileSync(origin.sourceFile)),origin.sourceSha256);
 assert.equal(hash(readFileSync('components/saro-suite.html')),origin.htmlSha256);
 assert.ok(origin.sourceClasses>200);assert.equal(origin.symbols,16);
 const html=renderPublicSuite();assert.match(html,/framer-1vwvrhn/);assert.equal((html.match(/data-suite-card=/g)||[]).length,6);
 assert.equal((html.match(/data-framer-name="Stage" aria-hidden="true" inert=""/g)||[]).length,6);assert.ok(!html.includes('tabindex="0"'),'Decorative source UI must not add dead keyboard stops');
 assert.ok(!/<iframe|<script|\$4,200|4,960|4\.2%|128 payment|190 countries|>Saro AI<|Live, no more/i.test(html),'No foreign runtime or unadapted visible financial/product claim');
});
test('public source cards expose all eight real product paths and six industry destinations',()=>{
 const html=renderPublicSuite();for(const route of ['/atlas','/products/meridian','/products/aegis','/products/strata','/products/signet','/products/relay','/products/nexus','/products/ai-workforce','/solutions/corporate-finance'])assert.ok(html.includes(`href="${route}"`),route);
 assert.match(html,/not operational services/);assert.match(html,/No customer or deployment claims/);
 assert.equal((html.match(/href="\/solutions\//g)||[]).length,6);
});
