// Placeholder textures drawn in code (SB-T06-Q8): round plates with a coloured rim (SB-T06-Q11) and a symbol, a
// face, the chef. Ink outline and a hard drop shadow, as the Woodblock Stickers style will have. SB-T10 replaces
// these keys with sprites (`hand` included, the hint's pointer); views only know the keys.
import type * as Phaser from 'phaser';
import type { DishId } from '../core/types';
import { DISHES, DISH_IDS, type PlaceholderSymbol } from '../data/dishes';
import { COLOURS, PAIR, PLATE_R } from './layout';

/** The plate as it plays: the deluxe look once bought (rules section 2), else the plain one. */
export const plateKey = (dish: DishId) => `plate:${dish}`;
/** Both looks, for Collection (SB-T08-Q11), and the dark plate of a dish not met yet. */
export const plainPlateKey = (dish: DishId) => `plate:${dish}:plain`;
export const deluxePlateKey = (dish: DishId) => `plate:${dish}:deluxe`;
export const UNKNOWN_PLATE_KEY = 'plate:unknown';
export const FACE_KEY = 'face';
export const CHEF_KEY = 'chef';
export const HAND_KEY = 'hand';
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

function symbol(g: Phaser.GameObjects.Graphics, kind: PlaceholderSymbol, cx: number, cy: number, s: number) {
  const poly = (n: number, rot: number, rad: (i: number) => number) => {
    const pts: { x: number; y: number }[] = [];
    for (let i = 0; i < n; i++) {
      const a = rot + (i * 2 * Math.PI) / n;
      pts.push({ x: cx + rad(i) * Math.cos(a), y: cy + rad(i) * Math.sin(a) });
    }
    // Phaser's types ask for Vector2, but it reads only x and y.
    const v = pts as unknown as Phaser.Math.Vector2[];
    g.fillPoints(v, true);
    g.strokePoints(v, true);
  };
  switch (kind) {
    case 'circle':
      g.fillCircle(cx, cy, s);
      g.strokeCircle(cx, cy, s);
      break;
    case 'triangle':
      poly(3, -Math.PI / 2, () => s * 1.2);
      break;
    case 'square':
      poly(4, Math.PI / 4, () => s * 1.2);
      break;
    case 'diamond':
      poly(4, 0, (i) => (i % 2 ? s * 0.8 : s * 1.3));
      break;
    case 'star':
      poly(10, -Math.PI / 2, (i) => (i % 2 ? s * 0.55 : s * 1.3));
      break;
    case 'hexagon':
      poly(6, 0, () => s * 1.1);
      break;
  }
}

/**
 * Draw every placeholder texture at `tex` times design size (shown scaled down, so it stays sharp). `deluxe`: the
 * dishes whose deluxe version is bought; their play key gets the deluxe look (a gold ring and sparkles, SB-T15's
 * sprites later).
 */
export function makeTextures(scene: Phaser.Scene, tex: number, deluxe: ReadonlySet<DishId> = new Set()) {
  const r = PLATE_R * tex;
  const size = 2 * r + SHADOW * tex;
  const plate = (key: string, colour: number, sym: PlaceholderSymbol | null, rich: boolean) => {
    if (scene.textures.exists(key)) scene.textures.remove(key);
    const g = scene.make.graphics({}, false);
    g.fillStyle(COLOURS.ink, 0.35);
    g.fillCircle(r + SHADOW * tex, r + SHADOW * tex, r);
    g.fillStyle(COLOURS.ink, 1);
    g.fillCircle(r, r, r);
    g.fillStyle(colour, 1);
    g.fillCircle(r, r, r - 3 * tex);
    if (rich) {
      g.fillStyle(COLOURS.star, 1);
      g.fillCircle(r, r, r * 0.8);
      g.lineStyle(2 * tex, COLOURS.ink, 1);
      g.strokeCircle(r, r, r * 0.8);
    }
    g.fillStyle(sym ? COLOURS.white : COLOURS.ink, 1);
    g.fillCircle(r, r, r * 0.66);
    g.lineStyle(2.5 * tex, COLOURS.ink, 1);
    g.strokeCircle(r, r, r * 0.66);
    if (sym) {
      g.fillStyle(colour, 1);
      symbol(g, sym, r, r, r * 0.32);
    }
    if (rich) {
      g.fillStyle(COLOURS.star, 1);
      for (const [dx, dy] of [[-0.42, -0.4], [0.45, -0.3], [0.3, 0.45]]) g.fillCircle(r + dx * r, r + dy * r, r * 0.08);
    }
    g.generateTexture(key, size, size);
    g.destroy();
  };
  for (const dish of DISH_IDS) {
    const look = DISHES[dish];
    plate(plainPlateKey(dish), look.colour, look.symbol, false);
    plate(deluxePlateKey(dish), look.colour, look.symbol, true);
    plate(plateKey(dish), look.colour, look.symbol, deluxe.has(dish));
  }
  plate(UNKNOWN_PLATE_KEY, 0x3a3d4a, null, false);

  const fr = 38 * tex;
  const fsize = 2 * fr + SHADOW * tex;
  if (scene.textures.exists(FACE_KEY)) scene.textures.remove(FACE_KEY);
  const f = scene.make.graphics({}, false);
  f.fillStyle(COLOURS.ink, 0.35);
  f.fillCircle(fr + SHADOW * tex, fr + SHADOW * tex, fr);
  f.fillStyle(COLOURS.ink, 1);
  f.fillCircle(fr, fr, fr);
  f.fillStyle(COLOURS.skin, 1);
  f.fillCircle(fr, fr, fr - 3 * tex);
  f.fillStyle(COLOURS.ink, 1);
  f.fillCircle(fr - fr * 0.35, fr - fr * 0.1, fr * 0.09);
  f.fillCircle(fr + fr * 0.35, fr - fr * 0.1, fr * 0.09);
  f.lineStyle(2.5 * tex, COLOURS.ink, 1);
  f.beginPath();
  f.arc(fr, fr + fr * 0.15, fr * 0.35, 0.2 * Math.PI, 0.8 * Math.PI);
  f.strokePath();
  f.generateTexture(FACE_KEY, fsize, fsize);
  f.destroy();

  const cr = 56 * tex;
  const csize = 2 * cr + SHADOW * tex;
  if (scene.textures.exists(CHEF_KEY)) scene.textures.remove(CHEF_KEY);
  const c = scene.make.graphics({}, false);
  c.fillStyle(COLOURS.ink, 0.35);
  c.fillCircle(cr + SHADOW * tex, cr + SHADOW * tex, cr);
  c.fillStyle(COLOURS.ink, 1);
  c.fillCircle(cr, cr, cr);
  c.fillStyle(COLOURS.skin, 1);
  c.fillCircle(cr, cr, cr - 3 * tex);
  // Headband with the knot, as the chefs in the user's photos wear.
  c.fillStyle(COLOURS.white, 1);
  c.fillRect(cr - cr * 0.95, cr - cr * 0.62, cr * 1.9, cr * 0.3);
  c.lineStyle(2.5 * tex, COLOURS.ink, 1);
  c.strokeRect(cr - cr * 0.95, cr - cr * 0.62, cr * 1.9, cr * 0.3);
  c.fillStyle(COLOURS.ink, 1);
  c.fillCircle(cr - cr * 0.33, cr, cr * 0.08);
  c.fillCircle(cr + cr * 0.33, cr, cr * 0.08);
  c.beginPath();
  c.arc(cr, cr + cr * 0.25, cr * 0.3, 0.2 * Math.PI, 0.8 * Math.PI);
  c.strokePath();
  c.generateTexture(CHEF_KEY, csize, csize);
  c.destroy();

  // The hint's pointing hand (rules section 5): the fingertip sits at 30% across, 10% down.
  if (scene.textures.exists(HAND_KEY)) scene.textures.remove(HAND_KEY);
  const h = scene.make.graphics({}, false);
  const t = tex;
  const hand = (grow: number, colour: number, alpha: number, dx = 0) => {
    h.fillStyle(colour, alpha);
    h.fillRoundedRect((10 - grow + dx) * t, (2 - grow + dx) * t, (16 + 2 * grow) * t, (44 + 2 * grow) * t, (8 + grow) * t);
    h.fillRoundedRect((6 - grow + dx) * t, (34 - grow + dx) * t, (48 + 2 * grow) * t, (42 + 2 * grow) * t, (12 + grow) * t);
  };
  hand(3, COLOURS.ink, 0.35, SHADOW);
  hand(3, COLOURS.ink, 1);
  hand(0, COLOURS.white, 1);
  h.generateTexture(HAND_KEY, (60 + SHADOW) * t, (80 + SHADOW) * t);
  h.destroy();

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
    if (scene.textures.exists(key)) scene.textures.remove(key);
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
    if (scene.textures.exists(key)) scene.textures.remove(key);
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
  if (scene.textures.exists(BOARD_KEY)) scene.textures.remove(BOARD_KEY);
  const bw = PAIR.boardW * tex;
  const bh = PAIR.boardH * tex;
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
