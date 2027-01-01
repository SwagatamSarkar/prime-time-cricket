// Pure: the hands-on lessons in the nets. A step passes only when the thing is actually done with a bat or a ball; every try gets a
// few words back, and two misses in a row bring a tip. The game (src/game/flow/lessons.js) gathers the facts of each ball; this file
// only judges them, so it never touches the simulation, the seeded stream, records or replays.

export const LESSONS_KEY = 'cricket-lessons';

/** `role` picks the nets; `goal` successes (or one for each of `want`); `touch`/`keys` are what to do; `only: 'keys'` is left out on a phone. */
export const STEPS = Object.freeze([
  { id: 'timing', role: 'bat', goal: 2, title: 'Timing', touch: 'Tap as the ball reaches you. Hit 2 cleanly.', keys: 'Press Space as the white dot reaches the green zone. Hit 2 cleanly.', tip: 'Watch the dot on the bar: press as it reaches the gold, not before.', teach: 'cue' },
  { id: 'direction', role: 'bat', want: ['off', 'leg'], title: 'Direction', touch: 'Swipe left or right as you swing. Hit one to each side.', keys: 'Hold D for the off side or A for the leg side, then swing. Hit one to each side.', tip: 'Give the direction with the swing itself, and keep the timing the same.', teach: 'aim' },
  { id: 'loft', role: 'bat', goal: 1, title: 'Loft', touch: 'Swipe up to lift the ball over the field. Do it once, cleanly.', keys: 'Hold W as you swing to lift the ball. Do it once, cleanly.', tip: 'A lofted shot needs better timing than a ground shot: wait for the gold.', teach: 'loft' },
  { id: 'defend', role: 'bat', goal: 2, title: 'Defend', touch: 'Tap Defend, then tap as the ball arrives. Block 2.', keys: 'Hold S as you swing to block. Block 2.', tip: 'A block is timed like any shot: do not go early.', teach: 'defend' },
  { id: 'stance', role: 'bat', goal: 1, title: 'Stance', touch: 'Tap Stance until it says Attack, then hit one.', keys: 'Press E until the stance says Attack, then hit one.', tip: 'Attack hits harder but the window is tighter: time it carefully.', teach: 'stance' },
  { id: 'stepout', role: 'bat', goal: 1, only: 'keys', title: 'Stepping out', touch: '', keys: 'Hold Shift as you swing to step down the pitch. Hit one.', tip: 'Stepping out meets the ball sooner, so swing a little earlier.', teach: 'none' },
  { id: 'bowler', role: 'bowl', goal: 1, title: 'Choose a bowler', touch: 'Tap a spinner, then tap Bowl.', keys: 'Press the number of a spinner, then Space.', tip: 'The spinners are marked in the list of bowlers.', teach: 'pick' },
  { id: 'line', role: 'bowl', goal: 2, title: 'Line', touch: 'Pick your bowler, set the line to off stump on the strip, then release. Land 2.', keys: 'Pick your bowler, set the line to Off with A / D, then release. Land 2.', tip: 'Set the line first, then watch only the release marker.', teach: 'strip' },
  { id: 'length', role: 'bowl', want: ['short', 'full'], title: 'Length', touch: 'Bowl one short and one full: set the length on the strip.', keys: 'Bowl one short and one full: W / S set the length.', tip: 'Short is nearer you on the strip; full is nearer the batter.', teach: 'strip' },
  { id: 'pace', role: 'bowl', want: ['slow', 'fast'], title: 'Pace', touch: 'Tap Pace: bowl one slow and one fast.', keys: 'Q / E change the pace: bowl one slow and one fast.', tip: 'For a spinner this is flight: slow is tossed up, fast is flat.', teach: 'pace' },
  { id: 'variation', role: 'bowl', goal: 1, title: 'Variation', touch: 'Change the ball (Ball or Spin), then bowl it.', keys: 'Z changes the ball you bowl. Bowl anything but the stock ball.', tip: 'A variation is harder to control: release in the bright zone.', teach: 'ball' },
  { id: 'release', role: 'bowl', goal: 2, title: 'Release', touch: 'Tap Release as the marker reaches the gold. Do it twice.', keys: 'Press Space as the marker reaches the gold. Do it twice.', tip: 'Releasing late can overstep: aim to be a touch early rather than late.', teach: 'release' },
  { id: 'review', role: 'quiz', goal: 3, title: 'Reviews', touch: 'You get a few reviews. Decide when one is worth using.', keys: 'You get a few reviews (R asks for one). Decide when one is worth using.', tip: 'LBW needs three things: pitched in line or outside off, hit in line, and going on to hit the stumps.', teach: 'none' },
]);

/** The review lesson: a call, and whether it is worth a review. */
export const QUIZ = Object.freeze([
  { q: 'You bowl. The ball pitched outside leg stump and hit the pad. Not out. Review?', review: false, why: 'A ball pitching outside leg can never be lbw: you would lose the review.' },
  { q: 'You bowl. It pitched in line, hit the pad in front of middle, and was not going high. Not out. Review?', review: true, why: 'In line all the way and hitting: worth asking.' },
  { q: 'You are batting and given out lbw, but you got a clear inside edge. Review?', review: true, why: 'Bat before pad is never lbw.' },
]);

export const stepsFor = (touch) => STEPS.filter((s) => !(touch && s.only === 'keys'));
export const goalOf = (step) => (step.want ? step.want.length : step.goal);

export function normalizeProgress(raw) {
  try { const v = typeof raw === 'string' ? JSON.parse(raw) : raw; return STEPS.map((s) => s.id).filter((id) => v && Array.isArray(v.passed) && v.passed.includes(id)); } catch { return []; }
}

const offTime = (t) => (t < -0.5 ? 'early' : t > 0.5 ? 'late' : '');   // the same line the nets hints draw

/**
 * Judge one ball. `f`: batting { swung, missSide, hit, t, mishit, edge, side ('off'|'leg'|null), aim, loft, defend, advance, stance };
 * bowling { bowlerType, line, length, pace, variation (true when not the stock ball), grade, noBall, wide }.
 * Returns { ok, key, say }: `key` is which of a `want` list this ball counts for.
 */
export function judge(step, f) {
  const no = (say) => ({ ok: false, say }), yes = (say = 'Good', key) => ({ ok: true, say, key });
  if (step.role === 'bat') {
    if (!f.swung) return no('You left it: swing at this one.');
    if (!f.hit) return no(f.missSide < 0 ? 'Missed: you were early.' : f.missSide > 0 ? 'Missed: you were late.' : 'Missed it.');
    const when = offTime(f.t ?? 0), bad = f.edge ? `Edged it${when ? `: you were ${when}` : ''}.` : f.mishit ? `Mistimed${when ? `: ${when}` : ''}.` : '';
    switch (step.id) {
      case 'timing': return bad || when ? no(bad || `A little ${when}.`) : yes('Well timed');
      case 'direction':
        if (!f.aim) return no('Straight: choose a side as you swing.');
        if (bad) return no(bad);
        return f.side === f.aim ? yes(`To the ${f.side} side`, f.side) : no('It went the other way: try again.');
      case 'loft': return !f.loft ? no('Along the ground: lift it this time.') : bad ? no(bad) : yes('Up and over');
      case 'defend': return !f.defend ? no('That was a shot: block it.') : f.edge ? no(bad) : yes('Blocked');
      case 'stance': return f.stance !== 'attack' ? no('Change the stance to Attack first.') : bad ? no(bad) : yes('Attacking shot');
      case 'stepout': return !f.advance ? no('You stayed in the crease: step out.') : bad ? no(bad) : yes('Down the pitch');
      default: return no('Again.');
    }
  }
  if (step.id === 'bowler') return f.bowlerType === 'spin' ? yes('A spinner') : no('That is a seamer: choose a spinner next time.');
  if (f.noBall) return no('No ball: release a little earlier.');
  if (f.wide) return no('Wide: aim nearer the stumps, or release better.');
  if (f.grade === 'poor' && step.id !== 'release') return no('Poor release: wait for the bright zone.');
  switch (step.id) {
    case 'line': return f.line === 'off' ? yes('On off stump') : no(`That was aimed at ${f.line}: choose Off.`);
    case 'length': { const k = f.length === 'short' ? 'short' : f.length === 'full' || f.length === 'yorker' ? 'full' : null; return k ? yes(k === 'short' ? 'Short' : 'Full', k) : no('A good length: go shorter or fuller.'); }
    case 'pace': return f.pace === 'slow' || f.pace === 'fast' ? yes(f.pace === 'slow' ? 'Slow one' : 'Quick one', f.pace) : no('Medium: change the pace.');
    case 'variation': return f.variation ? yes('A variation') : no('That was the stock ball.');
    case 'release': return f.grade === 'perfect' || f.grade === 'good' ? yes('Sweet release') : no('Not in the gold: try again.');
    default: return no('Again.');
  }
}

/** One lesson's running state. */
export class Lesson {
  constructor(id) { this.step = STEPS.find((s) => s.id === id) || STEPS[0]; this.count = 0; this.got = new Set(); this.misses = 0; this.say = ''; }
  get passed() { return this.count >= goalOf(this.step); }
  get question() { return this.step.role === 'quiz' && !this.passed ? QUIZ[this.count] : null; }
  record(v) {
    if (this.passed) return v;
    if (v.ok && !(v.key && this.got.has(v.key))) { this.count++; if (v.key) this.got.add(v.key); this.misses = 0; this.say = v.say; }
    else { this.misses++; this.say = v.ok ? 'Good, but you have that one: now the other.' : v.say; }
    return v;
  }
  ball(facts) { return this.record(judge(this.step, facts)); }
  answer(review) {
    const q = this.question; if (!q) return null;
    return this.record(review === q.review ? { ok: true, say: q.why } : { ok: false, say: 'Not that one. Think it through again.' });
  }
  get tip() { return !this.passed && this.misses >= 2 ? this.step.tip : ''; }
}
