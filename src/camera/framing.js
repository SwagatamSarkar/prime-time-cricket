// Pure camera framing: field of view and home position for the broadcast view behind the batter.
//
// v5.1 used a fixed 55 degree vertical FOV, which is about an 84 degree horizontal view at 16:9:
// the pitch and batter looked good but fielders 25 to 55 m away were only a few pixels tall.
// v5.2 fixes the *horizontal* FOV instead, so the framing is the same at any window shape, and
// narrows it so the field reads better. The camera also moves back a little so the batter does
// not grow too large in frame.
import { BAT_Z } from '../ball/physics.js';

export const OLD_VFOV = 55;
export const HFOV = 72;           // degrees, horizontal
export const FOV_MIN = 36;        // vertical limits (degrees)
export const FOV_MAX = 62;
export const HOME_HEIGHT = 3.5;
export const HOME_BACK = 7.0;     // metres behind the batter's stumps

const RAD = Math.PI / 180;
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));

// Vertical FOV (degrees) that gives HFOV at this aspect ratio, kept within limits.
export function fovForAspect(aspect, hfov = HFOV) {
  const a = Number.isFinite(aspect) && aspect > 0.1 ? aspect : 16 / 9;
  const v = 2 * Math.atan(Math.tan((hfov * RAD) / 2) / a) / RAD;
  return clamp(v, FOV_MIN, FOV_MAX);
}

// v8.36: phones draw a tighter picture so the players are bigger on a 390 px high screen. It scales the vertical field of view at draw
// time only (src/game/view/camera.js renderFrame): no camera position, no sim, no log. 1 = no change. 0.75 is about a third larger.
// A phone can try another value with ?pzoom=0.7 in the address (clamped 0.5 to 1); only phones (body.touch-only) use it.
export const PHONE_ZOOM = 0.75;
export function phoneZoom(search = '') {
  const m = /[?&]pzoom=([0-9.]+)/.exec(String(search));
  const v = m ? Number(m[1]) : NaN;
  return Number.isFinite(v) ? clamp(v, 0.5, 1) : PHONE_ZOOM;
}

// Portrait phones: the lens limits above leave a very narrow view across a tall screen, so the drawn picture is widened instead of
// tightened. Draw time only, like PHONE_ZOOM: no camera position, no sim, no log.
export const PORTRAIT_WIDEN = 1.2;
export const PORTRAIT_FOV_MAX = 75;
// v9.9: until the ball is hit, an upright phone gets a tighter lens on the Broadcast view so the batter and bowler read. `close` (0..1)
// eases between the widened picture and PORTRAIT_CLOSE_FOV. Landscape ignores it. ?pfov=NN tries another value (30 to 75).
export const PORTRAIT_CLOSE_FOV = 30;
/** Bowling, upright: the drawn view tilts to the middle of the pitch, so it sits clear of the scoreboard above and the controls below. */
export const PORTRAIT_PITCH_LOOK = [0, 0.6, 1];
export function portraitCloseFov(search = '') {
  const m = /[?&]pfov=([0-9.]+)/.exec(String(search));
  const v = m ? Number(m[1]) : NaN;
  return Number.isFinite(v) ? clamp(v, 30, 75) : PORTRAIT_CLOSE_FOV;
}
/** How far to tighten (0..1): a delivery on the Broadcast camera with the ball not yet hit. Less in the run-up, or the bowler leaves the side of the screen. */
export const PORTRAIT_RUNUP_CLOSE = 0.7;
export function portraitCloseAmount({ broadcast, state, hit }) {
  if (!broadcast || hit) return 0;
  if (state === 'aim') return 1; // picking line and length: the pitch is the thing to see
  if (state === 'ready' || state === 'runup') return PORTRAIT_RUNUP_CLOSE;
  return state === 'bowling' || state === 'pass' || state === 'result' ? 1 : 0;
}

// A wide screen with a mouse draws the Broadcast view tighter so the players read larger, until the ball is hit (the wide shot is left alone).
// Draw time only, like PHONE_ZOOM. Less in the run-up, or the bowler's approach would leave the picture.
export const WIDE_ZOOM_RUNUP = 0.9;
export const WIDE_ZOOM_BALL = 0.84;
export const WIDE_LIFT = 0.13; // how far the tighter view dips, as a share of its height, so the picture sits above the score bar
export function wideScreenZoom({ broadcast, phone, aspect, wide, state }) {
  if (!broadcast || phone || wide || !(aspect >= 1.4)) return 1;
  if (state === 'runup' || state === 'ready') return WIDE_ZOOM_RUNUP;
  return state === 'bowling' || state === 'pass' || state === 'result' ? WIDE_ZOOM_BALL : 1;
}

export function phoneDrawFov(fov, aspect, zoom = PHONE_ZOOM, close = 0, closeFov = PORTRAIT_CLOSE_FOV) {
  if (!(aspect < 1)) return fov * zoom;
  const wide = Math.min(PORTRAIT_FOV_MAX, fov * PORTRAIT_WIDEN);
  return wide + (Math.min(wide, closeFov) - wide) * clamp(close, 0, 1);
}

// Broadcast camera home position (behind the batter, above the stumps).
export function homePosition() {
  return [0, HOME_HEIGHT, BAT_Z + HOME_BACK];
}

// How tall (in pixels) a person of heightM metres appears at distM metres from the camera.
export function projectedHeightPx(heightM, distM, vfovDeg, viewportH) {
  return (heightM / (2 * Math.max(0.01, distM) * Math.tan((vfovDeg * RAD) / 2))) * viewportH;
}

// v6.1: while you choose pace, line and length the bowling panel covers the bottom third of the screen, which
// is exactly where the target ring (and the spread ring) sit on the pitch at the home view. During `aim` the
// camera therefore looks down the pitch at a nearer point, tilting it so that part of the pitch rises above the panel.
export const AIM_LOOK = [0, 0, BAT_Z - 4];   // where the camera looks while aiming (the home view looks at the bowler's end)
export const PANEL_TOP_FRAC = 0.66;          // the bowling panel's top edge as a fraction of the screen height from the top (at 720 px tall)

// Where a point on the ground appears on screen, as a fraction of the screen height from the top (0 top, 1 bottom),
// for a camera at `pos` looking at `look` with vertical FOV `vfovDeg`. Returns NaN if the point is behind the camera.
export function screenY(point, pos, look, vfovDeg) {
  const sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
  const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
  const norm = (a) => { const l = Math.hypot(...a) || 1; return [a[0] / l, a[1] / l, a[2] / l]; };
  const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
  const f = norm(sub(look, pos));
  const r = norm(cross(f, [0, 1, 0]));
  const u = cross(r, f);
  const d = sub(point, pos);
  const depth = dot(d, f);
  if (!(depth > 0.01)) return NaN;
  return 0.5 - (dot(d, u) / depth / Math.tan((vfovDeg * RAD) / 2)) / 2;
}

// v6.3: where the camera goes once the ball is hit. Balls hit in front of the batter are followed from high behind
// the stumps. Edges and late cuts fly *behind* the batter (the slips stand behind the home camera), so the camera
// pulls back and up to see the cordon, and moves in quickly.
export function hitCameraTarget({ ballX = 0, ballZ = 0, behind = false } = {}) {
  if (behind) return [clamp(ballX * 0.25, -6, 6), 7, BAT_Z + 22];
  return [ballX * 0.35, 9 + Math.min(10, Math.hypot(ballX, ballZ) * 0.12), BAT_Z + 14];
}
