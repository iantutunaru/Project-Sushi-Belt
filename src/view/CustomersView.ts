// The seated customers with their order bubbles, the door customer, and the queue count on the door (SB-T08-Q14).
// Each customer is an animal shown waist up behind the counter (SB-T15-Q1), its animal fixed by its place in the
// queue; moods (SB-T10-Q5): happy while eating, annoyed on every seated customer while the chef's countdown runs
// (SB-T15-Q2) with the anger mark drawn in code beside the head (SB-T10-Q21), else waiting. Bubbles are redrawn when
// the core reports a change (baked, src/view/sketch.ts); moods, the eating hop and the mark's pulse run every frame.
import type * as Phaser from 'phaser';
import type { Sim } from '../core/sim';
import type { Customer } from '../core/types';
import { kitText, TEXT_SIZE } from '../ui/kit';
import { addLook, animalOf, ART_SCALE, customerFrame, plateKey, setLook, type CustomerMood } from './art';
import { COLOURS, COUNTER, DOOR, DOOR_BADGE, PLATE_R, SEATS } from './layout';
import { bakeTexture, Sketch } from './sketch';

/** The customer's pivot (the counter line in the frame) sits this far below the counter's top edge, hidden by it. */
const BODY_Y = COUNTER.top + 2;
/** The anger mark beside the head: offset from the pivot at scale 1, and its size. */
const ANGER = { dx: 46, dy: -100, s: 13 };
const ANGER_KEY = 'anger';
/** The widest order (3 dishes, `order` in src/data/levels.ts) and the bubble's height with its tail and shadow. */
const BUBBLE_MAX_W = 3 * SEATS.iconGap + 14;
const BUBBLE_H = 2 * SEATS.iconR + 18;

interface Spot {
  x: number;
  scale: number;
  body: Phaser.GameObjects.Image;
  anger: Phaser.GameObjects.Image;
  bubble: Sketch;
  /** Ticks over delivered dishes, above the icons. */
  ticks: Sketch;
  icons: Phaser.GameObjects.Image[];
  customer: Customer | null;
  /** What the bubble shows now, as text (the `lean` switch compares it). */
  sig: string;
}

/** The anger mark (SB-T10-Q21): four red curved strokes round a centre, ink edged, the same on every animal. */
function drawAnger(g: Phaser.GameObjects.Graphics, s: number) {
  g.clear();
  // Each stroke bows in towards the centre and leaves it open, as the mark is drawn in manga.
  for (const [w, colour] of [[s * 0.4, COLOURS.ink], [s * 0.2, COLOURS.warn]] as const) {
    g.lineStyle(w, colour, 1);
    for (let i = 0; i < 4; i++) {
      const a = (i * Math.PI) / 2 + Math.PI / 4;
      g.beginPath();
      g.arc(Math.cos(a) * s * 1.25, Math.sin(a) * s * 1.25, s * 0.8, a + Math.PI - 0.62, a + Math.PI + 0.62);
      g.strokePath();
    }
  }
}

export class CustomersView {
  private spots: Spot[] = [];
  private door: Spot;
  private badge: Sketch;
  private badgeText: Phaser.GameObjects.Text;
  private levelId = 1;
  private warning = false;
  private badgeDrawn = false;
  /**
   * SB-T18's experiment switch (`x=lean`): a spot's bubble is redrawn only when what it shows changed, with one
   * render into its texture instead of two. Off, every core event redraws every bubble, as shipped.
   */
  lean = false;

  /**
   * `bodyDepth` is under the counter (the counter hides the lower body); `depth` is for the bubbles and the badge,
   * above everything on the board's top half.
   */
  constructor(
    private scene: Phaser.Scene,
    private tex: number,
    private depth: number,
    private bodyDepth: number,
    seats: number,
  ) {
    bakeTexture(scene, ANGER_KEY, { x: -2 * ANGER.s - 4, y: -2 * ANGER.s - 4, w: 4 * ANGER.s + 8, h: 4 * ANGER.s + 8 }, tex, (g) => drawAnger(g, ANGER.s));
    for (let s = 0; s < seats; s++) this.spots.push(this.makeSpot(SEATS.xs[s], 1));
    this.door = this.makeSpot(DOOR.x, DOOR.faceScale);
    this.badge = new Sketch(scene, { x: DOOR_BADGE.x - 44, y: DOOR_BADGE.y - DOOR_BADGE.r - 6, w: 88, h: 2 * DOOR_BADGE.r + 12 }, tex, depth + 0.4);
    this.badgeText = kitText(scene, tex, DOOR_BADGE.x, DOOR_BADGE.y, '', TEXT_SIZE.small).setDepth(depth + 0.5);
  }

  private makeSpot(x: number, scale: number): Spot {
    return {
      x,
      scale,
      body: addLook(this.scene, x, BODY_Y, customerFrame('cat', 'waiting')).setScale(scale * ART_SCALE).setDepth(this.bodyDepth).setVisible(false),
      anger: this.scene.add.image(0, 0, ANGER_KEY).setDepth(this.bodyDepth + 0.01).setVisible(false),
      bubble: new Sketch(this.scene, this.bubbleBox(x, scale), this.tex, this.depth + 0.1),
      ticks: new Sketch(this.scene, this.bubbleBox(x, scale), this.tex, this.depth + 0.3),
      icons: [],
      customer: null,
      sig: '',
    };
  }

  /** The area a bubble at `x` may cover: the widest order, the tail, the shadow, a little room. */
  private bubbleBox(x: number, k: number) {
    const w = BUBBLE_MAX_W * k + 16;
    const h = BUBBLE_H * k;
    return { x: x - w / 2, y: SEATS.bubbleY - h / 2 - 6, w: w + 6, h: h + 16 * k + 14 };
  }

  /** No customers (Home, the board at rest): bodies, bubbles and the door badge hidden. */
  empty() {
    for (const s of [...this.spots, this.door]) this.drawSpot(s, null);
    this.badge.clear();
    this.badgeText.setText('');
  }

  /** Seat centre, where plates land. */
  static seatPoint(seat: number) {
    return { x: SEATS.xs[seat], y: SEATS.y };
  }

  /** Redraw bubbles from the core's state. */
  refresh(sim: Sim) {
    this.levelId = sim.level.id;
    this.warning = sim.phase === 'playing' && sim.kitchen.warning !== null;
    sim.customers.seats.forEach((c, s) => this.drawSpot(this.spots[s], c));
    this.drawSpot(this.door, sim.customers.door);
    // "+N" behind the door customer, "0" when the door customer is the last, nothing once the door is empty.
    const show = !!sim.customers.door;
    const behind = sim.customers.waiting - (show ? 1 : 0);
    const label = show ? (behind > 0 ? `+${behind}` : '0') : '';
    if (label === this.badgeText.text && this.badgeDrawn === show) return;
    this.badgeText.setText(label);
    this.badgeDrawn = show;
    this.badge.clear();
    if (show) {
      const { x, y, r } = DOOR_BADGE;
      const w = Math.max(2 * r, this.badgeText.width + 14);
      const g = this.badge.g;
      g.fillStyle(COLOURS.white, 1);
      g.fillRoundedRect(x - w / 2 - 3, y - r - 3, w + 6, 2 * r + 6, r + 3);
      g.fillStyle(COLOURS.ink, 1);
      g.fillRoundedRect(x - w / 2, y - r, w, 2 * r, r);
      this.badge.commit();
    }
  }

  private drawSpot(spot: Spot, c: Customer | null) {
    spot.customer = c;
    spot.body.setVisible(!!c);
    const lean = this.lean;
    const shown = !!c && c.state !== 'eating';
    if (lean) {
      const sig = shown ? `${c.order.join(',')}|${c.delivered.map((d) => (d ? 1 : 0)).join('')}` : '';
      if (sig === spot.sig) return;
      spot.sig = sig;
      // The drawings are emptied here; their textures are rendered once below.
      spot.bubble.g.clear();
      spot.ticks.g.clear();
    } else {
      spot.bubble.clear();
      spot.ticks.clear();
    }
    for (const i of spot.icons) i.destroy();
    spot.icons = [];
    if (!c || !shown) {
      if (lean) {
        spot.bubble.clear();
        spot.ticks.clear();
      }
      return;
    }

    const n = c.order.length;
    const k = spot.scale;
    const gap = SEATS.iconGap * k;
    const r = SEATS.iconR * k;
    const w = n * gap + 14 * k;
    const h = 2 * r + 18 * k;
    const by = SEATS.bubbleY;
    const g = spot.bubble.g;
    g.fillStyle(COLOURS.ink, 0.3);
    g.fillRoundedRect(spot.x - w / 2 + 4, by - h / 2 + 4, w, h, 12 * k);
    g.fillStyle(COLOURS.white, 1);
    g.fillRoundedRect(spot.x - w / 2, by - h / 2, w, h, 12 * k);
    g.lineStyle(3, COLOURS.ink, 1);
    g.strokeRoundedRect(spot.x - w / 2, by - h / 2, w, h, 12 * k);
    // The bubble's tail points at the head.
    g.fillStyle(COLOURS.white, 1);
    g.fillTriangle(spot.x - 8 * k, by + h / 2 - 2, spot.x + 8 * k, by + h / 2 - 2, spot.x, by + h / 2 + 12 * k);
    g.lineBetween(spot.x - 8 * k, by + h / 2, spot.x, by + h / 2 + 12 * k);
    g.lineBetween(spot.x + 8 * k, by + h / 2, spot.x, by + h / 2 + 12 * k);

    c.order.forEach((dish, i) => {
      const x = spot.x - ((n - 1) * gap) / 2 + i * gap;
      const icon = addLook(this.scene, x, by, plateKey(dish))
        .setScale((r / PLATE_R) * ART_SCALE)
        .setDepth(this.depth + 0.2)
        .setAlpha(c.delivered[i] ? 0.35 : 1);
      spot.icons.push(icon);
      if (c.delivered[i]) {
        const t = spot.ticks.g;
        t.lineStyle(5 * k, COLOURS.tick, 1);
        t.beginPath();
        t.moveTo(x - r * 0.6, by);
        t.lineTo(x - r * 0.1, by + r * 0.5);
        t.lineTo(x + r * 0.7, by - r * 0.6);
        t.strokePath();
      }
    });
    spot.bubble.commit();
    if (c.delivered.some(Boolean)) spot.ticks.commit();
    else if (lean) spot.ticks.clear();
  }

  /** Per-frame: each customer's look and mood, eating customers hop, the anger mark pulses. */
  render(time: number) {
    const all = [...this.spots, this.door];
    all.forEach((s, i) => {
      const c = s.customer;
      if (!c) {
        s.anger.setVisible(false);
        return;
      }
      const seated = i < this.spots.length;
      const eating = c.state === 'eating';
      const mood: CustomerMood = eating ? 'happy' : seated && this.warning ? 'annoyed' : 'waiting';
      setLook(s.body, customerFrame(animalOf(c.index, this.levelId), mood));
      const hop = eating ? Math.abs(Math.sin(time / 110)) * 0.08 : 0;
      s.body.setScale(s.scale * (1 - hop * 0.5) * ART_SCALE, s.scale * (1 + hop) * ART_SCALE);
      const angry = mood === 'annoyed';
      s.anger.setVisible(angry);
      if (angry) {
        const pulse = 1 + 0.18 * Math.abs(Math.sin(time / 150));
        s.anger.setPosition(s.x + ANGER.dx * s.scale, BODY_Y + ANGER.dy * s.scale).setScale(pulse / this.tex);
      }
    });
  }
}
