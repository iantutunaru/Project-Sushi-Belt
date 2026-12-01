// The meta layer's numbers (rules section 6): coins for a win and the price of everything coins buy. Pure data and
// arithmetic, no Phaser, no DOM. The prices come from the price table in docs/tickets/closed/SB-T08-meta-screens.md
// (tools/price_table.probe.ts prints it), not from feel.
import type { DishId } from '../core/types';

/** Coins for each star kept at a win, on a normal and on a Hard level (SB-T08-Q5). */
export const COINS_PER_STAR = { normal: 5, hard: 10 } as const;

/** Coins a win pays: per star kept; the x2 ad doubles it. A fail pays nothing. */
export function winCoins(stars: number, hard: boolean, doubled = false): number {
  const base = Math.max(0, stars) * (hard ? COINS_PER_STAR.hard : COINS_PER_STAR.normal);
  return doubled ? base * 2 : base;
}

/** The five decor slots, behind the customers in every level and on Home (SB-T08-Q3), in screen order. */
export const DECOR_SLOTS = ['lantern', 'wallArt', 'plant', 'sign', 'curtain'] as const;
export type DecorSlot = (typeof DECOR_SLOTS)[number];

export interface DecorItem {
  kind: 'decor';
  id: string;
  slot: DecorSlot;
  /** The option's place in its slot, from 0 (two options a slot, SB-T08-Q3). */
  option: number;
  name: string;
  price: number;
}

export interface DeluxeItem {
  kind: 'deluxe';
  id: string;
  dish: DishId;
  name: string;
  price: number;
}

export type ShopItem = DecorItem | DeluxeItem;

const decor = (slot: DecorSlot, option: number, name: string, price: number): DecorItem => ({
  kind: 'decor',
  id: `decor:${slot}:${option}`,
  slot,
  option,
  name,
  price,
});
const deluxe = (dish: DishId, name: string, price: number): DeluxeItem => ({ kind: 'deluxe', id: `deluxe:${dish}`, dish, name, price });

/** Everything coins buy. Prices: SB-T08-Q15, the middle set of the price table (tuning). Two options a slot (SB-T08-Q3);
 * a third is one more row here and a rerun of tools/price_table.probe.ts. */
export const DECOR: readonly DecorItem[] = [
  decor('lantern', 0, 'Red lantern', 40),
  decor('lantern', 1, 'Paper lantern', 75),
  decor('wallArt', 0, 'Wave print', 45),
  decor('wallArt', 1, 'Mount Fuji print', 80),
  decor('plant', 0, 'Bamboo pot', 50),
  decor('plant', 1, 'Bonsai', 85),
  decor('sign', 0, 'Indigo runner', 55),
  decor('sign', 1, 'Red runner', 90),
  decor('curtain', 0, 'Indigo curtain', 60),
  decor('curtain', 1, 'Wave curtain', 95),
];

export const DELUXE: readonly DeluxeItem[] = [
  deluxe('california', 'Crispy California', 50),
  deluxe('salmonNigiri', 'Torched salmon nigiri', 55),
  deluxe('salmonAvocado', 'Deluxe salmon avocado', 60),
  deluxe('philadelphia', 'Deluxe Philadelphia', 65),
  deluxe('shrimpTempura', 'Deluxe shrimp tempura', 70),
  deluxe('dragon', 'Ruby dragon', 75),
];

export const ITEMS: readonly ShopItem[] = [...DECOR, ...DELUXE];

export const itemById = (id: string): ShopItem | undefined => ITEMS.find((i) => i.id === id);

/** The mock shop's packs (SB-T08-Q10): made-up prices, no payment is taken. */
export interface MockPack {
  id: string;
  name: string;
  /** Coins granted, or 0 for No ads. */
  coins: number;
  price: string;
}

export const MOCK_PACKS: readonly MockPack[] = [
  { id: 'coins500', name: 'Handful of coins', coins: 500, price: '$0.99' },
  { id: 'coins1500', name: 'Bag of coins', coins: 1500, price: '$2.99' },
  { id: 'coins5000', name: 'Chest of coins', coins: 5000, price: '$7.99' },
  { id: 'noAds', name: 'No ads', coins: 0, price: '$3.99' },
];
