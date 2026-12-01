// The one kit every screen draws with (SB-T08 Done when 2): buttons, round icon buttons, panels, text, the coin,
// the dim behind an overlay. Sizes, colours and the font live here only, so SB-T15 restyles every screen in one
// place. Placeholder look in the Woodblock Stickers manner: ink outline, a white cut edge, a hard drop shadow.
// Every live button is registered by id, so the headless check (tools/play_check.mjs) can find and tap it.
import * as Phaser from 'phaser';
import { addLook, COIN, coinScale } from '../view/art';
import { Sketch } from '../view/sketch';
import { COLOURS, DESIGN_H, DESIGN_W } from '../view/layout';

/** The game's font (SB-T08-Q1): Lilita One, loaded by src/style.css; system-ui until it has loaded. */
export const FONT_FAMILY = "'Lilita One', system-ui, sans-serif";

export const TEXT_SIZE = { logo: 56, title: 44, button: 34, body: 26, small: 19, tiny: 15 } as const;

/** Button fills by role. */
export const BUTTON_FILL = {
  /** The main way on: Next, Retry, Level N. */
  go: COLOURS.tick,
  /** Everything else. */
  main: COLOURS.beltFrame,
  /** The rewarded-ad offers: x2, Continue. */
  ad: 0xd98a1f,
  /** Reset and other actions that clear things. */
  danger: COLOURS.warn,
  /** Greyed: used or not affordable. */
  off: 0x8a8f9c,
} as const;
export type ButtonRole = keyof typeof BUTTON_FILL;

export type IconKind = 'pause' | 'home' | 'shop' | 'collection' | 'settings' | 'close' | 'restart' | 'play' | 'ad' | 'coin';

const SHADOW = 5;
const CUT = 4;
const INK_W = 4;

/** Something the headless check can tap: a kit button, or a card that closes on a tap. */
export interface Tappable {
  readonly scene: Phaser.Scene;
  readonly isEnabled: boolean;
  /** Centre in design pixels. */
  point(): { x: number; y: number };
}

/** Live tappables by id, for the headless check. */
const registry = new Map<string, Tappable>();
export const liveTaps = (): ReadonlyMap<string, Tappable> => registry;

/** Register a tappable under an id until `owner` is destroyed. */
export function registerTap(id: string, t: Tappable, owner: Phaser.GameObjects.GameObject) {
  registry.set(id, t);
  owner.once('destroy', () => registry.get(id) === t && registry.delete(id));
}

/** Text in the kit's font. `resolution` is the texture scale, so text stays sharp at device pixels. */
export function kitText(scene: Phaser.Scene, tex: number, x: number, y: number, text: string, size: number, colour = '#ffffff', stroke = true) {
  return scene.add
    .text(x, y, text, {
      fontFamily: FONT_FAMILY,
      fontSize: `${size}px`,
      color: colour,
      resolution: tex,
      align: 'center',
      ...(stroke && colour === '#ffffff' ? { stroke: '#1b1d2a', strokeThickness: Math.max(3, size / 8) } : {}),
    })
    .setOrigin(0.5);
}

/** A rounded shape in the sticker manner: hard shadow, white cut edge, ink outline, fill. */
export function sticker(g: Phaser.GameObjects.Graphics, x: number, y: number, w: number, h: number, r: number, fill: number, shadow = SHADOW) {
  const left = x - w / 2;
  const top = y - h / 2;
  g.fillStyle(COLOURS.ink, 0.45);
  g.fillRoundedRect(left + shadow, top + shadow, w, h, r);
  g.fillStyle(COLOURS.white, 1);
  g.fillRoundedRect(left - CUT, top - CUT, w + 2 * CUT, h + 2 * CUT, r + CUT);
  g.fillStyle(fill, 1);
  g.fillRoundedRect(left, top, w, h, r);
  g.lineStyle(INK_W, COLOURS.ink, 1);
  g.strokeRoundedRect(left, top, w, h, r);
}

/** A round sticker. */
export function stickerCircle(g: Phaser.GameObjects.Graphics, x: number, y: number, r: number, fill: number) {
  g.fillStyle(COLOURS.ink, 0.45);
  g.fillCircle(x + SHADOW, y + SHADOW, r);
  g.fillStyle(COLOURS.white, 1);
  g.fillCircle(x, y, r + CUT);
  g.fillStyle(fill, 1);
  g.fillCircle(x, y, r);
  g.lineStyle(INK_W, COLOURS.ink, 1);
  g.strokeCircle(x, y, r);
}

/** The coin (SB-T10's sprite) with radius `r` design pixels, centred on (x, y). */
export function coinImage(scene: Phaser.Scene, x: number, y: number, r: number) {
  return addLook(scene, x, y, COIN).setScale(coinScale(r));
}

/**
 * An icon in white with an ink edge, centred on (x, y), about 2s across. The coin in the `coin` and `shop` icons is
 * the sprite, not drawn here: the returned circle says where it goes (the button adds it as an image).
 */
export function drawIcon(g: Phaser.GameObjects.Graphics, kind: IconKind, x: number, y: number, s: number): { x: number; y: number; r: number } | null {
  const w = COLOURS.white;
  g.lineStyle(Math.max(2, s * 0.14), COLOURS.ink, 1);
  g.fillStyle(w, 1);
  switch (kind) {
    case 'pause':
      g.fillRect(x - s * 0.55, y - s * 0.65, s * 0.38, s * 1.3);
      g.strokeRect(x - s * 0.55, y - s * 0.65, s * 0.38, s * 1.3);
      g.fillRect(x + s * 0.17, y - s * 0.65, s * 0.38, s * 1.3);
      g.strokeRect(x + s * 0.17, y - s * 0.65, s * 0.38, s * 1.3);
      break;
    case 'home': {
      const pts = [
        { x, y: y - s * 0.8 },
        { x: x + s * 0.8, y: y - s * 0.05 },
        { x: x + s * 0.55, y: y - s * 0.05 },
        { x: x + s * 0.55, y: y + s * 0.7 },
        { x: x - s * 0.55, y: y + s * 0.7 },
        { x: x - s * 0.55, y: y - s * 0.05 },
        { x: x - s * 0.8, y: y - s * 0.05 },
      ] as unknown as Phaser.Math.Vector2[];
      g.fillPoints(pts, true);
      g.strokePoints(pts, true);
      g.fillStyle(COLOURS.ink, 1);
      g.fillRect(x - s * 0.17, y + s * 0.2, s * 0.34, s * 0.5);
      break;
    }
    case 'shop':
      g.fillRoundedRect(x - s * 0.7, y - s * 0.35, s * 1.4, s * 1.05, s * 0.15);
      g.strokeRoundedRect(x - s * 0.7, y - s * 0.35, s * 1.4, s * 1.05, s * 0.15);
      g.beginPath();
      g.arc(x, y - s * 0.35, s * 0.38, Math.PI, 0);
      g.strokePath();
      return { x, y: y + s * 0.18, r: s * 0.36 };
    case 'collection':
      g.fillCircle(x, y, s * 0.8);
      g.strokeCircle(x, y, s * 0.8);
      g.lineStyle(Math.max(2, s * 0.12), COLOURS.ink, 1);
      g.strokeCircle(x, y, s * 0.48);
      g.fillStyle(COLOURS.star, 1);
      g.fillCircle(x, y, s * 0.26);
      break;
    case 'settings': {
      const teeth = 8;
      for (let i = 0; i < teeth; i++) {
        const a = (i * 2 * Math.PI) / teeth;
        g.fillCircle(x + Math.cos(a) * s * 0.62, y + Math.sin(a) * s * 0.62, s * 0.2);
      }
      g.fillCircle(x, y, s * 0.6);
      g.strokeCircle(x, y, s * 0.6);
      g.fillStyle(COLOURS.ink, 1);
      g.fillCircle(x, y, s * 0.22);
      break;
    }
    case 'close':
      g.lineStyle(Math.max(4, s * 0.38), COLOURS.ink, 1);
      g.lineBetween(x - s * 0.5, y - s * 0.5, x + s * 0.5, y + s * 0.5);
      g.lineBetween(x + s * 0.5, y - s * 0.5, x - s * 0.5, y + s * 0.5);
      g.lineStyle(Math.max(2, s * 0.2), w, 1);
      g.lineBetween(x - s * 0.5, y - s * 0.5, x + s * 0.5, y + s * 0.5);
      g.lineBetween(x + s * 0.5, y - s * 0.5, x - s * 0.5, y + s * 0.5);
      break;
    case 'restart':
      g.lineStyle(Math.max(4, s * 0.34), COLOURS.ink, 1);
      g.beginPath();
      g.arc(x, y, s * 0.55, -0.3 * Math.PI, 1.3 * Math.PI);
      g.strokePath();
      g.lineStyle(Math.max(2, s * 0.18), w, 1);
      g.beginPath();
      g.arc(x, y, s * 0.55, -0.3 * Math.PI, 1.3 * Math.PI);
      g.strokePath();
      g.fillStyle(w, 1);
      g.fillTriangle(x + s * 0.2, y - s * 0.75, x + s * 0.7, y - s * 0.5, x + s * 0.25, y - s * 0.2);
      break;
    case 'play':
      g.fillTriangle(x - s * 0.45, y - s * 0.6, x - s * 0.45, y + s * 0.6, x + s * 0.6, y);
      g.strokeTriangle(x - s * 0.45, y - s * 0.6, x - s * 0.45, y + s * 0.6, x + s * 0.6, y);
      break;
    case 'ad':
      // The rewarded-ad mark: a small screen with a play triangle.
      g.fillRoundedRect(x - s * 0.75, y - s * 0.55, s * 1.5, s * 1.1, s * 0.2);
      g.strokeRoundedRect(x - s * 0.75, y - s * 0.55, s * 1.5, s * 1.1, s * 0.2);
      g.fillStyle(COLOURS.ink, 1);
      g.fillTriangle(x - s * 0.22, y - s * 0.3, x - s * 0.22, y + s * 0.3, x + s * 0.32, y);
      break;
    case 'coin':
      return { x, y, r: s * 0.8 };
  }
  return null;
}

export interface ButtonOpts {
  /** Unique while live; the headless check taps by id. */
  id: string;
  x: number;
  y: number;
  w: number;
  h: number;
  label?: string;
  icon?: IconKind;
  role?: ButtonRole;
  textSize?: number;
  /** A round icon button (w is the diameter). */
  round?: boolean;
  /** A small red tag on the top-right corner, e.g. HARD. */
  tag?: string;
  depth?: number;
  onTap: () => void;
}

/** A button: a sticker with a label and/or an icon; pressed look on touch, fires on release inside it. */
export class KitButton implements Tappable {
  readonly root: Phaser.GameObjects.Container;
  /** The sticker, icon and tag, baked (src/view/sketch.ts); redrawn only when the button changes. */
  private face: Sketch;
  private text: Phaser.GameObjects.Text | null = null;
  private dot: Sketch;
  /** The coin sprite of a `coin` or `shop` icon. */
  private coin: Phaser.GameObjects.Image | null = null;
  private hit: Phaser.GameObjects.Zone;
  private enabled = true;
  private role: ButtonRole;

  constructor(
    readonly scene: Phaser.Scene,
    private tex: number,
    readonly opts: ButtonOpts,
  ) {
    const { x, y, w, h } = opts;
    this.role = opts.role ?? 'main';
    // Room round the sticker for its cut edge and shadow, the corner dot and the tag above the top-right corner.
    const box = { x: -w / 2 - 14, y: -h / 2 - 24, w: w + 38, h: h + 44 };
    this.face = new Sketch(scene, box, tex);
    this.dot = new Sketch(scene, box, tex);
    const parts: Phaser.GameObjects.GameObject[] = [this.face.image];
    if (opts.label !== undefined) {
      const iconShift = opts.icon && !opts.round ? h * 0.32 : 0;
      this.text = kitText(scene, tex, iconShift, 0, opts.label, opts.textSize ?? TEXT_SIZE.button);
      parts.push(this.text);
    }
    parts.push(this.dot.image);
    this.hit = scene.add.zone(0, 0, w + 8, h + 8).setInteractive({ useHandCursor: true });
    parts.push(this.hit);
    this.root = scene.add.container(x, y, parts).setDepth(opts.depth ?? 0);
    this.draw();
    this.hit.on('pointerdown', () => this.enabled && this.root.setScale(0.94));
    this.hit.on('pointerout', () => this.root.setScale(1));
    this.hit.on('pointerup', () => {
      this.root.setScale(1);
      if (this.enabled) opts.onTap();
    });
    registerTap(opts.id, this, this.root);
  }

  point() {
    return worldXY(this.root);
  }

  private draw() {
    const { w, h, round, icon, label, tag } = this.opts;
    const g = this.face.g;
    g.clear();
    const fill = this.enabled ? BUTTON_FILL[this.role] : BUTTON_FILL.off;
    if (round) stickerCircle(g, 0, 0, w / 2, fill);
    else sticker(g, 0, 0, w, h, Math.min(22, h * 0.3), fill);
    if (icon) {
      const s = round ? w * 0.3 : h * 0.26;
      const ix = round || label === undefined ? 0 : -w / 2 + h * 0.5;
      const coin = drawIcon(g, icon, ix, 0, s);
      if (coin) {
        if (!this.coin) {
          this.coin = coinImage(this.scene, 0, 0, coin.r);
          this.root.addAt(this.coin, 1);
        }
        this.coin.setPosition(coin.x, coin.y).setAlpha(this.enabled ? 1 : 0.6);
      }
    }
    if (this.text && icon && !round) this.text.setX(h * 0.3);
    if (tag) {
      const tw = tag.length * 11 + 18;
      const tx = w / 2 - tw / 2 + 8;
      const ty = -h / 2 - 4;
      g.fillStyle(COLOURS.white, 1);
      g.fillRoundedRect(tx - tw / 2 - 3, ty - 14, tw + 6, 28, 10);
      g.fillStyle(COLOURS.warn, 1);
      g.fillRoundedRect(tx - tw / 2, ty - 11, tw, 22, 8);
      g.lineStyle(3, COLOURS.ink, 1);
      g.strokeRoundedRect(tx - tw / 2, ty - 11, tw, 22, 8);
      if (!this.tagText) {
        this.tagText = kitText(this.scene, this.tex, tx, ty, tag, TEXT_SIZE.tiny, '#ffffff', false);
        this.root.addAt(this.tagText, 1);
      }
    }
    this.face.commit();
  }
  private tagText: Phaser.GameObjects.Text | null = null;

  setLabel(label: string) {
    this.text?.setText(label);
    return this;
  }

  setEnabled(on: boolean) {
    this.enabled = on;
    this.draw();
    return this;
  }

  get isEnabled() {
    return this.enabled;
  }

  /** A red dot on the corner: something is affordable (SB-T08-Q8). */
  setDot(on: boolean) {
    this.dot.clear();
    if (!on) return this;
    const g = this.dot.g;
    const { w, h, round } = this.opts;
    const dx = round ? w * 0.36 : w / 2 - 6;
    const dy = round ? -w * 0.36 : -h / 2 + 6;
    g.fillStyle(COLOURS.white, 1);
    g.fillCircle(dx, dy, 13);
    g.fillStyle(COLOURS.warn, 1);
    g.fillCircle(dx, dy, 10);
    g.lineStyle(3, COLOURS.ink, 1);
    g.strokeCircle(dx, dy, 10);
    this.dot.commit();
    return this;
  }

  destroy() {
    this.root.destroy();
  }
}

/** Shorthand for `new KitButton`. */
export const kitButton = (scene: Phaser.Scene, tex: number, opts: ButtonOpts) => new KitButton(scene, tex, opts);

/**
 * A full-screen overlay layer: a dim that swallows taps (also outside the design column on wide screens), and a
 * container to put a screen's parts in. Destroying it removes everything.
 */
export class Overlay {
  readonly root: Phaser.GameObjects.Container;
  private parts: Phaser.GameObjects.GameObject[] = [];

  constructor(
    readonly scene: Phaser.Scene,
    depth: number,
    dimAlpha = 0.5,
  ) {
    const dim = scene.add.graphics();
    dim.fillStyle(0x000000, dimAlpha);
    dim.fillRect(-DESIGN_W, -DESIGN_H, DESIGN_W * 3, DESIGN_H * 3);
    const block = scene.add.zone(DESIGN_W / 2, DESIGN_H / 2, DESIGN_W * 3, DESIGN_H * 3).setInteractive();
    this.root = scene.add.container(0, 0, [dim, block]).setDepth(depth);
    this.root.setAlpha(0);
    scene.tweens.add({ targets: this.root, alpha: 1, duration: 160 });
  }

  /** A panel in the sticker manner, baked (src/view/sketch.ts); returns its image. */
  panel(tex: number, x: number, y: number, w: number, h: number, fill: number = COLOURS.wall) {
    const s = new Sketch(this.scene, { x: x - w / 2 - 6, y: y - h / 2 - 6, w: w + 16, h: h + 16 }, tex);
    sticker(s.g, x, y, w, h, 26, fill, 7);
    return this.add(s.commit().image);
  }

  add<T extends Phaser.GameObjects.GameObject>(obj: T): T {
    this.root.add(obj);
    this.parts.push(obj);
    return obj;
  }

  /** Add a kit button to this overlay (it goes with it). */
  button(tex: number, opts: ButtonOpts) {
    const b = new KitButton(this.scene, tex, opts);
    this.add(b.root);
    return b;
  }

  text(tex: number, x: number, y: number, s: string, size: number, colour = '#1b1d2a') {
    return this.add(kitText(this.scene, tex, x, y, s, size, colour));
  }

  destroy() {
    this.root.destroy();
  }
}

/** Design pixels in a scene -> CSS pixels in the page (the headless check taps there). */
export function toPage(scene: Phaser.Scene, dpr: number, x: number, y: number) {
  const cam = scene.cameras.main;
  return { x: ((x - cam.worldView.x) * cam.zoom) / dpr, y: ((y - cam.worldView.y) * cam.zoom) / dpr };
}

/** A container's position in world (design) pixels, through its parents. */
export function worldXY(obj: Phaser.GameObjects.Container) {
  const m = obj.getWorldTransformMatrix();
  return { x: m.tx, y: m.ty };
}
