// The game's art (SB-T15): the two sprite sheets built from SB-T10's masters by tools/build_sprites.py, their frame
// names, and their loading in two groups (SB-T15-Q4): `art1` before the first tap (level 1's board), `art2` behind
// play (the later dishes, the deluxe dishes, the decor). Every frame is cut at ART_DENSITY device pixels per design
// pixel with the hard shadow baked in and a pivot where the game places it, so an image shows at its design size
// with `setScale(k * ART_SCALE)` and needs no origin.
import type * as Phaser from 'phaser';
import type { DishId } from '../core/types';
import art1Atlas from '../assets/sprites/art1.json';
import art1Url from '../assets/sprites/art1.webp?url';
import art2Atlas from '../assets/sprites/art2.json';
import art2Url from '../assets/sprites/art2.webp?url';
import boardAtlas from '../assets/sprites/board.json';
import boardUrl from '../assets/sprites/board.webp?url';

export const ART_DENSITY = art1Atlas.meta.density;
/** Scale that shows an art frame at its design size. */
export const ART_SCALE = 1 / ART_DENSITY;

/**
 * The sheets: `art1` and `art2` (the two load groups), and `boardSheet` (SB-T17): the painted board's layers, the tray
 * hole and the runners at the render's own density (2 device px per design px); it loads with `art1`.
 */
export type ArtGroup = 'art1' | 'art2' | 'boardSheet';
interface Atlas {
  frames: Record<string, unknown>;
  meta: { density: number };
}
const SHEETS: Record<ArtGroup, { url: string; atlas: Atlas }> = {
  art1: { url: art1Url, atlas: art1Atlas },
  art2: { url: art2Url, atlas: art2Atlas },
  boardSheet: { url: boardUrl, atlas: boardAtlas },
};
/** Frame name -> the sheet that holds it. */
const SHEET_OF = new Map<string, ArtGroup>();
for (const g of ['art1', 'art2', 'boardSheet'] as const) for (const f of Object.keys(SHEETS[g].atlas.frames)) SHEET_OF.set(f, g);

/** Scale that shows a frame at its design size (its sheet's density; `ART_SCALE` for art1 and art2). */
export const artScale = (key: string) => 1 / SHEETS[SHEET_OF.get(key) ?? 'art1'].atlas.meta.density;

/** The painted board's layers (SB-T17, art/pipeline/t17_layers.py): frame name and its top-left in design px. */
export const BOARD_LAYERS = boardAtlas.meta.layers;
export const BOARD_BASE = 'board:base';
export const BOARD_COUNTER = 'board:counter';
export const BOARD_FRONT = 'board:front';
/** A tray hole (SB-T17-Q47), placed by its centre. */
export const TRAY_HOLE = 'board:hole';
/** The plain short curtain always in the doorway (SB-T17-Q12, Q23); a bought curtain replaces it. */
export const CURTAIN_PLAIN = 'curtainPlain';

/** Every frame name in the sheets (the tests check the code's names against it). */
export const artFrames = (): ReadonlyMap<string, ArtGroup> => SHEET_OF;

export const ANIMALS = ['cat', 'tanuki', 'fox', 'rabbit', 'bear'] as const;
export type Animal = (typeof ANIMALS)[number];
export type CustomerMood = 'waiting' | 'happy' | 'annoyed';
export type ChefMood = 'calm' | 'alarmed' | 'happy';

export const COIN = 'coin';
export const PAW = 'paw';
/** The painted logo, "Sushi Parade" (SB-T17-Q53), 440 design px wide at ART_SCALE. */
export const LOGO = 'logo';
export const BACKDROP = 'backdrop';
export const UNKNOWN_PLATE = 'plate:unknown';
export const plainPlate = (dish: DishId) => `plate:${dish}:plain`;
export const deluxePlate = (dish: DishId) => `plate:${dish}:deluxe`;
/** The new-dish card's plate, cut at 1.5x a belt plate so it is sharp at that size (SB-T15-Q10); always plain. */
export const cardPlate = (dish: DishId) => `card:${dish}`;
export const customerFrame = (animal: Animal, mood: CustomerMood) => `cust:${animal}:${mood}`;
export const chefFrame = (mood: ChefMood) => `chef:${mood}`;
/** The anger mark beside an annoyed customer's head (SB-T19-Q4), placed by its centre; in art1 (level 1's countdown). */
export const ANGER_MARK = 'anger';
/** The linked pair's board (SB-T14-Q1, SB-T19-Q5), PAIR.boardW x boardH, placed by the board's centre; in art2. */
export const PAIR_BOARD = 'pairBoard';
/** The strike stars (SB-T07-Q24, a sprite since SB-T19-Q8): kept and lost, one shape; placed by the shape's centre. */
export const STRIKE_STAR = 'star';
export const STRIKE_STAR_LOST = 'starLost';
/** The star frame's larger side in design pixels (tools/build_sprites.py STAR_D): the Win panel's size. */
export const STAR_D = 92;
/** Scale that shows a star frame `d` design pixels across (its sticker's larger side). */
export const starScale = (d: number) => (d / STAR_D) * ART_SCALE;
/** Frost over a frozen plate by melting steps left (SB-T14-Q2, Q17; SB-T19-Q6): 2 whole, 1 cracked; flattened to the
 * plate's ellipse, placed by its centre; in art2. */
export const frostFrame = (steps: number) => `frost:${Math.min(2, Math.max(1, steps))}`;
/** A decor item's frame is its id (`decor:<slot>:<option>`, src/meta/economy.ts). */
export const decorFrame = (id: string) => id;
/** A decor item's picture in the shop: its frame, except the runners, shown flat (`shop:sign:<option>`, SB-T17-Q34). */
export const shopFrame = (id: string) => (id.startsWith('decor:sign:') ? `shop:sign:${id.slice('decor:sign:'.length)}` : id);

/** The dishes whose deluxe version is bought (rules section 2): their plates play with the deluxe look. */
let deluxeOwned: ReadonlySet<DishId> = new Set();
export function setDeluxe(owned: ReadonlySet<DishId>) {
  deluxeOwned = new Set(owned);
}
/** The plate as it plays: the deluxe look once bought, else the plain one. */
export const plateKey = (dish: DishId) => (deluxeOwned.has(dish) ? deluxePlate(dish) : plainPlate(dish));

/** The customer's animal: fixed by its place in the queue and the level, so neighbours in a queue differ. */
export const animalOf = (customerIndex: number, levelId: number): Animal => ANIMALS[(customerIndex * 2 + levelId) % ANIMALS.length];

/** True when `key` is an art frame (else a texture baked in code, src/view/sketch.ts, or one Phaser makes). */
export const isArt = (key: string) => SHEET_OF.has(key);

/** An image of an art frame or of a code-drawn texture; an art frame takes its pivot as origin. */
export function addLook(scene: Phaser.Scene, x: number, y: number, key: string): Phaser.GameObjects.Image {
  const sheet = SHEET_OF.get(key);
  return sheet ? scene.add.image(x, y, sheet, key) : scene.add.image(x, y, key);
}

/**
 * A nine-slice of an art frame (SB-T17's kit, SB-T15-Q15): `w` x `h` design px, its corners `m` design px kept at their
 * painted size. A size smaller than two corners is drawn larger and scaled down, so a corner is never cut.
 */
export function addSlice(scene: Phaser.Scene, x: number, y: number, key: string, w: number, h: number, m: number): Phaser.GameObjects.NineSlice {
  const d = 1 / artScale(key);
  const f = Math.max(1, (2 * m) / w, (2 * m) / h);
  const c = m * d;
  return scene.add.nineslice(x, y, SHEET_OF.get(key) ?? 'art1', key, w * d * f, h * d * f, c, c, c, c).setScale(artScale(key) / f);
}

/** Change a nine-slice's frame (frames of one kind share their size and corners, src/ui/kit.ts). */
export function setSliceLook(ns: Phaser.GameObjects.NineSlice, key: string) {
  if (ns.frame.name !== key) ns.setFrame(key);
  return ns;
}

/** Change an image's look (an art frame's pivot becomes its origin). */
export function setLook(img: Phaser.GameObjects.Image, key: string): Phaser.GameObjects.Image {
  const sheet = SHEET_OF.get(key);
  if (sheet) {
    if (img.texture.key !== sheet || img.frame.name !== key) img.setTexture(sheet, key);
  } else if (img.texture.key !== key) img.setTexture(key);
  return img;
}

/** Queue a group's sheet on a scene's loader (the atlas data is in the bundle); `art1` brings the board sheet. */
export function queueArt(load: Phaser.Loader.LoaderPlugin, group: 'art1' | 'art2') {
  for (const g of group === 'art1' ? (['art1', 'boardSheet'] as const) : ([group] as const))
    if (!load.scene.textures.exists(g)) load.atlas(g, SHEETS[g].url, SHEETS[g].atlas);
}

export const artReady = (scene: Phaser.Scene, group: 'art1' | 'art2' = 'art2') => scene.textures.exists(group);

/** The coin frame's coin diameter in design pixels (tools/build_sprites.py COIN_D). */
const COIN_D = 60;
/** Scale that shows the coin frame with radius `r` design pixels. */
export const coinScale = (r: number) => ((2 * r) / COIN_D) * ART_SCALE;

/** Every texture key the game draws in code or Phaser makes; anything else must be art. */
export const CODE_TEXTURES: readonly string[] = ['__DEFAULT', '__WHITE', '__NORMAL',
  // Code-drawn shapes baked into textures (src/view/sketch.ts): the slat, the chef's glow, the hint's rings, the order
  // bubbles' tick, the top bar's meter.
  'slat', 'chefGlow', 'hintDisc', 'hintRing', 'tick', 'meter:on', 'meter:warn', 'meter:off', 'meter:frame',
  // SB-T17: the countdown's placard, the lanterns' cord.
  'chefCount', 'decorCord'];
/** Baked by size: a Sketch, the door badge's pill by its width. */
const SIZED_TEXTURE = /^(sketch:\d+|doorBadge:\d+)$/;
/** The texture keys an image may show: the two sheets and the code-drawn style parts (the placeholder check). */
export const allowedTexture = (key: string) => key === 'art1' || key === 'art2' || key === 'boardSheet' || CODE_TEXTURES.includes(key) || SIZED_TEXTURE.test(key);

/** Game event sent once `art2` has loaded. */
export const ART2_READY = 'art2-ready';
