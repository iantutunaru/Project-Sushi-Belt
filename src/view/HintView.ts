// The tap hint (rules section 5, SB-T06-Q14): a pulsing ring under every plate a seated customer wants, and after
// 2 s with no tap a hand that taps one of them. Its own module: it reads the Sim and draws; nothing calls into it
// but LevelScene. `onShown` is for analytics (`hint_shown`, SB-T11).
import type * as Phaser from 'phaser';
import type { Sim } from '../core/sim';
import { BeltView } from './BeltView';
import { hintActive, wantedSlots } from './hint';
import { addLook, ART_SCALE, PAW } from './art';
import { COLOURS, PLATE_R } from './layout';

/** Seconds without a tap before the hand shows (rules section 5). */
const HAND_AFTER_MS = 2000;

export class HintView {
  private rings: Phaser.GameObjects.Graphics;
  private hand: Phaser.GameObjects.Image;
  private lastTap = 0;
  private handShown = false;
  private shownListeners: (() => void)[] = [];

  constructor(
    private scene: Phaser.Scene,
    ringDepth: number,
    handDepth: number,
  ) {
    this.rings = scene.add.graphics().setDepth(ringDepth);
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

  render(sim: Sim, time: number) {
    this.rings.clear();
    const active = hintActive(sim);
    const slots = active ? wantedSlots(sim) : [];
    if (!slots.length) {
      this.hand.setVisible(false);
      return;
    }
    const pulse = 0.5 + 0.5 * Math.sin(time / 160);
    for (const s of slots) {
      const p = BeltView.slotPoint(sim, s);
      this.rings.fillStyle(COLOURS.hint, 0.45 + 0.45 * pulse);
      this.rings.fillCircle(p.x, p.y, PLATE_R + 8 + 8 * pulse);
      this.rings.lineStyle(3, COLOURS.ink, 0.6);
      this.rings.strokeCircle(p.x, p.y, PLATE_R + 8 + 8 * pulse);
    }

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
    this.hand.setPosition(p.x + 4, p.y + 6 + press);
  }
}
