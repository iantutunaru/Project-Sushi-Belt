// A refused tap shows its cause on top of the plate's shake (SB-T16 Done when 4): for a full tray, its plates flash a
// red ring (TrayView.flash); for frost, the plate glints (FrostFx). The shake itself is BeltView's, from LevelScene.
import type { FxContext } from './context';

export class RefusedFx {
  constructor(ctx: FxContext) {
    ctx.sim.on((e) => {
      if (e.type === 'tapRefused' && e.why === 'full') ctx.views.tray.flash();
    });
  }
}
