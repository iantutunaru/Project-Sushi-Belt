// The decor placed in the five slots (SB-T08-Q3), behind the customers in every level and on Home. On Home an empty
// slot shows a faint outline and every slot can be tapped (it opens that slot's sheet); one slot can pulse for the
// first purchase (SB-T08-Q8).
import type * as Phaser from 'phaser';
import { DECOR_SLOTS, type DecorSlot } from '../meta/economy';
import { drawDecor, drawEmptySlot } from './decorLook';
import { DECOR_SPOTS } from './layout';

export class DecorView {
  private g: Phaser.GameObjects.Graphics;
  /** The curtain hangs over the door frame, so it is drawn on its own layer above it. */
  private front: Phaser.GameObjects.Graphics;
  private pulseSlot: DecorSlot | null = null;
  private placed: Record<DecorSlot, string | null>;

  constructor(
    scene: Phaser.Scene,
    depth: number,
    frontDepth: number,
    placed: Record<DecorSlot, string | null>,
    private home: { onSlot: (slot: DecorSlot) => void } | null = null,
  ) {
    this.placed = { ...placed };
    this.g = scene.add.graphics().setDepth(depth);
    this.front = scene.add.graphics().setDepth(frontDepth);
    if (home)
      for (const slot of DECOR_SLOTS) {
        const b = DECOR_SPOTS[slot];
        scene.add
          .zone(b.x, b.y, Math.max(b.w, 56), Math.max(b.h, 56))
          .setDepth(frontDepth + 0.01)
          .setInteractive({ useHandCursor: true })
          .on('pointerup', () => home.onSlot(slot));
      }
    this.draw(0);
  }

  set(placed: Record<DecorSlot, string | null>) {
    this.placed = { ...placed };
    this.draw(0);
  }

  /** Pulse one slot (the first purchase), or none. */
  pulse(slot: DecorSlot | null) {
    this.pulseSlot = slot;
    if (!slot) this.draw(0);
  }

  private draw(pulse: number) {
    this.g.clear();
    this.front.clear();
    for (const slot of DECOR_SLOTS) {
      const id = this.placed[slot];
      const g = slot === 'curtain' ? this.front : this.g;
      const b = DECOR_SPOTS[slot];
      if (id) drawDecor(g, id, b);
      else if (this.home) drawEmptySlot(g, b, slot === this.pulseSlot ? pulse : 0);
    }
  }

  render(time: number) {
    if (this.pulseSlot) this.draw(0.5 + 0.5 * Math.sin(time / 160));
  }
}
