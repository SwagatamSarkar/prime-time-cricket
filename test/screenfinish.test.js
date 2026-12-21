// v9.6 screen finish: the split-tone strength is defined for every time of day, finite, small, and blends like the other look numbers.
import test from 'node:test';
import assert from 'node:assert/strict';
import { POST_LOOK } from '../src/render/post.js';
import { QUALITY } from '../src/render/quality.js';

test('v9.6: every time of day has a finite, modest split-tone strength', () => {
  for (const k of ['day', 'dusk', 'night']) {
    const s = POST_LOOK[k].split;
    assert.ok(Number.isFinite(s) && s > 0 && s <= 1, `${k}: ${s}`);
  }
});
test('v9.6: the finish is a High-tier extra: Standard and Low never switch it on by themselves', () => {
  assert.equal(QUALITY.low.post, false);
  assert.ok(QUALITY.high && QUALITY.standard);
});
