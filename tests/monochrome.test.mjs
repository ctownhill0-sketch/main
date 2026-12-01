import test from 'node:test';import assert from 'node:assert/strict';
import{adaptMonochromeCSS,adaptMonochromeSource,neutralPaint}from'../lib/monochrome-palette.mjs';
import{renderCompanySourcePort,companyContextItems}from'../lib/company-source-port.mjs';
test('paint migration preserves image URLs, identifiers, geometry and financial text',()=>{
 const src='const x={href:"#abcdef",src:"https://example.com/golden-aabbcc.png",backgroundColor:"#2B3B79",color:"#132217",stroke:"#5f9373",value:"$502.0m - $242.0m = $260.0m"}';const out=adaptMonochromeSource(src);
 assert.match(out,/href:"#abcdef"/);assert.match(out,/golden-aabbcc.png/);assert.match(out,/backgroundColor:"#1c1c1c"/);assert.match(out,/color:"#0b0b0b"/);assert.match(out,/\$502.0m - \$242.0m = \$260.0m/);
 const svg='<svg><path id="abcdef" d="M2 4L8 5" fill="#2b3b79"/></svg>';assert.equal(adaptMonochromeSource(svg),'<svg><path id="abcdef" d="M2 4L8 5" fill="#666666"/></svg>');
});
test('native CSS gets neutral role paint without a filter or image substitution',()=>{const css='.x{background:#112b13;color:#c1dac3;border:1px solid #285237;background-image:url("/golden.png")}';const out=adaptMonochromeCSS(css);assert.match(out,/golden.png/);assert.doesNotMatch(out,/filter:|grayscale/);assert.match(out,/color:#f1f1f1/);assert.equal(neutralPaint('#ffffff'),'#ffffff');assert.equal(neutralPaint('rgba(10,20,30,0)'),'rgba(10,20,30,0)')});
test('Company keeps eight source cards and adds real progression, replay and inspection',()=>{const html=renderCompanySourcePort();assert.equal(companyContextItems.length,8);assert.equal((html.match(/data-context-item="/g)||[]).length,8);assert.equal((html.match(/data-context-stage="/g)||[]).length,5);assert.match(html,/data-context-replay/);assert.match(html,/role="button" tabindex="0"/);assert.match(html,/missing evidence remains unresolved/);assert.doesNotMatch(html,/<script|<iframe/)});
