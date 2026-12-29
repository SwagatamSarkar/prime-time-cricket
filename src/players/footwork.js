// Planted feet (v9.9, the engine's gait). A running or walking pose marks itself `gait: true`; the feet it asks for are then replaced by
// feet that stay put while they are down, and `stridePhase()` lets the pose swing its arms in step. View only: the sim reads no foot.
import * as THREE from 'three';
import { MOVING, cadence, makeGait, stepGait } from '@prime-time/engine/figure/gait.js';

const FADE = 0.12;      // s: handing the feet between the gait and the pose
const TOO_FAST = 12;    // m/s: faster than this the game has placed the figure, it did not run there
const wrap = (a) => Math.atan2(Math.sin(a), Math.cos(a));

/** A pose's run cycle (sin of it swings the right foot) from the gait's: the right foot is mid-swing at 0. */
export const poseCycle = (phase, speed) => 2 * Math.PI * (phase - (1 + cadence(speed).duty) / 2);

export function makeFootwork(root) {
  const gait = makeGait(), world = new THREE.Vector3();
  const want = [{ x: 0, z: 0 }, { x: 0, z: 0 }];
  const held = [{ at: new THREE.Vector3(), pitch: 0, yaw: 0 }, { at: new THREE.Vector3(), pitch: 0, yaw: 0 }];
  const out = [new THREE.Vector3(), new THREE.Vector3()];
  let weight = 0, last = null, cycle = null;

  return {
    stridePhase: () => cycle,
    /** The pose to draw: `pose` itself unless the gait has a say in the feet. */
    apply(pose) {
      const dt = pose.dt, p = root.position;
      const moved = last && dt > 0 ? [(p.x - last.x) / dt, (p.z - last.z) / dt] : [0, 0];
      last = { x: p.x, z: p.z };
      const speed = Math.hypot(moved[0], moved[1]);
      const on = !!pose.gait && dt > 0 && speed > MOVING && speed < TOO_FAST;
      const feet = [pose.footR, pose.footL];
      if (on) {
        root.updateMatrixWorld(true);
        feet.forEach((f, i) => { root.localToWorld(world.set(f.x, 0, 0)); want[i].x = world.x; want[i].z = world.z; });
        const heading = root.rotation.y;
        const side = Math.abs(moved[0] * Math.cos(heading) - moved[1] * Math.sin(heading)) / speed;
        stepGait(gait, { dt, body: [p.x, p.z], vel: moved, want, side, yaw: heading }).forEach((s, i) => {
          root.worldToLocal(held[i].at.set(s.x, p.y + s.lift, s.z));
          held[i].pitch = s.pitch; held[i].yaw = wrap(s.yaw - heading);
        });
        cycle = poseCycle(gait.phase, speed);
      } else { gait.at = null; cycle = null; }
      weight = Math.max(0, Math.min(1, weight + (on ? dt : -(dt || 0)) / FADE));
      if (!weight) return pose;
      feet.forEach((f, i) => out[i].copy(f).lerp(held[i].at, weight));
      return {
        ...pose, footR: out[0], footL: out[1],
        shoeR: { pitch: held[0].pitch * weight, yaw: held[0].yaw * weight },
        shoeL: { pitch: held[1].pitch * weight, yaw: held[1].yaw * weight },
      };
    },
  };
}
