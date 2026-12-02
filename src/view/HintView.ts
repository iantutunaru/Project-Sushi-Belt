// The tap hint (rules section 5, SB-T06-Q14): a pulsing ring under every plate a seated customer wants, and after
// 2 s with no tap a hand that taps one of them. Rings sit just under their plate by depth and scale with it (SB-T17-Q8). Its own module: it reads the Sim and draws; nothing calls into it
// but LevelScene. `onShown` is for analytics (`hint_shown`, SB-T11).
import type * as Phaser from 'phaser';
import type { Sim } from '../core/sim';
import { BeltView } from './BeltView';
import { hintActive, wantedSlots } from './hint';
import { addLook, ART_SCALE, PAW } from './art';
import { COLOURS, depthAt, PLATE_R } from './layout';
import { bakeTexture } from './sketch';

/** Seconds without a tap before the hand shows (rules section 5). */
const HAND_AFTER_MS = 2000;
/** The ring's largest radius (it pulses between PLATE_R + 8 and this); baked once at this size and scaled down. */
const RING_R = PLATE_R + 16;
const DISC_KEY = 'hintDisc';
const RING_KEY = 'hintRing';

export class HintView {
  /** A disc and its outline per wanted plate, made as needed. */
  private rings: { disc: Phaser.GameObjects.Image; ring: Phaser.GameObjects.Image }[] = [];
  private hand: Phaser.GameObjects.Image;
  private lastTap = 0;
  private handShown = false;
  private shownListeners: (() => void)[] = [];

  constructor(
    private scene: Phaser.Scene,
    private tex: number,
    handDepth: number,
  ) {
    const box = { x: -RING_R - 3, y: -RING_R - 3, w: 2 * RING_R + 6, h: 2 * RING_R + 6 };
    bakeTexture(scene, DISC_KEY, box, tex, (g) => {
      g.fillStyle(COLOURS.hint, 1);
      g.fillCircle(0, 0, RING_R);
    });
    bakeTexture(scene, RING_KEY, box, tex, (g) => {
      g.lineStyle(3, COLOURS.ink, 1);
      g.strokeCircle(0, 0, RING_R);
    });
    // The paw's pivot is its fingertip (tools/build_sprites.py).
    this.hand = addLook(scene, 0, 0, PAW).setScale(ART_SCALE).setDepth(handDepth).setVisible(false);
    this.lastTap = scene.time.now;
  }

  onShown(fn: () => void) {
    this.shownListeners.push(fn);
  }

  /** Call on every tap the player makes (accepted or refused): the 2 s wait starts again. */
  tapped() {
    this.lastTap = this.scene.time.now;
    this.handShown = false;
  }

  private addRing() {
    const r = {
      disc: this.scene.add.image(0, 0, DISC_KEY),
      ring: this.scene.add.image(0, 0, RING_KEY).setAlpha(0.6),
    };
    this.rings.push(r);
    return r;
  }

  render(sim: Sim, time: number) {
    const active = hintActive(sim);
    const slots = active ? wantedSlots(sim) : [];
    this.rings.forEach((r, i) => {
      r.disc.setVisible(i < slots.length);
      r.ring.setVisible(i < slots.length);
    });
    if (!slots.length) {
      this.hand.setVisible(false);
      return;
    }
    const pulse = 0.5 + 0.5 * Math.sin(time / 160);
    const k = (PLATE_R + 8 + 8 * pulse) / RING_R / this.tex;
    slots.forEach((s, i) => {
      const p = BeltView.slotPoint(sim, s);
      const r = this.rings[i] ?? this.addRing();
      const d = depthAt(p.depth) - 0.003;
      r.disc.setPosition(p.x, p.y).setScale(k * p.s).setAlpha(0.45 + 0.45 * pulse).setDepth(d);
      r.ring.setPosition(p.x, p.y).setScale(k * p.s).setDepth(d + 0.0001);
    });

    const idle = time - this.lastTap >= HAND_AFTER_MS;
    this.hand.setVisible(idle);
    if (!idle) return;
    if (!this.handShown) {
      this.handShown = true;
      for (const fn of this.shownListeners) fn();
    }
    // The hand follows the first wanted plate and presses on it once a second.
    const p = BeltView.slotPoint(sim, slots[0]);
    const press = Math.max(0, Math.sin(time / 160)) * 10;
    this.hand.setPosition(p.x + 4 * p.s, p.y + (6 + press) * p.s);
  }
}
