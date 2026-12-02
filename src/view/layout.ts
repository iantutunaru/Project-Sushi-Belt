// Every screen position of the board, in design pixels (540x960 portrait). Views read this and src/view/world.ts (the
// board in perspective, SB-T17-Q8: the belt, the tray, the seats and the chef are world points put on the screen by its
// camera); nothing else holds a coordinate (SB-T06-Q10). Order top to bottom: HUD, customers and door, counter with the
// tray, the belt with the chef inside it (rules section 1, SB-T06-Q3, Q9).
import { CAM, CHEF_SCREEN, COUNTDOWN_SCREEN, SEATS_SCREEN, WALL_FOOT_Y } from './world';

export const DESIGN_W = 540;
export const DESIGN_H = 960;

export const COLOURS = {
  /** Behind the board and outside the design column on wide screens. */
  backdrop: 0x1d2a33,
  wall: 0xf3e9d8,
  /** The floor behind the painted board (the render's background, t17_world.py compose). */
  floor: 0x170f0b,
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
  // SB-T17-Q41: the group recentred, 26 px right of SB-T08's places, for equal margins of 39 on the painted bar.
  pause: { x: 66, d: 54 },
  level: { x: 122 },
  /** The strike markers (SB-T07-Q24); `r` is the star's outer radius. */
  stars: { xs: [174, 206, 238], r: 14 },
  meter: { x: 266, w: 140, h: 18 },
  coins: { iconX: 436, textX: 454, r: 13 },
};

/**
 * The seated customers (SB-T17-Q15, Q22): x and the feet of the full-body frame (src/view/world.ts); the order bubble's
 * centre y over the head; the dish icons in it. The figure is 165 design px tall (world.ts CUSTOMER_H).
 */
const BUBBLE_H = 2 * 16 + 18;
export const SEATS = {
  xs: SEATS_SCREEN.map((p) => p.x),
  feet: SEATS_SCREEN[0].feet,
  bubbleY: SEATS_SCREEN[0].feet - 165 - BUBBLE_H / 2 - 8,
  iconR: 16,
  iconGap: 38,
};
/**
 * The door customer (SB-T17-Q23): full body at 0.65 in the doorway, feet on its floor; its bubble over the head; the
 * short curtain across the door frame's top (`curtainTop`, 106 wide). The doorway's middle in the backdrop: x 453.
 */
export const DOOR = { x: 453, feet: 236, faceScale: 0.65, bubbleY: 236 - 165 * 0.65 - (BUBBLE_H * 0.65) / 2 - 8, curtainTop: 93 };
/** The queue count (SB-T08-Q14), right of the doorway, centred on it vertically (SB-T17-Q7). */
export const DOOR_BADGE = { x: 521, y: 171, r: 18 };

/**
 * The decor (SB-T08-Q3; SB-T17-Q29 to Q32: one purchase shows several copies, SB-T15-Q17). Screen design px:
 * lanterns hang from a cord under the top beam (their top at `cordY` + 4), the wall picture by its top middle, plants
 * stand on the counter's ends (their base), the runner (the sign slot) lies on the counter (its painted frame's own
 * place, src/view/art.ts BOARD_LAYERS), the curtain across the door frame's top. `box` is each copy's area on Home
 * (the empty slot's outline and its tap zone).
 */
export const DECOR_LAYOUT = {
  cord: { x0: 0, x1: 400, y: 105 },
  lantern: { xs: [20, 162, 293, 390], top: 109, h: 58, w: 30 },
  wallArt: { x: 163, top: 108, w: 100, h: 70 },
  plant: { xs: [32, 508], base: 320, h: 90, w: 50 },
  curtain: { x: DOOR.x, top: DOOR.curtainTop, w: 106, h: 32 },
} as const;

/** The back wall's foot (the backdrop strip, 172 tall, stands on it). */
export const WALL_FOOT = WALL_FOOT_Y;

export const PLATE_R = 44;
/**
 * Taps land on the nearest plate within this distance of its centre, at a plate's design size (a generous tap area,
 * rules section 3); scaled with the plate by depth (SB-T17-Q8), 77 px near, 59 far.
 */
export const HIT_R = 64;

/**
 * The chef (SB-T15: the sprite, `h` tall at scale 1, about `w` wide; tools/build_sprites.py CHEF_H) standing in his lane
 * (src/view/world.ts CHEF_SCREEN): x, his centre y and his scale; `bubbleY` is the waiting plate's speech bubble over
 * his head; the countdown on a small placard on the station's front edge (SB-T17-Q14).
 */
export const CHEF = {
  x: CHEF_SCREEN.x,
  y: CHEF_SCREEN.centreY,
  s: CHEF_SCREEN.s,
  w: 110,
  h: 150,
  bubbleY: CHEF_SCREEN.headY - 72 / 2 - 6,
  bubbleW: 92,
  bubbleH: 72,
  count: { x: COUNTDOWN_SCREEN.x, y: COUNTDOWN_SCREEN.y, w: 38, h: 36 },
};

/**
 * Draw order of the board's parts (SB-T17): the backdrop and wall decor, the painted board, the customers, the
 * counter layer over them, what lies on the counter, the slats, then the plates by depth with the chef among them and
 * the station's front over him; the views' own overlays (bubbles, flights, the top bar) sit above, in each scene.
 */
export const BOARD_DEPTH = { backdrop: 4.5, wallDecor: 5, base: 6, customers: 7, doorCurtain: 7.5, counter: 8, runner: 8.2, holes: 8.3, tray: 8.4, plants: 8.5, slats: 9 };
/** A thing on the board at world depth y (plates, the chef): nearer is drawn later; 10.6 (far run) to 13.9 (near). */
export const depthAt = (y: number) => 10 + (2500 - y) * 0.005;
/** The far run's depth, for parts that must sit under every plate. */
export const FAR_DEPTH = depthAt(CAM.yf + 60);

/** The panel shown on win and fail. */
export const PANEL = { x: 270, y: 500, w: 440, h: 420 };

/** Home's look (SB-T08-Q2, SB-T17): the board at rest with the Level button and three round buttons. */
export interface HomeLayout {
  level: { x: number; y: number; w: number; h: number };
  round: { y: number; xs: readonly number[]; d: number; captionY: number };
  /** The washi panel behind the menu (SB-T17-Q43), by its centre; null for none. */
  panel: { x: number; y: number; w: number; h: number } | null;
  /** The painted logo (SB-T17-Q53) by its centre and width; null keeps the name in the top bar. */
  logo: { x: number; y: number; w: number } | null;
  /** A bottom bar (the top bar's cloth turned over) under the round buttons, their captions white on it. */
  bottomBar: { y: number; h: number } | null;
}

/** TEMPORARY (SB-T17 chat 12, Q54's option sheet): `?lay=1|2|3` picks a Home and panel layout; only the pick stays. */
export const LAYOUT_PICK = (() => {
  const v = typeof location === 'undefined' ? null : new URLSearchParams(location.search).get('lay');
  return v === '1' || v === '2' || v === '3' ? Number(v) : 0;
})();

const BOTTOM_BAR = { y: 880, h: 80 };
const BAR_ROUND = { y: 884, xs: [120, 270, 420], d: 70, captionY: 940 };
const HOME_LAYOUTS: Record<number, HomeLayout> = {
  // Today's: the washi panel over the station, the name in the top bar.
  0: {
    level: { x: 270, y: 600, w: 300, h: 100 },
    round: { y: 735, xs: [178, 270, 362], d: 74, captionY: 790 },
    panel: { x: 270, y: 675, w: 360, h: 300 },
    logo: null,
    bottomBar: null,
  },
  // 1: the logo big over the wall, Level over the station, a bottom bar.
  1: {
    level: { x: 270, y: 590, w: 320, h: 100 },
    round: BAR_ROUND,
    panel: null,
    logo: { x: 270, y: 215, w: 420 },
    bottomBar: BOTTOM_BAR,
  },
  // 2: the logo over the station, Level under it, a bottom bar; the wall and counter decor in view.
  2: {
    level: { x: 270, y: 705, w: 320, h: 100 },
    round: BAR_ROUND,
    panel: null,
    logo: { x: 270, y: 478, w: 400 },
    bottomBar: BOTTOM_BAR,
  },
  // 3: today's washi panel, lower, with the logo above it.
  3: {
    level: { x: 270, y: 650, w: 300, h: 100 },
    round: { y: 785, xs: [178, 270, 362], d: 74, captionY: 840 },
    panel: { x: 270, y: 725, w: 360, h: 300 },
    logo: { x: 270, y: 452, w: 340 },
    bottomBar: null,
  },
};
export const HOME: HomeLayout = HOME_LAYOUTS[LAYOUT_PICK];
/** The name in Home's top bar when there is no painted logo. */
export const HOME_TITLE = { x: 200, y: 40 };

/** Fit the design into a window: scale and the top-left offset of the design area, in window pixels. */
export function fitDesign(w: number, h: number) {
  const scale = Math.min(w / DESIGN_W, h / DESIGN_H);
  return { scale, x: (w - DESIGN_W * scale) / 2, y: (h - DESIGN_H * scale) / 2 };
}
