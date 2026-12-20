import test from 'node:test';
import assert from 'node:assert/strict';
import { normalizeWhites, whitesKit, trimOf, CREAM_SHIRT, NAVY } from '../src/players/whites.js';
import { TEAMS, IPL_TEAMS, AUS_T20_TEAMS, ENG_T20_TEAMS, CAR_T20_TEAMS, SAF_T20_TEAMS, NZL_T20_TEAMS } from '../src/players/teams.js';

const dist = (a, b) => Math.hypot(((a >> 16) & 255) - ((b >> 16) & 255), ((a >> 8) & 255) - ((b >> 8) & 255), (a & 255) - (b & 255));
const lum = (c) => (0.2126 * ((c >> 16) & 255) + 0.7152 * ((c >> 8) & 255) + 0.0722 * (c & 255)) / 255;

test('v9.5: the Whites setting is off unless chosen', () => {
  for (const v of [undefined, '', 'off', 'yes', 1]) assert.equal(normalizeWhites(v), 'off');
  assert.equal(normalizeWhites('on'), 'on');
});

test('v9.5: whites are cream with the team colour as trim, and the trim always reads on cream', () => {
  const k = whitesKit({ primary: 0x1a3a8a, secondary: 0xffd23f });
  assert.ok(dist(k.shirt, CREAM_SHIRT) > 5 && dist(k.shirt, CREAM_SHIRT) < 60 && lum(k.shirt) > 0.8, 'cream with a faint wash of the team colour'); assert.equal(k.trim, 0x1a3a8a); assert.equal(k.numColor, k.trim);
  assert.equal(trimOf({ primary: 0xfafafa, secondary: 0xc41e1e }), 0xc41e1e, 'a white team takes its secondary');
  assert.equal(trimOf({ primary: 0xfafafa, secondary: 0xffffff }), NAVY, 'two light colours fall back to navy');
});

test('v9.5: every pair of real teams stays readable: trims dark enough on cream, and the fielding side steers clear of the batting side', () => {
  const list = [TEAMS, IPL_TEAMS, AUS_T20_TEAMS, ENG_T20_TEAMS, CAR_T20_TEAMS, SAF_T20_TEAMS, NZL_T20_TEAMS].flat();
  assert.ok(list.length > 50);
  let worst = Infinity, tight = '';
  for (const a of list) for (const b of list) {
    if (a === b) continue;
    const bat = whitesKit(a), field = whitesKit(b, bat.trim);
    assert.ok(lum(bat.trim) <= 0.72 && lum(field.trim) <= 0.72, `${a.id} v ${b.id}: trim too light on cream`);
    const d = dist(bat.trim, field.trim); if (d < worst) { worst = d; tight = `${a.id} v ${b.id}`; }
  }
  assert.ok(worst >= 40, `the closest pair (${tight}) is only ${Math.round(worst)} apart`);
});
