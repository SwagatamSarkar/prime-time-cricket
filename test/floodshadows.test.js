import test from 'node:test';
import assert from 'node:assert/strict';
import { floodShadow, extraTowers, floodAlpha } from '../src/stadium/floodshadows.js';

const towers = [{ x: 60, z: 60, H: 40 }, { x: -60, z: 60, H: 40 }, { x: 60, z: -60, H: 40 }, { x: -60, z: -60, H: 40 }];

test('v9.5: a floodlit shadow points away from its tower, and a farther tower makes a longer one', () => {
  const s = floodShadow({ x: 0, z: 0 }, 1.8, towers[0]);
  assert.ok(s.cx < 0 && s.cz < 0, 'the shadow lies on the far side from the tower');
  assert.ok(s.len > 0.5 && s.len < 6);
  const far = floodShadow({ x: 0, z: 0 }, 1.8, { x: 120, z: 120, H: 40 });
  assert.ok(far.len > s.len);
  assert.ok(Math.abs(Math.sin(s.ang) - -Math.SQRT1_2) < 1e-9 && Math.cos(s.ang) < 0);
  assert.ok(Number.isFinite(floodShadow({ x: 60, z: 60 }, 1.8, towers[0]).len), 'a figure under a tower does not divide by zero');
});

test('v9.5: the tower lined up with the key light is skipped, leaving three', () => {
  const ex = extraTowers(towers, { x: 50, z: 50 });
  assert.equal(ex.length, 3);
  assert.ok(!ex.includes(towers[0]));
  assert.deepEqual(extraTowers([towers[0]], { x: 1, z: 1 }), []);
});

test('v9.5: the extra shadows are for desktop nights: none by day, none on phones or the Low tier, faint at dusk', () => {
  assert.equal(floodAlpha(0), 0);
  assert.equal(floodAlpha(1, { mobile: true }), 0);
  assert.equal(floodAlpha(1, { tier: 'low' }), 0);
  assert.ok(floodAlpha(0.45) > 0 && floodAlpha(0.45) < floodAlpha(1));
});
