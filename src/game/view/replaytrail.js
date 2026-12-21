// v9.7: draws the ball-tracking line (see src/camera/replaytrail.js) on the last-ball replay. A thin tube, one draw call, built once when the replay starts and
// revealed as playback runs; the projection (an lbw) is a second, amber one. Visual only: it reads the replay ring and adds two meshes to the scene.
import * as THREE from 'three';
import { FLOATS, FLAG_RELEASE } from '../../camera/replay.js';
import { BAT_Z, BOWL_Z } from '../../ball/physics.js';
import { hasTrail, revealCount, trailPath } from '../../camera/replaytrail.js';
import { scene } from './ground.js';

const RADIAL = 4, SEG = 48;
const mk = (pts, hex, opacity) => {
  if (pts.length < 2) return null;
  const curve = new THREE.CatmullRomCurve3(pts.map((p) => new THREE.Vector3(p.x, p.y, p.z)));
  const geo = new THREE.TubeGeometry(curve, SEG, 0.03, RADIAL, false);
  const m = new THREE.Mesh(geo, new THREE.MeshBasicMaterial({ color: hex, transparent: true, opacity, depthWrite: false, fog: false }));
  m.frustumCulled = false; m.renderOrder = 4; scene.add(m);
  return m;
};

/** Build the trail for the ring's ball, or null when the last ball was not a bowled or lbw (or there is nothing to draw). */
export function makeTrail(ring, ballIdx, how) {
  if (!hasTrail(how) || ballIdx < 0) return null;
  const pts = [];
  let on = false;
  for (let i = 0; i < ring.length; i++) {
    if (!on && (ring.flag(i) & FLAG_RELEASE)) on = true;
    if (!on) continue;
    const f = ring.frame(i), o = ballIdx * FLOATS;
    pts.push({ t: ring.time(i), x: f[o], y: f[o + 1], z: f[o + 2] });
  }
  const { path, proj } = trailPath(pts, BAT_Z, BOWL_Z);
  const main = mk(path, 0x5cc8ff, 0.9);
  if (!main) return null;
  return { path, proj, main, ext: mk(proj, 0xffd65a, 0.75), t0: path[0].t };
}

/** Show the part of the line recorded up to replay time `t`. */
export function showTrail(tr, t) {
  if (!tr) return;
  const n = revealCount(tr.path, t), span = tr.path[tr.path.length - 1].t - tr.t0 || 1;
  const frac = n >= tr.path.length ? 1 : Math.max(0, (t - tr.t0) / span);
  tr.main.geometry.setDrawRange(0, Math.floor(frac * SEG) * RADIAL * 6);
  if (tr.ext) { const done = n >= tr.path.length; tr.ext.visible = done; }
}

export function disposeTrail(tr) {
  if (!tr) return;
  for (const m of [tr.main, tr.ext]) if (m) { scene.remove(m); m.geometry.dispose(); m.material.dispose(); }
}
