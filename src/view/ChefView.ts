// The chef inside the belt loop (SB-T06-Q9) and the two-stage kitchen warning (SB-T06-Q15), icons only:
//  - waiting: a plate is ready but the spot in front of the chef is taken; the plate shows in a speech bubble;
//  - overflow: the belt is full; the bubble turns red with a "!", the chef glows and shakes, a countdown ticks
//    (rules section 3; the countdown still starts only on a full belt).
import type * as Phaser from 'phaser';
import type { Sim } from '../core/sim';
import { addLook, ART_SCALE, chefFrame, plateKey, setLook, type ChefMood } from './art';
import { CHEF, COLOURS, PAIR } from './layout';
import { stackOffsetY } from './stackLook';
import { frostKey } from './textures';

/** The plate in the chef's bubble, against a plate on the belt. */
const HELD_SCALE = 0.62;

export class ChefView {
  private glow: Phaser.GameObjects.Graphics;
  private chef: Phaser.GameObjects.Image;
  private bubble: Phaser.GameObjects.Graphics;
  private plate: Phaser.GameObjects.Image;
  /** The plate under the one in hand, when the chef holds a stack (SB-T07). */
  private plateUnder: Phaser.GameObjects.Image;
  /** Frost on the plate in hand (SB-T14-Q2). */
  private frost: Phaser.GameObjects.Image;
  private bang: Phaser.GameObjects.Text;
  private count: Phaser.GameObjects.Text;

  constructor(
    scene: Phaser.Scene,
    tex: number,
    depth: number,
  ) {
    this.glow = scene.add.graphics().setDepth(depth);
    this.chef = addLook(scene, CHEF.x, CHEF.y, chefFrame('calm')).setScale(ART_SCALE).setDepth(depth + 0.1);
    this.bubble = scene.add.graphics().setDepth(depth + 0.2);
    const held = (z: number) =>
      addLook(scene, CHEF.x, CHEF.bubbleY, plateKey('california'))
        .setScale(HELD_SCALE * ART_SCALE)
        .setDepth(depth + z)
        .setVisible(false);
    this.plateUnder = held(0.29);
    this.plate = held(0.3);
    this.frost = scene.add.image(CHEF.x, CHEF.bubbleY, frostKey(2)).setScale(HELD_SCALE / tex).setDepth(depth + 0.31).setVisible(false);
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

    // Moods (SB-T10-Q5): alarmed while the countdown runs, happy on a win, else calm.
    const mood: ChefMood = sim.phase === 'won' ? 'happy' : overflow ? 'alarmed' : 'calm';
    this.glow.clear();
    setLook(this.chef, chefFrame(mood)).setPosition(CHEF.x + dx, CHEF.y);
    if (!waiting) {
      this.bubble.clear();
      this.plate.setVisible(false);
      this.plateUnder.setVisible(false);
      this.frost.setVisible(false);
      this.bang.setVisible(false);
      this.count.setText('');
      return;
    }
    this.drawBubble(CHEF.x + dx, overflow ? COLOURS.warn : COLOURS.white);
    // The bubble shows the top plate and the one under it (a stack of three shows its top two).
    const stack = k.readyStack!;
    const show = (img: Phaser.GameObjects.Image, depthInStack: number) => {
      const pl = stack[stack.length - 1 - depthInStack];
      setLook(img, plateKey(pl.dish))
        .setVisible(true)
        .setPosition(CHEF.x + dx, CHEF.bubbleY + stackOffsetY(Math.min(stack.length, 2), depthInStack) * HELD_SCALE)
        .setScale(HELD_SCALE * ART_SCALE)
        .setDepth(this.plate.depth + (depthInStack === 0 ? 0 : -0.01));
    };
    show(this.plate, 0);
    const top = stack[stack.length - 1];
    if (top.pair) {
      // A linked pair (SB-T14-Q1): the two plates side by side in the bubble.
      const s = HELD_SCALE * PAIR.scale;
      const off = PAIR.dx * HELD_SCALE;
      this.plate.setScale(s * ART_SCALE).setX(CHEF.x + dx - off);
      setLook(this.plateUnder, plateKey(top.pair.dish)).setVisible(true).setScale(s * ART_SCALE).setPosition(CHEF.x + dx + off, CHEF.bubbleY).setDepth(this.plate.depth);
    } else if (stack.length > 1) show(this.plateUnder, 1);
    else this.plateUnder.setVisible(false);
    this.frost.setVisible(!!top.frost).setPosition(CHEF.x + dx, CHEF.bubbleY);
    this.bang.setVisible(overflow).setPosition(CHEF.x + dx + CHEF.bubbleW / 2, CHEF.bubbleY - CHEF.bubbleH / 2);
    if (overflow) {
      const pulse = 0.35 + 0.3 * Math.abs(Math.sin(time / 120));
      this.glow.fillStyle(COLOURS.warn, pulse);
      this.glow.fillEllipse(CHEF.x, CHEF.y, CHEF.w + 52, CHEF.h + 40);
      this.count.setText(String(Math.ceil(k.warning! / sim.tuning.ticksPerSecond)));
    } else {
      this.count.setText('');
    }
  }
}
