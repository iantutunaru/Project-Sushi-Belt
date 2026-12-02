// The finish (SB-T16-Q11): the last plate of the level gets a beat at a slower speed around its landing, into the win.
// It spots the last plate as it is sent (nobody left at the door or in the queue, and every seated order delivered or
// on its way); from the flight's last 40% until `beatMs` of real time have passed, the whole game runs at
// `finish.slow`: the rules core's time, the views' clock, the tweens and the particles (FxContext.setSpeed). The core's
// rules and their timing in ticks do not change (SB-T16-Q13); the win comes on the same tick, only later on the clock.
import type { Sim } from '../core/sim';
import type { Flight } from '../core/types';
import type { Fx, FxContext } from './context';

/** Where in its flight the last plate starts the beat. */
const BEAT_FROM = 0.6;

/** True once the plate just sent is the last one the level needs. */
export function isLastPlate(sim: Sim): boolean {
  if (sim.customers.waiting > 0) return false;
  return sim.customers.seats.every((c) => !c || c.state === 'eating' || c.order.every((_, i) => c.delivered[i] || c.inbound[i]));
}

export class FinishFx implements Fx {
  private flight: Flight | null = null;
  /** Real ms left of the beat once it runs; null before it starts. */
  private left: number | null = null;

  constructor(private ctx: FxContext) {
    ctx.sim.on((e) => {
      if (e.type === 'plateSent' && !this.flight && e.flight.to.kind === 'seat' && isLastPlate(ctx.sim)) {
        this.flight = e.flight;
        ctx.finishPlate = e.flight.plate.id;
      }
    });
  }

  frame(realMs: number) {
    const { ctx } = this;
    const f = this.flight;
    if (!f || ctx.motion.finish.beatMs <= 0) return;
    if (this.left === null) {
      if (1 - f.left / f.total < BEAT_FROM && ctx.sim.flights.includes(f)) return;
      this.left = ctx.motion.finish.beatMs;
      ctx.setSpeed(ctx.motion.finish.slow);
      return;
    }
    if (this.left <= 0) return;
    this.left -= realMs;
    if (this.left <= 0) ctx.setSpeed(1);
  }
}
