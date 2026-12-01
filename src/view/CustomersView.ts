// The seated customers with their order bubbles, the door customer, and the queue count on the door (SB-T08-Q14).
// Each customer is an animal, a full-body frame standing on its feet behind the counter, whose layer hides the lower
// half (SB-T15-Q1, SB-T17-Q22); the door customer full body in the doorway (SB-T17-Q23). Its animal fixed by its place in the
// queue; moods (SB-T10-Q5): happy while eating, annoyed on every seated customer while the chef's countdown runs
// (SB-T15-Q2) with the anger mark drawn in code beside the head (SB-T10-Q21), else waiting.
//
// Nothing here renders into a texture during play (SB-T18): on the iPhone each such render costs about 1.2 ms of
// script, and redrawing every bubble on every core event (about 12 renders) was the game's frame stall. The bubbles
// are baked when the scene starts, one per order size and spot size; a spot keeps its dish icons and its ticks as
// images and only switches what they show, and only when its order or what was delivered changed. Moods, the
// eating hop and the mark's pulse run every frame.
import type * as Phaser from 'phaser';
import type { Sim } from '../core/sim';
import type { Customer, DishId } from '../core/types';
import { kitText, TEXT_SIZE } from '../ui/kit';
import { addLook, animalOf, ART_SCALE, customerFrame, plateKey, setLook, type CustomerMood } from './art';
import { COLOURS, DOOR, DOOR_BADGE, PLATE_R, SEATS } from './layout';
import { bakeTexture, type Box } from './sketch';

/** The anger mark beside the head: offset from the feet (the frame's pivot) at scale 1, and its size. */
const ANGER = { dx: 46, dy: -159, s: 13 };
/** Where a plate lands at a seat: this far above the feet. */
const SEAT_POINT_DY = 130;
const ANGER_KEY = 'anger';
/** An order holds 1 to 3 dishes (`validateLevel`, src/core/level.ts). */
const ORDER_SIZES = [1, 2, 3] as const;
/** The baked bubble for an order of `n` dishes, at a seat or at the door (the door customer is smaller). */
const bubbleKey = (door: boolean, n: number) => `bubble:${door ? 'door' : 'seat'}:${n}`;
/** The tick over a delivered dish, baked at a seat's size and shown scaled at the door. */
const TICK_KEY = 'tick';
const TICK_R = SEATS.iconR;
const TICK_BOX: Box = { x: -TICK_R * 0.6 - 4, y: -TICK_R * 0.6 - 4, w: TICK_R * 1.3 + 8, h: TICK_R * 1.1 + 8 };
/** The pill behind the queue count, by its width in design pixels. */
const badgeKey = (w: number) => `doorBadge:${w}`;
/** The queue count's text: "+N" behind the door customer, "0" when the door customer is the last. */
const badgeLabel = (behind: number) => (behind > 0 ? `+${behind}` : '0');

interface Spot {
  x: number;
  /** The feet (the frame's pivot) and the order bubble's centre. */
  feet: number;
  bubbleY: number;
  scale: number;
  door: boolean;
  body: Phaser.GameObjects.Image;
  anger: Phaser.GameObjects.Image;
  /** Made when the spot's first bubble shows. */
  bubble: Phaser.GameObjects.Image | null;
  /** One image per dish of the order, made when first needed and kept. */
  icons: Phaser.GameObjects.Image[];
  /** The tick over each delivered dish, above the icons. */
  ticks: Phaser.GameObjects.Image[];
  customer: Customer | null;
  /** The order the bubble shows now (null: no bubble) and which of its dishes are ticked, one bit per dish. */
  order: readonly DishId[] | null;
  ticked: number;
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

/** An order bubble for `n` dishes at scale `k`: its size, and the area round its centre that its texture covers
 * (the shadow to the right and below, the tail under it). */
function bubbleShape(n: number, k: number) {
  const w = n * SEATS.iconGap * k + 14 * k;
  const h = 2 * SEATS.iconR * k + 18 * k;
  return { w, h, box: { x: -w / 2 - 4, y: -h / 2 - 4, w: w + 12, h: h + 12 * k + 10 } satisfies Box };
}

/** The bubble round (0, 0): hard shadow, white body, ink outline, the tail pointing down at the head. */
function drawBubble(g: Phaser.GameObjects.Graphics, n: number, k: number) {
  const { w, h } = bubbleShape(n, k);
  g.fillStyle(COLOURS.ink, 0.3);
  g.fillRoundedRect(-w / 2 + 4, -h / 2 + 4, w, h, 12 * k);
  g.fillStyle(COLOURS.white, 1);
  g.fillRoundedRect(-w / 2, -h / 2, w, h, 12 * k);
  g.lineStyle(3, COLOURS.ink, 1);
  g.strokeRoundedRect(-w / 2, -h / 2, w, h, 12 * k);
  g.fillStyle(COLOURS.white, 1);
  g.fillTriangle(-8 * k, h / 2 - 2, 8 * k, h / 2 - 2, 0, h / 2 + 12 * k);
  g.lineBetween(-8 * k, h / 2, 0, h / 2 + 12 * k);
  g.lineBetween(8 * k, h / 2, 0, h / 2 + 12 * k);
}

function drawTick(g: Phaser.GameObjects.Graphics) {
  const r = TICK_R;
  g.lineStyle(5, COLOURS.tick, 1);
  g.beginPath();
  g.moveTo(-r * 0.6, 0);
  g.lineTo(-r * 0.1, r * 0.5);
  g.lineTo(r * 0.7, -r * 0.6);
  g.strokePath();
}

export class CustomersView {
  private spots: Spot[] = [];
  private door: Spot;
  /** The seats, then the door. */
  private all: Spot[];
  /** The pill behind the queue count; made with the first count shown. */
  private badge: Phaser.GameObjects.Image | null = null;
  /** The texture keys baked in this scene (a key left by an earlier scene may be at another size). */
  private baked = new Set<string>();
  private badgeText: Phaser.GameObjects.Text;
  private levelId = 1;
  private warning = false;
  private badgeDrawn = false;
  /**
   * The pill's width in design pixels by the count's number of characters (SB-T18-Q1): the widest count of that
   * length the level can show, so every pill is baked when the scene starts and none during play.
   */
  private badgeWidths = new Map<number, number>();

  /**
   * `bodyDepth` is under the counter (the counter hides the lower body); `depth` is for the bubbles and the badge,
   * above everything on the board's top half. `orderSizes`: how many dishes the level's orders hold, so only those
   * bubbles are baked (none on Home); its length is the level's number of customers, which sets the counts the door
   * can show, so their pills are baked here too.
   */
  constructor(
    private scene: Phaser.Scene,
    private tex: number,
    private depth: number,
    private bodyDepth: number,
    seats: number,
    orderSizes: readonly number[] = [],
  ) {
    bakeTexture(scene, ANGER_KEY, { x: -2 * ANGER.s - 4, y: -2 * ANGER.s - 4, w: 4 * ANGER.s + 8, h: 4 * ANGER.s + 8 }, tex, (g) => drawAnger(g, ANGER.s));
    const sizes = new Set(orderSizes);
    for (const n of ORDER_SIZES) {
      if (!sizes.has(n)) continue;
      this.bakeBubble(false, n);
      this.bakeBubble(true, n);
    }
    if (sizes.size) this.bake(TICK_KEY, TICK_BOX, drawTick);
    for (let s = 0; s < seats; s++) this.spots.push(this.makeSpot(SEATS.xs[s], SEATS.feet, SEATS.bubbleY, 1, false));
    this.door = this.makeSpot(DOOR.x, DOOR.feet, DOOR.bubbleY, DOOR.faceScale, true);
    this.all = [...this.spots, this.door];
    this.badgeText = kitText(scene, tex, DOOR_BADGE.x, DOOR_BADGE.y, '', TEXT_SIZE.small).setDepth(depth + 0.5);
    // The most customers behind the door: everyone not seated at the start, less the door customer.
    const behindMax = orderSizes.length - seats - 1;
    for (let b = 0; b <= behindMax; b++) {
      const label = badgeLabel(b);
      const w = this.pillWidth(label);
      if (w > (this.badgeWidths.get(label.length) ?? 0)) this.badgeWidths.set(label.length, w);
    }
    for (const w of this.badgeWidths.values()) this.bakeBadge(w);
  }

  /**
   * The pill's width for a count, from the count's text measured as Phaser measures it (`GetTextSize`: the stroke
   * plus the canvas's `measureText`, rounded up, plus the padding), without drawing the text.
   */
  private pillWidth(label: string) {
    const t = this.badgeText;
    const textW = Math.ceil(t.style.strokeThickness + t.context.measureText(label).width) + (t.padding.left ?? 0) + (t.padding.right ?? 0);
    return Math.ceil(Math.max(2 * DOOR_BADGE.r, textW + 14));
  }

  private badgeBox(w: number): Box {
    const r = DOOR_BADGE.r;
    return { x: -w / 2 - 5, y: -r - 5, w: w + 10, h: 2 * r + 10 };
  }

  private bakeBadge(w: number) {
    const r = DOOR_BADGE.r;
    this.bake(badgeKey(w), this.badgeBox(w), (g) => {
      g.fillStyle(COLOURS.white, 1);
      g.fillRoundedRect(-w / 2 - 3, -r - 3, w + 6, 2 * r + 6, r + 3);
      g.fillStyle(COLOURS.ink, 1);
      g.fillRoundedRect(-w / 2, -r, w, 2 * r, r);
    });
  }

  /** Bake a texture once in this scene. */
  private bake(key: string, box: Box, draw: (g: Phaser.GameObjects.Graphics) => void) {
    if (this.baked.has(key)) return;
    this.baked.add(key);
    bakeTexture(this.scene, key, box, this.tex, draw);
  }

  private bakeBubble(door: boolean, n: number) {
    const k = door ? DOOR.faceScale : 1;
    this.bake(bubbleKey(door, n), bubbleShape(n, k).box, (g) => drawBubble(g, n, k));
  }

  private makeSpot(x: number, feet: number, bubbleY: number, scale: number, door: boolean): Spot {
    return {
      x,
      feet,
      bubbleY,
      scale,
      door,
      body: addLook(this.scene, x, feet, customerFrame('cat', 'waiting')).setScale(scale * ART_SCALE).setDepth(this.bodyDepth).setVisible(false),
      anger: this.scene.add.image(0, 0, ANGER_KEY).setDepth(this.bodyDepth + 0.01).setVisible(false),
      bubble: null,
      icons: [],
      ticks: [],
      customer: null,
      order: null,
      ticked: 0,
    };
  }

  /** No customers (Home, the board at rest): bodies, bubbles and the door badge hidden. */
  empty() {
    for (const s of this.all) this.drawSpot(s, null);
    this.badge?.setVisible(false);
    this.badgeText.setText('');
    this.badgeDrawn = false;
  }

  /** Seat centre, where plates land. */
  static seatPoint(seat: number) {
    return { x: SEATS.xs[seat], y: SEATS.feet - SEAT_POINT_DY };
  }

  /** Bring the bubbles and the queue count in line with the core's state; a spot that shows the same is not touched. */
  refresh(sim: Sim) {
    this.levelId = sim.level.id;
    this.warning = sim.phase === 'playing' && sim.kitchen.warning !== null;
    const seats = sim.customers.seats;
    for (let s = 0; s < this.spots.length; s++) this.drawSpot(this.spots[s], seats[s] ?? null);
    this.drawSpot(this.door, sim.customers.door);
    // "+N" behind the door customer, "0" when the door customer is the last, nothing once the door is empty.
    const show = !!sim.customers.door;
    const behind = sim.customers.waiting - (show ? 1 : 0);
    const label = show ? badgeLabel(behind) : '';
    if (label === this.badgeText.text && this.badgeDrawn === show) return;
    this.badgeText.setText(label);
    this.badgeDrawn = show;
    if (!show) {
      this.badge?.setVisible(false);
      return;
    }
    // One pill per number of characters, baked when the scene started; a count the scene was not told of is baked
    // here, once (its own width).
    const { x, y } = DOOR_BADGE;
    const w = this.badgeWidths.get(label.length) ?? this.pillWidth(label);
    const box = this.badgeBox(w);
    this.bakeBadge(w);
    this.badge ??= this.scene.add.image(0, 0, badgeKey(w)).setOrigin(0).setScale(1 / this.tex).setDepth(this.depth + 0.4);
    this.badge.setTexture(badgeKey(w)).setPosition(x + box.x, y + box.y).setVisible(true);
  }

  private drawSpot(spot: Spot, c: Customer | null) {
    spot.customer = c;
    spot.body.setVisible(!!c);
    // The bubble is away while its customer eats.
    const order = c && c.state !== 'eating' ? c.order : null;
    let ticked = 0;
    if (order) for (let i = 0; i < order.length; i++) if (c!.delivered[i]) ticked |= 1 << i;
    if (order === spot.order && ticked === spot.ticked) return;
    spot.order = order;
    spot.ticked = ticked;

    const n = order ? order.length : 0;
    spot.bubble?.setVisible(n > 0);
    for (let i = n; i < spot.icons.length; i++) {
      spot.icons[i].setVisible(false);
      spot.ticks[i].setVisible(false);
    }
    if (!order) return;

    const k = spot.scale;
    const by = spot.bubbleY;
    const key = bubbleKey(spot.door, n);
    const { box } = bubbleShape(n, k);
    // A size the scene was not told of (`orderSizes`) is baked here, once.
    this.bakeBubble(spot.door, n);
    this.bake(TICK_KEY, TICK_BOX, drawTick);
    spot.bubble ??= this.scene.add.image(0, 0, key).setOrigin(0).setScale(1 / this.tex).setDepth(this.depth + 0.1);
    spot.bubble.setTexture(key).setPosition(spot.x + box.x, by + box.y).setVisible(true);
    const gap = SEATS.iconGap * k;
    for (let i = 0; i < n; i++) {
      const x = spot.x - ((n - 1) * gap) / 2 + i * gap;
      const done = (ticked & (1 << i)) !== 0;
      if (!spot.icons[i]) {
        spot.icons[i] = addLook(this.scene, x, by, plateKey(order[i])).setDepth(this.depth + 0.2);
        spot.ticks[i] = this.scene.add.image(0, 0, TICK_KEY).setOrigin(0).setScale(k / this.tex).setDepth(this.depth + 0.3);
      }
      setLook(spot.icons[i], plateKey(order[i]))
        .setPosition(x, by)
        .setScale(((SEATS.iconR * k) / PLATE_R) * ART_SCALE)
        .setAlpha(done ? 0.35 : 1)
        .setVisible(true);
      spot.ticks[i].setPosition(x + TICK_BOX.x * k, by + TICK_BOX.y * k).setVisible(done);
    }
  }

  /** Per-frame: each customer's look and mood, eating customers hop, the anger mark pulses. */
  render(time: number) {
    for (let i = 0; i < this.all.length; i++) {
      const s = this.all[i];
      const c = s.customer;
      if (!c) {
        s.anger.setVisible(false);
        continue;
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
        s.anger.setPosition(s.x + ANGER.dx * s.scale, s.feet + ANGER.dy * s.scale).setScale(pulse / this.tex);
      }
    }
  }
}
