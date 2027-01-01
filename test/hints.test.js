import test from 'node:test';
import assert from 'node:assert/strict';
import { dual, pick, KEY_WORDS } from '../src/core/hints.js';
import { STEPS } from '../src/modes/lessons.js';

const parts = (html) => { const m = /<span class="kb">([\s\S]*)<\/span><span class="ph">([\s\S]*)<\/span>/.exec(html); return m ? { kb: m[1], ph: m[2] } : null; };

test('dual holds both wordings; pick chooses one', () => {
  assert.deepEqual(parts(dual('Press Space', 'Tap')), { kb: 'Press Space', ph: 'Tap' });
  assert.equal(pick(true, 'a', 'b'), 'b');
  assert.equal(pick(false, 'a', 'b'), 'a');
});

test('a lesson’s phone wording names no keys', () => {
  for (const st of STEPS.filter((x) => x.only !== 'keys')) assert.ok(!KEY_WORDS.test(st.touch), `phone text names a key: ${st.touch}`);
});
