// The counter and the tray on it: slot outlines (baked once, src/view/sketch.ts) and the plates waiting there.
import type * as Phaser from 'phaser';
import type { Sim } from '../core/sim';
import { ART_SCALE, plateKey } from './art';
import { COLOURS, COUNTER, DESIGN_W, TRAY } from './layout';
import { Sketch } from './sketch';
import { KeyedSprites } from './sprites';

export const traySlotX = (slot: number) => TRAY.x0 + slot * TRAY.gap;

export class TrayView {
  private plates: KeyedSprites;

  constructor(
    scene: Phaser.Scene,
    tex: number,
    depth: number,
    slots: number,
  ) {
    const counter = new Sketch(scene, { x: 0, y: COUNTER.top - 3, w: DESIGN_W, h: COUNTER.bottom - COUNTER.top + 6 }, tex, depth);
    const g = counter.g;
    g.fillStyle(COLOURS.counterEdge, 1);
    g.fillRect(0, COUNTER.top, DESIGN_W, COUNTER.bottom - COUNTER.top);
    g.fillStyle(COLOURS.counter, 1);
    g.fillRect(0, COUNTER.top, DESIGN_W, COUNTER.bottom - COUNTER.top - 10);
    g.lineStyle(3, COLOURS.ink, 1);
    g.lineBetween(0, COUNTER.top, DESIGN_W, COUNTER.top);
    g.lineBetween(0, COUNTER.bottom, DESIGN_W, COUNTER.bottom);
    for (let s = 0; s < slots; s++) {
      g.fillStyle(COLOURS.counterEdge, 0.5);
      g.fillCircle(traySlotX(s), TRAY.y, TRAY.slotR);
      g.lineStyle(3, COLOURS.ink, 0.6);
      g.strokeCircle(traySlotX(s), TRAY.y, TRAY.slotR);
    }
    counter.commit();
    this.plates = new KeyedSprites(scene, depth + 0.1);
  }

  render(sim: Sim) {
    this.plates.begin();
    sim.tray.slots.forEach((_, s) => {
      const plate = sim.tray.plateAt(s);
      if (!plate) return;
      this.plates
        .get(plate.id, plateKey(plate.dish))
        .setPosition(traySlotX(s), TRAY.y)
        .setScale(TRAY.plateScale * ART_SCALE);
    });
    this.plates.end();
  }
}
