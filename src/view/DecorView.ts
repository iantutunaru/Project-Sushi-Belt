// The restaurant behind the customers (SB-T15): the backdrop strip from the top bar to the counter, with its doorway,
// and the decor placed in the five slots (SB-T08-Q3), in every level and on Home. On Home an empty slot shows a faint
// outline and every slot can be tapped (it opens that slot's sheet); one slot can pulse for the first purchase
// (SB-T08-Q8).
import type * as Phaser from 'phaser';
import { DECOR_SLOTS, type DecorSlot } from '../meta/economy';
import { addLook, ART_SCALE, BACKDROP, decorFrame, setLook } from './art';
import { drawEmptySlot } from './decorLook';
import { DECOR_SPOTS, HUD } from './layout';

export class DecorView {
  /** Empty slots' outlines (Home only). */
  private g: Phaser.GameObjects.Graphics;
  /** One image per slot; the curtain hangs over the doorway, on its own layer above the door customer. */
  private items = new Map<DecorSlot, Phaser.GameObjects.Image>();
  private pulseSlot: DecorSlot | null = null;
  private placed: Record<DecorSlot, string | null>;

  constructor(
    private scene: Phaser.Scene,
    private depth: number,
    private frontDepth: number,
    placed: Record<DecorSlot, string | null>,
    private home: { onSlot: (slot: DecorSlot) => void } | null = null,
  ) {
    this.placed = { ...placed };
    addLook(scene, 0, HUD.h, BACKDROP).setScale(ART_SCALE).setDepth(depth - 0.5);
    this.g = scene.add.graphics().setDepth(depth);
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
    for (const slot of DECOR_SLOTS) {
      const id = this.placed[slot];
      const b = DECOR_SPOTS[slot];
      let img = this.items.get(slot);
      if (id) {
        // Each decor frame is cut to fit its slot's box (tools/build_sprites.py DECOR), centred on it.
        if (!img) {
          img = addLook(this.scene, b.x, b.y, decorFrame(id))
            .setScale(ART_SCALE)
            .setDepth(slot === 'curtain' ? this.frontDepth : this.depth);
          this.items.set(slot, img);
        } else setLook(img, decorFrame(id));
        img.setVisible(true);
      } else {
        img?.setVisible(false);
        if (this.home) drawEmptySlot(this.g, b, slot === this.pulseSlot ? pulse : 0);
      }
    }
  }

  render(time: number) {
    if (this.pulseSlot) this.draw(0.5 + 0.5 * Math.sin(time / 160));
  }
}
