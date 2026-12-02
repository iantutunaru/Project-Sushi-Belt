// The tray on the customers' counter (SB-T17-Q47): one painted hole per slot, centred, on the counter painted without
// holes, and the plates waiting in them, drawn at the counter's depth.
import type * as Phaser from 'phaser';
import type { Sim } from '../core/sim';
import { addLook, ART_SCALE, artScale, plateKey, TRAY_HOLE } from './art';
import { BOARD_DEPTH } from './layout';
import { KeyedSprites } from './sprites';
import { TRAY_W, trayScreen, type ScreenPoint } from './world';

/** Tray slot `slot` of `count` on the screen; a reserve plate there is drawn at `TRAY_W.plateScale * s`. */
export const trayPoint = (slot: number, count: number): ScreenPoint => trayScreen(slot, count);

export class TrayView {
  private plates: KeyedSprites;

  constructor(scene: Phaser.Scene, slots: number) {
    for (let s = 0; s < slots; s++) {
      const p = trayScreen(s, slots);
      addLook(scene, p.x, p.y, TRAY_HOLE).setScale(artScale(TRAY_HOLE)).setDepth(BOARD_DEPTH.holes);
    }
    this.plates = new KeyedSprites(scene, BOARD_DEPTH.tray);
  }

  render(sim: Sim) {
    const n = sim.tray.slots.length;
    this.plates.begin();
    sim.tray.slots.forEach((_, s) => {
      const plate = sim.tray.plateAt(s);
      if (!plate) return;
      const p = trayScreen(s, n);
      this.plates
        .get(plate.id, plateKey(plate.dish))
        .setPosition(p.x, p.y)
        .setScale(TRAY_W.plateScale * p.s * ART_SCALE);
    });
    this.plates.end();
  }
}
