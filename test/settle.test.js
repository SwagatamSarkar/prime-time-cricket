import test from 'node:test';
import assert from 'node:assert/strict';
import { SHOT_POSES, settlePose } from '../src/players/animation.js';

test('a drive settles after its follow-through: hands and bat drop a little, weight moves forward', () => {
  const f = SHOT_POSES.drive.follow, s = settlePose(f);
  assert.ok(s.gy < f.gy && f.gy - s.gy < 0.2);
  assert.ok(s.phi > f.phi && s.hipsY < f.hipsY && s.hx > f.hx);
  assert.equal(s.stride, f.stride); // the feet do not slide
});
