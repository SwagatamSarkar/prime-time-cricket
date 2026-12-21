// v9.6 secondary motion: the spring layer in the shared rig. It must be subtle, settle, never leave the hands off their targets, and switch off cleanly.
import test from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from 'three';

const ctx = new Proxy({}, { get: (t, k) => (k === 'measureText' ? () => ({ width: 10 }) : () => ctx), set: () => true }); // the shirt number is drawn on a canvas
globalThis.document ??= { createElement: () => ({ getContext: () => ctx, width: 0, height: 0, style: {} }) };
const { createHumanoid, setSecondaryMotion } = await import('../src/players/humanoid.js');

const v = (x, y, z) => new THREE.Vector3(x, y, z);
const base = () => ({ hipsY: 0.88, hipsX: 0, pitch: 0, yaw: 0, roll: 0, handR: v(-0.3, 0.9, 0.3), handL: v(0.3, 0.9, 0.3), footR: v(-0.15, 0, 0), footL: v(0.15, 0, 0), dt: 1 / 60 });
function swing(on) {
  setSecondaryMotion(on);
  const rig = createHumanoid(new THREE.Scene(), {});
  for (let i = 0; i < 20; i++) rig.update(base());
  let over = 0, worst = 0;
  for (let i = 0; i < 60; i++) {
    rig.update({ ...base(), yaw: i < 12 ? 1.2 * (i / 12) : 1.2 });
    over = Math.max(over, rig.torso.rotation.y - 1.2); worst = Math.max(worst, Math.abs(rig.torso.rotation.y));
  }
  return { over, settled: rig.torso.rotation.y - 1.2, worst };
}

test('v9.6: with secondary motion off the torso lands exactly on its pose', () => {
  const r = swing(false);
  assert.ok(Math.abs(r.over) < 1e-9 && Math.abs(r.settled) < 1e-9);
});
test('v9.6: with it on the torso swings a little past a fast turn (capped) and then settles', () => {
  const r = swing(true);
  assert.ok(r.over > 0.02 && r.over < 0.2, `overshoot ${r.over}`);
  assert.ok(Math.abs(r.settled) < 0.01, `settled ${r.settled}`);
  setSecondaryMotion(true);
});
test('v9.6: a placed figure or a bad dt never makes NaN or a swing', () => {
  setSecondaryMotion(true);
  const rig = createHumanoid(new THREE.Scene(), {});
  rig.update(base());
  rig.root.position.set(30, 0, -20); rig.update({ ...base(), dt: 0 }); rig.update({ ...base(), dt: NaN }); rig.update({ ...base(), dt: 5 });
  assert.ok(Number.isFinite(rig.torso.rotation.y) && Number.isFinite(rig.head.rotation.x));
  assert.ok(Math.abs(rig.torso.rotation.y) < 0.2);
});
