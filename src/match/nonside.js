// v9.6, pure: which side of the stumps the non-striker stands on. He keeps clear of the bowler, so he takes the side opposite the bowler's
// release point (right-armer over the wicket releases at +0.2, round the wicket at -0.25; a left-armer is the mirror image).
export const nonStrikerX = (releaseX, half) => (releaseX > 0 ? -half : half);
// v9.9.1: where the run-up starts across the pitch. It stays on the side of the stumps he releases from (over or round the wicket),
// so he never crosses to the non-striker's side.
export const runUpX = (releaseX, wide) => releaseX + (releaseX > 0 ? wide : -wide);
