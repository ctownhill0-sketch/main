// Drop-in replacement for `import test from 'node:test'` in test files that read the git-ignored
// references/ folder: every test in the file is skipped, with a clear reason, when it is absent.
import nodeTest from 'node:test';
import {hasReferences, referencesSkip} from './server.mjs';

export default function test(name, options, fn) {
  if (typeof options === 'function') { fn = options; options = {}; }
  return nodeTest(name, hasReferences ? options : {...options, skip: referencesSkip}, fn);
}
