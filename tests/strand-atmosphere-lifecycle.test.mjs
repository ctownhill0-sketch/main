import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {renderStrandAtmosphere} from '../lib/strand-atmosphere.mjs';

const controller = await readFile(new URL('../runtime/strand-atmosphere.js', import.meta.url), 'utf8');
const css = await readFile(new URL('../runtime/strand-atmosphere.css', import.meta.url), 'utf8');

// 1 Dec 2026 (owner): the background always moves; there is no pause control. Reduced motion still
// receives a still frame (checked by scripts/verify-atmosphere.mjs).
test('atmosphere has no pause control and always starts in motion', () => {
  const html = renderStrandAtmosphere({id: 'home-atmosphere'});
  assert.doesNotMatch(html, /<button\b|data-strand-toggle|Pause background motion/);
  assert.doesNotMatch(html, /Play atmosphere|Replay atmosphere/);
  assert.match(controller, /let wantsMotion=root\.dataset\.strandAutoplay!=='false';/);
  assert.doesNotMatch(controller, /wantsMotion=[^;]*motionPaused\(\)/, 'a stored pause must not stop motion');
  assert.match(controller, /rememberPaused\(false\)/, 'any pause stored earlier in the visit is cleared');
});

test('reduced motion still stops the atmosphere', () => {
  assert.match(controller, /prefers-reduced-motion: reduce/);
  assert.match(controller, /if\(reduced\.matches\)\{[^}]*state\('reduced'/);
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

