// Every screen position of the board, in design pixels (540x960 portrait). Views read this; nothing else holds a
// coordinate (SB-T06-Q10). Order top to bottom: HUD, customers and door, counter with the tray, the belt with the
// chef inside it (rules section 1, SB-T06-Q3, Q9).

export const DESIGN_W = 540;
export const DESIGN_H = 960;

export const COLOURS = {
  /** Behind the board and outside the design column on wide screens. */
  backdrop: 0x1d2a33,
  wall: 0xf3e9d8,
  ink: 0x1b1d2a,
  counter: 0xc79a62,
  counterEdge: 0x8a6238,
  /** Belt surface washi cream, indigo frame only (SB-T03-Q3). */
  beltSurface: 0xefe3cc,
  beltFrame: 0x2b3a67,
  beltSlat: 0xd9c9ab,
  /** An empty segment of the HUD's belt fill meter. */
  meterEmpty: 0x16203d,
  white: 0xffffff,
  skin: 0xf2d2b0,
  warn: 0xd8342c,
  tick: 0x2f8f4e,
  /** The tap hint's pulsing ring. */
  hint: 0xffe066,
  /** A strike marker kept, and one lost (SB-T07-Q24). */
  star: 0xf6c13b,
  starLost: 0x8a8f9c,
  /** The linked pair's wooden board (SB-T14-Q1; placeholder, rules section 8: drawn in code). */
  board: 0xa8743f,
  boardGrain: 0x7a5028,
  /** Frost over a frozen plate (SB-T14-Q2). */
  ice: 0xc4e8f7,
  iceEdge: 0x4f9fcf,
};

/** A linked pair on the belt (SB-T14-Q1): two smaller plates side by side along the belt, on one board. */
export const PAIR = {
  /** Each plate's distance from the spot's centre, along the belt. */
  dx: 31,
  /** Plate size against a single plate. */
  scale: 0.68,
  /** The board under both plates. */
  boardW: 140,
  boardH: 78,
};

/**
 * The top bar (SB-T08-Q4, Q13): the Pause button, the level number, the strike stars, the belt fill meter, the
 * coins. The queue count moved to the door (SB-T08-Q14).
 */
export const HUD = {
  y: 40,
  /** Height of the indigo bar. */
  h: 80,
  pause: { x: 40, d: 54 },
  level: { x: 96 },
  /** The strike markers (SB-T07-Q24); `r` is the star's outer radius. */
  stars: { xs: [148, 180, 212], r: 14 },
  meter: { x: 240, w: 140, h: 18 },
  coins: { iconX: 410, textX: 428, r: 13 },
};

export const SEATS = { y: 190, xs: [95, 225, 355], faceR: 38, bubbleY: 112, iconR: 16, iconGap: 38 };
export const DOOR = { x: 470, y: 196, w: 92, h: 128, faceScale: 0.8 };
/**
 * The queue count on the door (SB-T08-Q14): "+N" customers behind the door customer. At the door's lower-left
 * corner, because the door customer's order bubble covers its top-left.
 */
export const DOOR_BADGE = { x: 424, y: 236, r: 18 };

/**
 * The five decor slots (SB-T08-Q3), centre and size, behind the customers in every level and on Home. Kept clear of
 * the seats' faces and of the order bubbles where they can be.
 */
export const DECOR_SPOTS = {
  lantern: { x: 28, y: 140, w: 36, h: 76 },
  wallArt: { x: 160, y: 142, w: 56, h: 66 },
  plant: { x: 290, y: 210, w: 46, h: 84 },
  sign: { x: 468, y: 108, w: 104, h: 34 },
  curtain: { x: 470, y: 154, w: 88, h: 40 },
} as const;

export const COUNTER = { top: 252, bottom: 340 };
export const TRAY = { y: 296, x0: 150, gap: 80, slotR: 34, plateScale: 0.72 };

/** The belt's centre line: a rounded rectangle; plates ride on it. */
export const BELT = { left: 75, right: 465, top: 415, bottom: 875, r: 80, band: 104 };
export const PLATE_R = 44;
/** Taps land on the nearest plate within this distance of its centre (a generous tap area, rules section 3). */
export const HIT_R = 64;

/**
 * The chef (SB-T15: the sprite, `h` tall and about `w` wide, centred on x, y; tools/build_sprites.py CHEF_H); `bubbleY`
 * is the waiting plate's speech bubble above, its tail at the chef's head, `countY` the countdown below (SB-T06-Q15).
 */
export const CHEF = { x: 270, y: 652, w: 110, h: 150, bubbleY: 532, bubbleW: 92, bubbleH: 72, countY: 770 };

/** The panel shown on win and fail. */
export const PANEL = { x: 270, y: 500, w: 440, h: 420 };

/** Home (SB-T08-Q2): the board at rest, the Level button where the chef stands, three round buttons under it. */
export const HOME = {
  level: { x: 270, y: 600, w: 300, h: 100 },
  round: { y: 735, xs: [178, 270, 362], d: 74, captionY: 790 },
  logo: { x: 200, y: 40 },
};

/** Fit the design into a window: scale and the top-left offset of the design area, in window pixels. */
export function fitDesign(w: number, h: number) {
  const scale = Math.min(w / DESIGN_W, h / DESIGN_H);
  return { scale, x: (w - DESIGN_W * scale) / 2, y: (h - DESIGN_H * scale) / 2 };
}
