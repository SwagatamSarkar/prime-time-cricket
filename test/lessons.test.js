// The nets lessons: a step passes only when the thing was done. Pure judging (src/modes/lessons.js).
import test from 'node:test';
import assert from 'node:assert/strict';
import { Lesson, STEPS, QUIZ, goalOf, judge, normalizeProgress, stepsFor } from '../src/modes/lessons.js';

const step = (id) => STEPS.find((s) => s.id === id);
const clean = { swung: true, hit: true, t: 0, aim: null, side: 'off' };
const good = {
  timing: [clean, clean], direction: [{ ...clean, aim: 'off', side: 'off' }, { ...clean, aim: 'leg', side: 'leg' }], loft: [{ ...clean, loft: true }],
  defend: [{ ...clean, defend: true }, { ...clean, defend: true }], stance: [{ ...clean, stance: 'attack' }], stepout: [{ ...clean, advance: true }],
  bowler: [{ bowlerType: 'spin' }], line: [{ line: 'off', grade: 'good' }, { line: 'off', grade: 'perfect' }], length: [{ length: 'short', grade: 'ok' }, { length: 'yorker', grade: 'ok' }],
  pace: [{ pace: 'slow', grade: 'ok' }, { pace: 'fast', grade: 'ok' }], variation: [{ variation: true, grade: 'ok' }], release: [{ grade: 'good' }, { grade: 'perfect' }],
};

test('every step with a ball can be passed by doing it, and only by doing it', () => {
  for (const s of STEPS.filter((x) => x.role !== 'quiz')) {
    const L = new Lesson(s.id);
    L.ball({ swung: false }); L.ball({ grade: 'poor' });
    if (s.id !== 'release') assert.equal(L.count, 0, `${s.id} passed by doing nothing`);
    for (const f of good[s.id]) { assert.ok(!L.passed); L.ball(f); }
    assert.ok(L.passed, `${s.id} not passed: ${L.say}`);
  }
});

test('a miss says why, two bring a tip, and a success clears it', () => {
  const L = new Lesson('timing');
  L.ball({ swung: true, hit: false, missSide: -1 }); assert.match(L.say, /early/); assert.equal(L.tip, '');
  L.ball({ swung: true, hit: true, t: 0.7 }); assert.match(L.say, /late/); assert.equal(L.tip, step('timing').tip);
  L.ball(clean); assert.equal(L.tip, '');
  assert.match(judge(step('direction'), { ...clean, aim: 'leg', side: 'off' }).say, /other way/);
  assert.match(judge(step('line'), { line: 'off', grade: 'good', noBall: true }).say, /No ball/);
});

test('a step that wants two different things does not count the same one twice', () => {
  const L = new Lesson('pace');
  L.ball({ pace: 'fast', grade: 'ok' }); L.ball({ pace: 'fast', grade: 'ok' }); assert.equal(L.count, 1); assert.match(L.say, /the other/);
  assert.equal(goalOf(step('pace')), 2);
});

test('reviews: only the right calls move on', () => {
  const L = new Lesson('review');
  assert.equal(L.answer(!QUIZ[0].review).ok, false); assert.equal(L.count, 0);
  while (L.question) L.answer(L.question.review);
  assert.ok(L.passed);
});

test('a phone is not asked to step out, and stored progress is checked', () => {
  assert.ok(stepsFor(false).some((s) => s.id === 'stepout')); assert.ok(!stepsFor(true).some((s) => s.id === 'stepout'));
  assert.deepEqual(normalizeProgress('{"passed":["line","nonsense","timing"]}'), ['timing', 'line']);
  assert.deepEqual(normalizeProgress('junk'), []);
});
