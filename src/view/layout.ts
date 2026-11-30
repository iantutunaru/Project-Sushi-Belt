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
};

export const HUD = {
  y: 40,
  level: { x: 44, r: 24 },
  /** Queue faces from x: at most `max` faces, then a "+N" count (SB-T06-Q16; 6 since SB-T07-Q25). */
  faces: { x: 100, spacing: 22, r: 9, max: 6 },
  /** The strike markers, between the faces and the meter (SB-T07-Q25); `r` is the star's outer radius. */
  stars: { xs: [284, 312, 340], r: 13 },
  meter: { x: 360, w: 150, h: 18 },
};

export const SEATS = { y: 190, xs: [95, 225, 355], faceR: 38, bubbleY: 112, iconR: 16, iconGap: 38 };
export const DOOR = { x: 470, y: 196, w: 92, h: 128, faceScale: 0.8 };

export const COUNTER = { top: 252, bottom: 340 };
export const TRAY = { y: 296, x0: 150, gap: 80, slotR: 34, plateScale: 0.72 };

/** The belt's centre line: a rounded rectangle; plates ride on it. */
export const BELT = { left: 75, right: 465, top: 415, bottom: 875, r: 80, band: 104 };
export const PLATE_R = 44;
/** Taps land on the nearest plate within this distance of its centre (a generous tap area, rules section 3). */
export const HIT_R = 64;

/** The chef; `bubbleY` is the waiting plate's speech bubble above, `countY` the countdown below (SB-T06-Q15). */
export const CHEF = { x: 270, y: 650, r: 56, bubbleY: 532, bubbleW: 92, bubbleH: 72, countY: 752 };

/** The panel shown on win and fail. */
export const PANEL = { x: 270, y: 480, w: 400, h: 320 };

/** Fit the design into a window: scale and the top-left offset of the design area, in window pixels. */
export function fitDesign(w: number, h: number) {
  const scale = Math.min(w / DESIGN_W, h / DESIGN_H);
  return { scale, x: (w - DESIGN_W * scale) / 2, y: (h - DESIGN_H * scale) / 2 };
}
