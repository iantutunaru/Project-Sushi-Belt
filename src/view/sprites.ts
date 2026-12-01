// Images kept in step with a changing set of things (plates on the belt, in the tray, in flight): each frame,
// begin(), get() every thing still there, end(); images of things gone are destroyed.
import type * as Phaser from 'phaser';

export class KeyedSprites {
  readonly live = new Map<number, Phaser.GameObjects.Image>();
  private seen = new Set<number>();

  constructor(
    private scene: Phaser.Scene,
    private depth: number,
  ) {}

  begin() {
    this.seen.clear();
  }

  get(key: number, texture: string, origin = 0.5): Phaser.GameObjects.Image {
    let img = this.live.get(key);
    if (!img) {
      img = this.scene.add.image(0, 0, texture).setDepth(this.depth).setOrigin(origin);
      this.live.set(key, img);
    } else if (img.texture.key !== texture) {
      img.setTexture(texture);
    }
    this.seen.add(key);
    return img;
  }

  /** Hand an image over to the caller (for a last animation); it is no longer kept in step. */
  detach(key: number): Phaser.GameObjects.Image | null {
    const img = this.live.get(key) ?? null;
    this.live.delete(key);
    return img;
  }

  /** Destroy every image now (after a spill that Continue undoes). */
  clear() {
    for (const img of this.live.values()) {
      img.scene?.tweens.killTweensOf(img);
      img.destroy();
    }
    this.live.clear();
  }

  end() {
    for (const [k, img] of this.live) {
      if (!this.seen.has(k)) {
        img.destroy();
        this.live.delete(k);
      }
    }
  }
}
