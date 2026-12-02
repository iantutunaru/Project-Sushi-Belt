// The tray on the customers' counter (SB-T17-Q47): one painted hole per slot, centred, on the counter painted without
// holes, and the plates waiting in them, drawn at the counter's depth. SB-T16: a plate parked here settles with a
// light squash (`tray` in src/fx/motion.ts), lighter than a dish served (SB-T16-Q12).
import type * as Phaser from 'phaser';
import type { Sim } from '../core/sim';
import { FxClock, hump, progress } from '../fx/clock';
import { MOTION, type Motion } from '../fx/motion';
import { addLook, ART_SCALE, artScale, plateKey, TRAY_HOLE } from './art';
import { BOARD_DEPTH } from './layout';
import { KeyedSprites } from './sprites';
import { TRAY_W, trayScreen, type ScreenPoint } from './world';

/** Tray slot `slot` of `count` on the screen; a reserve plate there is drawn at `TRAY_W.plateScale * s`. */
export const trayPoint = (slot: number, count: number): ScreenPoint => trayScreen(slot, count);

export class TrayView {
  private plates: KeyedSprites;
  /** Slot -> the effects' clock when a plate landed there. */
  private settles = new Map<number, number>();

  constructor(
    scene: Phaser.Scene,
    slots: number,
    private motion: Motion = MOTION,
    private clock: FxClock = new FxClock(),
  ) {
    for (let s = 0; s < slots; s++) {
      const p = trayScreen(s, slots);
      addLook(scene, p.x, p.y, TRAY_HOLE).setScale(artScale(TRAY_HOLE)).setDepth(BOARD_DEPTH.holes);
    }
    this.plates = new KeyedSprites(scene, BOARD_DEPTH.tray);
  }

  /** A plate just landed in this slot: it settles. */
  settle(slot: number) {
    this.settles.set(slot, this.clock.now);
  }

  render(sim: Sim) {
    const n = sim.tray.slots.length;
    const m = this.motion.tray;
    const now = this.clock.now;
    this.plates.begin();
    sim.tray.slots.forEach((_, s) => {
      const plate = sim.tray.plateAt(s);
      if (!plate) return;
      const p = trayScreen(s, n);
      const at = this.settles.get(s);
      let q = 0;
      if (at !== undefined) {
        const t = progress(now, at, m.ms);
        q = m.squash * hump(t);
        if (t >= 1) this.settles.delete(s);
      }
      const k = TRAY_W.plateScale * p.s * ART_SCALE;
      this.plates
        .get(plate.id, plateKey(plate.dish))
        .setPosition(p.x, p.y)
        .setScale(k * (1 + q), k * (1 - q * 0.5));
    });
    this.plates.end();
  }
}
