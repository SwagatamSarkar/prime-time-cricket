import { test } from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from 'three';
import { makeFootwork } from '../src/players/footwork.js';

const pose = (gait) => ({ dt: 1 / 60, gait, footR: new THREE.Vector3(-0.13, 0, 0.3), footL: new THREE.Vector3(0.13, 0, -0.3) });

test('a running figure keeps a planted foot where it is; a standing or unmarked one is left alone', () => {
  const root = new THREE.Group(), feet = makeFootwork(root), still = pose(true);
  assert.equal(feet.apply(still), still);
  const track = [];
  for (let i = 0; i < 180; i++) {
    root.position.z += 6 / 60;
    const d = feet.apply(pose(true));
    root.updateMatrixWorld(true);
    const w = root.localToWorld(d.footR.clone());
    track.push({ z: w.z, y: w.y });
  }
  assert.notEqual(feet.stridePhase(), null);
  // frames where the right foot is down on two frames running: it hardly moves though the body covers 10 cm a frame
  const down = track.slice(31).filter((f, i) => f.y < 1e-6 && track[30 + i].y < 1e-6).length;
  const planted = track.slice(31).filter((f, i) => f.y < 1e-6 && track[30 + i].y < 1e-6 && Math.abs(f.z - track[30 + i].z) < 0.005).length;
  assert.ok(down > 20 && planted / down > 0.9, `${planted} of ${down}`);
  const off = makeFootwork(new THREE.Group()), plain = pose(false);
  assert.equal(off.apply(plain), plain);
  assert.equal(off.stridePhase(), null);
});
