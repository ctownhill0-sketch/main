import test from 'node:test';
import assert from 'node:assert/strict';
import { renderAtlasHero, renderAtlasExperience } from '../lib/atlas-experience.mjs';

test('Hero relationship lens does not reuse either financial calculation', () => {
  const hero = renderAtlasHero();
  assert.doesNotMatch(hero, /\$\s*(?:502|242|260|116)|21\.62%|100\s*(?:=|<span)|80\s*\+\s*20|abstract units/);
  assert.match(hero, /Abstract model/);
  assert.match(hero, /no source documents/i);
  assert.match(hero, /Separate from Bramvox and Splendrel/);
  assert.match(hero, /In development/);
});

test('Hero local context controls preserve the working public interface hooks', () => {
  const hero = renderAtlasHero();
  assert.match(hero, /data-atlas-workshop data-ax-compact="true"/);
  assert.match(hero, /data-ax-inspector-title/);
  for (const id of ['fund', 'loan', 'obligation', 'collateral']) assert.match(hero, new RegExp(`data-ax-select="${id}"`));
  assert.match(hero, /data-ax-hero-basis aria-expanded="false"/);
  assert.match(hero, /data-ax-hero-replay/);
  assert.doesNotMatch(hero, /<form|data-ax-scenario|data-ax-review-action/);
});

test('Full Atlas workshop retains its separate numerical and human review model', () => {
  const workshop = renderAtlasExperience();
  assert.match(workshop, /100 abstract units/);
  assert.match(workshop, /data-ax-default checked/);
  assert.match(workshop, /data-ax-review-action="advance"/);
  assert.match(workshop, /separate from the Bramvox and Splendrel aggregate illustrations/);
});
