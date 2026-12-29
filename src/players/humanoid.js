// Cricket's figures on the shared engine rig (v9.9). The poses in animation.js are unchanged; this file turns cricket's options and kit
// fields into the rig's, and keeps the small surface the rest of the game uses.
import { createFigure, setCharacterDetail, setSecondaryMotion } from '@prime-time/engine/figure/rig.js';

import { makeFootwork } from './footwork.js';

export { setCharacterDetail, setSecondaryMotion };

/** How every cricketer is built: one smooth skinned body, a sculpted face, fingers, and a loose shirt and trousers. */
export const CRICKET_BUILD = { build: 'smooth', figure: 'any', face: 'sculpted', hands: 'fist', fit: 'loose', sleeves: 'long', legwear: 'long', shirtTrim: 'plain' };

const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
// a foot in the air points its toe down a little, so a running or diving foot is not held flat
const footTurn = (foot) => (foot && foot.y > 0.01 ? { pitch: clamp(foot.y * 2.5, 0, 0.6), yaw: 0 } : null);

export function createHumanoid(scene, { helmet = null, pads = false, gloves = false, hat = null, ...look } = {}) {
  const rig = createFigure(scene, { ...look, hat });
  rig.setKit(CRICKET_BUILD);
  const helmeted = helmet !== null;
  // keepers wear the big pair; anyone else in pads is batting
  if (pads || gloves) rig.setKit({ pads, gloves: gloves ? 'keeper' : 'batting' });
  if (helmeted) rig.setKit({ headwear: 'helmet', helmetColor: helmet });

  let usual = 'cap', helmetOn = helmeted;
  const setKit = ({ helmet: colour, headwear, ...kit } = {}) => {
    rig.setKit(kit);
    if (headwear !== undefined) usual = headwear;
    if (helmeted && colour !== undefined) rig.setKit({ helmetColor: colour });
    if ((!helmeted || !helmetOn) && headwear !== undefined) rig.setKit({ headwear }); // a helmet stays on whatever the player's usual headgear is
  };
  /** v9.9.1: the keeper takes the helmet off when standing back and wears their usual cap or turban. */
  const setHelmet = (on) => {
    if (!helmeted || on === helmetOn) return;
    helmetOn = on;
    rig.setKit({ headwear: on ? 'helmet' : usual });
  };
  const footwork = makeFootwork(rig.root);
  const update = (pose) => {
    const drawn = footwork.apply(pose);
    rig.update(drawn === pose ? { ...pose, shoeR: footTurn(pose.footR), shoeL: footTurn(pose.footL) } : drawn);
  };

  return {
    root: rig.root, hips: rig.hips, torso: rig.torso, head: rig.head, lengths: rig.lengths, joints: rig.joints,
    update, stridePhase: footwork.stridePhase, setLod: rig.setLod, setKit, setHelmet, setMirror: rig.setMirror, setFace: rig.setFace, setVisible: rig.setVisible,
    get mirrored() { return rig.mirrored; },
    get face() { return rig.face; },
    // what the replay records besides the root: the skinned body, its bones, the hands, shoes and gear
    sceneMeshes: [rig.body],
  };
}
