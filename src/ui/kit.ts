// The one kit every screen draws with (SB-T08 Done when 2): buttons, round icon buttons, panels, text, the coin,
// the dim behind an overlay. Sizes, colours and the font live here only. SB-T17: the buttons, round buttons, panels and
// icons are painted frames (KIT); the code-drawn sticker (ink outline, white cut edge, hard shadow) stays for the
// cards, badges and the ad sheet.
// Every live button is registered by id, so the headless check (tools/play_check.mjs) can find and tap it.
import * as Phaser from 'phaser';
import { MOTION } from '../fx/motion';
import { addLook, addSlice, ART_SCALE, COIN, coinScale, setLook, setSliceLook } from '../view/art';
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

/** SB-T17-Q38, Q39: the way on is taller than the rest, so it leads also in greyscale. */
export const BUTTON_H = { go: 72, main: 52 } as const;
/** The label on a 52-high button. */
export const BUTTON_TEXT = { main: 30 } as const;

/**
 * The menus' one rule (SB-T17-Q52): the same margin inside the panel on every side (`pad`, from the panel's edge: about
 * 31 design px inside its brown line), the same gap between rows (`gap`), every row centred; the cells of one list sit
 * `listGap` apart (one group). A round button on a panel's corner sits `corner` in from it, half over the border (Q57).
 */
export const MENU = { pad: 44, gap: 26, listGap: 12, corner: 14 } as const;
/** A button row's height: the button and its lip (KIT.lip). */
export const ROW_H = { go: BUTTON_H.go + 5, main: BUTTON_H.main + 5 } as const;

/** Rows by height, top to bottom, round a centre line: each row's top and the panel's height (MENU's rule). */
export function column(heights: readonly number[], centreY: number, pad: number = MENU.pad, gap: number = MENU.gap) {
  const h = 2 * pad + heights.reduce((a, b) => a + b, 0) + gap * (heights.length - 1);
  const tops: number[] = [];
  let y = centreY - h / 2 + pad;
  for (const rh of heights) {
    tops.push(y);
    y += rh + gap;
  }
  return { tops, h };
}

/** The centre of a round button on a panel's top-right corner (panel by its centre and size). */
export const panelCorner = (x: number, y: number, w: number, h: number) => ({ x: x + w / 2 - MENU.corner, y: y - h / 2 + MENU.corner });

export type IconKind = 'pause' | 'home' | 'shop' | 'collection' | 'settings' | 'close' | 'restart' | 'play' | 'ad' | 'coin';

const SHADOW = 5;
const CUT = 4;
const INK_W = 4;

/** Something the headless check can tap: a kit button, or a card that closes on a tap. */
export interface Tappable {
  readonly scene: Phaser.Scene;
  readonly isEnabled: boolean;
  /** The text on it, if any (SB-T11: the check reads B's Win button before and after x2). */
  readonly label?: string;
  /** Centre in design pixels. */
  point(): { x: number; y: number };
}

/** Called on every kit button's release before its tap (SB-T09: the button sound); set once by main.ts. */
let onButton: () => void = () => undefined;
export const setButtonSound = (fn: () => void) => (onButton = fn);

/** Live tappables by id, for the headless check. */
const registry = new Map<string, Tappable>();
/** Each tappable's owner, so an overlay that starts to drop out can take its own out of the registry (SB-T16). */
const owners = new Map<Tappable, Phaser.GameObjects.GameObject>();
export const liveTaps = (): ReadonlyMap<string, Tappable> => registry;

/** Register a tappable under an id until `owner` is destroyed. */
export function registerTap(id: string, t: Tappable, owner: Phaser.GameObjects.GameObject) {
  registry.set(id, t);
  owners.set(t, owner);
  owner.once('destroy', () => {
    owners.delete(t);
    if (registry.get(id) === t) registry.delete(id);
  });
}

/** True when `obj` is `root` or inside it. */
function within(obj: Phaser.GameObjects.GameObject, root: Phaser.GameObjects.Container): boolean {
  for (let o: Phaser.GameObjects.GameObject | null = obj; o; o = o.parentContainer) if (o === root) return true;
  return false;
}

/** Every tappable inside `root` leaves the registry now (its objects may stay on screen a moment longer). */
function retireTaps(root: Phaser.GameObjects.Container) {
  for (const [id, t] of [...registry]) {
    const owner = owners.get(t);
    if (owner && within(owner, root)) registry.delete(id);
  }
}

/** No part inside `root` takes input any more. */
function stopInput(root: Phaser.GameObjects.Container) {
  for (const o of root.getAll()) {
    if (o instanceof Phaser.GameObjects.Container) stopInput(o);
    else if (o.input) o.disableInteractive();
  }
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

/** The coin (SB-T10's sprite) with radius `r` design pixels, centred on (x, y). */
export function coinImage(scene: Phaser.Scene, x: number, y: number, r: number) {
  return addLook(scene, x, y, COIN).setScale(coinScale(r));
}

/**
 * SB-T17's painted kit (SB-T17-Q36 to Q46; frames by tools/build_sprites.py `kit_frames`): the frames and the sizes the
 * code draws them at, design px. Long buttons and panels are nine-sliced with their painted corners kept.
 */
export const KIT = {
  panel: 'kit:panel',
  /** The top bar, whole: 540 x 80, its top-left at (0, 0) (Q41, T2). */
  bar: 'kit:bar',
  panelCorner: 46,
  button: (role: ButtonRole) => `kit:button:${role}`,
  buttonCorner: 26,
  buttonShadow: 'kit:button:shadow',
  /** The shadow frame's padding round the button's silhouette (its blur). */
  shadowPad: 8,
  /** Round buttons: main, close (danger) and off (SB-T17-Q42). */
  round: (role: ButtonRole) => `kit:round:${role === 'danger' || role === 'off' ? role : 'main'}`,
  roundD: 74,
  roundShadow: 'kit:round:shadow',
  icon: (kind: Exclude<IconKind, 'coin'>) => `icon:${kind}`,
  /** An icon frame's drawn part at its largest. */
  iconSize: 46,
  /** Q38: the lip under the face, the shadow under the lip. Q64: the lip tinted darker and warmer (was 0x8c8c8c, the
   *  face at 0.55 brightness, whose white edge read as a light grey rim on the cream panels). */
  lip: 5,
  lipTint: 0x5a4a40,
  shadowDrop: 3,
  /** Q46: the pressed face sinks onto its lip; the shadow tightens. */
  sink: 4,
  shadowRise: 2,
} as const;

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

type Piece = Phaser.GameObjects.Image | Phaser.GameObjects.NineSlice;

/**
 * A button: the painted frame of its role on its lip and soft shadow (SB-T17-Q38), a label and/or an icon; while
 * pressed the face sinks onto its lip (Q46); fires on release inside it. Disabled shows the off frame.
 */
export class KitButton implements Tappable {
  readonly root: Phaser.GameObjects.Container;
  private shadow: Piece;
  private lip: Piece;
  private face: Piece;
  private icon: Phaser.GameObjects.Image | null = null;
  /** The coin sprite of a `coin` icon. */
  private coin: Phaser.GameObjects.Image | null = null;
  private text: Phaser.GameObjects.Text | null = null;
  private tagText: Phaser.GameObjects.Text | null = null;
  private dot: Sketch;
  private hit: Phaser.GameObjects.Zone;
  private enabled = true;
  private role: ButtonRole;
  /** What sinks while pressed, with its resting y. */
  private sinking: { o: Phaser.GameObjects.Components.Transform; y: number }[] = [];
  private bounceTween: Phaser.Tweens.Tween | null = null;

  constructor(
    readonly scene: Phaser.Scene,
    tex: number,
    readonly opts: ButtonOpts,
  ) {
    const { x, y, w, h, round, icon, label, tag } = opts;
    this.role = opts.role ?? 'main';
    const below = KIT.lip + KIT.shadowDrop;
    if (round) {
      const k = (w / KIT.roundD) * ART_SCALE;
      this.shadow = addLook(scene, 0, below, KIT.roundShadow).setScale(k);
      this.lip = addLook(scene, 0, KIT.lip, KIT.round(this.role)).setScale(k).setTint(KIT.lipTint);
      this.face = addLook(scene, 0, 0, KIT.round(this.role)).setScale(k);
    } else {
      const p = KIT.shadowPad;
      this.shadow = addSlice(scene, 0, below, KIT.buttonShadow, w + 2 * p, h + 2 * p, KIT.buttonCorner + p);
      this.lip = addSlice(scene, 0, KIT.lip, KIT.button(this.role), w, h, KIT.buttonCorner).setTint(KIT.lipTint);
      this.face = addSlice(scene, 0, 0, KIT.button(this.role), w, h, KIT.buttonCorner);
    }
    const parts: Phaser.GameObjects.GameObject[] = [this.shadow, this.lip, this.face];
    const sinks: Phaser.GameObjects.Components.Transform[] = [this.face];
    // The icon: on a round button 0.6 of its diameter; on a long one 0.55 of its height, left of the label.
    const ix = round || label === undefined ? 0 : -w / 2 + h * 0.5;
    if (icon === 'coin') {
      this.coin = coinImage(scene, ix, 0, h * 0.21);
      parts.push(this.coin);
      sinks.push(this.coin);
    } else if (icon) {
      const size = round ? w * 0.6 : h * 0.55;
      this.icon = addLook(scene, ix, 0, KIT.icon(icon)).setScale((size / KIT.iconSize) * ART_SCALE);
      parts.push(this.icon);
      sinks.push(this.icon);
    }
    if (label !== undefined) {
      this.text = kitText(scene, tex, icon && !round ? h * 0.3 : 0, 0, label, opts.textSize ?? TEXT_SIZE.button);
      parts.push(this.text);
      sinks.push(this.text);
    }
    if (tag) {
      // The tag (a badge, SB-T15-Q15: small marks stay in code), baked once.
      const tw = tag.length * 11 + 18;
      const tx = w / 2 - tw / 2 + 8;
      const ty = -h / 2 - 4;
      const s = new Sketch(scene, { x: tx - tw / 2 - 4, y: ty - 15, w: tw + 8, h: 30 }, tex);
      s.g.fillStyle(COLOURS.white, 1);
      s.g.fillRoundedRect(tx - tw / 2 - 3, ty - 14, tw + 6, 28, 10);
      s.g.fillStyle(COLOURS.warn, 1);
      s.g.fillRoundedRect(tx - tw / 2, ty - 11, tw, 22, 8);
      s.g.lineStyle(3, COLOURS.ink, 1);
      s.g.strokeRoundedRect(tx - tw / 2, ty - 11, tw, 22, 8);
      s.commit();
      this.tagText = kitText(scene, tex, tx, ty, tag, TEXT_SIZE.tiny, '#ffffff', false);
      parts.push(s.image, this.tagText);
      sinks.push(s.image, this.tagText);
    }
    this.dot = new Sketch(scene, { x: -w / 2 - 14, y: -h / 2 - 24, w: w + 38, h: h + 44 }, tex);
    parts.push(this.dot.image);
    sinks.push(this.dot.image);
    this.sinking = sinks.map((o) => ({ o, y: o.y }));
    this.hit = scene.add.zone(0, 0, w + 8, h + 8).setInteractive({ useHandCursor: true });
    parts.push(this.hit);
    this.root = scene.add.container(x, y, parts).setDepth(opts.depth ?? 0);
    this.hit.on('pointerdown', () => this.enabled && this.press(true));
    this.hit.on('pointerout', () => this.press(false));
    this.hit.on('pointerup', () => {
      this.press(false);
      if (!this.enabled) return;
      this.bounce();
      onButton();
      opts.onTap();
    });
    this.root.once('destroy', () => this.bounceTween?.stop());
    registerTap(opts.id, this, this.root);
  }

  /** SB-T16 (Done when 4): the button bounces once on release, whatever its tap then does. */
  private bounce() {
    const m = MOTION.ui;
    if (m.buttonBounce <= 0) return;
    this.bounceTween?.stop();
    this.root.setScale(1);
    this.bounceTween = this.scene.tweens.add({ targets: this.root, scale: 1 + m.buttonBounce, duration: m.buttonMs / 2, yoyo: true, ease: 'Quad.easeOut' });
  }

  point() {
    return worldXY(this.root);
  }

  /** Q46: the face, its icon, label and tag sink onto the lip; the shadow tightens under it. */
  private press(on: boolean) {
    for (const { o, y } of this.sinking) o.y = y + (on ? KIT.sink : 0);
    this.shadow.y = KIT.lip + KIT.shadowDrop - (on ? KIT.shadowRise : 0);
  }

  setLabel(label: string) {
    this.text?.setText(label);
    return this;
  }

  get label(): string | undefined {
    return this.text?.text;
  }

  setEnabled(on: boolean) {
    this.enabled = on;
    const role = on ? this.role : 'off';
    for (const p of [this.face, this.lip]) {
      const key = this.opts.round ? KIT.round(role) : KIT.button(role);
      if (p instanceof Phaser.GameObjects.NineSlice) setSliceLook(p, key);
      else setLook(p, key);
    }
    this.coin?.setAlpha(on ? 1 : 0.6);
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

/** The top bar (SB-T17-Q41): the painted indigo cloth across the screen's top. */
export function topBar(scene: Phaser.Scene, depth: number) {
  return addLook(scene, 0, 0, KIT.bar).setScale(ART_SCALE).setDepth(depth);
}

/** Shorthand for `new KitButton`. */
export const kitButton = (scene: Phaser.Scene, tex: number, opts: ButtonOpts) => new KitButton(scene, tex, opts);

/**
 * A full-screen overlay layer: a dim that swallows taps (also outside the design column on wide screens), and a
 * container to put a screen's parts in. Destroying it removes everything.
 */
export class Overlay {
  readonly root: Phaser.GameObjects.Container;
  /** The panel and its buttons, over the dim and the block (SB-T16: scaled as one when the panel pops in). */
  readonly inner: Phaser.GameObjects.Container;
  private block: Phaser.GameObjects.Zone;
  private fade: Phaser.Tweens.Tween;
  private parts: Phaser.GameObjects.GameObject[] = [];
  private popTween: Phaser.Tweens.Tween | null = null;
  /** The centre the panel pops about (its drop-out uses it too). */
  private centre = { x: DESIGN_W / 2, y: DESIGN_H / 2 };
  private closing = false;

  constructor(
    readonly scene: Phaser.Scene,
    depth: number,
    dimAlpha = 0.5,
  ) {
    const dim = scene.add.graphics();
    dim.fillStyle(0x000000, dimAlpha);
    dim.fillRect(-DESIGN_W, -DESIGN_H, DESIGN_W * 3, DESIGN_H * 3);
    const block = (this.block = scene.add.zone(DESIGN_W / 2, DESIGN_H / 2, DESIGN_W * 3, DESIGN_H * 3).setInteractive());
    this.inner = scene.add.container(0, 0);
    this.root = scene.add.container(0, 0, [dim, block, this.inner]).setDepth(depth);
    this.root.setAlpha(0);
    this.fade = scene.tweens.add({ targets: this.root, alpha: 1, duration: 160 });
  }

  /**
   * SB-T16: the panel and its buttons pop in from `from` of their size about (cx, cy) over `ms`. The buttons work from
   * the first frame (SB-T16-Q9): their hit areas follow the scale. Returns the tween.
   */
  pop(from: number, ms: number, cx: number, cy: number): Phaser.Tweens.Tween {
    this.popTween?.stop();
    this.centre = { x: cx, y: cy };
    const s = { v: from };
    const apply = () => this.scaleAbout(s.v);
    apply();
    return (this.popTween = this.scene.tweens.add({ targets: s, v: 1, duration: ms, ease: 'Back.easeOut', onUpdate: apply, onComplete: apply }));
  }

  private scaleAbout(v: number) {
    this.inner.setScale(v).setPosition(this.centre.x * (1 - v), this.centre.y * (1 - v));
  }

  /** Every part at its place now: the dim faded in, the panel at full size (a tap that jumps to the end). */
  settle() {
    this.fade.stop();
    this.popTween?.stop();
    this.root.setAlpha(1);
    this.scaleAbout(1);
  }

  /** A tap on the dim area round the panel (not on a button). */
  onBackdrop(fn: () => void) {
    this.block.on('pointerdown', fn);
  }

  /**
   * A panel: the painted washi frame (SB-T17-Q36) nine-sliced; another fill (the ad sheet's dark screen) stays a
   * code-drawn sticker, baked (src/view/sketch.ts). Returns its image.
   */
  panel(tex: number, x: number, y: number, w: number, h: number, fill: number = COLOURS.wall): Phaser.GameObjects.Image | Phaser.GameObjects.NineSlice {
    // SB-T16 (Done when 4): every panel pops in about its centre (the Win panel then pops with its own numbers).
    if (!this.popTween) this.pop(MOTION.ui.panelFrom, MOTION.ui.panelMs, x, y);
    if (fill === COLOURS.wall) return this.add(addSlice(this.scene, x, y, KIT.panel, w, h, KIT.panelCorner));
    const s = new Sketch(this.scene, { x: x - w / 2 - 6, y: y - h / 2 - 6, w: w + 16, h: h + 16 }, tex);
    sticker(s.g, x, y, w, h, 26, fill, 7);
    return this.add(s.commit().image);
  }

  add<T extends Phaser.GameObjects.GameObject>(obj: T): T {
    this.inner.add(obj);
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

  /**
   * SB-T16 (Done when 4): the overlay drops out (the panel shrinks a little as everything fades) and is then removed.
   * Taps stop at once and its buttons leave the registry now, so nothing on it can be tapped while it goes.
   */
  destroy() {
    if (this.closing) return;
    this.closing = true;
    const m = MOTION.ui;
    retireTaps(this.root);
    stopInput(this.root);
    this.fade.stop();
    this.popTween?.stop();
    if (m.panelOutMs <= 0 || !this.root.active) {
      this.root.destroy();
      return;
    }
    const s = { v: this.inner.scaleX };
    const to = s.v * m.panelOutTo;
    // From the alpha it has: closed during its fade-in, the dim fades on from there instead of jumping to full first.
    const a0 = this.root.alpha;
    this.scene.tweens.add({
      targets: s,
      v: to,
      duration: m.panelOutMs,
      ease: 'Quad.easeIn',
      onUpdate: (tw) => {
        this.scaleAbout(s.v);
        this.root.setAlpha(a0 * (1 - tw.progress));
      },
      onComplete: () => this.root.destroy(),
    });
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
