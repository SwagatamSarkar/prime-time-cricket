import test from 'node:test';
import assert from 'node:assert/strict';
import { ballSpin, ballGlow, BALL_GLOW } from '../src/ball/balllook.js';

test('v9.5: a pace ball spins fast with its seam angled to the swing; a spin ball turns slower on a tilted axis', () => {
  const pace = ballSpin('pace', 1.5, 0), spin = ballSpin('spin', 0, 1.5);
  assert.ok(pace.rate > spin.rate);
  assert.ok(pace.seam > 0 && ballSpin('pace', -1.5, 0).seam < 0 && ballSpin('pace', 0, 0).seam === 0);
  assert.ok(spin.tilt > 0.5 && ballSpin('spin', 0, -1.5).tilt < -0.5 && ballSpin('spin', 0, 0).tilt === 0);
  assert.ok(Math.abs(ballSpin('spin', 0, 9).tilt) <= 0.9, 'a wild value is clamped');
  assert.deepEqual(ballSpin('pace', NaN, NaN), { rate: 24, tilt: 0, seam: 0 });
});

test('v9.5: the ball glows more as the light fades, and not at all by day', () => {
  assert.equal(ballGlow('day', 'day'), 0);
  assert.ok(BALL_GLOW.day < BALL_GLOW.dusk && BALL_GLOW.dusk < BALL_GLOW.night);
  assert.equal(ballGlow('day', 'night', 1), BALL_GLOW.night);
  assert.ok(ballGlow('dusk', 'night', 0.5) > BALL_GLOW.dusk && ballGlow('dusk', 'night', 0.5) < BALL_GLOW.night);
  assert.equal(ballGlow('odd'), 0);
});
