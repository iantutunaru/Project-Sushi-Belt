// The tap (SB-T16 Done when 3): a small puff where a plate left the belt. The pop and the eased lift-off are the
// flight's own drawing (src/view/FlightsView.ts); both start on the next frame, the core having sent the plate in
// the tap's own handler. The most frequent action gets the lightest touch (SB-T16-Q7).
import type { FxContext } from './context';
import { PIECE } from './context';
import { ART_SCALE } from '../view/art';
import { depthAt } from '../view/layout';
import { beltScreen } from '../view/world';

/** The puff's colour on the cream belt: a warm grey, like flour dust. */
const PUFF_TINT = 0xb9a27f;

export class TapFx {
  constructor(ctx: FxContext) {
    const m = ctx.motion.tap;
    if (m.puff <= 0) return;
    const puff = ctx.emitter(
      PIECE.puff,
      depthAt(0),
      {
        speed: { min: 18, max: 46 },
        angle: { min: 0, max: 360 },
        lifespan: m.puffMs,
        scale: { start: ART_SCALE * 0.45, end: ART_SCALE * 0.95 },
        alpha: { start: 0.75, end: 0 },
        tint: PUFF_TINT,
      },
      m.puff * 6,
    );
    ctx.sim.on((e) => {
      if (e.type !== 'plateSent' || e.flight.from.kind !== 'belt') return;
      const p = beltScreen(e.flight.from.lapFraction);
      // Just under the plates by its depth on the belt.
      puff.setDepth(depthAt(p.depth) - 0.001);
      puff.explode(m.puff, p.x, p.y + 6 * p.s);
    });
  }
}
