import test from 'node:test';
import assert from 'node:assert/strict';
import { kitColours, clearOf, normalizeKit, kitDist } from '../src/players/kits.js';

const mum = { primary: 0x2a5bd7, secondary: 0xf2c230 };
const chn = { primary: 0xf2c230, secondary: 0x1c3a8a };

test('normalizeKit falls back to home', () => {
  assert.equal(normalizeKit('away'), 'away');
  assert.equal(normalizeKit('nonsense'), 'home');
  assert.equal(normalizeKit(undefined), 'home');
});
test('home keeps the team look, away swaps the colours, alt is a dark shirt', () => {
  assert.equal(kitColours(mum, 'home').shirt, mum.primary);
  assert.equal(kitColours(mum, 'away').shirt, mum.secondary);
  assert.equal(kitColours(mum, 'alt').trim, mum.primary);
  assert.notEqual(kitColours(mum, 'alt').shirt, mum.primary);
});
test('clearOf switches a clashing kit to one that reads apart', () => {
  const other = kitColours(mum, 'home').shirt;
  const k = clearOf({ primary: mum.primary, secondary: 0x2b5ad4 }, 'home', other);
  assert.ok(kitDist(kitColours({ primary: mum.primary, secondary: 0x2b5ad4 }, k).shirt, other) >= 80 || k === 'alt');
  assert.equal(clearOf(chn, 'home', other), 'home'); // already clear: left alone
});
