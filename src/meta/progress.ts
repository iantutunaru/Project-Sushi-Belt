// The player's progress (rules section 6) and every rule that changes it: a win's coins, the x2, buying and
// placing, the mock packs, the settings. Pure functions on a plain object, so the save can write it as it is and the
// tests need no browser. No Phaser, no DOM.
import type { DishId } from '../core/types';
import { DECOR_SLOTS, itemById, MOCK_PACKS, winCoins, type DecorSlot, type ShopItem } from './economy';

export interface Settings {
  sound: boolean;
  music: boolean;
  haptics: boolean;
  /** The Motion switch (SB-T16-Q8): off means no camera shake, no confetti, no idle motion, thinner bursts. */
  motion: boolean;
}

export interface Progress {
  /** The id of the next level to play (a level of `LEVELS`). */
  level: number;
  /** The last level that exists was won: the Level button says "More levels soon" and replays it (SB-T08-Q12). */
  finished: boolean;
  coins: number;
  /** Ids of bought items (src/meta/economy.ts). */
  owned: string[];
  /** The decor item shown in each slot, or null for an empty slot (SB-T08-Q3). */
  placed: Record<DecorSlot, string | null>;
  settings: Settings;
  /** The mock No ads pack: x2 and Continue reward at once (SB-T08-Q10). */
  noAds: boolean;
  /** The one Home detour to the first purchase has been made (SB-T08-Q8). */
  guided: boolean;
  /** A level was open when the page last saved: a reload returns to it (Done when 5). */
  inLevel: boolean;
  /** Dishes whose new-dish card was shown: once per dish, not on every retry (SB-T08-Q9). */
  cardsSeen: DishId[];
}

/** `motion`: the Motion switch's first position, from the device's reduced-motion setting (SB-T16-Q8). */
export function freshProgress(firstLevel: number, motion = true): Progress {
  return {
    level: firstLevel,
    finished: false,
    coins: 0,
    owned: [],
    placed: Object.fromEntries(DECOR_SLOTS.map((s) => [s, null])) as Record<DecorSlot, string | null>,
    settings: { sound: true, music: true, haptics: true, motion },
    noAds: false,
    guided: false,
    inLevel: false,
    cardsSeen: [],
  };
}

/** What a win changes: its coins (before any x2) and the next level. `next` is null after the last level. */
export function applyWin(p: Progress, win: { stars: number; hard: boolean; next: number | null }): number {
  const coins = winCoins(win.stars, win.hard);
  p.coins += coins;
  if (win.next === null) p.finished = true;
  else p.level = win.next;
  return coins;
}

/** The x2 ad watched: the win's coins once more. */
export function applyDouble(p: Progress, winCoinsPaid: number) {
  p.coins += winCoinsPaid;
}

export const owns = (p: Progress, id: string) => p.owned.includes(id);

/** Items on sale now: every decor item, and the deluxe version of each dish met so far (SB-T08-Q11). */
export function onSale(items: readonly ShopItem[], met: ReadonlySet<DishId>): ShopItem[] {
  return items.filter((i) => i.kind === 'decor' || met.has(i.dish));
}

/** The cheapest item on sale and not owned that the coins cover, or null (the Home dot, the first detour). */
export function cheapestAffordable(p: Progress, items: readonly ShopItem[], met: ReadonlySet<DishId>): ShopItem | null {
  const can = onSale(items, met).filter((i) => !owns(p, i.id) && i.price <= p.coins);
  return can.sort((a, b) => a.price - b.price)[0] ?? null;
}

export type BuyResult = 'bought' | 'owned' | 'short' | 'unknown';

/** Buy an item with coins. A decor item places itself in its slot (SB-T08-Q3). */
export function buy(p: Progress, id: string): BuyResult {
  const item = itemById(id);
  if (!item) return 'unknown';
  if (owns(p, id)) return 'owned';
  if (p.coins < item.price) return 'short';
  p.coins -= item.price;
  p.owned.push(id);
  if (item.kind === 'decor') p.placed[item.slot] = id;
  return 'bought';
}

/** Show an owned decor item in its slot (Collection's Place). False when it is not an owned decor item. */
export function place(p: Progress, id: string): boolean {
  const item = itemById(id);
  if (!item || item.kind !== 'decor' || !owns(p, id)) return false;
  p.placed[item.slot] = id;
  return true;
}

/** The dishes whose deluxe version is owned: they replace the plain one on the belt (rules section 2). */
export function deluxeDishes(p: Progress): Set<DishId> {
  const out = new Set<DishId>();
  for (const id of p.owned) {
    const item = itemById(id);
    if (item?.kind === 'deluxe') out.add(item.dish);
  }
  return out;
}

/** A mock pack "bought" (no payment is taken): its coins, or No ads. False for an unknown pack. */
export function grantPack(p: Progress, packId: string): boolean {
  const pack = MOCK_PACKS.find((k) => k.id === packId);
  if (!pack) return false;
  if (pack.coins > 0) p.coins += pack.coins;
  else p.noAds = true;
  return true;
}
