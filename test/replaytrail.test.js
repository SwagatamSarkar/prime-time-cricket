import test from 'node:test';
import assert from 'node:assert/strict';
import { hasTrail, revealCount, trailPath } from '../src/camera/replaytrail.js';

const line = (n, zEnd, stopAt = null) => Array.from({ length: n }, (_, i) => {
  const z = stopAt !== null && i >= stopAt ? zEnd - (i - stopAt) * 0.01 : -10 + ((zEnd + 10) * i) / (n - 1);
  return { t: i * 0.04, x: 0.1 * i / n, y: 1.5 - i * 0.03, z };
});

test('only a bowled and an lbw get a trail', () => {
  assert.ok(hasTrail('bowled')); assert.ok(hasTrail('lbw'));
  assert.ok(!hasTrail('caught')); assert.ok(!hasTrail(null));
});
test('a bowled ends at the stump plane with no projection', () => {
  const r = trailPath(line(40, 10.5));
  assert.ok(r.path.length > 10 && r.path[r.path.length - 1].z >= 10);
  assert.equal(r.proj.length, 0);
});
test('an lbw stops at the pad and projects on to the stump plane', () => {
  const pts = line(40, 9.2, 30).map((p, i) => (i >= 30 ? { ...p, z: 9.2 - (i - 30) * 0.05 } : { ...p, z: -10 + (19.2 * i) / 30 }));
  const r = trailPath(pts);
  assert.ok(r.path.length >= 25 && r.path.length <= 32);
  assert.equal(r.proj.length, 2);
  assert.equal(r.proj[1].z, 10);
  assert.ok(r.proj[1].y >= 0.02);
});
test('revealCount follows the replay clock', () => {
  const p = [{ t: 0 }, { t: 0.1 }, { t: 0.2 }];
  assert.equal(revealCount(p, -1), 0); assert.equal(revealCount(p, 0.1), 2); assert.equal(revealCount(p, 9), 3);
});
