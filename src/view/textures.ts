// Placeholder textures drawn in code (SB-T06-Q8): round plates with a coloured rim (SB-T06-Q11) and a symbol, a
// face, the chef. Ink outline and a hard drop shadow, as the Woodblock Stickers style will have. SB-T10 replaces
// these keys with sprites; views only know the keys.
import type * as Phaser from 'phaser';
import type { DishId } from '../core/types';
import { DISHES, DISH_IDS, type PlaceholderSymbol } from '../data/dishes';
import { COLOURS, PLATE_R } from './layout';

export const plateKey = (dish: DishId) => `plate:${dish}`;
export const FACE_KEY = 'face';
export const CHEF_KEY = 'chef';
/** Shadow offset in design pixels, baked into each texture below and to the right. */
const SHADOW = 5;

/** Origin that puts the shape's centre (not the shadow's) at the image position. */
export const shapeOrigin = (r: number) => r / (2 * r + SHADOW);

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

/** Draw every placeholder texture at `tex` times design size (shown scaled down, so it stays sharp). */
export function makeTextures(scene: Phaser.Scene, tex: number) {
  const r = PLATE_R * tex;
  const size = 2 * r + SHADOW * tex;
  for (const dish of DISH_IDS) {
    const look = DISHES[dish];
    if (scene.textures.exists(plateKey(dish))) scene.textures.remove(plateKey(dish));
    const g = scene.make.graphics({}, false);
    g.fillStyle(COLOURS.ink, 0.35);
    g.fillCircle(r + SHADOW * tex, r + SHADOW * tex, r);
    g.fillStyle(COLOURS.ink, 1);
    g.fillCircle(r, r, r);
    g.fillStyle(look.colour, 1);
    g.fillCircle(r, r, r - 3 * tex);
    g.fillStyle(COLOURS.white, 1);
    g.fillCircle(r, r, r * 0.66);
    g.lineStyle(2.5 * tex, COLOURS.ink, 1);
    g.strokeCircle(r, r, r * 0.66);
    g.fillStyle(look.colour, 1);
    symbol(g, look.symbol, r, r, r * 0.32);
    g.generateTexture(plateKey(dish), size, size);
    g.destroy();
  }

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
}
