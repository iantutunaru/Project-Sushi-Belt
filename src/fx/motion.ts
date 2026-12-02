// The motion table (SB-T16 Done when 1): every duration, distance and strength of the game's motion and effects, as
// core/tuning.ts holds the rules' numbers; none inside the core, none inside logic. Times in ms, distances in design
// px, scales as factors (1 = no change). The views and the effect modules (src/fx/) read it; nothing here changes
// the rules or their timing (SB-T16-Q13): a plate still flies the core's 0.35 s, a seat is taken in the core's tick.
//
// Medium strength (SB-T16-Q7): the tap small and fast, a finished order and the win the show, a shake only on a strike
// and a fail. Strong answers follow the player's success; a plate parked in the tray answers less than a dish served
// (Q12). Motion fits the material: paper and ceramic, a quick pop and settle, no long wobble (ticket rule 8).
//
// `MOTION` holds the values the game plays. `VARIANTS` are the motion options page's (SB-T16 Done when 2, Q19, Q20):
// patches on `MOTION`, one per variant of a moment; the user's picks are folded into `MOTION` (round 1, SB-T16-Q25 to
// Q30: every moment its recommended version but the chef's set-down, B), so a picked variant's patch is empty and the
// others give their own numbers.

export interface Motion {
  /** The tap and the lift-off (`plateSent` from the belt): the plate pops under the finger and eases into its arc. */
  tap: {
    /** Peak size at lift-off against the plate's size. */
    pop: number;
    /** Time to the peak and back. */
    popMs: number;
    /** Squash at lift-off, then a stretch along the climb: 0 none, 0.2 a fifth wider then taller. */
    stretch: number;
    /** 0 a constant speed along the path; 1 a slow start easing into the arc (the core's flight time is kept). */
    ease: number;
    /** Puff pieces where the plate left the belt; 0 none. */
    puff: number;
    puffMs: number;
    /** The puff pieces' speed, outward from where the plate sat. */
    puffSpeed: Range;
    /** The arc's height over the straight line. */
    arc: number;
  };
  /** A dish served at a seat (`plateLanded`, seat): the strongest set-down. */
  seat: {
    /** The plate squashes as it lands: wider by this, flatter by half of it. */
    squash: number;
    squashMs: number;
    /** Then fades into the order (the plate is not kept at the seat). */
    fadeMs: number;
    /** The customer bounces once, taller by this, and shows the happy mood for `cheerMs`. */
    bounce: number;
    bounceMs: number;
    cheerMs: number;
    /** The bubble's tick: drawn in left to right, or popped in. */
    tick: 'draw' | 'pop';
    tickMs: number;
    /** Paper bits round the landing; 0 none (the options page's variant B). */
    bits: number;
    bitsSpeed: Range;
    bitsMs: number;
    bitsGravity: number;
  };
  /** A plate parked in the tray: a lighter settle. */
  tray: { squash: number; ms: number };
  /** The chef sets a plate on the belt (`plateAdded` at the hatch): a small drop. */
  chef: { drop: number; ms: number; squash: number };
  /** Customers changing over (`customerLeft` and `customerSeated` in one tick): within about 0.3 s (Q13). */
  change: {
    style: 'walk' | 'hop' | 'pop';
    /** The arrival's time from the door to the seat (or its pop). */
    ms: number;
    /** Hop height (walk: each of two hops; hop: the one arc). */
    hopH: number;
    /** The leaver's way out. */
    outMs: number;
    /** The next in the queue stepping into the doorway. */
    doorMs: number;
  };
  /** An order complete (`orderComplete`): a burst of paper bits in the dishes' colours from the seat. */
  order: {
    bits: number;
    speed: number;
    lifeMs: number;
    gravity: number;
    /** Gold sparks added for a deluxe dish (Q16). */
    gold: number;
  };
  /** The last plate (Q11): a half-speed beat around its landing, into the win. */
  finish: {
    /** Real time the beat lasts; 0 none. */
    beatMs: number;
    /** The game's speed during the beat. */
    slow: number;
    /** The beat starts when the last plate's flight is this far along (0 to 1). */
    beatFrom: number;
    /** A white flash on the last plate as it lands, this long. */
    flash: boolean;
    flashMs: number;
  };
  /** The win (Q9: never makes the player wait; a tap jumps to the end). */
  win: {
    /** Confetti pieces on the board; the first burst waits `confettiMs` after the last landing. */
    confetti: number;
    confettiMs: number;
    confettiLifeMs: number;
    /** Each piece's sideways speed (either way, up to this) and its fall speed; the pull down. */
    confettiSpeedX: number;
    confettiSpeedY: Range;
    confettiGravity: number;
    /** The panel pops in from this size. */
    panelFrom: number;
    panelMs: number;
    /** The stars stamped one by one: from this size, each this long, this far apart, after the panel. */
    starFrom: number;
    starMs: number;
    starGapMs: number;
    /** The coin counter grows by this as each coin lands. */
    coinPulse: number;
    coinPulseMs: number;
  };
  // ---- Tier 2 (SB-T16 Done when 4) ----
  /** A frozen plate's frost cracks (`frostMelted`, a step left): ice shards; thawed (none left): shards and a glint. */
  frost: {
    shards: number;
    shardSpeed: number;
    shardMs: number;
    shardGravity: number;
    /** The glint: a white star that grows and fades over the plate, also on a tap refused for frost. */
    glintMs: number;
    glintSize: number;
  };
  /** A tap the rules refused shows its cause on top of the plate's shake: the full tray's holes flash red. */
  refused: {
    flashMs: number;
    /** A refused tap's flash (the tray's rings, the frost's glint) starts no sooner than this after the last one. */
    gapMs: number;
  };
  /** The overflow countdown: the chef jumps as it starts; each new number pops in. */
  warning: { alarmHop: number; alarmMs: number; countPop: number; countMs: number };
  /** A strike: the fallen plates flash white before they tumble. */
  strike: { flashMs: number };
  /** Camera shakes, only on a strike and a fail (Q7): time and strength (Phaser's fraction of the view). */
  shake: { strikeMs: number; strike: number; failMs: number; fail: number };
  /** Kit buttons bounce on release; panels pop in and drop out; scenes fade between levels and Home. */
  ui: {
    buttonBounce: number;
    buttonMs: number;
    panelFrom: number;
    panelMs: number;
    panelOutTo: number;
    panelOutMs: number;
    fadeOutMs: number;
    fadeInMs: number;
  };
  // ---- Tier 3 (SB-T16 Done when 5) ----
  /** Life at rest (Q10): the chef and the customers breathe, taller by `breathe` at the top, each out of step. */
  idle: {
    breathe: number;
    breatheMs: number;
    /** Customer spot i breathes over `breatheMs * (1 + spread * (i % 3))`, its phase `i * phaseStep` radians. */
    spread: number;
    phaseStep: number;
    /** The chef's phase in radians: off spot 0's, which shares his period. */
    chefPhase: number;
  };
  /** Home: a bought decor item drops into its slot with a burst; the new-dish card's dish pops in. */
  home: {
    drop: number;
    dropMs: number;
    /** It settles with a squash: flatter by this, there and back in twice `settleMs`. */
    settle: number;
    settleMs: number;
    burst: number;
    burstSpeed: Range;
    burstMs: number;
    burstGravity: number;
    cardFrom: number;
    cardMs: number;
    cardDelayMs: number;
  };
}

/** A particle range, as Phaser takes it. */
export interface Range {
  min: number;
  max: number;
}

export const MOTION: Motion = {
  tap: { pop: 1.15, popMs: 110, stretch: 0, ease: 0.6, puff: 6, puffMs: 280, puffSpeed: { min: 85, max: 130 }, arc: 70 },
  seat: {
    squash: 0.22,
    squashMs: 90,
    fadeMs: 150,
    bounce: 0.08,
    bounceMs: 220,
    cheerMs: 450,
    tick: 'draw',
    tickMs: 180,
    bits: 0,
    bitsSpeed: { min: 90, max: 150 },
    bitsMs: 380,
    bitsGravity: 240,
  },
  tray: { squash: 0.12, ms: 160 },
  chef: { drop: 44, ms: 180, squash: 0.18 },
  change: { style: 'walk', ms: 300, hopH: 14, outMs: 180, doorMs: 240 },
  order: { bits: 16, speed: 230, lifeMs: 620, gravity: 520, gold: 8 },
  finish: { beatMs: 330, slow: 0.5, beatFrom: 0.6, flash: false, flashMs: 90 },
  win: {
    confetti: 44,
    confettiMs: 250,
    confettiLifeMs: 1700,
    confettiSpeedX: 60,
    confettiSpeedY: { min: 40, max: 220 },
    confettiGravity: 260,
    panelFrom: 0.82,
    panelMs: 280,
    starFrom: 2.2,
    starMs: 200,
    starGapMs: 230,
    coinPulse: 0.28,
    coinPulseMs: 180,
  },
  frost: { shards: 12, shardSpeed: 200, shardMs: 460, shardGravity: 300, glintMs: 320, glintSize: 1.6 },
  // One flash of a third of a second, and a new one no sooner than that after the last: under three flashes a second
  // (WCAG 2.3.1, research section 9) even when taps repeat faster.
  refused: { flashMs: 340, gapMs: 340 },
  warning: { alarmHop: 12, alarmMs: 240, countPop: 1.4, countMs: 220 },
  strike: { flashMs: 110 },
  // The values LevelScene used before SB-T16 (SB-T07-Q26: the strike's smaller than the fail's).
  shake: { strikeMs: 260, strike: 0.006, failMs: 450, fail: 0.012 },
  ui: { buttonBounce: 0.08, buttonMs: 170, panelFrom: 0.86, panelMs: 220, panelOutTo: 0.9, panelOutMs: 130, fadeOutMs: 150, fadeInMs: 220 },
  // The chef half a breath off spot 0, which shares his period.
  idle: { breathe: 0.022, breatheMs: 2600, spread: 0.11, phaseStep: 1.9, chefPhase: Math.PI },
  home: {
    drop: 60,
    dropMs: 260,
    settle: 0.12,
    settleMs: 70,
    burst: 14,
    burstSpeed: { min: 110, max: 220 },
    burstMs: 600,
    burstGravity: 480,
    cardFrom: 0.3,
    cardMs: 280,
    cardDelayMs: 120,
  },
};

/**
 * The Motion switch (Q8, Done when 6): off means no camera shake, no confetti, no idle motion and thinner bursts; the
 * pops and the flights stay, since they say what happened.
 */
export function motionFor(on: boolean, base: Motion = MOTION): Motion {
  if (on) return base;
  const half = (n: number) => Math.ceil(n / 2);
  return withPatch(base, {
    tap: { puff: half(base.tap.puff) },
    order: { bits: half(base.order.bits), gold: half(base.order.gold) },
    win: { confetti: 0 },
    frost: { shards: half(base.frost.shards) },
    shake: { strike: 0, fail: 0 },
    idle: { breathe: 0 },
    home: { burst: half(base.home.burst) },
  });
}

type Patch<T> = { [K in keyof T]?: T[K] extends object ? Partial<T[K]> : T[K] };
export type MotionPatch = Patch<Motion>;

/** The table with a patch on top (a variant on the options page). */
export function withPatch(base: Motion, patch: MotionPatch): Motion {
  const out = { ...base } as Record<string, unknown>;
  for (const [k, v] of Object.entries(patch)) out[k] = { ...(base as unknown as Record<string, object>)[k], ...v };
  return out as unknown as Motion;
}

export type MomentId = 'tap' | 'seat' | 'chef' | 'change' | 'finish';

export interface Variant {
  id: string;
  label: string;
  /** What it does, in a line. */
  note: string;
  recommended?: boolean;
  patch: MotionPatch;
}

/** The options page's variants per moment (SB-T16-Q19, Q20). (b) is split in two: at a seat and in the tray; from the chef. */
export const VARIANTS: Record<MomentId, Variant[]> = {
  tap: [
    { id: 'A', label: 'A  Pop and puff', note: 'pops to 115%, eases into its arc, a puff on the belt', recommended: true, patch: {} },
    { id: 'B', label: 'B  Squash and stretch', note: 'squashes, stretches as it climbs, a puff', patch: { tap: { pop: 1, stretch: 0.22 } } },
    { id: 'C', label: 'C  Pop only', note: 'pops and eases, nothing on the belt', patch: { tap: { puff: 0 } } },
  ],
  seat: [
    { id: 'A', label: 'A  Squash, bounce, tick drawn', note: 'tray: a light settle', recommended: true, patch: {} },
    { id: 'B', label: 'B  A with a ring of paper bits', note: 'bits round the landing at a seat', patch: { seat: { bits: 8 } } },
    { id: 'C', label: 'C  Soft settle', note: 'small squash, no bounce, the tick pops in', patch: { seat: { squash: 0.1, bounce: 0, cheerMs: 0, tick: 'pop' }, tray: { squash: 0.06 } } },
  ],
  chef: [
    { id: 'A', label: 'A  Drop and settle', note: 'falls 26 px onto the belt, a small squash', recommended: true, patch: { chef: { drop: 26, ms: 150, squash: 0.12 } } },
    { id: 'B', label: 'B  Higher drop', note: 'falls 44 px, a firmer squash (picked, Q27)', patch: {} },
    { id: 'C', label: 'C  Settle only', note: 'no fall, a soft squash', patch: { chef: { drop: 0, ms: 150, squash: 0.08 } } },
  ],
  change: [
    { id: 'A', label: 'A  Walk over', note: 'leaver ducks; arrival hops twice from the door', recommended: true, patch: {} },
    { id: 'B', label: 'B  One hop', note: 'leaver slides off; arrival jumps in one arc', patch: { change: { style: 'hop', hopH: 46 } } },
    { id: 'C', label: 'C  Pop', note: 'leaver shrinks away; arrival pops in at the seat', patch: { change: { style: 'pop', ms: 260, outMs: 150 } } },
  ],
  finish: [
    { id: 'A', label: 'A  No beat', note: 'the last plate lands at full speed', patch: { finish: { beatMs: 0 } } },
    { id: 'B', label: 'B  Half-speed beat', note: 'a third of a second at half speed', recommended: true, patch: {} },
    { id: 'C', label: 'C  Beat and flash', note: 'the beat, the last plate flashes white', patch: { finish: { flash: true } } },
  ],
};
