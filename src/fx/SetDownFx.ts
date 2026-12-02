// The set-down (SB-T16-Q12, Done when 3), one effect in three strengths:
//  - at a customer, the strongest: the plate lands with a squash and fades into the order, the customer bounces once
//    and turns happy, the bubble's tick draws itself in (CustomersView), paper bits round it when the motion asks;
//  - in the tray, lighter: the plate settles (TrayView);
//  - from the chef, a small drop onto the belt (BeltView), for a plate set at the hatch, not one slid to a free spot.
// The last plate of a level may flash white as it lands (the finish, src/fx/FinishFx.ts).
import * as Phaser from 'phaser';
import { DISHES } from '../data/dishes';
import { addLook, ART_SCALE, plateKey } from '../view/art';
import { CustomersView } from '../view/CustomersView';
import { SEAT_SCALE } from '../view/FlightsView';
import type { FxContext } from './context';
import { PIECE } from './context';

/** How long the last plate shows white. */
const FLASH_MS = 90;

export class SetDownFx {
  constructor(private ctx: FxContext) {
    const m = ctx.motion.seat;
    const bits =
      m.bits > 0
        ? ctx.emitter(
            PIECE.bit,
            ctx.depths.underPlates,
            {
              speed: { min: 90, max: 150 },
              angle: { min: 0, max: 360 },
              lifespan: 380,
              gravityY: 240,
              scale: { start: ART_SCALE * 0.9, end: ART_SCALE * 0.5 },
              alpha: { start: 1, end: 0 },
              rotate: { min: 0, max: 360 },
            },
            m.bits * 6,
          )
        : null;
    ctx.sim.on((e) => {
      switch (e.type) {
        case 'plateLanded': {
          const to = e.flight.to;
          if (to.kind === 'tray') {
            ctx.views.tray.settle(to.slot);
            return;
          }
          const at = CustomersView.seatPoint(to.seat);
          this.ghost(at.x, at.y, plateKey(e.flight.plate.dish), ctx.finishPlate === e.flight.plate.id && ctx.motion.finish.flash);
          ctx.views.customers.cheer(to.seat);
          if (bits) {
            bits.setParticleTint(DISHES[e.flight.plate.dish].colour);
            bits.explode(m.bits, at.x, at.y);
          }
          return;
        }
        case 'plateAdded':
          if (!e.slid) ctx.views.belt.dropIn(e.plate.id);
          return;
      }
    });
  }

  /** The plate where it landed at a seat: a squash, then it fades into the order (the flight's image is gone). */
  private ghost(x: number, y: number, key: string, flash: boolean) {
    const { scene, motion, depths } = this.ctx;
    const m = motion.seat;
    const k = SEAT_SCALE * ART_SCALE;
    const img = addLook(scene, x, y, key).setScale(k).setDepth(depths.flights);
    if (flash) {
      img.setTint(0xffffff).setTintMode(Phaser.TintModes.FILL);
      scene.time.delayedCall(FLASH_MS, () => img.active && img.clearTint().setTintMode(Phaser.TintModes.MULTIPLY));
    }
    scene.tweens.chain({
      targets: img,
      tweens: [
        { scaleX: k * (1 + m.squash), scaleY: k * (1 - m.squash * 0.5), duration: m.squashMs / 2, ease: 'Quad.easeOut', yoyo: true },
        { alpha: 0, scaleX: k * 0.85, scaleY: k * 0.85, duration: m.fadeMs, ease: 'Quad.easeIn' },
      ],
      onComplete: () => img.destroy(),
    });
  }
}
