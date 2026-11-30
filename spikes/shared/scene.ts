// The test scene's state, shared by the PixiJS and Phaser spikes so both draw exactly the same thing.
// Each library only renders this state, feeds it taps and drives update(dt); placeholder shapes only.

export const DESIGN_W = 540;
export const DESIGN_H = 960;

// Portrait stadium belt: two vertical straights joined by two half circles.
export const BELT = {
  cx: 270,
  top: 400, // y where the straights start
  bottom: 740, // y where the straights end
  r: 160, // half circle radius (to the belt's centre line)
  width: 90, // belt band width
  speed: 120, // px per second along the centre line
};
const STRAIGHT = BELT.bottom - BELT.top;
const ARC = Math.PI * BELT.r;
export const PERIMETER = 2 * STRAIGHT + 2 * ARC;

export const PLATE_COUNT = 12;
export const PLATE_R = 32;
export const PLATE_INNER_R = 22;
export const PARTICLE_COUNT = 30;
export const FLIGHT_MS = 450;

// Placeholder colours (not the game palette).
export const COLOURS = [0xe8504a, 0xf2b234, 0x4caf6a, 0x3f8fd8, 0x9b59c9, 0xf07fb0];

export const CUSTOMERS = [
  { x: 110, y: 100, size: 130, colour: COLOURS[0] },
  { x: 270, y: 100, size: 130, colour: COLOURS[1] },
  { x: 430, y: 100, size: 130, colour: COLOURS[3] },
];

/** Point on the belt's centre line, s in [0, PERIMETER), clockwise from the top of the right straight. */
export function beltPoint(s: number): { x: number; y: number } {
  s = ((s % PERIMETER) + PERIMETER) % PERIMETER;
  const { cx, top, bottom, r } = BELT;
  if (s < STRAIGHT) return { x: cx + r, y: top + s };
  s -= STRAIGHT;
  if (s < ARC) {
    const a = s / r; // 0..PI through the bottom
    return { x: cx + r * Math.cos(a), y: bottom + r * Math.sin(a) };
  }
  s -= ARC;
  if (s < STRAIGHT) return { x: cx - r, y: bottom - s };
  s -= STRAIGHT;
  const a = Math.PI + s / r; // PI..2PI through the top
  return { x: cx + r * Math.cos(a), y: top + r * Math.sin(a) };
}

// Small seeded random so both spikes get the same particles.
function mulberry32(seed: number) {
  return () => {
    seed |= 0;
    seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export interface PlateState {
  x: number;
  y: number;
  scale: number;
  colour: number;
  colourIndex: number;
  flying: boolean;
}

export interface ParticleState {
  x: number;
  y: number;
  size: number;
  alpha: number;
}

interface Flight {
  t: number; // ms elapsed
  x0: number;
  y0: number;
  cx: number;
  cy: number;
  x1: number;
  y1: number;
  customer: number;
}

export class SceneSim {
  readonly plates: PlateState[] = [];
  readonly particles: ParticleState[] = [];
  /** 0..1 flash level per customer, set to 1 when a plate lands. */
  readonly customerFlash: number[] = CUSTOMERS.map(() => 0);
  taps = 0;
  landed = 0;

  private beltOffset = 0;
  private flights: (Flight | null)[] = [];
  private pVel: { vy: number; vx: number; life: number; max: number }[] = [];
  private rnd = mulberry32(13);

  constructor() {
    for (let i = 0; i < PLATE_COUNT; i++) {
      const ci = i % COLOURS.length;
      this.plates.push({ x: 0, y: 0, scale: 1, colour: COLOURS[ci], colourIndex: ci, flying: false });
      this.flights.push(null);
    }
    for (let i = 0; i < PARTICLE_COUNT; i++) {
      this.particles.push({ x: 0, y: 0, size: 4, alpha: 0 });
      this.pVel.push({ vx: 0, vy: 0, life: 0, max: 1 });
      this.spawnParticle(i, true);
    }
    this.update(0);
  }

  private spawnParticle(i: number, anyAge: boolean) {
    const p = this.particles[i];
    const v = this.pVel[i];
    p.x = 60 + this.rnd() * 420;
    p.y = 940 - this.rnd() * 60;
    p.size = 3 + this.rnd() * 5;
    v.vx = (this.rnd() - 0.5) * 20;
    v.vy = -(30 + this.rnd() * 40);
    v.max = 6 + this.rnd() * 6;
    v.life = anyAge ? this.rnd() * v.max : 0;
    p.y += v.vy * v.life;
    p.x += v.vx * v.life;
  }

  /** Tap on plate i: it leaves the belt and flies in an arc to a customer. Returns false if it was already flying. */
  tap(i: number): boolean {
    const plate = this.plates[i];
    if (plate.flying) return false;
    const customer = plate.colourIndex % CUSTOMERS.length;
    const c = CUSTOMERS[customer];
    plate.flying = true;
    this.taps++;
    this.flights[i] = {
      t: 0,
      x0: plate.x,
      y0: plate.y,
      x1: c.x,
      y1: c.y,
      cx: (plate.x + c.x) / 2,
      cy: Math.min(plate.y, c.y) - 180,
      customer,
    };
    return true;
  }

  update(dtMs: number) {
    this.beltOffset = (this.beltOffset + (BELT.speed * dtMs) / 1000) % PERIMETER;
    const spacing = PERIMETER / PLATE_COUNT;
    for (let i = 0; i < PLATE_COUNT; i++) {
      const plate = this.plates[i];
      const f = this.flights[i];
      if (f) {
        f.t += dtMs;
        const u = Math.min(1, f.t / FLIGHT_MS);
        const a = 1 - u;
        plate.x = a * a * f.x0 + 2 * a * u * f.cx + u * u * f.x1;
        plate.y = a * a * f.y0 + 2 * a * u * f.cy + u * u * f.y1;
        plate.scale = 1 - 0.4 * u;
        if (u >= 1) {
          this.flights[i] = null;
          plate.flying = false;
          plate.scale = 1;
          this.customerFlash[f.customer] = 1;
          this.landed++;
        }
      }
      if (!this.flights[i]) {
        const p = beltPoint(this.beltOffset + i * spacing);
        plate.x = p.x;
        plate.y = p.y;
      }
    }
    for (let i = 0; i < this.customerFlash.length; i++) {
      this.customerFlash[i] = Math.max(0, this.customerFlash[i] - dtMs / 300);
    }
    const dt = dtMs / 1000;
    for (let i = 0; i < PARTICLE_COUNT; i++) {
      const p = this.particles[i];
      const v = this.pVel[i];
      v.life += dt;
      if (v.life >= v.max) {
        this.spawnParticle(i, false);
        continue;
      }
      p.x += v.vx * dt;
      p.y += v.vy * dt;
      const k = v.life / v.max;
      p.alpha = 0.6 * Math.sin(Math.PI * k);
    }
  }
}

/** Uniform scale and offset that fit the design area inside a w x h view, centred. */
export function fitDesign(w: number, h: number) {
  const scale = Math.min(w / DESIGN_W, h / DESIGN_H);
  return { scale, x: (w - DESIGN_W * scale) / 2, y: (h - DESIGN_H * scale) / 2 };
}
