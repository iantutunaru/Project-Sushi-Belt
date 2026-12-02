// Textures drawn in code in the Woodblock Stickers manner (ink outline, hard drop shadow; rules section 8): the strike
// stars, the frost and the linked pair's board (SB-T15-Q5: no sprites for these). Every other look is an art frame
// (src/view/art.ts, SB-T15).
import type * as Phaser from 'phaser';
import { COLOURS, PAIR, PLATE_R } from './layout';
import { keepBaked } from './sketch';

/** A strike marker kept, and one lost (SB-T07-Q24); drawn at STAR_R, shown scaled. */
export const STAR_KEY = 'star';
export const STAR_LOST_KEY = 'starLost';
export const STAR_R = 34;
/** Frost over a frozen plate, by melting steps left (2 thick, 1 thin; SB-T14-Q2). Drawn centred, no shadow. */
export const frostKey = (steps: number) => `frost:${Math.min(2, Math.max(1, steps))}`;
/** The linked pair's board (SB-T14-Q1), PAIR.boardW x PAIR.boardH with a shadow. */
export const BOARD_KEY = 'board';
/** Shadow offset in design pixels, baked into each texture below and to the right. */
const SHADOW = 5;

/** Origin that puts the shape's centre (not the shadow's) at the image position. */
export const shapeOrigin = (r: number) => r / (2 * r + SHADOW);
/** The same for the pair's board, x and y. */
export const BOARD_ORIGIN = { x: PAIR.boardW / 2 / (PAIR.boardW + SHADOW), y: PAIR.boardH / 2 / (PAIR.boardH + SHADOW) };
/** The star's origin, both axes. */
export const STAR_ORIGIN = { x: shapeOrigin(STAR_R), y: shapeOrigin(STAR_R) };

/** Draw the code-drawn textures at `tex` times design size (shown scaled down, so they stay sharp), on every scene start. */
export function makeTextures(scene: Phaser.Scene, tex: number) {
  // The strike markers: a five-pointed star, gold when kept, grey when lost.
  const sr = STAR_R * tex;
  const starPts = (cx: number, cy: number, rr: number) => {
    const pts: { x: number; y: number }[] = [];
    for (let i = 0; i < 10; i++) {
      const a = -Math.PI / 2 + (i * Math.PI) / 5;
      const d = i % 2 ? rr * 0.48 : rr;
      pts.push({ x: cx + d * Math.cos(a), y: cy + d * Math.sin(a) });
    }
    return pts as unknown as Phaser.Math.Vector2[];
  };
  for (const [key, fill] of [[STAR_KEY, COLOURS.star], [STAR_LOST_KEY, COLOURS.starLost]] as const) {
    const side = Math.trunc(2 * sr + SHADOW * tex);
    if (keepBaked(scene, key, side, side)) continue;
    const s = scene.make.graphics({}, false);
    s.fillStyle(COLOURS.ink, 0.35);
    s.fillPoints(starPts(sr + SHADOW * tex, sr + SHADOW * tex, sr), true);
    s.fillStyle(COLOURS.ink, 1);
    s.fillPoints(starPts(sr, sr, sr), true);
    s.fillStyle(fill, 1);
    s.fillPoints(starPts(sr, sr + 0.6 * tex, sr - 5 * tex), true);
    s.generateTexture(key, 2 * sr + SHADOW * tex, 2 * sr + SHADOW * tex);
    s.destroy();
  }

  // Frost (SB-T14-Q2): an ice ring over the plate's rim, its edge ice blue, with white crystals on the ring only, so
  // the dish in the middle stays readable (the player plans with it, pillar 1); the thin step after the first lap is
  // fainter with shorter crystals. Unlike anything else on the board: no ink, blue-white.
  const ir = (PLATE_R + 4) * tex;
  for (const steps of [2, 1]) {
    const key = frostKey(steps);
    if (keepBaked(scene, key, Math.trunc(2 * ir), Math.trunc(2 * ir))) continue;
    const f = scene.make.graphics({}, false);
    const thick = steps === 2;
    f.fillStyle(COLOURS.ice, thick ? 0.3 : 0.15);
    f.fillCircle(ir, ir, ir);
    f.lineStyle((thick ? 16 : 9) * tex, COLOURS.ice, thick ? 0.9 : 0.7);
    f.strokeCircle(ir, ir, ir - (thick ? 8 : 4.5) * tex);
    f.lineStyle(3 * tex, COLOURS.iceEdge, thick ? 1 : 0.6);
    f.strokeCircle(ir, ir, ir - 1.5 * tex);
    f.lineStyle((thick ? 3.5 : 2.5) * tex, COLOURS.white, thick ? 1 : 0.85);
    const n = thick ? 8 : 6;
    for (let i = 0; i < n; i++) {
      const a = (i * 2 * Math.PI) / n - Math.PI / 2;
      const r0 = ir * (thick ? 0.62 : 0.74);
      const r1 = ir * 0.95;
      const x0 = ir + r0 * Math.cos(a);
      const y0 = ir + r0 * Math.sin(a);
      f.lineBetween(x0, y0, ir + r1 * Math.cos(a), ir + r1 * Math.sin(a));
      const bx = ir + (r0 + r1) * 0.5 * Math.cos(a);
      const by = ir + (r0 + r1) * 0.5 * Math.sin(a);
      for (const side of [-1, 1]) {
        const ba = a + side * 2.4;
        const bl = ir * 0.1;
        f.lineBetween(bx, by, bx + bl * Math.cos(ba), by + bl * Math.sin(ba));
      }
    }
    f.generateTexture(key, 2 * ir, 2 * ir);
    f.destroy();
  }

  // The linked pair's board (SB-T14-Q1): a wooden serving board with grain lines, ink outline and hard shadow.
  const bw = PAIR.boardW * tex;
  const bh = PAIR.boardH * tex;
  if (keepBaked(scene, BOARD_KEY, Math.trunc(bw + SHADOW * tex), Math.trunc(bh + SHADOW * tex))) return;
  const b = scene.make.graphics({}, false);
  b.fillStyle(COLOURS.ink, 0.35);
  b.fillRoundedRect(SHADOW * tex, SHADOW * tex, bw, bh, 12 * tex);
  b.fillStyle(COLOURS.ink, 1);
  b.fillRoundedRect(0, 0, bw, bh, 12 * tex);
  b.fillStyle(COLOURS.board, 1);
  b.fillRoundedRect(3 * tex, 3 * tex, bw - 6 * tex, bh - 6 * tex, 9 * tex);
  b.lineStyle(2 * tex, COLOURS.boardGrain, 1);
  for (const fy of [0.3, 0.52, 0.74]) b.lineBetween(12 * tex, bh * fy, bw - 12 * tex, bh * fy + 3 * tex);
  b.generateTexture(BOARD_KEY, bw + SHADOW * tex, bh + SHADOW * tex);
  b.destroy();
}
