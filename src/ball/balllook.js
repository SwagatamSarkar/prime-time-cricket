// v9.5 item 5: how the ball looks in flight. Pure and view-only: no rng, no clock, nothing the sim reads.
// ballSpin: a pace ball spins end over end (backspin) with the seam angled to the swing; a spin ball turns slower on an axis tilted toward the turn,
// so the seam shows which way it will go. swing and turn are the delivery's `variation` values (about -1.5 to 1.5).
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const norm = (v) => clamp((Number.isFinite(v) ? v : 0) / 1.5, -1, 1);
export function ballSpin(kind, swing = 0, turn = 0) {
  if (kind === 'spin') return { rate: 11, tilt: 0.9 * norm(turn), seam: 0 };
  return { rate: 24, tilt: 0.12 * norm(swing), seam: 0.5 * norm(swing) };
}
// Brightness of the ball's own glow by time of day, so the ball stays easy to follow in dusk and floodlit play (0 in daylight).
export const BALL_GLOW = { day: 0, dusk: 0.22, night: 0.45 };
export const ballGlow = (a, b, t = 0) => {
  const ga = BALL_GLOW[a] ?? 0, gb = BALL_GLOW[b] ?? ga;
  return ga + (gb - ga) * clamp(t, 0, 1);
};
