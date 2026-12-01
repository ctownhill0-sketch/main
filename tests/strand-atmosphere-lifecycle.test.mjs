import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {renderStrandAtmosphere} from '../lib/strand-atmosphere.mjs';

const controller = await readFile(new URL('../runtime/strand-atmosphere.js', import.meta.url), 'utf8');
const css = await readFile(new URL('../runtime/strand-atmosphere.css', import.meta.url), 'utf8');

test('atmosphere pause control is an unobtrusive icon button with an accessible name', () => {
  const html = renderStrandAtmosphere({id: 'home-atmosphere'});
  const button = html.match(/<button[^>]*data-strand-toggle[^>]*>[\s\S]*?<\/button>/)[0];
  assert.match(button, /aria-label="Pause background motion"/);
  assert.match(button, /aria-pressed="false"/);
  assert.doesNotMatch(button, /<span>/, 'no visible text label inside the control');
  assert.doesNotMatch(html, /Play atmosphere|Replay atmosphere/);
  const rule = css.match(/\.strand-atmosphere__control\{[^}]*\}/)[0];
  assert.match(rule, /width:32px/); assert.match(rule, /height:32px/);
});

test('atmosphere motion is continuous rather than a finite cycle', () => {
  assert.doesNotMatch(controller, /elapsed>=duration/);
  assert.doesNotMatch(controller, /'complete'/);
});

test('atmosphere remounts after back/forward cache restoration', () => {
  assert.match(controller, /addEventListener\('pageshow'/);
  assert.match(controller, /event\.persisted/);
  assert.doesNotMatch(controller, /addEventListener\('pagehide',[^;]*\{once:true\}/);
});

test('atmosphere pause choice persists for the visit with guarded storage', () => {
  assert.match(controller, /stoneward:background-motion/);
  assert.match(controller, /try\{[^}]*sessionStorage/);
  assert.doesNotMatch(controller, /localStorage/, 'a pause must not outlive the visit');
});
