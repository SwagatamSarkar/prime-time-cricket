import test from 'node:test';
import assert from 'node:assert/strict';
import { bestStandText } from '../src/match/partnership.js';

test('v9.5: the best stand reads as a result-card line with surnames, and "-" when there was none', () => {
  assert.equal(bestStandText({ runs: 62, balls: 41, pair: ['Ishan Chandak', 'Veer Zaveri'] }), '62 (41) Chandak & Zaveri');
  assert.equal(bestStandText({ runs: 9, balls: 5, pair: [] }), '9 (5)');
  assert.equal(bestStandText(null), '-');
  assert.equal(bestStandText({ runs: 0, balls: 3, pair: ['A', 'B'] }), '-');
});
