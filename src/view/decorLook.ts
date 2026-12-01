// The faint outline of an empty decor slot on Home (SB-T08-Q3); the decor itself is art (src/view/art.ts, SB-T15).
import type * as Phaser from 'phaser';
import { COLOURS } from './layout';

type Box = { x: number; y: number; w: number; h: number };

/** The faint outline of an empty slot (Home only). */
export function drawEmptySlot(g: Phaser.GameObjects.Graphics, b: Box, pulse = 0) {
  g.lineStyle(3, pulse > 0 ? COLOURS.hint : COLOURS.counterEdge, 0.55 + 0.45 * pulse);
  const d = 8;
  const left = b.x - b.w / 2;
  const top = b.y - b.h / 2;
  // A dashed rounded box drawn as short strokes on each side.
  for (let t = 0; t < b.w; t += 2 * d) {
    g.lineBetween(left + t, top, left + Math.min(t + d, b.w), top);
    g.lineBetween(left + t, top + b.h, left + Math.min(t + d, b.w), top + b.h);
  }
  for (let t = 0; t < b.h; t += 2 * d) {
    g.lineBetween(left, top + t, left, top + Math.min(t + d, b.h));
    g.lineBetween(left + b.w, top + t, left + b.w, top + Math.min(t + d, b.h));
  }
  g.fillStyle(pulse > 0 ? COLOURS.hint : COLOURS.counterEdge, 0.12 + 0.25 * pulse);
  g.fillRect(left, top, b.w, b.h);
}

