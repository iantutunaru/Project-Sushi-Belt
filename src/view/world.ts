// The board in one-point perspective, seen from about 40 degrees (SB-T17-Q8). A world in design pixels at scale 1:
// x to the right, y away from the camera, z up, the floor at 0. A level camera with lens shift puts a world point on
// the screen; a sprite at depth y is drawn at `scaleAt(y)`, so a plate is bigger near the player. Ported from
// art/pipeline/t17_world.py (`fit`, `project`, `scale_at`, `lap_point`), the script that renders the painted board in
// Blender with the same camera, so a point projected here lands on the painted board (world.test.ts holds the numbers).
// Pure maths, no Phaser. The rules do not see any of this: the core counts spots and seconds a lap (src/core/belt.ts).
import { pointAt, type Point, type RoundedRect } from './beltPath';

/** The camera's angle down at the belt's centre, in degrees. */
const ELEV = 40;
/** A sprite's scale on the far run and on the near run. */
const S_FAR = 0.92;
const S_NEAR = 1.2;
/** The belt's centre line: depth from the near run to the far run, half width, corner radius (world px). */
const BELT_D = 540;
const BELT_WH = 165;
const BELT_R = 80;
/** The band's width and its top above the floor. */
export const BAND = 104;
export const BELT_H = 40;
/** The near run's centre on the screen. */
const NEAR_SY = 885;

function fit() {
  const yf = BELT_D / (1 - S_FAR / S_NEAR);
  const yn = yf - BELT_D;
  const f = S_FAR * yf;
  const cz = BELT_H + ((yn + yf) / 2) * Math.tan((ELEV * Math.PI) / 180);
  const h0 = NEAR_SY - (f * (cz - BELT_H)) / yn;
  return { f, cz, h0, yn, yf };
}

/** f: the focal length in design px; cz: the camera's height; h0: the horizon's screen y; yn, yf: the near and far runs' depth. */
export const CAM = fit();
const { f: F, cz: CZ, h0: H0 } = CAM;

/** A world point on the screen, in design px. */
export function project(x: number, y: number, z: number): Point {
  return { x: 270 + (F * x) / y, y: H0 + (F * (CZ - z)) / y };
}

/** The scale of a sprite standing at depth y (1 is its design size). */
export const scaleAt = (y: number) => F / y;

/** The world depth of a point on the floor plane at height z that shows at screen y (the inverse of `project`). */
export const depthAtScreenY = (sy: number, z: number) => (F * (CZ - z)) / (sy - H0);

/**
 * The belt's centre line in the world, as beltPath's rounded rectangle with y = -depth, so `pointAt` gives the same
 * lap: fraction 0 in the middle of the near run in front of the chef, clockwise on screen.
 */
export const BELT_RECT: RoundedRect = { left: -BELT_WH, right: BELT_WH, top: -CAM.yf, bottom: -CAM.yn, r: BELT_R };

/** A lap fraction on the belt's top: its world point (x, depth y). */
export function beltWorld(fraction: number): Point {
  const p = pointAt(BELT_RECT, fraction);
  return { x: p.x, y: -p.y };
}

/** A point on the screen with the scale a sprite there is drawn at, and its world depth (for the draw order). */
export interface ScreenPoint {
  x: number;
  y: number;
  s: number;
  depth: number;
}

/** A lap fraction on the screen: where a plate's centre is drawn and at what scale. */
export function beltScreen(fraction: number): ScreenPoint {
  const w = beltWorld(fraction);
  const p = project(w.x, w.y, BELT_H);
  return { x: p.x, y: p.y, s: scaleAt(w.y), depth: w.y };
}

/** The customers' counter behind the far run: front edge and back edge depth, top height (t17_world.py COUNTER). */
export const COUNTER_W = { y0: CAM.yf + BAND / 2 + 22, y1: CAM.yf + BAND / 2 + 22 + 118, h: 50 };
/**
 * The tray holes on the counter's top (SB-T17-Q47: as many as the level's slots, centred): their row's depth, the
 * hole's radius, the gap between hole centres, and the reserve plate's size against a belt plate at the same depth.
 */
export const TRAY_W = { y: COUNTER_W.y0 + 118 * 0.48, r: 34, gap: 80, plateScale: 0.72 };

/** Tray slot `slot` of `count`: its centre on the screen and the scale a reserve plate there is drawn at. */
export function trayScreen(slot: number, count: number): ScreenPoint {
  const x = (slot - (count - 1) / 2) * TRAY_W.gap;
  const p = project(x, TRAY_W.y, COUNTER_W.h);
  const s = scaleAt(TRAY_W.y);
  return { x: p.x, y: p.y, s, depth: TRAY_W.y };
}

/**
 * The seated customers behind the counter (t17_world.py SEATS; SB-T17-Q15 natural size, Q22 drawn 45 px higher):
 * each seat's world x, and on the screen its centre x and the feet of a full-body customer frame (165 design px tall).
 */
const SEAT_XS = [-205, -50, 105];
const SEAT_Y = COUNTER_W.y1 + 22;
const SEAT_Z = COUNTER_W.h - 48;
/** A customer's full height in design px (tools/build_sprites.py CUSTOMER_H), the share the old counter line hid, the raise. */
export const CUSTOMER_H = 165;
const OLD_HIDDEN = 0.36;
const RAISE = 45;
export const SEATS_SCREEN = SEAT_XS.map((x) => {
  const p = project(x, SEAT_Y, SEAT_Z);
  return { x: p.x, feet: p.y + CUSTOMER_H * OLD_HIDDEN - RAISE };
});

/**
 * The chef's station (SB-T17-Q14, Q20, Q21): the chef stands in his lane, just behind the station's front edge, his
 * feet on the lane floor (sunk 8 below the floor); `y` is his depth. The countdown placard stands on the front edge.
 */
const ISLAND_Y0 = CAM.yn + BAND / 2 + 12;
const STATION = { top: 48, floor: -8, front: 74 };
export const CHEF_W = { y: ISLAND_Y0 + STATION.front + 10, floor: STATION.floor };
/** The chef sprite's height in design px at scale 1 (tools/build_sprites.py CHEF_H). */
export const CHEF_SPRITE_H = 150;
export const CHEF_SCREEN = (() => {
  const s = scaleAt(CHEF_W.y);
  const feet = project(0, CHEF_W.y, CHEF_W.floor);
  return { x: feet.x, feet: feet.y, s, centreY: feet.y - (CHEF_SPRITE_H * s) / 2, headY: feet.y - CHEF_SPRITE_H * s };
})();
/** The countdown placard (SB-T17-Q14): its centre on the station's front edge, right of the cutting board. */
export const COUNTDOWN_SCREEN = project(74, ISLAND_Y0 + 20, STATION.top + 16);

/** The back wall's foot on the screen (the backdrop strip stands on it, t17_world.py WALL_Y). */
export const WALL_FOOT_Y = project(0, COUNTER_W.y1 + 130, 0).y;

/** The painted board's render covers the screen from this design y down to the bottom (t17_world.py TOP_Y). */
export const BOARD_TOP = 80;
