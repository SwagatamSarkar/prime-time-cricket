// v9.9.1, pure: man of the match, from the two innings on the result card (super overs do not count). Reads only; no randomness.
// Batting: runs, a little for boundaries, and runs ahead of or behind the match rate. Bowling: 22 a wicket, and runs saved against the
// match rate. A player of the winning side gets 15% more, so a losing effort has to be clearly better.
export const WICKET_POINTS = 22, WINNER_EDGE = 1.15;

/** @param innings [{ side, log: { teamId, batRows, bowlRows } }] @param winner 'user' | 'opp' | null */
export function manOfTheMatch(innings, winner = null) {
  const balls = innings.reduce((n, i) => n + i.log.batRows.reduce((m, r) => m + r.balls, 0), 0);
  const rate = balls ? innings.reduce((n, i) => n + i.log.batRows.reduce((m, r) => m + r.runs, 0), 0) / balls : 0; // runs off the bat per ball
  const players = new Map();
  const at = (name, side, teamId) => {
    const key = `${side}:${name}`;
    if (!players.has(key)) players.set(key, { name, side, teamId, bat: null, bowl: null, points: 0 });
    return players.get(key);
  };
  for (const { side, log } of innings) {
    const other = innings.find((i) => i.side !== side);
    for (const r of log.batRows) {
      if (!r.balls && !r.runs) continue;
      const p = at(r.name, side, log.teamId);
      p.bat = { runs: r.runs, balls: r.balls };
      p.points += r.runs + (r.fours || 0) + 2 * (r.sixes || 0) + 0.5 * (r.runs - r.balls * rate);
    }
    for (const r of log.bowlRows) {
      if (!r.balls) continue;
      const p = at(r.name, other.side, other.log.teamId);
      p.bowl = { wickets: r.wickets, runs: r.runs };
      p.points += WICKET_POINTS * r.wickets + (r.balls * rate - r.runs);
    }
  }
  let best = null;
  for (const p of players.values()) {
    if (winner && p.side === winner && p.points > 0) p.points *= WINNER_EDGE;
    if (!best || p.points > best.points) best = p;
  }
  return best;
}

/** "54 (23) · 2-18" */
export const motmLine = (p) => [p.bat && `${p.bat.runs} (${p.bat.balls})`, p.bowl && `${p.bowl.wickets}-${p.bowl.runs}`].filter(Boolean).join(' · ');
