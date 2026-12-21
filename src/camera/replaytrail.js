// v9.7, pure: the ball-tracking line drawn on the last-ball replay after a bowled or an lbw. VISUAL ONLY: it reads the ball's recorded
// positions out of the replay ring and nothing else, so it cannot touch the sim. The three.js side is src/game/view/replaytrail.js.
export const TRAIL_HOW = ['bowled', 'lbw'];
export const hasTrail = (how) => TRAIL_HOW.includes(how);

/**
 * `pts`: [{ t, x, y, z }] the ball's recorded positions from the release on, in time order.
 * The bowler runs from bowlZ toward batZ. The line ends where the ball reaches the stump plane (a bowled), or at the first frame it stops going
 * toward the batter (it hit the pad: an lbw). For an lbw the line then carries on, straight along its last stretch, to the stump plane.
 * @returns {{ path: {t,x,y,z}[], proj: {t,x,y,z}[] }} `proj` is empty unless the ball was stopped short of the stumps.
 */
export function trailPath(pts, batZ = 10, bowlZ = -10) {
  const dir = Math.sign(batZ - bowlZ) || 1, path = [];
  let stopped = false;
  for (let i = 0; i < pts.length; i++) {
    const p = pts[i];
    if (i > 2 && (p.z - pts[i - 1].z) * dir < 0.02) { stopped = true; break; } // no longer travelling toward the batter
    path.push(p);
    if ((p.z - batZ) * dir >= 0) break; // reached the stump plane
  }
  const last = path[path.length - 1], proj = [];
  if (last && stopped && path.length > 4 && (last.z - batZ) * dir < 0) {
    const a = path[path.length - 4], dz = (last.z - a.z) * dir;
    if (dz > 0.05) {
      const k = ((batZ - last.z) * dir) / dz;
      proj.push(last, { t: last.t, x: last.x + (last.x - a.x) * k, y: Math.max(0.02, last.y + (last.y - a.y) * k), z: batZ });
    }
  }
  return { path, proj };
}

/** How many of `n` points to show at replay time `t`: those recorded at or before it. */
export function revealCount(path, t) { let k = 0; while (k < path.length && path[k].t <= t) k++; return k; }
