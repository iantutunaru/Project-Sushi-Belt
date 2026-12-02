// The overflow countdown and the strike (SB-T16 Done when 4): the chef jumps as the countdown starts (his alarmed mood
// is ChefView's, and so is each new number popping in); the camera shakes on a strike and a fail only (SB-T16-Q7), with
// the strengths in the motion table (none with the Motion switch off, Q8). A strike's fallen plates flash white before
// they tumble (BeltView.drop).
import type { FxContext } from './context';

export class WarningFx {
  constructor(ctx: FxContext) {
    const m = ctx.motion.shake;
    const cam = ctx.scene.cameras.main;
    ctx.sim.on((e) => {
      switch (e.type) {
        case 'overflowWarning':
          ctx.views.chef.alarm();
          return;
        case 'strike':
          if (m.strike > 0) cam.shake(m.strikeMs, m.strike);
          return;
        case 'failed':
          if (m.fail > 0) cam.shake(m.failMs, m.fail);
          return;
      }
    });
  }
}
