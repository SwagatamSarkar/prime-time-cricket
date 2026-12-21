// v9.6: every lit window, in every city style, is warm (red at least as strong as green, green stronger than blue) and there is some variety.
import test from 'node:test';
import assert from 'node:assert/strict';
import { drawFacade } from '../src/scenery/cities.js';

const STYLES = ['glass', 'waterfront', 'british', 'oldcity', 'southasia', 'plain'];
test('v9.6: lit windows are warm in every style, with some variety', () => {
  for (const style of STYLES) {
    const used = new Set();
    const g = new Proxy({}, { get: (t, k) => (k === 'fillStyle' ? t.fs : () => {}), set: (t, k, v) => { if (k === 'fillStyle') { t.fs = v; used.add(v); } return true; } });
    drawFacade(g, style, true, 32);
    const lit = [...used].filter((c) => c !== '#000');
    assert.ok(lit.length >= 2, `${style}: ${lit.join(' ')}`);
    for (const c of lit) {
      const [r, gr, b] = [1, 3, 5].map((i) => parseInt(c.slice(i, i + 2), 16));
      assert.ok(r >= gr && gr > b, `${style}: ${c} is not warm`);
    }
  }
});
