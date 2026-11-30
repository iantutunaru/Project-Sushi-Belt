// What each dish looks like. Plate colours from docs/design/rules.md section 2 (palette P1); the symbol is the
// placeholder shape that goes with the colour until SB-T10's sprites (SB-T06-Q8).
import type { DishId } from '../core/types';

export type PlaceholderSymbol = 'circle' | 'triangle' | 'square' | 'diamond' | 'star' | 'hexagon';

export interface DishLook {
  name: string;
  colour: number;
  symbol: PlaceholderSymbol;
}

export const DISHES: Record<DishId, DishLook> = {
  california: { name: 'California roll', colour: 0x3244a4, symbol: 'circle' },
  salmonNigiri: { name: 'Salmon nigiri', colour: 0xcf2422, symbol: 'triangle' },
  salmonAvocado: { name: 'Salmon avocado maki', colour: 0xe6c957, symbol: 'square' },
  philadelphia: { name: 'Philadelphia roll', colour: 0x4e8364, symbol: 'diamond' },
  shrimpTempura: { name: 'Shrimp tempura roll', colour: 0x5d324b, symbol: 'star' },
  dragon: { name: 'Dragon roll', colour: 0xe77ea3, symbol: 'hexagon' },
};

export const DISH_IDS = Object.keys(DISHES) as DishId[];
