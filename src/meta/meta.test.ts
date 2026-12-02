import { describe, expect, it } from 'vitest';
import type { KeyValueStore } from '../analytics/log';
import type { LevelDef } from '../core/level';
import { LEVELS } from '../data/levels';
import { DECOR, DECOR_SLOTS, DELUXE, ITEMS, MOCK_PACKS, winCoins } from './economy';
import { levelAfter, metDishes, newDishesAt } from './flow';
import { applyDouble, applyWin, buy, cheapestAffordable, deluxeDishes, freshProgress, grantPack, onSale, place } from './progress';
import { clearProgress, loadProgress, SAVE_KEY, SAVE_VERSION, saveProgress } from './save';

class MemStore implements KeyValueStore {
  map = new Map<string, string>();
  getItem(k: string) {
    return this.map.get(k) ?? null;
  }
  setItem(k: string, v: string) {
    this.map.set(k, v);
  }
  removeItem(k: string) {
    this.map.delete(k);
  }
}

const isLevel = (id: number) => LEVELS.some((l) => l.id === id);

describe('economy (SB-T08-Q5, Q15)', () => {
  it('pays 5 a star, 10 a star on Hard, double with x2', () => {
    expect([3, 2, 1, 0].map((s) => winCoins(s, false))).toEqual([15, 10, 5, 0]);
    expect([3, 2, 1].map((s) => winCoins(s, true))).toEqual([30, 20, 10]);
    expect(winCoins(3, false, true)).toBe(30);
  });

  it('has two options in each of the five slots, one deluxe per dish, unique ids, the agreed total', () => {
    for (const slot of DECOR_SLOTS) expect(DECOR.filter((d) => d.slot === slot)).toHaveLength(2);
    expect(DELUXE).toHaveLength(6);
    expect(new Set(ITEMS.map((i) => i.id)).size).toBe(ITEMS.length);
    expect(ITEMS.reduce((n, i) => n + i.price, 0)).toBe(1050);
    expect(MOCK_PACKS.map((p) => p.id)).toEqual(['coins500', 'coins1500', 'coins5000', 'noAds']);
  });
});

describe('progress', () => {
  it('a win adds its coins and moves to the next level; x2 adds them again; the last level sets finished', () => {
    const p = freshProgress(1);
    expect(applyWin(p, { stars: 2, hard: false, next: 6 })).toBe(10);
    applyDouble(p, 10);
    expect(p.coins).toBe(20);
    expect(p.level).toBe(6);
    applyWin(p, { stars: 3, hard: true, next: null });
    expect(p.coins).toBe(50);
    expect(p.finished).toBe(true);
    expect(p.level).toBe(6);
  });

  it('buys with coins, places decor at once, refuses when short or owned', () => {
    const p = freshProgress(1);
    expect(buy(p, 'decor:lantern:0')).toBe('short');
    p.coins = 200;
    expect(buy(p, 'decor:lantern:0')).toBe('bought');
    expect(p.coins).toBe(160);
    expect(p.placed.lantern).toBe('decor:lantern:0');
    expect(buy(p, 'decor:lantern:0')).toBe('owned');
    expect(buy(p, 'nope')).toBe('unknown');
    expect(buy(p, 'decor:lantern:1')).toBe('bought');
    expect(p.placed.lantern).toBe('decor:lantern:1');
    expect(place(p, 'decor:lantern:0')).toBe(true);
    expect(p.placed.lantern).toBe('decor:lantern:0');
    expect(place(p, 'decor:plant:0')).toBe(false); // not owned
    p.coins = 10;
    expect(buy(p, 'deluxe:california')).toBe('short');
    p.coins += 100;
    expect(buy(p, 'deluxe:california')).toBe('bought');
    expect([...deluxeDishes(p)]).toEqual(['california']);
  });

  it('puts a deluxe dish on sale only once the dish is met, and finds the cheapest affordable item', () => {
    const p = freshProgress(1);
    const met = new Set(['california'] as const);
    expect(onSale(ITEMS, met).filter((i) => i.kind === 'deluxe').map((i) => i.id)).toEqual(['deluxe:california']);
    expect(cheapestAffordable(p, ITEMS, met)).toBeNull();
    p.coins = 45;
    expect(cheapestAffordable(p, ITEMS, met)?.id).toBe('decor:lantern:0');
  });

  it('grants mock packs: coins, or No ads', () => {
    const p = freshProgress(1);
    expect(grantPack(p, 'coins500')).toBe(true);
    expect(p.coins).toBe(500);
    grantPack(p, 'noAds');
    expect(p.noAds).toBe(true);
    expect(grantPack(p, 'x')).toBe(false);
  });
});

describe('save (Done when 5)', () => {
  it('round-trips the progress with a version number', () => {
    const store = new MemStore();
    const p = freshProgress(1);
    p.coins = 99;
    p.level = 8;
    p.owned = ['decor:sign:0'];
    p.placed.sign = 'decor:sign:0';
    p.settings.music = false;
    p.inLevel = true;
    saveProgress(store, p);
    expect(JSON.parse(store.getItem(SAVE_KEY)!).v).toBe(SAVE_VERSION);
    const back = loadProgress(store, 1, isLevel);
    expect(back.fresh).toBe(false);
    expect(back.progress).toEqual(p);
  });

  it('starts fresh without an error when storage is missing, blocked, empty, damaged or of another version', () => {
    expect(loadProgress(null, 1, isLevel).fresh).toBe(true);
    const throwing: KeyValueStore = {
      getItem: () => {
        throw new Error('blocked');
      },
      setItem: () => {
        throw new Error('blocked');
      },
      removeItem: () => {
        throw new Error('blocked');
      },
    };
    expect(loadProgress(throwing, 1, isLevel).fresh).toBe(true);
    expect(() => saveProgress(throwing, freshProgress(1))).not.toThrow();
    expect(() => clearProgress(throwing)).not.toThrow();
    const store = new MemStore();
    expect(loadProgress(store, 1, isLevel).fresh).toBe(true);
    store.setItem(SAVE_KEY, '{not json');
    expect(loadProgress(store, 1, isLevel).fresh).toBe(true);
    store.setItem(SAVE_KEY, JSON.stringify({ v: 999, progress: {} }));
    expect(loadProgress(store, 1, isLevel).fresh).toBe(true);
  });

  it('drops what does not fit: unknown items, decor not owned, a level that no longer exists, bad coins', () => {
    const store = new MemStore();
    store.setItem(SAVE_KEY, JSON.stringify({ v: SAVE_VERSION, progress: { level: 4242, coins: -5, owned: ['decor:plant:0', 'ghost'], placed: { plant: 'decor:plant:0', sign: 'decor:sign:1' } } }));
    const p = loadProgress(store, 1, isLevel).progress;
    expect(p.level).toBe(1);
    expect(p.coins).toBe(0);
    expect(p.owned).toEqual(['decor:plant:0']);
    expect(p.placed.plant).toBe('decor:plant:0');
    expect(p.placed.sign).toBeNull();
  });

  it('the Motion switch starts from the device setting and is kept in the save (SB-T16-Q8)', () => {
    expect(freshProgress(1).settings.motion).toBe(true);
    expect(freshProgress(1, false).settings.motion).toBe(false);
    const store = new MemStore();
    expect(loadProgress(store, 1, isLevel, false).progress.settings.motion).toBe(false);
    // A save from before the switch takes the device's setting; a saved choice wins over it.
    store.setItem(SAVE_KEY, JSON.stringify({ v: SAVE_VERSION, progress: { level: 1, settings: { sound: false, music: true, haptics: true } } }));
    expect(loadProgress(store, 1, isLevel, false).progress.settings.motion).toBe(false);
    expect(loadProgress(store, 1, isLevel, true).progress.settings.motion).toBe(true);
    const p = freshProgress(1, true);
    p.settings.motion = false;
    saveProgress(store, p);
    expect(loadProgress(store, 1, isLevel, true).progress.settings.motion).toBe(false);
  });

  it('reset removes the save', () => {
    const store = new MemStore();
    saveProgress(store, freshProgress(1));
    clearProgress(store);
    expect(store.getItem(SAVE_KEY)).toBeNull();
  });
});

describe('level flow', () => {
  const lv = (id: number, dishes: LevelDef['plates']): LevelDef => ({
    id,
    seats: 1,
    traySlots: 1,
    beltSpots: 4,
    startPlates: 0,
    kitchenSeconds: 1,
    plates: dishes,
    customers: [dishes],
  });
  const levels = [lv(1, ['california']), lv(2, ['california', 'salmonNigiri']), lv(5, ['salmonNigiri', 'salmonAvocado'])];

  it('gives the next level and null after the last', () => {
    expect(levelAfter(levels, 1)).toBe(2);
    expect(levelAfter(levels, 2)).toBe(5);
    expect(levelAfter(levels, 5)).toBeNull();
  });

  it('names a dish new on its first level, never on level 1', () => {
    expect(newDishesAt(levels, 1)).toEqual([]);
    expect(newDishesAt(levels, 2)).toEqual(['salmonNigiri']);
    expect(newDishesAt(levels, 5)).toEqual(['salmonAvocado']);
  });

  it('counts a dish as met once its level is behind the player (level 1 from the start)', () => {
    expect([...metDishes(levels, 1)]).toEqual(['california']);
    expect([...metDishes(levels, 2)]).toEqual(['california']);
    expect([...metDishes(levels, 5)].sort()).toEqual(['california', 'salmonNigiri']);
    expect(metDishes(levels, 5, true).size).toBe(3);
  });

  it('works on the shipped table', () => {
    expect(levelAfter(LEVELS, LEVELS[0].id)).toBe(LEVELS[1].id);
    expect(levelAfter(LEVELS, LEVELS.at(-1)!.id)).toBeNull();
  });
});
