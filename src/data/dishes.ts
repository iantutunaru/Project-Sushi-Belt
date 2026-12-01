// What each dish is called and its plate colour (docs/design/rules.md section 2, palette P1). Its look is an art frame
// (src/view/art.ts; the rim tinted in this colour by tools/build_sprites.py, SB-T15).
import type { DishId } from '../core/types';

export interface DishLook {
  name: string;
  colour: number;
}

export const DISHES: Record<DishId, DishLook> = {
  california: { name: 'California roll', colour: 0x3244a4 },
  salmonNigiri: { name: 'Salmon nigiri', colour: 0xcf2422 },
  salmonAvocado: { name: 'Salmon avocado maki', colour: 0xe6c957 },
  philadelphia: { name: 'Philadelphia roll', colour: 0x4e8364 },
  shrimpTempura: { name: 'Shrimp tempura roll', colour: 0x5d324b },
  dragon: { name: 'Dragon roll', colour: 0xe77ea3 },
};

export const DISH_IDS = Object.keys(DISHES) as DishId[];
