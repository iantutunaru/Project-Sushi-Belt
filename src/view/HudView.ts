// The HUD (rules section 7): level number, a small face for every customer still to come, the belt fill meter.
import type * as Phaser from 'phaser';
import type { Sim } from '../core/sim';
import { COLOURS, HUD } from './layout';

export class HudView {
  private g: Phaser.GameObjects.Graphics;

  constructor(scene: Phaser.Scene, tex: number, depth: number, levelId: number) {
    this.g = scene.add.graphics().setDepth(depth);
    scene.add
      .text(HUD.level.x, HUD.y, String(levelId), {
        fontFamily: 'system-ui, sans-serif',
        fontSize: '28px',
        fontStyle: 'bold',
        color: '#ffffff',
        resolution: tex,
      })
      .setOrigin(0.5)
      .setDepth(depth + 0.1);
  }

  refresh(sim: Sim) {
    const g = this.g;
    g.clear();
    g.fillStyle(COLOURS.beltFrame, 1);
    g.fillCircle(HUD.level.x, HUD.y, HUD.level.r);
    g.lineStyle(3, COLOURS.ink, 1);
    g.strokeCircle(HUD.level.x, HUD.y, HUD.level.r);

    const { faces, meter } = HUD;
    for (let i = 0; i < sim.customers.waiting; i++) {
      const x = faces.x + i * faces.spacing;
      g.fillStyle(COLOURS.skin, 1);
      g.fillCircle(x, HUD.y, faces.r);
      g.lineStyle(2, COLOURS.ink, 1);
      g.strokeCircle(x, HUD.y, faces.r);
    }

    const n = sim.belt.spots;
    const used = sim.belt.count;
    const segW = meter.w / n;
    const danger = used >= n - 2;
    for (let i = 0; i < n; i++) {
      const x = meter.x + i * segW;
      g.fillStyle(i < used ? (danger ? COLOURS.warn : COLOURS.beltSurface) : COLOURS.meterEmpty, 1);
      g.fillRect(x + 1, HUD.y - meter.h / 2, segW - 2, meter.h);
    }
    g.lineStyle(3, COLOURS.ink, 1);
    g.strokeRect(meter.x, HUD.y - meter.h / 2, meter.w, meter.h);
  }
}
