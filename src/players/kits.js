// Playing kit choice: Home (the team's own look, unchanged), Away (colours swapped) and Alt (dark shirt with the team colour as trim).
// Pure data and view-only: nothing the sim reads. Whites kit, when on, still overrides all of these.
export const KIT_CHOICES = ['home', 'away', 'alt'];
export const KIT_LABEL = { home: 'Home', away: 'Away', alt: 'Alt' };
export const normalizeKit = (v) => (KIT_CHOICES.includes(v) ? v : 'home');

const rgb = (c) => [(c >> 16) & 255, (c >> 8) & 255, c & 255];
const mix = (a, b, t) => { const [ar, ag, ab] = rgb(a), [br, bg, bb] = rgb(b); const m = (x, y) => Math.round(x + (y - x) * t); return (m(ar, br) << 16) | (m(ag, bg) << 8) | m(ab, bb); };
export const kitDist = (a, b) => { const [ar, ag, ab] = rgb(a), [br, bg, bb] = rgb(b); return Math.hypot(ar - br, ag - bg, ab - bb); };
const NIGHT = 0x12151d;

/** The shirt, helmet, trim and number colours for a team in a given kit. */
export function kitColours(team, choice) {
  switch (normalizeKit(choice)) {
    case 'away': return { shirt: team.secondary, helmet: team.primary, trim: team.primary, numColor: team.primary };
    case 'alt': return { shirt: mix(NIGHT, team.primary, 0.22), helmet: team.primary, trim: team.primary, numColor: team.primary };
    default: return { shirt: team.primary, helmet: team.secondary, trim: team.secondary, numColor: team.secondary };
  }
}

/** If `choice` leaves this side's shirt too close to the other side's, the first kit that is clear of it (else the farthest). */
export function clearOf(team, choice, otherShirt, min = 80) {
  const order = [normalizeKit(choice), ...KIT_CHOICES.filter((k) => k !== normalizeKit(choice))];
  const scored = order.map((k) => ({ k, d: kitDist(kitColours(team, k).shirt, otherShirt) }));
  return (scored.find((s) => s.d >= min) || scored.sort((a, b) => b.d - a.d)[0]).k;
}
