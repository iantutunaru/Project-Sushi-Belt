// Customers changing over (SB-T16-Q13, Q19): `customerLeft` and `customerSeated` come in the same tick, so the seat is
// the next customer's at once in the core; the view lets the leaver go out as an image of its own and walks the
// arrival in from the doorway with its bubble, within about 0.3 s (CustomersView.changeOver).
import type { FxContext } from './context';

export class ChangeOverFx {
  constructor(ctx: FxContext) {
    const customers = ctx.views.customers;
    ctx.sim.on((e) => {
      if (e.type === 'customerLeft') customers.changeOver(e.seat, e.customer, false);
      else if (e.type === 'customerSeated') customers.changeOver(e.seat, null, true);
    });
  }
}
