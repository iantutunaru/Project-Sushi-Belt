// SB-T14 chat 2: labels and trial rows for tools/table_draft.probe.ts. The table itself is LEVEL_ROWS in
// src/data/levels.ts; a row being reworked is tried here first (VARIANTS, SB_VAR=1), its seed a start point.
import type { LevelRow } from '../src/core/generator';

/** What each level brings that is new (SB-T14-Q7, Q11); empty: a mix of what came before. */
export const NEW: Record<number, string> = {
  1: 'tapping (1 dish, 1 seat, hint always)',
  2: '2nd dish, 2nd seat',
  3: 'the tray (1 seat)',
  4: 'full belt, hatch warning',
  5: 'one stack; 3rd dish',
  6: 'plates nobody orders, digging',
  7: 'linked pair',
  8: '4th dish (rest)',
  9: 'frozen plate',
  10: 'pairs and frost, 3-slot tray',
  11: '5th dish (breather, 5-slot tray)',
  12: 'a dish nobody orders',
  13: '2 frozen',
  14: 'pairs and frost',
  15: 'pairs, 2 frost, 3-slot tray',
  16: '6th dish (breather, 5-slot tray)',
  17: 'a dish nobody orders and 4 pairs',
  18: '2 frozen',
  19: 'pairs and 2 frost',
  20: 'pairs, 2 frost, 3-slot tray',
};

/** Variants tried for one row at a time (SB_VAR=1 runs these instead of DRAFT). */
export const VARIANTS: LevelRow[] = [];
