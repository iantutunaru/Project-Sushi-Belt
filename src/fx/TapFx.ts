// The tap (SB-T16 Done when 3): a small puff where a plate left the belt. The pop and the eased lift-off are the
// flight's own drawing (src/view/FlightsView.ts); both start on the next frame, the core having sent the plate in
// the tap's own handler. The most frequent action gets the lightest touch (SB-T16-Q7).
import type { FxContext } from './context';
import { DepthBursts, PIECE } from './context';
import { ART_SCALE } from '../view/art';
import { depthAt } from '../view/layout';
import { beltScreen } from '../view/world';

/** The puff's colour on the cream belt: a warm grey, like flour dust. */
const PUFF_TINT = 0xb9a27f;
/** Puffs alive at once, each at its own plate's depth: a puff lasts `puffMs` (280), so taps up to one every 93 ms keep theirs
 * (faster ones reuse the oldest emitter, whose last puff then moves to the new depth). */
const PUFFS = 3;

export class TapFx {
  constructor(ctx: FxContext) {
    const m = ctx.motion.tap;
    if (m.puff <= 0) return;
    const make = () =>
      ctx.emitter(
        PIECE.puff,
        depthAt(0),
        {
          // Fast and small enough that the pieces part into a ring of dust: slower or larger, they overlap into one
          // round blot that reads as a stain on the belt (seen frozen in chat 3).
          speed: m.puffSpeed,
          angle: { min: 0, max: 360 },
          lifespan: m.puffMs,
          scale: { start: ART_SCALE * 0.35, end: ART_SCALE * 0.8 },
          alpha: { start: 0.8, end: 0 },
          tint: PUFF_TINT,
        },
        m.puff * 2,
      );
    const puffs = new DepthBursts(Array.from({ length: PUFFS }, make), ctx.clock);
    ctx.sim.on((e) => {
      if (e.type !== 'plateSent' || e.flight.from.kind !== 'belt') return;
      const p = beltScreen(e.flight.from.lapFraction);
      // Just under the plates by its depth on the belt.
      puffs.next(depthAt(p.depth) - 0.001).explode(m.puff, p.x, p.y + 6 * p.s);
    });
  }
}
