// The meta layer as the screens use it: the progress, its save after every change, and the meta's analytics events
// (rules section 10: ad_offer, shop_open, mock_purchase, item_buy). One instance for the page, made in main.ts and
// handed to the scenes through the game registry. No Phaser, no DOM.
import type { EventLog, KeyValueStore } from '../analytics/log';
import type { LevelDef } from '../core/level';
import type { DishId } from '../core/types';
import { itemById, ITEMS, MOCK_PACKS, winCoins, type ShopItem } from './economy';
import { levelAfter, metDishes, newDishesAt } from './flow';
import * as P from './progress';
import { clearProgress, loadProgress, saveProgress } from './save';

export type AdPlacement = 'x2' | 'continue';

export class Meta {
  progress: P.Progress;
  /** No save was found at load: the first visit (straight into level 1 with the logo, rules section 7). */
  readonly firstVisit: boolean;
  private listeners = new Set<() => void>();

  constructor(
    readonly levels: readonly LevelDef[],
    private store: KeyValueStore | null,
    private log: EventLog | null,
    /** The Motion switch's first position: off when the device asks for reduced motion (SB-T16-Q8). */
    private motionDefault = true,
  ) {
    const loaded = loadProgress(store, levels[0].id, (id) => levels.some((l) => l.id === id), motionDefault);
    this.progress = loaded.progress;
    this.firstVisit = loaded.fresh;
  }

  /** Called after every change (the coin counters, the dots). */
  onChange(fn: () => void): () => void {
    this.listeners.add(fn);
    return () => this.listeners.delete(fn);
  }

  private changed() {
    saveProgress(this.store, this.progress);
    for (const fn of this.listeners) fn();
  }

  get coins() {
    return this.progress.coins;
  }

  /** The level the Level button opens: the next one, or the last one again once all are won (SB-T08-Q12). */
  get levelToPlay(): LevelDef {
    return this.levels.find((l) => l.id === this.progress.level) ?? this.levels[0];
  }

  /** Dishes the player has met (Collection, deluxe on sale). */
  get met(): Set<DishId> {
    return metDishes(this.levels, this.progress.level, this.progress.finished);
  }

  get deluxe(): Set<DishId> {
    return P.deluxeDishes(this.progress);
  }

  /** The cheapest item the coins cover now, or null: the Home dot and the first detour (SB-T08-Q8). */
  get affordable(): ShopItem | null {
    return P.cheapestAffordable(this.progress, ITEMS, this.met);
  }

  /** The new-dish card's dishes for this level, once per dish (SB-T08-Q9); marks them seen. */
  takeNewDishCard(levelId: number): DishId[] {
    const fresh = newDishesAt(this.levels, levelId).filter((d) => !this.progress.cardsSeen.includes(d));
    if (fresh.length) {
      this.progress.cardsSeen.push(...fresh);
      this.changed();
    }
    return fresh;
  }

  /** A level opened: a reload now returns to it (Done when 5). */
  enterLevel() {
    this.progress.inLevel = true;
    this.changed();
  }

  /** Back on Home. */
  leaveLevel() {
    this.progress.inLevel = false;
    this.changed();
  }

  /** A win of `level`: pays its coins (returned, before any x2) and moves to the next level. */
  win(level: LevelDef, stars: number): number {
    let coins: number;
    if (level.id === this.progress.level) {
      coins = P.applyWin(this.progress, { stars, hard: !!level.hard, next: levelAfter(this.levels, level.id) });
    } else {
      // A level other than the one in progress (opened by the `level` link parameter) pays but does not move on.
      coins = winCoins(stars, !!level.hard);
      this.progress.coins += coins;
    }
    this.changed();
    return coins;
  }

  /** The x2 ad watched: the win's coins once more. */
  double(paid: number) {
    P.applyDouble(this.progress, paid);
    this.changed();
  }

  /** The rewarded-ad offer left the screen (rules section 10): shown = the mock ad opened, watched = its reward given. */
  adOffer(placement: AdPlacement, shown: boolean, watched: boolean) {
    this.log?.log('ad_offer', { placement, shown, watched });
  }

  buy(id: string): P.BuyResult {
    const r = P.buy(this.progress, id);
    if (r === 'bought') {
      const item = itemById(id)!;
      this.log?.log('item_buy', { kind: item.kind, id, price: item.price });
      this.changed();
    }
    return r;
  }

  place(id: string): boolean {
    const ok = P.place(this.progress, id);
    if (ok) this.changed();
    return ok;
  }

  shopOpened() {
    this.log?.log('shop_open');
  }

  /** A mock pack confirmed on the "no payment is taken" sheet. */
  grantPack(packId: string): boolean {
    const ok = P.grantPack(this.progress, packId);
    if (ok) {
      this.log?.log('mock_purchase', { pack: packId });
      this.changed();
    }
    return ok;
  }

  packOwned(packId: string): boolean {
    return packId === 'noAds' && this.progress.noAds;
  }

  get packs() {
    return MOCK_PACKS;
  }

  setSetting(key: keyof P.Settings, on: boolean) {
    this.progress.settings[key] = on;
    this.changed();
  }

  /** The first purchase's Home detour is due (SB-T08-Q8): not made yet and something is affordable. */
  get detourDue(): boolean {
    return !this.progress.guided && !!this.affordable;
  }

  markGuided() {
    this.progress.guided = true;
    this.changed();
  }

  /** Reset progress (Settings, after the confirm): the save is removed and the game starts as a first visit. */
  reset() {
    clearProgress(this.store);
    this.progress = P.freshProgress(this.levels[0].id, this.motionDefault);
    for (const fn of this.listeners) fn();
  }
}
