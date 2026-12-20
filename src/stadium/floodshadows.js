// v9.5: the extra shadows of a floodlit night match. The one real key light gives every player one shadow; under four towers a figure casts several
// fainter ones fanning out from the feet. Pure geometry here (no rng, no clock, nothing the sim reads); drawn by src/game/view/floodshadows.js.
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));

// The ground shadow a figure of height h at p casts from one tower: a centre, a length and a heading (rotation about y; local z points along the shadow).
export function floodShadow(p, h, tower) {
  const dx = p.x - tower.x, dz = p.z - tower.z, d = Math.hypot(dx, dz) || 1;
  const ux = dx / d, uz = dz / d;
  const len = clamp(h * d / Math.max(tower.H - h, 6), 0.5, 6);
  return { cx: p.x + ux * len / 2, cz: p.z + uz * len / 2, len, ang: Math.atan2(ux, uz) };
}

// The towers to draw: all but the one that lines up best with the key light, whose shadow the real light already casts.
export function extraTowers(towers, key) {
  if (!towers || towers.length < 2) return [];
  const kd = Math.hypot(key.x, key.z) || 1;
  let best = 0, bestDot = -2;
  towers.forEach((t, i) => { const d = (t.x * key.x + t.z * key.z) / ((Math.hypot(t.x, t.z) || 1) * kd); if (d > bestDot) { bestDot = d; best = i; } });
  return towers.filter((_, i) => i !== best);
}

// Opacity of the extra shadows from the night factor (0 day, about 0.45 dusk, 1 night). Desktop only: phones and the Low tier get none.
export function floodAlpha(night, { mobile = false, tier = 'standard' } = {}) {
  if (mobile || tier === 'low' || !(night > 0.2)) return 0;
  return 0.22 * clamp(night, 0, 1);
}
