// The chef in his lane behind the station's front (SB-T06-Q9, SB-T17-Q14), drawn among the plates by his depth, and
// the two-stage kitchen warning (SB-T06-Q15), icons only:
//  - waiting: a plate is ready but the spot in front of the chef is taken; the plate shows in a speech bubble;
//  - overflow: the belt is full; the bubble turns red with a "!", the chef glows and shakes, a countdown ticks
//    (rules section 3; the countdown still starts only on a full belt) on a small wooden placard standing on the
//    station's front edge (SB-T17-Q14), shown only while it runs.
// The bubble, the held plates and the "!" sit at an overlay depth, so the station's front never covers them.
// SB-T16: the chef breathes at rest (tier 3), jumps as the countdown starts (`alarm`), and each new number pops in.
import type * as Phaser from 'phaser';
import type { Sim } from '../core/sim';
import { easeOutQuad, FxClock, hump, progress } from '../fx/clock';
import { MOTION, type Motion } from '../fx/motion';
import { addLook, ART_SCALE, chefFrame, frostFrame, PAIR_BOARD, plateKey, setLook, type ChefMood } from './art';
import { CHEF, COLOURS, depthAt, PAIR } from './layout';
import { bakeTexture } from './sketch';
import { stackOffsetY } from './stackLook';
import { CHEF_W } from './world';

/** The plate in the chef's bubble, against a plate on the belt (SB-T19-Q10: 0.81 in the larger bubble, was 0.62). */
const HELD_SCALE = 0.81;
const GLOW_KEY = 'chefGlow';
const COUNT_KEY = 'chefCount';
/** The painted bubble (SB-T17-Q37), placed by its body's centre; tinted red in the countdown. */
const BUBBLE_KEY = 'kit:bubble:chef';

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

export class ChefView {
  private glow: Phaser.GameObjects.Image;
  private chef: Phaser.GameObjects.Image;
  private bubble: Phaser.GameObjects.Image;
  private plate: Phaser.GameObjects.Image;
  /** The plate under the one in hand, when the chef holds a stack (SB-T07). */
  private plateUnder: Phaser.GameObjects.Image;
  /**
   * Frost on the plate in hand (SB-T14-Q2) and the board under a pair in hand (SB-T19-Q2): art2 frames, made when first
   * shown (level 1 may start before art2 is in, and has neither).
   */
  private frost: Phaser.GameObjects.Image | null = null;
  private board: Phaser.GameObjects.Image | null = null;
  private depth: number;
  private scene: Phaser.Scene;
  private bang: Phaser.GameObjects.Text;
  private count: Phaser.GameObjects.Text;
  private placard: Phaser.GameObjects.Image;
  /** The effects' clock when the countdown started (the jump) and when its number last changed (the pop). */
  private alarmAt = -Infinity;
  private countAt = -Infinity;
  private shownCount = '';

  /** `depth` is the overlay's (the bubble and what is in it); the body's comes from his place on the board. */
  constructor(
    scene: Phaser.Scene,
    tex: number,
    depth: number,
    private motion: Motion = MOTION,
    private clock: FxClock = new FxClock(),
  ) {
    this.scene = scene;
    this.depth = depth;
    const body = depthAt(CHEF_W.y);
    const gw = CHEF.w + 52;
    const gh = CHEF.h + 40;
    bakeTexture(scene, GLOW_KEY, { x: -gw / 2 - 2, y: -gh / 2 - 2, w: gw + 4, h: gh + 4 }, tex, (g) => {
      g.fillStyle(COLOURS.warn, 1);
      g.fillEllipse(0, 0, gw, gh);
    });
    const { w: cw, h: ch } = CHEF.count;
    const countBox = { x: -cw / 2 - 2, y: -ch / 2 - 2, w: cw + 7, h: ch + 12 };
    bakeTexture(scene, COUNT_KEY, countBox, tex, drawPlacard);
    this.glow = scene.add.image(CHEF.x, CHEF.y, GLOW_KEY).setScale(CHEF.s / tex).setDepth(body - 0.0005).setVisible(false);
    this.chef = addLook(scene, CHEF.x, CHEF.y, chefFrame('calm')).setScale(CHEF.s * ART_SCALE).setDepth(body);
    this.bubble = addLook(scene, CHEF.x, CHEF.bubbleY, BUBBLE_KEY).setScale(ART_SCALE).setDepth(depth + 0.2).setVisible(false);
    const held = (z: number) =>
      addLook(scene, CHEF.x, CHEF.bubbleY, plateKey('california'))
        .setScale(HELD_SCALE * ART_SCALE)
        .setDepth(depth + z)
        .setVisible(false);
    this.plateUnder = held(0.29);
    this.plate = held(0.3);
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
    // The board's middle (the drawing's 0, 0) on the number: the baked box reaches further right and down for the shadow and
    // the legs, so its own middle sat the number 2 px right of the board's and 4 px low (seen in SB-T16 round 2).
    this.placard = scene.add.image(CHEF.count.x, CHEF.count.y, COUNT_KEY).setOrigin(-countBox.x / countBox.w, -countBox.y / countBox.h).setScale(1 / tex).setDepth(body + 0.002).setVisible(false);
    this.count = scene.add.text(CHEF.count.x, CHEF.count.y, '', { ...text(26), strokeThickness: 5 }).setOrigin(0.5).setDepth(body + 0.003);
  }

  /** An art2 image in the bubble, made the first time it shows; hidden (if made) when `on` is false. */
  private inBubble(img: Phaser.GameObjects.Image | null, on: boolean, key: string, z: number, x: number, y = CHEF.bubbleY) {
    if (!on) {
      img?.setVisible(false);
      return img;
    }
    img ??= addLook(this.scene, x, y, key).setScale(HELD_SCALE * ART_SCALE).setDepth(this.depth + z);
    return img.setVisible(true).setPosition(x, y);
  }

  /** The countdown started (SB-T16): the chef jumps once. */
  alarm() {
    this.alarmAt = this.clock.now;
  }

  private showBubble(x: number, warn: boolean) {
    this.bubble.setTint(warn ? COLOURS.warn : COLOURS.white).setVisible(true).setX(x);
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
    const now = this.clock.now;
    const { idle, warning } = this.motion;
    // Breathing (SB-T16-Q10): a few percent taller and a little narrower, slow; the customers breathe out of step.
    const b = idle.breathe * Math.sin((2 * Math.PI * now) / idle.breatheMs + idle.chefPhase);
    const hop = warning.alarmHop * hump(progress(now, this.alarmAt, warning.alarmMs));
    const ks = CHEF.s * ART_SCALE;
    setLook(this.chef, chefFrame(mood))
      .setPosition(CHEF.x + dx, CHEF.y - hop)
      .setScale(ks * (1 - b * 0.5), ks * (1 + b));
    if (!waiting) {
      this.bubble.setVisible(false);
      this.plate.setVisible(false);
      this.plateUnder.setVisible(false);
      this.frost?.setVisible(false);
      this.board?.setVisible(false);
      this.bang.setVisible(false);
      this.count.setText('');
      this.shownCount = '';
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
    // A linked pair (SB-T14-Q1): the two plates side by side in the bubble, on their board as on the belt (SB-T19-Q2).
    this.board = this.inBubble(this.board, !!top.pair, PAIR_BOARD, 0.28, CHEF.x + dx);
    if (top.pair) {
      const s = HELD_SCALE * PAIR.scale;
      const off = PAIR.dx * HELD_SCALE;
      this.plate.setScale(s * ART_SCALE).setX(CHEF.x + dx - off);
      setLook(this.plateUnder, plateKey(top.pair.dish)).setVisible(true).setScale(s * ART_SCALE).setPosition(CHEF.x + dx + off, CHEF.bubbleY).setDepth(this.plate.depth);
    } else if (stack.length > 1) show(this.plateUnder, 1);
    else this.plateUnder.setVisible(false);
    // A plate in hand has not lapped yet: always the whole frost; on the top plate, which rises in a stack.
    const topY = CHEF.bubbleY + (top.pair ? 0 : stackOffsetY(Math.min(stack.length, 2), 0) * HELD_SCALE);
    this.frost = this.inBubble(this.frost, !!top.frost, frostFrame(2), 0.31, CHEF.x + dx, topY);
    this.bang.setVisible(overflow).setPosition(CHEF.x + dx + CHEF.bubbleW / 2, CHEF.bubbleY - CHEF.bubbleH / 2);
    if (overflow) {
      const pulse = 0.35 + 0.3 * Math.abs(Math.sin(time / 120));
      // The glow stays round him as he shakes and jumps (SB-T16 fresh read: it stayed put while he jumped).
      this.glow.setVisible(true).setAlpha(pulse).setPosition(CHEF.x + dx, CHEF.y - hop);
      const n = String(Math.ceil(k.warning! / sim.tuning.ticksPerSecond));
      if (n !== this.shownCount) {
        this.shownCount = n;
        this.count.setText(n);
        this.countAt = now;
      }
      // Each new number pops in from larger (SB-T16 Done when 4: the countdown ticks visibly).
      const pop = 1 + (warning.countPop - 1) * (1 - easeOutQuad(progress(now, this.countAt, warning.countMs)));
      this.count.setScale(pop);
      this.placard.setVisible(true);
    } else {
      this.count.setText('');
      this.shownCount = '';
      this.placard.setVisible(false);
    }
  }
}
