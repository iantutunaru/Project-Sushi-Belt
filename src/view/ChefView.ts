// The chef inside the belt loop (SB-T06-Q9) and the two-stage kitchen warning (SB-T06-Q15), icons only:
//  - waiting: a plate is ready but the spot in front of the chef is taken; the plate shows in a speech bubble;
//  - overflow: the belt is full; the bubble turns red with a "!", the chef glows and shakes, a countdown ticks
//    (rules section 3; the countdown still starts only on a full belt).
import type * as Phaser from 'phaser';
import type { Sim } from '../core/sim';
import { CHEF, COLOURS, PLATE_R } from './layout';
import { CHEF_KEY, plateKey, shapeOrigin } from './textures';

export class ChefView {
  private glow: Phaser.GameObjects.Graphics;
  private chef: Phaser.GameObjects.Image;
  private bubble: Phaser.GameObjects.Graphics;
  private plate: Phaser.GameObjects.Image;
  private bang: Phaser.GameObjects.Text;
  private count: Phaser.GameObjects.Text;

  constructor(
    scene: Phaser.Scene,
    tex: number,
    depth: number,
  ) {
    this.glow = scene.add.graphics().setDepth(depth);
    this.chef = scene.add
      .image(CHEF.x, CHEF.y, CHEF_KEY)
      .setOrigin(shapeOrigin(CHEF.r))
      .setScale(1 / tex)
      .setDepth(depth + 0.1);
    this.bubble = scene.add.graphics().setDepth(depth + 0.2);
    this.plate = scene.add
      .image(CHEF.x, CHEF.bubbleY, plateKey('california'))
      .setOrigin(shapeOrigin(PLATE_R))
      .setScale(0.62 / tex)
      .setDepth(depth + 0.3)
      .setVisible(false);
    const text = (size: number) => ({
      fontFamily: 'system-ui, sans-serif',
      fontSize: `${size}px`,
      fontStyle: 'bold',
      color: '#ffffff',
      stroke: '#1b1d2a',
      strokeThickness: 8,
      resolution: tex,
    });
    this.bang = scene.add
      .text(CHEF.x + CHEF.bubbleW / 2, CHEF.bubbleY - CHEF.bubbleH / 2, '!', text(40))
      .setOrigin(0.5)
      .setDepth(depth + 0.4);
    this.count = scene.add.text(CHEF.x, CHEF.countY, '', text(56)).setOrigin(0.5).setDepth(depth + 0.4);
  }

  private drawBubble(x: number, fill: number) {
    const g = this.bubble;
    const { bubbleY: y, bubbleW: w, bubbleH: h } = CHEF;
    g.clear();
    g.fillStyle(COLOURS.ink, 0.3);
    g.fillRoundedRect(x - w / 2 + 4, y - h / 2 + 4, w, h, 14);
    g.fillStyle(fill, 1);
    g.fillRoundedRect(x - w / 2, y - h / 2, w, h, 14);
    g.fillTriangle(x - 10, y + h / 2 - 2, x + 10, y + h / 2 - 2, x, y + h / 2 + 14);
    g.lineStyle(3, COLOURS.ink, 1);
    g.strokeRoundedRect(x - w / 2, y - h / 2, w, h, 14);
    g.lineBetween(x - 10, y + h / 2, x, y + h / 2 + 14);
    g.lineBetween(x + 10, y + h / 2, x, y + h / 2 + 14);
  }

  render(sim: Sim, time: number) {
    const k = sim.kitchen;
    const playing = sim.phase === 'playing';
    // A ready plate is placed in the same tick if the spot is free, so a plate still in hand is waiting for a gap.
    const waiting = playing && !!k.ready;
    const overflow = playing && k.warning !== null;
    const dx = overflow ? Math.sin(time / 30) * 5 : 0;

    this.glow.clear();
    this.chef.setPosition(CHEF.x + dx, CHEF.y);
    if (!waiting) {
      this.bubble.clear();
      this.plate.setVisible(false);
      this.bang.setVisible(false);
      this.count.setText('');
      return;
    }
    this.drawBubble(CHEF.x + dx, overflow ? COLOURS.warn : COLOURS.white);
    this.plate.setVisible(true).setTexture(plateKey(k.ready!.dish)).setPosition(CHEF.x + dx, CHEF.bubbleY);
    this.bang.setVisible(overflow).setPosition(CHEF.x + dx + CHEF.bubbleW / 2, CHEF.bubbleY - CHEF.bubbleH / 2);
    if (overflow) {
      const pulse = 0.35 + 0.3 * Math.abs(Math.sin(time / 120));
      this.glow.fillStyle(COLOURS.warn, pulse);
      this.glow.fillCircle(CHEF.x, CHEF.y, CHEF.r + 26);
      this.count.setText(String(Math.ceil(k.warning! / sim.tuning.ticksPerSecond)));
    } else {
      this.count.setText('');
    }
  }
}
