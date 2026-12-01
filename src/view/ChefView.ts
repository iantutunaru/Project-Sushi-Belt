// The chef in his lane behind the station's front (SB-T06-Q9, SB-T17-Q14), drawn among the plates by his depth, and
// the two-stage kitchen warning (SB-T06-Q15), icons only:
//  - waiting: a plate is ready but the spot in front of the chef is taken; the plate shows in a speech bubble;
//  - overflow: the belt is full; the bubble turns red with a "!", the chef glows and shakes, a countdown ticks
//    (rules section 3; the countdown still starts only on a full belt) on a small wooden placard standing on the
//    station's front edge (SB-T17-Q14), shown only while it runs.
// The bubble, the held plates and the "!" sit at an overlay depth, so the station's front never covers them.
import type * as Phaser from 'phaser';
import type { Sim } from '../core/sim';
import { addLook, ART_SCALE, chefFrame, plateKey, setLook, type ChefMood } from './art';
import { CHEF, COLOURS, depthAt, PAIR } from './layout';
import { bakeTexture } from './sketch';
import { stackOffsetY } from './stackLook';
import { frostKey } from './textures';
import { CHEF_W } from './world';

/** The plate in the chef's bubble, against a plate on the belt. */
const HELD_SCALE = 0.62;
const GLOW_KEY = 'chefGlow';
const COUNT_KEY = 'chefCount';
const bubbleKey = (warn: boolean) => (warn ? 'chefBubble:warn' : 'chefBubble');
/** The bubble's baked area round the chef's x and the bubble's y: the bubble, its shadow, its tail. */
const BUBBLE_BOX = { x: CHEF.x - CHEF.bubbleW / 2 - 4, y: CHEF.bubbleY - CHEF.bubbleH / 2 - 4, w: CHEF.bubbleW + 12, h: CHEF.bubbleH + 26 };

/** The countdown's placard round (0, 0): a wooden board with an ink edge on two short legs. */
function drawPlacard(g: Phaser.GameObjects.Graphics) {
  const { w, h } = CHEF.count;
  g.fillStyle(COLOURS.ink, 1);
  g.fillRect(-w / 2 + 6, h / 2 - 2, 4, 8);
  g.fillRect(w / 2 - 10, h / 2 - 2, 4, 8);
  g.fillStyle(COLOURS.ink, 0.3);
  g.fillRoundedRect(-w / 2 + 3, -h / 2 + 3, w, h, 6);
  g.fillStyle(COLOURS.counterEdge, 1);
  g.fillRoundedRect(-w / 2, -h / 2, w, h, 6);
  g.fillStyle(COLOURS.counter, 1);
  g.fillRoundedRect(-w / 2 + 3, -h / 2 + 3, w - 6, h - 6, 4);
  g.lineStyle(2.5, COLOURS.ink, 1);
  g.strokeRoundedRect(-w / 2, -h / 2, w, h, 6);
}

/** The chef's speech bubble at `x`, filled `fill` (white, or red in the countdown). */
function drawBubble(g: Phaser.GameObjects.Graphics, x: number, fill: number) {
  const { bubbleY: y, bubbleW: w, bubbleH: h } = CHEF;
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

export class ChefView {
  private glow: Phaser.GameObjects.Image;
  private chef: Phaser.GameObjects.Image;
  private bubble: Phaser.GameObjects.Image;
  private plate: Phaser.GameObjects.Image;
  /** The plate under the one in hand, when the chef holds a stack (SB-T07). */
  private plateUnder: Phaser.GameObjects.Image;
  /** Frost on the plate in hand (SB-T14-Q2). */
  private frost: Phaser.GameObjects.Image;
  private bang: Phaser.GameObjects.Text;
  private count: Phaser.GameObjects.Text;
  private placard: Phaser.GameObjects.Image;

  /** `depth` is the overlay's (the bubble and what is in it); the body's comes from his place on the board. */
  constructor(
    scene: Phaser.Scene,
    tex: number,
    depth: number,
  ) {
    const body = depthAt(CHEF_W.y);
    const gw = CHEF.w + 52;
    const gh = CHEF.h + 40;
    bakeTexture(scene, GLOW_KEY, { x: -gw / 2 - 2, y: -gh / 2 - 2, w: gw + 4, h: gh + 4 }, tex, (g) => {
      g.fillStyle(COLOURS.warn, 1);
      g.fillEllipse(0, 0, gw, gh);
    });
    for (const warn of [false, true]) bakeTexture(scene, bubbleKey(warn), BUBBLE_BOX, tex, (g) => drawBubble(g, CHEF.x, warn ? COLOURS.warn : COLOURS.white));
    const { w: cw, h: ch } = CHEF.count;
    bakeTexture(scene, COUNT_KEY, { x: -cw / 2 - 2, y: -ch / 2 - 2, w: cw + 7, h: ch + 12 }, tex, drawPlacard);
    this.glow = scene.add.image(CHEF.x, CHEF.y, GLOW_KEY).setScale(CHEF.s / tex).setDepth(body - 0.0005).setVisible(false);
    this.chef = addLook(scene, CHEF.x, CHEF.y, chefFrame('calm')).setScale(CHEF.s * ART_SCALE).setDepth(body);
    this.bubble = scene.add.image(0, BUBBLE_BOX.y, bubbleKey(false)).setOrigin(0).setScale(1 / tex).setDepth(depth + 0.2).setVisible(false);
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
    // On the station's front edge, over the front layer (body + 0.001).
    this.placard = scene.add.image(CHEF.count.x, CHEF.count.y, COUNT_KEY).setScale(1 / tex).setDepth(body + 0.002).setVisible(false);
    this.count = scene.add.text(CHEF.count.x, CHEF.count.y, '', { ...text(26), strokeThickness: 5 }).setOrigin(0.5).setDepth(body + 0.003);
  }

  private showBubble(x: number, warn: boolean) {
    this.bubble.setTexture(bubbleKey(warn)).setVisible(true).setX(BUBBLE_BOX.x + x - CHEF.x);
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
    this.glow.setVisible(false);
    setLook(this.chef, chefFrame(mood)).setPosition(CHEF.x + dx, CHEF.y);
    if (!waiting) {
      this.bubble.setVisible(false);
      this.plate.setVisible(false);
      this.plateUnder.setVisible(false);
      this.frost.setVisible(false);
      this.bang.setVisible(false);
      this.count.setText('');
      this.placard.setVisible(false);
      return;
    }
    this.showBubble(CHEF.x + dx, overflow);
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
      this.glow.setVisible(true).setAlpha(pulse);
      this.count.setText(String(Math.ceil(k.warning! / sim.tuning.ticksPerSecond)));
      this.placard.setVisible(true);
    } else {
      this.count.setText('');
      this.placard.setVisible(false);
    }
  }
}
