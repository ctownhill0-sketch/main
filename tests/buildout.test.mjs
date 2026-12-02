import {siteOrigin} from './helpers/server.mjs';
import test from 'node:test';
import assert from 'node:assert/strict';
import http from 'node:http';
import { pathToFileURL } from 'node:url';
import path from 'node:path';
import { publicRoutes as authoredRoutes } from '../lib/public-site.mjs';

// HTTP integration checks for the public buildout. The owner-controlled local
// server must already be running; these tests never start or stop a process.
const origin = await siteOrigin();
const publicRoutes = ['/', ...authoredRoutes];
const nativeRoutes = authoredRoutes.filter(route=>!['/contact','/privacy-policy'].includes(route));

async function articleRoutes() {
  const module = await import(pathToFileURL(path.resolve('content/insights.mjs')).href);
  assert.ok(Array.isArray(module.articles), 'Insights exports its authored articles');
  assert.equal(module.articles.length, 3, 'The milestone includes three substantive articles');
  return module.articles.map(article => article.path || article.href || `/insights/${article.slug}`);
}

test('all completed public pages and authored articles return their intended document status', async () => {
  const routes = [...publicRoutes, ...await articleRoutes(), '/404'];
  for (const route of routes) {
    const response = await fetch(origin + route);
    assert.equal(response.status, route === '/404' ? 404 : 200, route);
    assert.match(response.headers.get('content-type') || '', /^text\/html/, route);
    const html = await response.text();
    assert.match(html, /STONEWARD/, `${route}: company identity`);
    assert.doesNotMatch(html, /\/_next\//, `${route}: archived Next application is not restored`);
  }
});

test('supporting public pages deliver readable authored content before client JavaScript', async () => {
  const titles = new Set();
  for (const route of nativeRoutes) {
    const html = await (await fetch(origin + route)).text();
    assert.match(html, /<main\b/, `${route}: main landmark`);
    assert.match(html, /<h1\b[^>]*>\s*[^<]/, `${route}: server-rendered primary heading`);
    const title = html.match(/<title>([^<]+)<\/title>/i)?.[1];
    assert.ok(title?.includes('STONEWARD'), `${route}: company page title`);
    assert.ok(!titles.has(title), `${route}: distinct page title`);
    titles.add(title);
    assert.match(html, /data-sw-nav/, `${route}: shared public navigation`);
  }
});

test('the retained Atlas engineering preview preserves the functioning demonstration and its honest status', async () => {
  const html = await (await fetch(origin + '/__engineering/atlas')).text();
  assert.match(html, /data-sw-atlas/, 'Atlas demonstration root is delivered');
  assert.match(html, /Bramvox/);
  assert.match(html, /Splendrel/);
  assert.match(html, /(?:illustrati(?:ve|on)|fictional)/i);
  assert.match(html, /in development/i);
  assert.doesNotMatch(html, /(?:live customer data|real-time market activity|production-ready platform)/i);
});

test('native AlphaOS Contact retains readable unsent form while Privacy preserves source fallback',async()=>{
 const contact=await(await fetch(origin+'/contact')).text();
 assert.match(contact,/data-source-port="alphaos-contact-v1"/);
 assert.match(contact,/<form[^>]*data-briefing-form[^>]*id="briefing-form"/);
 assert.match(contact,/name="role"/);assert.match(contact,/Nothing is sent/);
 assert.match(contact,/<noscript><p>JavaScript is required to prepare a local draft/);
 assert.doesNotMatch(contact,/<form[^>]+action="https?:/);
 const html=await(await fetch(origin+'/privacy-policy')).text();
 assert.match(html,/script_main\.Drt8Ydjh\.mjs/);
 const fallback=html.match(/<noscript>([\s\S]*?)<\/noscript>/)?.[1]||'';
 assert.match(fallback,/<h1>/);assert.doesNotMatch(fallback,/<form\b/);assert.match(fallback,/Provisional notice/);
});

test('legal documents disclose their provisional review status', async () => {
  for (const route of ['/privacy-policy', '/terms']) {
    const html = await (await fetch(origin + route)).text();
    // The original privacy route can render its text through supplied modules;
    // full rendered-copy assertions live in the real-browser suite.
    if (route === '/terms') assert.match(html, /(?:provisional|draft|legal review)/i);
    assert.match(html, /STONEWARD/);
  }
});

test('loopback preview keeps its prepublication and no-transmission boundary', async () => {
  for (const route of ['/', '/atlas', '/contact', '/terms']) {
    const response = await fetch(origin + route, { method: 'HEAD' });
    assert.equal(response.status, 200, route);
    assert.equal(await response.text(), '', `${route}: HEAD has no body`);
    assert.match(response.headers.get('x-robots-tag') || '', /noindex/);
    assert.match(response.headers.get('cache-control') || '', /no-store/);
    assert.match(response.headers.get('content-security-policy') || '', /form-action 'none'/);
    assert.match(response.headers.get('content-security-policy') || '', /connect-src 'self'/);
  }
  assert.match(await (await fetch(origin + '/robots.txt')).text(), /Disallow: \/(?:\s|$)/);
});

test('public delivery rejects mutations instead of accepting a briefing or financial payload', async () => {
  for (const route of ['/contact', '/atlas', '/api/contact']) {
    for (const method of ['POST', 'PUT', 'PATCH', 'DELETE']) {
      const response = await fetch(origin + route, { method, body: 'test-local-only' });
      assert.equal(response.status, 405, `${method} ${route}`);
    }
  }
});

test('an unrelated Host cannot access the local site', async () => {
  const status = await new Promise((resolve, reject) => {
    const request = http.get(origin, { headers: { host: 'example.invalid' } }, response => {
      response.resume();
      resolve(response.statusCode);
    });
    request.on('error', reject);
  });
  assert.equal(status, 421);
});

test('archived private application and API endpoints remain outside the public website', async () => {
  for (const route of ['/app', '/app/atlas', '/login', '/api/workspace/cases', '/api/auth/session', '/.env', '/package.json']) {
    const response = await fetch(origin + route);
    assert.equal(response.status, 404, route);
    assert.doesNotMatch(await response.text(), /Sign in to Atlas|Create investigation|Better Auth|DATABASE_URL|AUTH_SECRET/);
  }
});
