// v9.5: draws the extra night shadows (see src/stadium/floodshadows.js) as one instanced mesh, one draw call. View only: it reads figure positions and writes nothing the sim sees.
import * as THREE from 'three';
import { S } from '../state.js';
import { allFielders, batters, bowler, dbg, gpuInfo, sunDir, umpire } from '../context.js';
import { scene } from './ground.js';
import { extraTowers, floodAlpha, floodShadow } from '../../stadium/floodshadows.js';

const MAX = 80;
const mat = new THREE.MeshBasicMaterial({ color: 0x000000, transparent: true, opacity: 0, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 });
const mesh = new THREE.InstancedMesh(new THREE.CircleGeometry(0.5, 14).rotateX(-Math.PI / 2), mat, MAX);
mesh.frustumCulled = false; mesh.visible = false; mesh.renderOrder = 1;
scene.add(mesh);
const dummy = new THREE.Object3D(), figures = () => [...allFielders.map((f) => f.mesh), batters[0].root, batters[1].root, umpire.root, bowler];

export function updateFloodShadows() {
  const night = S.stadium ? (scene.userData.nightFactor || 0) : 0;
  const a = dbg.v8off && dbg.v8off.floodshadows ? 0 : floodAlpha(night, { mobile: gpuInfo.mobile || document.body.classList.contains('touch-only'), tier: S.tier });
  if (a <= 0 || dbg.noRender) { mesh.visible = false; return; }
  const towers = extraTowers(S.stadium.floodTowers, { x: sunDir.x, z: sunDir.z });
  let n = 0;
  for (const m of figures()) {
    if (!m || !m.visible || m.position.y < -1) continue;
    for (const t of towers) {
      if (n >= MAX) break;
      const sh = floodShadow(m.position, 1.8, t);
      dummy.position.set(sh.cx, 0.017, sh.cz); dummy.rotation.set(0, sh.ang, 0); dummy.scale.set(0.55, 1, sh.len);
      dummy.updateMatrix(); mesh.setMatrixAt(n++, dummy.matrix);
    }
  }
  dummy.scale.setScalar(0); dummy.updateMatrix();
  for (let i = n; i < Math.min(MAX, n + 3); i++) mesh.setMatrixAt(i, dummy.matrix);
  mesh.count = Math.min(MAX, n + 3); mesh.instanceMatrix.needsUpdate = true;
  mat.opacity = a; mesh.visible = true;
}
