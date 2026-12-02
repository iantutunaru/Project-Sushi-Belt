// An order complete (SB-T16 Done when 3): a burst of paper bits in the order's dish colours from the seat; a deluxe dish
// in the order adds gold sparks (SB-T16-Q16). No coins during a level (SB-T16-Q6). The bits sit under every plate and
// every bubble (rule 4: nothing covers a plate's colour or an order bubble), over the customers and the counter.
import { DISHES } from '../data/dishes';
import { ART_SCALE, plateKey } from '../view/art';
import { CustomersView } from '../view/CustomersView';
import type { FxContext } from './context';
import { GOLD, PIECE } from './context';

export class OrderFx {
  constructor(ctx: FxContext) {
    const m = ctx.motion.order;
    const paper = {
      speed: { min: m.speed * 0.55, max: m.speed },
      angle: { min: 200, max: 340 },
      lifespan: { min: m.lifeMs * 0.7, max: m.lifeMs },
      gravityY: m.gravity,
      rotate: { start: 0, end: 540 },
      scale: { start: ART_SCALE * 1.1, end: ART_SCALE * 0.7 },
      alpha: { start: 1, end: 0, ease: 'Quad.easeIn' },
    };
    const bits = ctx.emitter(PIECE.bit, ctx.depths.underPlates, paper, m.bits * 4);
    const gold =
      m.gold > 0
        ? ctx.emitter(PIECE.spark, ctx.depths.underPlates + 0.01, { ...paper, rotate: { start: 0, end: 180 }, scale: { start: ART_SCALE * 0.9, end: ART_SCALE * 0.3 }, tint: GOLD }, m.gold * 4)
        : null;
    ctx.sim.on((e) => {
      if (e.type !== 'orderComplete') return;
      const at = CustomersView.seatPoint(e.seat);
      const colours = [...new Set(e.customer.order.map((d) => DISHES[d].colour))];
      colours.forEach((c, i) => {
        bits.setParticleTint(c);
        // The bits shared out over the colours, the remainder to the first.
        bits.explode(Math.floor(m.bits / colours.length) + (i === 0 ? m.bits % colours.length : 0), at.x, at.y);
      });
      if (gold && e.customer.order.some((d) => plateKey(d).endsWith(':deluxe'))) gold.explode(m.gold, at.x, at.y);
    });
  }
}
