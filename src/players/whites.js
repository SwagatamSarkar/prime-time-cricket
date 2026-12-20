// v9.5: the Whites kit option. Shirt and trousers go cream; the team colour moves to the collar and sleeve bands, the number and the headwear, so the two sides
// stay easy to tell apart. Pure and view-only: nothing the sim reads.
export const WHITES_SETTINGS = ['off', 'on'];
export const WHITES_LABEL = { off: 'Off', on: 'On' };
export const normalizeWhites = (v) => (v === 'on' ? 'on' : 'off'); // off unless chosen

export const CREAM_SHIRT = 0xf3efe4, CREAM_PANTS = 0xeeeadf, TINT = 0.16; // the shirt carries a faint wash of the team colour, so the sides read apart at Broadcast size
const rgb = (c) => [(c >> 16) & 255, (c >> 8) & 255, c & 255];
const dist = (a, b) => { const [ar, ag, ab] = rgb(a), [br, bg, bb] = rgb(b); return Math.hypot(ar - br, ag - bg, ab - bb); };
const lum = (c) => { const [r, g, b] = rgb(c); return (0.2126 * r + 0.7152 * g + 0.0722 * b) / 255; };
export const NAVY = 0x1c2a4a, READ_MAX = 0.72, APART = 90; // darkest-enough to read on cream; how far apart two sides' trims must be
const reads = (c) => lum(c) <= READ_MAX;
const mix = (a, b, t) => { const [ar, ag, ab] = rgb(a), [br, bg, bb] = rgb(b); const m = (x, y) => Math.round(x + (y - x) * t); return (m(ar, br) << 16) | (m(ag, bg) << 8) | m(ab, bb); };

// The colour a team wears on cream: its primary, or its secondary when the primary is too light to read, or navy when both are.
export const trimOf = (team) => (reads(team.primary) ? team.primary : reads(team.secondary) ? team.secondary : NAVY);

// Neutral darks, used only when both of a team's own colours sit too close to the other side's trim.
export const NEUTRALS = [NAVY, 0x8a1c1c, 0x1f6b3a, 0x151515];

// The kit props for setKit. `avoid` is the other side's trim: this side keeps its own colour when it is clear of it (primary first), then its other colour, and only
// as a last resort the neutral dark that sits farthest from it.
export function whitesKit(team, avoid = null) {
  let trim = trimOf(team);
  if (avoid != null && dist(trim, avoid) < APART) {
    const own = [team.primary, team.secondary].filter((c) => reads(c) && dist(c, avoid) >= APART);
    if (own.length) trim = own[0];
    else trim = [...NEUTRALS].sort((a, b) => dist(b, avoid) - dist(a, avoid))[0];
  }
  return { shirt: mix(CREAM_SHIRT, trim, TINT), pants: CREAM_PANTS, trim, numColor: trim, helmet: trim, pattern: 'plain' };
}
