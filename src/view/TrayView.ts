// The tray on the customers' counter (SB-T17-Q47): one painted hole per slot, centred, on the counter painted without
// holes, and the plates waiting in them, drawn at the counter's depth. SB-T16: a plate parked here settles with a
// light squash (`tray` in src/fx/motion.ts), lighter than a dish served (SB-T16-Q12).
import type * as Phaser from 'phaser';
import type { Sim } from '../core/sim';
import { FxClock, hump, progress } from '../fx/clock';
import { MOTION, type Motion } from '../fx/motion';
import { addLook, ART_SCALE, artScale, plateKey, TRAY_HOLE } from './art';
import { BOARD_DEPTH, COLOURS } from './layout';
import { KeyedSprites } from './sprites';
import { TRAY_W, trayScreen, type ScreenPoint } from './world';

/** The ring piece (44 px) against a plate (88 px): drawn at this many times the plate's scale it rings the plate. */
const RING_OVER = 2.6;

/** Tray slot `slot` of `count` on the screen; a reserve plate there is drawn at `TRAY_W.plateScale * s`. */
export const trayPoint = (slot: number, count: number): ScreenPoint => trayScreen(slot, count);

export class TrayView {
  private plates: KeyedSprites;
  /** Slot -> the effects' clock when a plate landed there. */
  private settles = new Map<number, number>();
  /** SB-T16: a red ring round each slot, under its plate, while a tap is refused for a full tray. */
  private rings: Phaser.GameObjects.Image[] = [];
  private flashAt = -Infinity;

  constructor(
    scene: Phaser.Scene,
    slots: number,
    private motion: Motion = MOTION,
    private clock: FxClock = new FxClock(),
  ) {
    for (let s = 0; s < slots; s++) {
      const p = trayScreen(s, slots);
      addLook(scene, p.x, p.y, TRAY_HOLE).setScale(artScale(TRAY_HOLE)).setDepth(BOARD_DEPTH.holes);
      this.rings.push(addLook(scene, p.x, p.y, 'fx:ring').setTint(COLOURS.warn).setDepth(BOARD_DEPTH.tray - 0.001).setVisible(false));
    }
    this.plates = new KeyedSprites(scene, BOARD_DEPTH.tray);
  }

  /**
   * A tap was refused for a full tray (SB-T16 Done when 4): the slots flash a red ring once. A tap within
   * `refused.gapMs` of the last flash's start adds none: taps repeated faster would flash it faster than three times a
   * second (WCAG 2.3.1, Done when 7).
   */
  flash() {
    if (this.clock.now - this.flashAt < this.motion.refused.gapMs) return;
    this.flashAt = this.clock.now;
  }

  /** A plate just landed in this slot: it settles. */
  settle(slot: number) {
    this.settles.set(slot, this.clock.now);
  }

  render(sim: Sim) {
    const n = sim.tray.slots.length;
    const m = this.motion.tray;
    const now = this.clock.now;
    const f = progress(now, this.flashAt, this.motion.refused.flashMs);
    this.rings.forEach((ring, s) => {
      if (f >= 1) {
        ring.setVisible(false);
        return;
      }
      // Wider than a plate in the slot, so the ring shows round it; up and down once.
      const p = trayScreen(s, n);
      ring.setVisible(true).setAlpha(hump(f)).setScale(RING_OVER * TRAY_W.plateScale * p.s * ART_SCALE);
    });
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
