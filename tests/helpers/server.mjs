// Shared test helpers (1 Dec 2026).
// siteOrigin(): the website under test. Uses STONEWARD_TEST_ORIGIN (or STONEWARD_ORIGIN) when set,
// e.g. by `npm test` (scripts/test.mjs) or to test an already-running server. Otherwise it starts the
// site in-process on a free loopback port, once per test file, and closes it when the file finishes.
import {after} from 'node:test';
import {existsSync} from 'node:fs';
import path from 'node:path';
import {fileURLToPath} from 'node:url';

const project = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..', '..');
let started;

export async function siteOrigin() {
  const preset = process.env.STONEWARD_TEST_ORIGIN || process.env.STONEWARD_ORIGIN;
  if (preset) return preset;
  started ??= (async () => {
    const {createAssetSite} = await import(path.join(project, 'server.mjs'));
    const {server} = await createAssetSite();
    await new Promise((resolve, reject) => { server.once('error', reject); server.listen(0, '127.0.0.1', resolve); });
    after(() => new Promise(resolve => { server.closeAllConnections?.(); server.close(() => resolve()); }));
    return `http://127.0.0.1:${server.address().port}`;
  })();
  return started;
}

/** references/ holds licensed template exports restored from the private assets repository. */
export const hasReferences = existsSync(path.join(project, 'references'));
export const referencesSkip = 'references/ (licensed, git-ignored) is not present: restore the private assets overlay (see docs/CLOUD_DEVELOPMENT.md) to run this test';
