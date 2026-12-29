// v9.6: the non-striker never stands on the same side of the stumps as the bowler's release, for every arm and over/round combination.
import test from 'node:test';
import assert from 'node:assert/strict';
import { nonStrikerX } from '../src/match/nonside.js';

test('v9.6: the non-striker takes the side opposite the bowler (right and left arm, over and round the wicket)', () => {
  const cases = [['right over', 0.2], ['right round', -0.25], ['left over', -0.2], ['left round', 0.25]]; // the release x from delivery.js: (round ? -0.25 : 0.2) * (left ? -1 : 1)
  for (const [name, rel] of cases) {
    const x = nonStrikerX(rel, 1.55);
    assert.equal(Math.abs(x), 1.55, name);
    assert.ok(Math.sign(x) !== Math.sign(rel), `${name}: bowler at ${rel}, non-striker at ${x}`);
  }
});

test('the run-up starts on the releasing side, never across the non-striker', async () => {
  const { runUpX, nonStrikerX: non } = await import('../src/match/nonside.js');
  for (const release of [0.2, -0.25, -0.2, 0.25]) {
    for (const wide of [3.6, 2.4]) assert.notEqual(Math.sign(runUpX(release, wide)), Math.sign(non(release, 1.55)));
  }
});
