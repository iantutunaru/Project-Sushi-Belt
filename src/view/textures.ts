// Textures drawn in code in the Woodblock Stickers manner (ink outline, hard drop shadow; rules section 8): the strike
// stars. Every other look is an art frame (src/view/art.ts, SB-T15; the frost, the pair's board and the anger mark since
// SB-T19).
import type * as Phaser from 'phaser';
import { COLOURS } from './layout';
import { keepBaked } from './sketch';

/** A strike marker kept, and one lost (SB-T07-Q24); drawn at STAR_R, shown scaled. */
export const STAR_KEY = 'star';
export const STAR_LOST_KEY = 'starLost';
export const STAR_R = 34;
/** Shadow offset in design pixels, baked into each texture below and to the right. */
const SHADOW = 5;

/** Origin that puts the shape's centre (not the shadow's) at the image position. */
export const shapeOrigin = (r: number) => r / (2 * r + SHADOW);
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
}
