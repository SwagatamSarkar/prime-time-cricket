import { test } from 'node:test';
import assert from 'node:assert/strict';
import { touchOnly, TOUCH_SOON } from '../src/core/layout.js';
import { drsLayout } from '../src/umpiring/drsview.js';
import { phoneDrawFov, portraitCloseFov, portraitCloseAmount } from '../src/camera/framing.js';

test('touch-only needs a coarse pointer and no fine one', () => {
  assert.equal(touchOnly({ coarse: true, anyFine: false, maxTouchPoints: 5 }), true);
  assert.equal(touchOnly({ coarse: true, anyFine: true, maxTouchPoints: 5 }), false);
  assert.equal(touchOnly({ coarse: false, anyFine: true, maxTouchPoints: 0 }), false);
  assert.equal(touchOnly({}), false);
  assert.match(TOUCH_SOON, /Casual/);
});

test('a phone held upright gets a wider picture; landscape keeps the tighter one', () => {
  assert.equal(phoneDrawFov(50, 390 / 844), 60);
  assert.ok(Math.abs(phoneDrawFov(62, 390 / 844) - 74.4) < 1e-9);
  assert.equal(phoneDrawFov(70, 390 / 844), 75);
  assert.equal(phoneDrawFov(40, 844 / 390), 30);
});

test('the review panel is narrow and stacked in portrait, unchanged in landscape', () => {
  assert.deepEqual(drsLayout(false, 'lbw', 'analyse'), { w: 960, h: 540, type: 1 });
  assert.deepEqual(drsLayout(true, 'lbw', 'analyse'), { w: 540, h: 990, type: 1.25 });
  assert.equal(drsLayout(true, 'lbw', 'prompt').h, 540);
  assert.equal(drsLayout(true, 'edge', 'analyse').h, 540);
});

test('portrait close view: tight before the hit, landscape untouched', () => {
  const up = 390 / 844, flat = 844 / 390;
  assert.equal(phoneDrawFov(62, up, 0.75, 1), 30);
  assert.ok(Math.abs(phoneDrawFov(62, up, 0.75, 0.5) - (74.4 + 30) / 2) < 1e-9);
  assert.equal(phoneDrawFov(40, flat, 0.75, 1), 30);
  assert.equal(portraitCloseFov('?pfov=36'), 36);
  assert.equal(portraitCloseFov('?pfov=5'), 30);
  assert.equal(portraitCloseFov(''), 30);
  assert.equal(portraitCloseAmount({ broadcast: true, state: 'bowling', hit: false }), 1);
  assert.equal(portraitCloseAmount({ broadcast: true, state: 'runup', hit: false }), 0.7);
  assert.equal(portraitCloseAmount({ broadcast: true, state: 'aim', hit: false }), 1);
  assert.ok(!portraitCloseAmount({ broadcast: true, state: 'pick', hit: false }));
  assert.ok(!portraitCloseAmount({ broadcast: true, state: 'result', hit: true }));
  assert.ok(!portraitCloseAmount({ broadcast: false, state: 'bowling', hit: false }));
});
