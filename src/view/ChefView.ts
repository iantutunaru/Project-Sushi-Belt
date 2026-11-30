// The chef inside the belt loop (SB-T06-Q9), the plate in their hands, and the overflow warning: glow, shake and a
// ticking countdown (rules section 3).
import type * as Phaser from 'phaser';
import type { Sim } from '../core/sim';
import { CHEF, COLOURS, PLATE_R } from './layout';
import { CHEF_KEY, plateKey, shapeOrigin } from './textures';

export class ChefView {
  private glow: Phaser.GameObjects.Graphics;
  private chef: Phaser.GameObjects.Image;
  private hand: Phaser.GameObjects.Image;
  private count: Phaser.GameObjects.Text;

  constructor(
    scene: Phaser.Scene,
    private tex: number,
    depth: number,
  ) {
    this.glow = scene.add.graphics().setDepth(depth);
    this.chef = scene.add
      .image(CHEF.x, CHEF.y, CHEF_KEY)
      .setOrigin(shapeOrigin(CHEF.r))
      .setScale(1 / tex)
      .setDepth(depth + 0.1);
    this.hand = scene.add.image(CHEF.x, CHEF.handY, plateKey('california')).setDepth(depth + 0.2).setVisible(false);
    this.hand.setOrigin(shapeOrigin(PLATE_R));
    this.count = scene.add
      .text(CHEF.x, CHEF.y - CHEF.r - 44, '', {
        fontFamily: 'system-ui, sans-serif',
        fontSize: '56px',
        fontStyle: 'bold',
        color: '#ffffff',
        stroke: '#1b1d2a',
        strokeThickness: 8,
        resolution: tex,
      })
      .setOrigin(0.5)
      .setDepth(depth + 0.3);
  }

  render(sim: Sim, time: number) {
    const k = sim.kitchen;
    const ready = k.ready;
    this.hand.setVisible(!!ready && sim.phase === 'playing');
    if (ready) this.hand.setTexture(plateKey(ready.dish)).setScale(0.8 / this.tex);

    const warning = k.warning !== null && sim.phase === 'playing';
    this.glow.clear();
    if (warning) {
      const pulse = 0.35 + 0.3 * Math.abs(Math.sin(time / 120));
      this.glow.fillStyle(COLOURS.warn, pulse);
      this.glow.fillCircle(CHEF.x, CHEF.y, CHEF.r + 26);
      const secs = Math.ceil(k.warning! / sim.tuning.ticksPerSecond);
      this.count.setText(String(secs));
      const dx = Math.sin(time / 30) * 5;
      this.chef.setPosition(CHEF.x + dx, CHEF.y);
      this.hand.setPosition(CHEF.x + dx, CHEF.handY);
    } else {
      this.count.setText('');
      this.chef.setPosition(CHEF.x, CHEF.y);
      this.hand.setPosition(CHEF.x, CHEF.handY);
    }
  }
}
