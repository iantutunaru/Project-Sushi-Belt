// The HUD (rules section 7): level number, a small face for every customer still to come, the belt fill meter.
import type * as Phaser from 'phaser';
import type { Sim } from '../core/sim';
import { COLOURS, HUD } from './layout';

export class HudView {
  private g: Phaser.GameObjects.Graphics;
  /** The belt fill meter, apart so it can pulse near overflow (SB-T06-Q15). */
  private meter: Phaser.GameObjects.Graphics;
  private danger = false;
  /** "+N" after the faces when the queue is longer than the HUD shows. */
  private more: Phaser.GameObjects.Text;

  constructor(scene: Phaser.Scene, tex: number, depth: number, levelId: number) {
    this.g = scene.add.graphics().setDepth(depth);
    this.meter = scene.add.graphics().setDepth(depth);
    this.more = scene.add
      .text(0, HUD.y, '', { fontFamily: 'system-ui, sans-serif', fontSize: '20px', fontStyle: 'bold', color: '#ffffff', resolution: tex })
      .setOrigin(0, 0.5)
      .setDepth(depth + 0.1);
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
    const queued = sim.customers.waiting;
    const shown = Math.min(queued, faces.max);
    this.more.setText(queued > shown ? `+${queued - shown}` : '').setX(faces.x + shown * faces.spacing - 4);
    for (let i = 0; i < shown; i++) {
      const x = faces.x + i * faces.spacing;
      g.fillStyle(COLOURS.skin, 1);
      g.fillCircle(x, HUD.y, faces.r);
      g.lineStyle(2, COLOURS.ink, 1);
      g.strokeCircle(x, HUD.y, faces.r);
    }

    const n = sim.belt.spots;
    const used = sim.belt.count;
    const segW = meter.w / n;
    // Danger from 10 of 12 spots (n - 2).
    this.danger = used >= n - 2 && sim.phase === 'playing';
    const m = this.meter;
    m.clear();
    for (let i = 0; i < n; i++) {
      const x = meter.x + i * segW;
      m.fillStyle(i < used ? (this.danger ? COLOURS.warn : COLOURS.beltSurface) : COLOURS.meterEmpty, 1);
      m.fillRect(x + 1, HUD.y - meter.h / 2, segW - 2, meter.h);
    }
    m.lineStyle(3, COLOURS.ink, 1);
    m.strokeRect(meter.x, HUD.y - meter.h / 2, meter.w, meter.h);
  }

  /** Per-frame motion: the meter pulses while in danger. */
  render(time: number) {
    this.meter.setAlpha(this.danger ? 0.55 + 0.45 * Math.abs(Math.sin(time / 140)) : 1);
  }
}
