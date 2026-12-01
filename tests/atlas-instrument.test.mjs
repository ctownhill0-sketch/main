import test from 'node:test';
import assert from 'node:assert/strict';
import { cases, steps } from '../content/atlas-cases.mjs';
import { atlasState, renderAtlasView } from '../runtime/atlas-scenes.mjs';
import { renderAtlasInstrument } from '../lib/atlas-instrument.mjs';

test('canonical instrument exposes one panel, selected case and five named investigation tabs', () => {
  const html = renderAtlasInstrument();
  assert.equal((html.match(/role="tabpanel"/g) || []).length, 1);
  assert.equal((html.match(/role="tab" /g) || []).length, 5);
  assert.match(html, /aria-label="Atlas investigation steps"/);
  assert.match(html, /data-case="bramvox" aria-pressed="true"/);
  assert.match(html, /data-case="splendrel" aria-pressed="false"/);
  assert.match(html, /data-atlas-announcement role="status" aria-live="polite"/);
  for (let index = 0; index < steps.length; index++) {
    assert.match(html, new RegExp(`id="atlas-step-${index}" data-step="${index}" aria-controls="atlas-panel"`));
  }
});

test('each canonical case renders five materially distinct financial compositions', () => {
  const expected = {
    bramvox: ['scope', 'path', 'duplicate', 'equation', 'evidence'],
    splendrel: ['concentration', 'boundary', 'completeness', 'share', 'evidence'],
  };
  for (const caseId of Object.keys(expected)) {
    const visualBodies = [];
    for (let step = 0; step < steps.length; step++) {
      const html = renderAtlasView(caseId, step);
      assert.match(html, new RegExp(`class="si-${expected[caseId][step]}-visual"`));
      const visual = html.split('class="si-financial-visual ')[1].split('</section>')[0];
      visualBodies.push(visual);
      assert.match(html, /class="si-inspector"/);
      assert.match(html, new RegExp(`aria-labelledby="atlas-step-${step}"`));
    }
    assert.equal(new Set(visualBodies).size, 5);
  }
});

test('all selectable analytical groups update the inspector without crossing canonical case boundaries', () => {
  for (const caseId of ['bramvox', 'splendrel']) {
    for (let step = 0; step < steps.length; step++) {
      const state = atlasState(caseId, step);
      const inspectors = [];
      for (const selection of Object.keys(state.scene.inspectors)) {
        const html = renderAtlasView(caseId, step, selection);
        assert.match(html, new RegExp(`data-selection="${selection}"`));
        assert.match(html, new RegExp(`data-atlas-select="${selection}" aria-pressed="true"`));
        assert.match(html, new RegExp(`data-visual-selection="${selection}"`));
        const inspector = html.split('<aside class="si-inspector"')[1];
        inspectors.push(inspector);
        assert.doesNotMatch(html, caseId === 'bramvox' ? /116\.0|21\.62/ : /502\.0|242\.0|260\.0/);
      }
      assert.equal(new Set(inspectors).size, Object.keys(state.scene.inspectors).length);
    }
  }
});

test('canonical arithmetic remains explicit and concentration does not invent a denominator', () => {
  const reconciliation = renderAtlasView('bramvox', 3);
  for (const amount of ['$502.0m', '$242.0m', '$260.0m']) assert.ok(reconciliation.includes(amount));
  assert.match(reconciliation, /Counted once/);
  assert.equal(cases.bramvox.everyPath - cases.bramvox.duplicates, cases.bramvox.countedOnce);
  const concentration = renderAtlasView('splendrel', 3);
  assert.match(concentration, /\$116\.0m/);
  assert.match(concentration, /21\.62%/);
  assert.match(concentration, /No fund denominator/);
  assert.doesNotMatch(concentration, /\$5[0-9]{2}|fund total[^<]*\$/i);
  assert.ok(Object.isFrozen(cases) && Object.isFrozen(cases.bramvox) && Object.isFrozen(cases.splendrel));
});

test('evidence distinguishes available aggregates, reproducible arithmetic and missing granular basis', () => {
  const aggregate = renderAtlasView('bramvox', 4, 'aggregate');
  const calculation = renderAtlasView('bramvox', 4, 'calculation');
  const missing = renderAtlasView('bramvox', 4, 'missing');
  assert.match(aggregate, /not independently verified/);
  assert.match(calculation, /Arithmetic consistency is distinct from source verification/);
  assert.match(missing, /entity register, relationship and obligation records/);
  assert.match(missing, /source documents/);
  const separateMissing = renderAtlasView('splendrel', 4, 'calculation');
  assert.match(separateMissing, /denominator and a matching measurement basis/);
  assert.doesNotMatch(separateMissing, /\$502|\$242|\$260/);
});

test('invalid state falls back predictably and supplied selection text cannot enter HTML', () => {
  const html = renderAtlasView('<script>', 99, '"><img src=x onerror=alert(1)>');
  assert.equal(html, renderAtlasView('bramvox', 0));
  assert.equal(atlasState('splendrel', -1).step, 0);
  assert.equal(atlasState('splendrel', 3, 'absent').selection, 'share');
  assert.equal(atlasState('splendrel', 0).selection, 'exposure');
});
