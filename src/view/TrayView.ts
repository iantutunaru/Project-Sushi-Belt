// The counter and the tray on it: slot outlines (drawn once) and the plates waiting there.
import type * as Phaser from 'phaser';
import type { Sim } from '../core/sim';
import { COLOURS, COUNTER, DESIGN_W, PLATE_R, TRAY } from './layout';
import { KeyedSprites } from './sprites';
import { plateKey, shapeOrigin } from './textures';

export const traySlotX = (slot: number) => TRAY.x0 + slot * TRAY.gap;

export class TrayView {
  private plates: KeyedSprites;

  constructor(
    scene: Phaser.Scene,
    private tex: number,
    depth: number,
    slots: number,
  ) {
    const g = scene.add.graphics().setDepth(depth);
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
    this.plates = new KeyedSprites(scene, depth + 0.1);
  }

  render(sim: Sim) {
    this.plates.begin();
    sim.tray.slots.forEach((_, s) => {
      const plate = sim.tray.plateAt(s);
      if (!plate) return;
      this.plates
        .get(plate.id, plateKey(plate.dish), shapeOrigin(PLATE_R))
        .setPosition(traySlotX(s), TRAY.y)
        .setScale(TRAY.plateScale / this.tex);
    });
    this.plates.end();
  }
}
