// Placeholder decor drawn in code (SB-T08-Q3), until SB-T10's sprites: one simple shape per item, ink outline and
// hard shadow. Drawn at a slot's centre and size (layout DECOR_SPOTS), or smaller as an icon in Collection.
import type * as Phaser from 'phaser';
import { itemById, type DecorSlot } from '../meta/economy';
import { COLOURS } from './layout';

const INK = COLOURS.ink;

type Box = { x: number; y: number; w: number; h: number };

/** Draw a decor item into a box (centre x, y; size w, h). Unknown ids draw nothing. */
export function drawDecor(g: Phaser.GameObjects.Graphics, id: string, b: Box) {
  const item = itemById(id);
  if (!item || item.kind !== 'decor') return;
  const { x, y, w, h } = b;
  const o = item.option;
  const sh = Math.max(2, w * 0.06);
  g.lineStyle(Math.max(2, w * 0.06), INK, 1);
  switch (item.slot) {
    case 'lantern': {
      const fill = o === 0 ? 0xcf2422 : 0xf6efe0;
      g.lineBetween(x, y - h / 2, x, y - h * 0.32);
      g.fillStyle(INK, 0.35);
      g.fillEllipse(x + sh, y + h * 0.08 + sh, w, h * 0.72);
      g.fillStyle(fill, 1);
      g.fillEllipse(x, y + h * 0.08, w, h * 0.72);
      g.strokeEllipse(x, y + h * 0.08, w, h * 0.72);
      g.fillStyle(INK, 1);
      g.fillRect(x - w * 0.3, y - h * 0.32, w * 0.6, h * 0.08);
      g.fillRect(x - w * 0.3, y + h * 0.4, w * 0.6, h * 0.08);
      g.lineStyle(Math.max(1.5, w * 0.04), o === 0 ? 0x8a1410 : 0xc9b48a, 1);
      for (const k of [-0.15, 0.08, 0.3]) g.lineBetween(x - w * 0.42, y + h * k, x + w * 0.42, y + h * k);
      break;
    }
    case 'wallArt': {
      g.fillStyle(INK, 0.35);
      g.fillRect(x - w / 2 + sh, y - h / 2 + sh, w, h);
      g.fillStyle(0x6b4a2a, 1);
      g.fillRect(x - w / 2, y - h / 2, w, h);
      g.fillStyle(0xf3ead6, 1);
      g.fillRect(x - w / 2 + w * 0.1, y - h / 2 + h * 0.1, w * 0.8, h * 0.8);
      g.strokeRect(x - w / 2, y - h / 2, w, h);
      if (o === 0) {
        g.fillStyle(COLOURS.beltFrame, 1);
        g.fillEllipse(x - w * 0.08, y + h * 0.18, w * 0.7, h * 0.36);
        g.fillStyle(0xf3ead6, 1);
        g.fillEllipse(x + w * 0.08, y + h * 0.08, w * 0.42, h * 0.24);
      } else {
        g.fillStyle(0x4a6fa5, 1);
        g.fillTriangle(x - w * 0.36, y + h * 0.3, x + w * 0.36, y + h * 0.3, x, y - h * 0.22);
        g.fillStyle(COLOURS.white, 1);
        g.fillTriangle(x - w * 0.11, y - h * 0.06, x + w * 0.11, y - h * 0.06, x, y - h * 0.22);
        g.fillStyle(0xcf2422, 1);
        g.fillCircle(x + w * 0.22, y - h * 0.2, w * 0.07);
      }
      break;
    }
    case 'plant': {
      const potTop = y + h * 0.18;
      if (o === 0) {
        g.lineStyle(Math.max(3, w * 0.12), 0x4e8364, 1);
        for (const k of [-0.18, 0, 0.18]) g.lineBetween(x + w * k, potTop, x + w * k * 1.4, y - h / 2 + h * 0.05 + Math.abs(k) * h * 0.4);
        g.fillStyle(0x7fb069, 1);
        for (const k of [-0.25, 0.22, -0.05]) g.fillEllipse(x + w * k * 1.6, y - h * 0.2 + k * h * 0.3, w * 0.34, h * 0.1);
      } else {
        g.lineStyle(Math.max(3, w * 0.1), 0x6b4a2a, 1);
        g.lineBetween(x, potTop, x - w * 0.12, y - h * 0.1);
        g.lineBetween(x - w * 0.12, y - h * 0.1, x + w * 0.15, y - h * 0.25);
        g.fillStyle(0x3d6b4f, 1);
        g.fillEllipse(x - w * 0.18, y - h * 0.18, w * 0.62, h * 0.2);
        g.fillEllipse(x + w * 0.2, y - h * 0.3, w * 0.5, h * 0.18);
      }
      g.lineStyle(Math.max(2, w * 0.06), INK, 1);
      g.fillStyle(INK, 0.35);
      g.fillRect(x - w * 0.32 + sh, potTop + sh, w * 0.64, h * 0.3);
      g.fillStyle(o === 0 ? 0xc87f4a : COLOURS.beltFrame, 1);
      g.fillRect(x - w * 0.32, potTop, w * 0.64, h * 0.3);
      g.strokeRect(x - w * 0.32, potTop, w * 0.64, h * 0.3);
      break;
    }
    case 'sign': {
      if (o === 1) {
        g.fillStyle(COLOURS.star, 0.35);
        g.fillRoundedRect(x - w / 2 - 6, y - h / 2 - 6, w + 12, h + 12, 10);
      }
      g.fillStyle(INK, 0.35);
      g.fillRoundedRect(x - w / 2 + sh, y - h / 2 + sh, w, h, 6);
      g.fillStyle(o === 0 ? 0xa8743f : 0xcf2422, 1);
      g.fillRoundedRect(x - w / 2, y - h / 2, w, h, 6);
      g.strokeRoundedRect(x - w / 2, y - h / 2, w, h, 6);
      // Three marks standing in for the lettering.
      g.fillStyle(o === 0 ? INK : COLOURS.star, 1);
      for (const k of [-0.28, 0, 0.28]) g.fillRoundedRect(x + w * k - w * 0.08, y - h * 0.22, w * 0.16, h * 0.44, 3);
      break;
    }
    case 'curtain': {
      const fill = COLOURS.beltFrame;
      g.fillStyle(INK, 0.35);
      g.fillRect(x - w / 2 + sh, y - h / 2 + sh, w, h);
      g.fillStyle(fill, 1);
      g.fillRect(x - w / 2, y - h / 2, w, h);
      if (o === 1) {
        g.lineStyle(Math.max(1.5, w * 0.025), COLOURS.white, 1);
        for (let i = 0; i < 4; i++) {
          g.beginPath();
          g.arc(x - w * 0.375 + i * w * 0.25, y + h * 0.15, w * 0.11, Math.PI, 0);
          g.strokePath();
        }
        g.lineStyle(Math.max(2, w * 0.04), INK, 1);
      }
      g.strokeRect(x - w / 2, y - h / 2, w, h);
      // Two slits, as in a noren.
      g.lineStyle(Math.max(2, w * 0.04), INK, 1);
      for (const k of [-1 / 6, 1 / 6]) g.lineBetween(x + w * k, y - h * 0.15, x + w * k, y + h / 2);
      break;
    }
  }
}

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

export type { DecorSlot };
