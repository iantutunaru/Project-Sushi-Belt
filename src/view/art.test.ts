// The sprite sheets (SB-T15-Q3): built from the current masters, and holding every frame the code names.
import { createHash } from 'node:crypto';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { describe, expect, it } from 'vitest';
import { DISH_IDS } from '../data/dishes';
import { DECOR } from '../meta/economy';
import art1 from '../assets/sprites/art1.json';
import manifest from '../assets/sprites/manifest.json';
import { allowedTexture, ANGER_MARK, ANIMALS, artFrames, BACKDROP, cardPlate, chefFrame, COIN, customerFrame, decorFrame, deluxePlate, frostFrame, LOGO, PAIR_BOARD, PAW, plainPlate, STAR_D, STRIKE_STAR, STRIKE_STAR_LOST, UNKNOWN_PLATE } from './art';
import { CHEF } from './layout';

const ROOT = resolve(__dirname, '../..');

/** As tools/build_sprites.py `sha`: the first 16 hex of SHA-256, text with LF line ends. */
function sha(path: string) {
  let b = readFileSync(path);
  if (!path.endsWith('.png')) b = Buffer.from(b.toString('binary').replace(/\r\n/g, '\n'), 'binary');
  return createHash('sha256').update(b).digest('hex').slice(0, 16);
}

describe('sprite sheets', () => {
  it('were built from the masters and the build script as they are now (else run python tools/build_sprites.py)', () => {
    const stale = Object.entries(manifest.inputs).filter(([path, hash]) => sha(resolve(ROOT, path === 'script' ? 'tools/build_sprites.py' : path)) !== hash);
    expect(stale.map(([p]) => p)).toEqual([]);
  });

  it('hold every frame the game names', () => {
    const names = [
      ...DISH_IDS.flatMap((d) => [plainPlate(d), deluxePlate(d), cardPlate(d)]),
      UNKNOWN_PLATE,
      ...ANIMALS.flatMap((a) => (['waiting', 'happy', 'annoyed'] as const).map((m) => customerFrame(a, m))),
      ...(['calm', 'alarmed', 'happy'] as const).map(chefFrame),
      ...DECOR.map((d) => decorFrame(d.id)),
      COIN,
      PAW,
      LOGO,
      BACKDROP,
      ANGER_MARK,
      PAIR_BOARD,
      frostFrame(1),
      frostFrame(2),
      STRIKE_STAR,
      STRIKE_STAR_LOST,
    ];
    expect(names.filter((n) => !artFrames().has(n))).toEqual([]);
  });

  // The anger mark too (SB-T19): every seated customer is annoyed in the chef's countdown, which level 1 can reach; and
  // the strike stars, in the top bar from level 1 (SB-T19-Q8).
  it('put level 1 and 2 plates, the cast, the anger mark, the stars and the board in the first group', () => {
    const first = [plainPlate('california'), plainPlate('salmonNigiri'), customerFrame('bear', 'annoyed'), chefFrame('happy'), COIN, PAW, BACKDROP, ANGER_MARK, STRIKE_STAR, STRIKE_STAR_LOST];
    expect(first.filter((n) => artFrames().get(n) !== 'art1')).toEqual([]);
  });

  // The star's size is in two places (art.ts STAR_D, build_sprites.py STAR_D): the built frame, less its hard shadow
  // (5 design px), must be STAR_D across, or every star shows at a wrong size (SB-T19 chat 3's fresh read).
  it('built the strike star at the size the code scales it from', () => {
    const d = art1.meta.density;
    const f = (art1.frames as Record<string, { frame: { w: number; h: number } }>)[STRIKE_STAR].frame;
    expect(Math.abs(Math.max(f.w, f.h) - Math.round(5 * d) - STAR_D * d)).toBeLessThanOrEqual(1);
  });

  // The chef's bubble is sized in two places (layout.ts CHEF, build_sprites.py CHEF_BUBBLE): the built frame must be
  // the body and its tail at the size the code places it by (SB-T19-Q10).
  it("built the chef's bubble at the size the code places it by", () => {
    const d = art1.meta.density;
    const f = (art1.frames as Record<string, { frame: { w: number; h: number } }>)['kit:bubble:chef'].frame;
    expect(Math.abs(f.w - CHEF.bubbleW * d)).toBeLessThanOrEqual(1);
    expect(Math.abs(f.h - (CHEF.bubbleH + CHEF.bubbleTail) * d)).toBeLessThanOrEqual(1);
  });

  it('let the placeholder check pass the sheets and the code-drawn style parts only', () => {
    expect(['art1', 'art2', 'sketch:12', 'slat', 'hintRing'].every(allowedTexture)).toBe(true);
    // The placeholders SB-T15 removed (src/view/textures.ts before it).
    expect(['plate:california', 'plate:california:plain', 'plate:unknown', 'face', 'chef', 'hand', 'sketch:', 'sketch:x', '__MISSING'].some(allowedTexture)).toBe(false);
    // The looks SB-T19 made art: their old code-drawn texture keys.
    expect(['frost:1', 'frost:2', 'board', 'anger', 'star', 'starLost'].some(allowedTexture)).toBe(false);
  });
});
