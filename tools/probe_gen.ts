// Level specs for the SB-T07 probes (tools/*.probe.ts). The generator itself is the game's (src/core/generator.ts,
// `buildLevel`); this file keeps the probes' names and their base spec, so their recorded results still replay.
import { buildLevel, DISH_ORDER, type GenSpec } from '../src/core/generator';
import type { LevelDef } from '../src/core/level';

export { rng } from '../src/core/rng';
export const ALL_DISHES = [...DISH_ORDER];
export type GenCfg = GenSpec;

export const BASE_CFG: GenCfg = {
  dishes: 4,
  customers: 20,
  minOrder: 1,
  maxOrder: 3,
  disorder: 6,
  junk: 0,
  stackShare: 0,
  seats: 3,
  tray: 4,
  belt: 12,
  startPlates: 6,
  kitchen: 1.6,
  rush: { below: 4, seconds: 0.6 },
};

export function genLevel(c: GenCfg, seed: number): LevelDef {
  return buildLevel(c, seed);
}
