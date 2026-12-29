import test from 'node:test';
import assert from 'node:assert/strict';
import { manOfTheMatch, motmLine } from '../src/match/motm.js';

const bat = (name, runs, balls) => ({ name, runs, balls });
const bowl = (name, balls, wickets, runs) => ({ name, balls, wickets, runs });
const match = (a, b) => [{ side: 'user', log: { teamId: 'IND', ...a } }, { side: 'opp', log: { teamId: 'AUS', ...b } }];

test('a big innings wins it, and the bowler of the other innings is credited to the other side', () => {
  const p = manOfTheMatch(match(
    { batRows: [bat('Rao', 60, 25)], bowlRows: [bowl('Cole', 12, 0, 30)] },
    { batRows: [bat('Hale', 20, 18)], bowlRows: [bowl('Iyer', 12, 1, 14)] },
  ), 'user');
  assert.equal(p.name, 'Rao');
  assert.equal(motmLine(p), '60 (25)');
});

test('a haul of wickets beats a modest score, and batting and bowling add up', () => {
  const p = manOfTheMatch(match(
    { batRows: [bat('Rao', 18, 14)], bowlRows: [bowl('Cole', 12, 0, 20)] },
    { batRows: [bat('Hale', 6, 8), bat('Ward', 10, 9)], bowlRows: [bowl('Rao', 12, 4, 9)] },
  ), 'user');
  assert.equal(p.name, 'Rao'); // Rao is credited once: 18 with the bat plus four wickets
});

test('nobody has played: no award', () => {
  assert.equal(manOfTheMatch(match({ batRows: [], bowlRows: [] }, { batRows: [], bowlRows: [] })), null);
});
