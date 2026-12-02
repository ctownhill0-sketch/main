import {siteOrigin} from './helpers/server.mjs';
import test from 'node:test';
import assert from 'node:assert/strict';
import http from 'node:http';

// HTTP integration checks. `npm test` (scripts/test.mjs) starts and stops the site and sets STONEWARD_TEST_ORIGIN.
const origin = await siteOrigin();

test('the original route statuses remain correct across the source renderer and authored public pages', async () => {
  for (const [route, status] of [['/', 200], ['/contact', 200], ['/privacy-policy', 200], ['/404', 404]]) {
    const response = await fetch(origin + route);
    assert.equal(response.status, status, route);
    assert.match(response.headers.get('content-type'), /^text\/html/);
    const html = await response.text();
    if(route!=='/contact'){
      assert.match(html, /<div id="main"><\/div>/, 'Original compiled renderer receives its mount point');
      assert.match(html, /script_main\.Drt8Ydjh\.mjs/, 'The actual supplied Asset entry is used');
    }
    if(route==='/contact'){assert.match(html,/data-source-port="alphaos-contact-v1"/);assert.match(html,/<form[^>]*data-briefing-form/);assert.match(html,/Nothing is sent/)}
    if(route==='/privacy-policy')assert.match(html,/<noscript><main id="source-fallback">/, 'Original compiled page includes a safe readable no-JavaScript fallback');
    assert.doesNotMatch(html, /\/_next\//, 'The previous application is not the active public renderer');
  }
});

test('preview responses keep their loopback prepublication and no-delivery boundaries', async () => {
  const head = await fetch(origin, { method: 'HEAD' });
  assert.equal(head.status, 200);
  assert.equal(await head.text(), '');
  assert.match(head.headers.get('x-robots-tag'), /noindex/);
  assert.match(head.headers.get('cache-control'), /no-store/);
  assert.match(head.headers.get('content-security-policy'), /form-action 'none'/);
  assert.match(head.headers.get('content-security-policy'), /connect-src 'self'/);
  const robots = await fetch(origin + '/robots.txt');
  assert.equal(robots.status, 200);
  assert.match(await robots.text(), /Disallow: \/(?:\s|$)/);
});

test('the static website rejects HTTP mutations without accepting form content', async () => {
  for (const method of ['POST', 'PUT', 'PATCH', 'DELETE']) {
    const response = await fetch(origin + '/contact', { method });
    assert.equal(response.status, 405, method);
  }
});

test('a mismatched Host is rejected before serving the site', async () => {
  const status = await new Promise((resolve, reject) => {
    const request = http.get(origin, { headers: { host: 'example.invalid' } }, response => { response.resume(); resolve(response.statusCode); });
    request.on('error', reject);
  });
  assert.equal(status, 421);
});

test('archived application and backend routes are absent from the active Asset website', async () => {
  for (const route of ['/app', '/app/atlas', '/login', '/api/workspace/cases']) {
    const response = await fetch(origin + route);
    assert.equal(response.status, 404, route);
    assert.doesNotMatch(await response.text(), /Sign in to Atlas|Create investigation|Better Auth/);
  }
});
