// A code-drawn shape baked into a texture (SB-T15, the phone's heat): Phaser 4 rebuilds every Graphics object's
// triangles on every frame, even when nothing changed, and on the board that was over 90% of the frame's work
// (`tools/frame_profile.mjs`). A Sketch is drawn like a Graphics (`g`, in design pixels), then `commit()` renders it
// once into its own texture at `tex` times design size, shown by an Image at design size; it costs nothing more until
// the next commit. Use it for any code-drawn part that does not change every frame; a part that moves every frame is
// an Image of a baked texture, moved (the belt's slats, the hint's rings).
import type * as Phaser from 'phaser';

export interface Box {
  x: number;
  y: number;
  w: number;
  h: number;
}

let serial = 0;

export class Sketch {
  /** Draw here, in design pixels; then `commit()`. */
  readonly g: Phaser.GameObjects.Graphics;
  /** Shows the baked texture; place, hide, fade or tween it like any image. */
  readonly image: Phaser.GameObjects.Image;
  private dt: Phaser.Textures.DynamicTexture;
  private key: string;

  /** `box` is the design-pixel area the drawing may cover (anything outside it is cut off). */
  constructor(
    private scene: Phaser.Scene,
    readonly box: Box,
    private tex: number,
    depth = 0,
  ) {
    this.key = `sketch:${++serial}`;
    this.dt = scene.textures.addDynamicTexture(this.key, Math.ceil(box.w * tex), Math.ceil(box.h * tex))!;
    this.g = scene.make.graphics({}, false);
    this.image = scene.add.image(box.x, box.y, this.key).setOrigin(0).setScale(1 / tex).setDepth(depth);
    // The texture and the drawing go with the image (a scene's shutdown, a container destroyed with it).
    this.image.once('destroy', () => this.release());
  }

  /** Render what `g` holds into the texture, replacing what was there; `g` keeps its commands for the next change. */
  commit() {
    this.g.setScale(this.tex).setPosition(-this.box.x * this.tex, -this.box.y * this.tex);
    this.dt.clear();
    this.dt.draw(this.g);
    this.dt.render();
    return this;
  }

  /** Empty the drawing (`g.clear()`) and the texture. */
  clear() {
    this.g.clear();
    this.dt.clear();
    this.dt.render();
    return this;
  }

  setDepth(d: number) {
    this.image.setDepth(d);
    return this;
  }

  setVisible(v: boolean) {
    this.image.setVisible(v);
    return this;
  }

  destroy() {
    this.image.destroy();
  }

  private release() {
    this.g.destroy();
    if (this.scene.textures.exists(this.key)) this.scene.textures.remove(this.key);
  }
}

/**
 * True when `key` already holds a texture of `w` x `h` pixels: a baked key's drawing depends only on its size, so it
 * is kept, not baked again. A level restart then bakes nothing it baked before, and scenes running side by side (the
 * motion options page, SB-T16) never remove a texture another scene still shows. A key at another size (another
 * level's meter, another device ratio) is removed and baked again.
 */
export function keepBaked(scene: Phaser.Scene, key: string, w: number, h: number) {
  if (!scene.textures.exists(key)) return false;
  const src = scene.textures.get(key).source[0];
  // A dynamic texture stores an odd size rounded up to even (Phaser's `forceEven`), so 120 x 9 is kept as 120 x 10.
  // Compared with the exact size only, a key at an odd size never matched: each stage of the options page removed the
  // texture the stages before it showed, and they drew nothing at a 3x screen (SB-T16 round 1's check).
  const fits = (have: number, want: number) => have === want || have === want + (want % 2);
  if (src && fits(src.width, w) && fits(src.height, h)) return true;
  scene.textures.remove(key);
  return false;
}

/** Bake a shape drawn by `draw` (design pixels, in `box`) into a plain texture under `key`, once; for images moved
 * every frame. Show it with `.setScale(1 / tex)` and an origin inside the box. */
export function bakeTexture(scene: Phaser.Scene, key: string, box: Box, tex: number, draw: (g: Phaser.GameObjects.Graphics) => void) {
  if (keepBaked(scene, key, Math.ceil(box.w * tex), Math.ceil(box.h * tex))) return;
  const g = scene.make.graphics({}, false);
  draw(g);
  g.setScale(tex).setPosition(-box.x * tex, -box.y * tex);
  const dt = scene.textures.addDynamicTexture(key, Math.ceil(box.w * tex), Math.ceil(box.h * tex))!;
  dt.draw(g);
  dt.render();
  g.destroy();
}
