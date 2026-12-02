// The seated customers with their order bubbles, the door customer, and the queue count on the door (SB-T08-Q14).
// Each customer is an animal, a full-body frame standing on its feet behind the counter, whose layer hides the lower
// half (SB-T15-Q1, SB-T17-Q22); the door customer full body in the doorway (SB-T17-Q23). Its animal fixed by its place in the
// queue; moods (SB-T10-Q5): happy while eating, annoyed on every seated customer while the chef's countdown runs
// (SB-T15-Q2) with the anger mark drawn in code beside the head (SB-T10-Q21), else waiting.
//
// Nothing here renders into a texture during play (SB-T18): on the iPhone each such render costs about 1.2 ms of
// script, and redrawing every bubble on every core event (about 12 renders) was the game's frame stall. The bubbles
// are painted frames (SB-T17-Q37, B1 white paper), one per order size and spot size; a spot keeps its dish icons and its ticks as
// images and only switches what they show, and only when its order or what was delivered changed. Moods, the
// eating hop and the mark's pulse run every frame.
//
// SB-T16's motion (src/fx/motion.ts): a served customer bounces once and cheers, a tick draws itself in, and customers
// change over in about 0.3 s: the leaver goes out as an image of its own, the arrival travels from the doorway to the
// seat with its bubble, the next steps into the doorway. Each spot's body and bubble are placed through a transform
// (where the spot is drawn now against where it stands), so the core's seat is taken at once while the eye sees the
// walk (SB-T16-Q13).
import type * as Phaser from 'phaser';
import type { Sim } from '../core/sim';
import type { Customer, DishId } from '../core/types';
import { easeInOutSine, easeInQuad, easeOutBack, easeOutQuad, FxClock, hump, progress } from '../fx/clock';
import { MOTION, type Motion } from '../fx/motion';
import { kitText, TEXT_SIZE } from '../ui/kit';
import { addLook, animalOf, ART_SCALE, customerFrame, plateKey, setLook, type CustomerMood } from './art';
import { COLOURS, DOOR, DOOR_BADGE, PLATE_R, SEATS } from './layout';
import { bakeTexture, type Box } from './sketch';

/** The anger mark beside the head: offset from the feet (the frame's pivot) at scale 1, and its size. */
const ANGER = { dx: 46, dy: -159, s: 13 };
/** Where a plate lands at a seat: this far above the feet. */
const SEAT_POINT_DY = 130;
const ANGER_KEY = 'anger';
/** The painted bubble for an order of `n` dishes, at a seat or at the door (the door customer is smaller); placed by
 * its body's centre (tools/build_sprites.py `kit_frames`: body n 38 k + 14 k by 50 k, the tail 12 k under it). */
const bubbleKey = (door: boolean, n: number) => `kit:bubble:${door ? 'door' : 'seat'}:${n}`;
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
  bubbleX: number;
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
  /** Where each bubble part stands when the spot is at rest (its transform is the identity). */
  base: Map<Phaser.GameObjects.Image, { x: number; y: number; s: number; a: number }>;
  /** When each dish's tick appeared (the tick drawing in). */
  tickAt: number[];
  /** A dish served: the bounce's start, and the happy mood until `cheerUntil`. */
  bounceAt: number;
  cheerUntil: number;
  /** Arriving from the door (or popping in) since `arriveAt`; stepping into the doorway since `stepAt`. */
  arriveAt: number;
  stepAt: number;
  /** The transform was not the identity on the last frame (the parts must be put back once). */
  moved: boolean;
}

/** A spot's drawing transform: its feet at (x, feet), its size times `k`, the bubble's own size times `bk`. */
interface Place {
  x: number;
  feet: number;
  k: number;
  alpha: number;
  bk: number;
}

/** A customer leaving its seat, drawn as an image of its own while the seat already shows the next one. */
interface Leaver {
  img: Phaser.GameObjects.Image;
  x: number;
  feet: number;
  scale: number;
  at: number;
}

const NEVER = -1e9;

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
  private leavers: Leaver[] = [];
  /** The first refresh places customers without motion (the level opening). */
  private settled = false;

  /**
   * `bodyDepth` is under the counter (the counter hides the lower body); `depth` is for the bubbles and the badge,
   * above everything on the board's top half. `orderSizes`: how many dishes the level's orders hold (none on Home:
   * no tick is baked); its length is the level's number of customers, which sets the counts the door can show, so
   * their pills are baked here.
   */
  constructor(
    private scene: Phaser.Scene,
    private tex: number,
    private depth: number,
    private bodyDepth: number,
    seats: number,
    orderSizes: readonly number[] = [],
    private motion: Motion = MOTION,
    private clock: FxClock = new FxClock(),
  ) {
    bakeTexture(scene, ANGER_KEY, { x: -2 * ANGER.s - 4, y: -2 * ANGER.s - 4, w: 4 * ANGER.s + 8, h: 4 * ANGER.s + 8 }, tex, (g) => drawAnger(g, ANGER.s));
    if (orderSizes.length) this.bake(TICK_KEY, TICK_BOX, drawTick);
    for (let s = 0; s < seats; s++) this.spots.push(this.makeSpot(SEATS.xs[s], SEATS.feet, SEATS.xs[s], SEATS.bubbleY, 1, false));
    this.door = this.makeSpot(DOOR.x, DOOR.feet, DOOR.x + DOOR.bubbleDx, DOOR.bubbleY, DOOR.faceScale, true);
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

  private makeSpot(x: number, feet: number, bubbleX: number, bubbleY: number, scale: number, door: boolean): Spot {
    return {
      x,
      feet,
      bubbleX,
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
      base: new Map(),
      tickAt: [],
      bounceAt: NEVER,
      cheerUntil: NEVER,
      arriveAt: NEVER,
      stepAt: NEVER,
      moved: false,
    };
  }

  /** A dish served at `seat` (SB-T16, set-down at a customer): one bounce and the happy mood for a moment. */
  cheer(seat: number) {
    const s = this.spots[seat];
    if (!s) return;
    s.bounceAt = this.clock.now;
    s.cheerUntil = this.clock.now + this.motion.seat.cheerMs;
  }

  /**
   * Customers change over at `seat` (SB-T16-Q13, Q19): `leaver` goes out as an image of its own (it was eating, so
   * happy); when `arrives`, the customer now in the seat comes from the doorway, and the next steps into the doorway.
   */
  changeOver(seat: number, leaver: Customer | null, arrives: boolean) {
    const s = this.spots[seat];
    if (!s) return;
    const now = this.clock.now;
    if (leaver) {
      const img = addLook(this.scene, s.x, s.feet, customerFrame(animalOf(leaver.index, this.levelId), 'happy'))
        .setScale(s.scale * ART_SCALE)
        .setDepth(this.bodyDepth - 0.001);
      this.leavers.push({ img, x: s.x, feet: s.feet, scale: s.scale, at: now });
    }
    if (arrives) {
      s.arriveAt = now;
      s.bounceAt = NEVER;
      s.cheerUntil = NEVER;
    }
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
    this.settled = true;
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
    const prev = spot.customer;
    spot.customer = c;
    spot.body.setVisible(!!c);
    // A new customer in the doorway steps in (not at the level's opening).
    if (spot.door && c && prev !== c && this.settled) spot.stepAt = this.clock.now;
    // The bubble is away while its customer eats.
    const order = c && c.state !== 'eating' ? c.order : null;
    let ticked = 0;
    if (order) for (let i = 0; i < order.length; i++) if (c!.delivered[i]) ticked |= 1 << i;
    if (order === spot.order && ticked === spot.ticked) return;
    const sameOrder = order === spot.order;
    const prevTicked = spot.ticked;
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
    this.bake(TICK_KEY, TICK_BOX, drawTick);
    spot.bubble ??= addLook(this.scene, spot.bubbleX, by, key).setScale(ART_SCALE).setDepth(this.depth + 0.1);
    setLook(spot.bubble, key).setVisible(true);
    spot.base.set(spot.bubble, { x: spot.bubbleX, y: by, s: ART_SCALE, a: 1 });
    const gap = SEATS.iconGap * k;
    for (let i = 0; i < n; i++) {
      const x = spot.bubbleX - ((n - 1) * gap) / 2 + i * gap;
      const done = (ticked & (1 << i)) !== 0;
      if (!spot.icons[i]) {
        spot.icons[i] = addLook(this.scene, x, by, plateKey(order[i])).setDepth(this.depth + 0.2);
        spot.ticks[i] = this.scene.add.image(0, 0, TICK_KEY).setOrigin(0).setScale(k / this.tex).setDepth(this.depth + 0.3);
      }
      const iconS = ((SEATS.iconR * k) / PLATE_R) * ART_SCALE;
      setLook(spot.icons[i], plateKey(order[i])).setPosition(x, by).setScale(iconS).setAlpha(done ? 0.35 : 1).setVisible(true);
      spot.base.set(spot.icons[i], { x, y: by, s: iconS, a: done ? 0.35 : 1 });
      const tick = spot.ticks[i];
      // A tick that just appeared on the same order draws itself in (SB-T16, set-down at a customer).
      const fresh = done && !(prevTicked & (1 << i)) && sameOrder && this.settled;
      if (fresh) spot.tickAt[i] = this.clock.now;
      else if (!done || !sameOrder) spot.tickAt[i] = NEVER;
      const tx = x + TICK_BOX.x * k;
      const ty = by + TICK_BOX.y * k;
      tick.setPosition(tx, ty).setScale(k / this.tex).setVisible(done);
      if (fresh && this.motion.seat.tick === 'draw') tick.setCrop(0, 0, 0, tick.height);
      else if (!fresh) tick.setCrop();
      spot.base.set(tick, { x: tx, y: ty, s: k / this.tex, a: 1 });
    }
    spot.moved = true;
  }

  /** Where a spot is drawn now: at rest, arriving from the door, stepping into the doorway (SB-T16-Q19). */
  private placeOf(s: Spot, now: number): Place {
    const rest: Place = { x: s.x, feet: s.feet, k: 1, alpha: 1, bk: 1 };
    const m = this.motion.change;
    if (s.door) {
      const p = progress(now, s.stepAt, m.doorMs);
      if (p >= 1) return rest;
      if (m.style === 'pop') return { ...rest, k: Math.max(0.01, easeOutBack(p)), bk: Math.max(0.01, easeOutBack(p)) };
      return { ...rest, x: s.x + 34 * (1 - easeOutQuad(p)), alpha: p };
    }
    const d = this.door;
    const doorK = d.scale / s.scale;
    if (m.style === 'pop') {
      // The leaver shrinks first; the arrival pops in, its bubble just after.
      const delay = m.outMs * 0.6;
      const p = progress(now, s.arriveAt + delay, m.ms);
      const pb = progress(now, s.arriveAt + delay + m.ms * 0.45, m.ms * 0.7);
      if (p >= 1 && pb >= 1) return rest;
      return { ...rest, k: Math.max(0.01, easeOutBack(p)), bk: Math.max(0.01, easeOutBack(pb)) };
    }
    const p = progress(now, s.arriveAt, m.ms);
    if (p >= 1) return rest;
    if (m.style === 'walk') {
      const u = easeInOutSine(p);
      return {
        x: d.x + (s.x - d.x) * u,
        feet: d.feet + (s.feet - d.feet) * u - m.hopH * Math.abs(Math.sin(2 * Math.PI * p)),
        k: doorK + (1 - doorK) * u,
        alpha: 1,
        bk: 1,
      };
    }
    const u = easeOutQuad(p);
    return { x: d.x + (s.x - d.x) * u, feet: d.feet + (s.feet - d.feet) * u - m.hopH * hump(p), k: doorK + (1 - doorK) * u, alpha: 1, bk: 1 };
  }

  /** Put a spot's bubble parts where its transform says, each from its place at rest. */
  private placeParts(s: Spot, t: Place) {
    const bx = t.x + (s.bubbleX - s.x) * t.k;
    const by = t.feet + (s.bubbleY - s.feet) * t.k;
    for (const [img, b] of s.base) {
      if (!img.visible) continue;
      const x = t.x + (b.x - s.x) * t.k;
      const y = t.feet + (b.y - s.feet) * t.k;
      img.setPosition(bx + (x - bx) * t.bk, by + (y - by) * t.bk).setScale(b.s * t.k * t.bk).setAlpha(b.a * t.alpha);
    }
  }

  /** The leavers' way out (SB-T16-Q19): duck behind the counter, slide off, or shrink away. */
  private renderLeavers(now: number) {
    const m = this.motion.change;
    for (let i = this.leavers.length - 1; i >= 0; i--) {
      const l = this.leavers[i];
      const p = progress(now, l.at, m.outMs);
      if (p >= 1) {
        l.img.destroy();
        this.leavers.splice(i, 1);
        continue;
      }
      if (m.style === 'walk') l.img.setPosition(l.x, l.feet + 150 * easeInQuad(p));
      else if (m.style === 'hop') l.img.setPosition(l.x - 70 * easeInQuad(p), l.feet).setAlpha(1 - p);
      else l.img.setScale(l.scale * ART_SCALE * Math.max(0.01, 1 - easeInQuad(p)));
    }
  }

  /** Per-frame: each customer's look and mood, eating customers hop, the anger mark pulses; SB-T16's motion. */
  render(time: number) {
    const now = this.clock.now;
    this.renderLeavers(now);
    const seat = this.motion.seat;
    for (let i = 0; i < this.all.length; i++) {
      const s = this.all[i];
      const c = s.customer;
      if (!c) {
        s.anger.setVisible(false);
        continue;
      }
      const seated = i < this.spots.length;
      const eating = c.state === 'eating';
      const cheering = now < s.cheerUntil;
      const mood: CustomerMood = eating || cheering ? 'happy' : seated && this.warning ? 'annoyed' : 'waiting';
      setLook(s.body, customerFrame(animalOf(c.index, this.levelId), mood));
      const t = this.placeOf(s, now);
      const hop = eating ? Math.abs(Math.sin(time / 110)) * 0.08 : 0;
      const bounce = seat.bounce * hump(progress(now, s.bounceAt, seat.bounceMs));
      const k = s.scale * t.k * ART_SCALE;
      s.body
        .setPosition(t.x, t.feet)
        .setScale(k * (1 - hop * 0.5 - bounce * 0.5), k * (1 + hop + bounce))
        .setAlpha(t.alpha);
      const moving = t.x !== s.x || t.feet !== s.feet || t.k !== 1 || t.alpha !== 1 || t.bk !== 1;
      if (moving || s.moved) {
        this.placeParts(s, t);
        s.moved = moving;
      }
      // Ticks drawing in, left to right (or popping in).
      for (let d = 0; d < s.ticks.length; d++) {
        const at = s.tickAt[d] ?? NEVER;
        if (at === NEVER) continue;
        const tick = s.ticks[d];
        const p = progress(now, at, seat.tickMs);
        if (seat.tick === 'draw') tick.setCrop(0, 0, tick.width * easeOutQuad(p), tick.height);
        else {
          // Popped about its middle: the tick's origin is its top-left, so the position moves with the scale (scaled
          // about the origin, it grew out of the icon's corner, seen frozen in chat 3).
          const b = s.base.get(tick);
          if (b) {
            const bx = t.x + (s.bubbleX - s.x) * t.k;
            const by = t.feet + (s.bubbleY - s.feet) * t.k;
            const x = bx + (t.x + (b.x - s.x) * t.k - bx) * t.bk;
            const y = by + (t.feet + (b.y - s.feet) * t.k - by) * t.bk;
            const full = b.s * t.k * t.bk;
            const f = Math.max(0.01, easeOutBack(p));
            tick.setScale(full * f).setPosition(x + ((1 - f) * tick.width * full) / 2, y + ((1 - f) * tick.height * full) / 2);
          }
        }
        if (p >= 1) {
          s.tickAt[d] = NEVER;
          tick.setCrop();
        }
      }
      const angry = mood === 'annoyed';
      s.anger.setVisible(angry);
      if (angry) {
        const pulse = 1 + 0.18 * Math.abs(Math.sin(time / 150));
        s.anger.setPosition(t.x + ANGER.dx * s.scale * t.k, t.feet + ANGER.dy * s.scale * t.k).setScale(pulse / this.tex);
      }
    }
  }
}
