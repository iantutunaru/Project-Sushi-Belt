// SB-T08's price table (Done when 4): coins earned level by level, with and without the x2 ad, against every price
// in src/meta/economy.ts. A player who buys the cheapest item they can afford after each win; prints the level
// and the play time of each purchase, the first purchase (the 5-minute pacing check, SB-T01-Q2) and the level
// where everything is bought (must be after level 20).
// Run: npx vitest run --config vitest.probe.config.ts --reporter=verbose tools/price_table.probe.ts
//
// The time model (SB-T14 chat 2 measured the levels):
// - levels 1 to 20: the length planner's time (a look every 0.75 s, the user's round 2 speed, within about 15% of
//   the user's times; SB-T07-Q32), from `npm run levels`; after level 20, their mean over levels 11 to 20, 54 s;
// - each win's panel 6 s; the x2 ad adds 7 s (5 s countdown, close, the count-up again);
// - every 5th level from 10 is Hard (rules section 5); stars: 3 on every level (careful play), and a second run
//   with a star lost on every Hard level and one level in four;
// - a dish's deluxe version is on sale from the level the dish enters (SB-T14-Q7: 1, 2, 5, 8, 11, 16).
import { test } from 'vitest';
import type { DishId } from '../src/core/types';
import { ITEMS as GAME_ITEMS, winCoins, type ShopItem } from '../src/meta/economy';

// SB_PRICES=<id>=<price>,... tries another price list without editing the game's (the option sheet's rows).
const override = new Map((process.env.SB_PRICES ?? '').split(',').filter(Boolean).map((kv) => kv.split('=') as [string, string]));
const ITEMS: ShopItem[] = GAME_ITEMS.map((i) => (override.has(i.id) ? { ...i, price: Number(override.get(i.id)) } : i));

const DISH_ENTERS: Record<DishId, number> = { california: 1, salmonNigiri: 2, salmonAvocado: 5, philadelphia: 8, shrimpTempura: 11, dragon: 16 };
const LENGTHS = [0, 5, 5, 13, 18, 9, 33, 46, 33, 43, 46, 45, 47, 51, 61, 57, 48, 56, 60, 63, 49];
const playSeconds = (lv: number) => LENGTHS[lv] ?? 54;
const hard = (lv: number) => lv >= 10 && lv % 5 === 0;
const PANEL_S = 6;
const AD_S = 7;
const SHOP_VISIT_S = 20;

interface Buy { level: number; seconds: number; item: ShopItem }

function run(doubled: boolean, starsAt: (lv: number) => number, maxLevel = 80) {
  let coins = 0;
  let seconds = 0;
  const owned = new Set<string>();
  const buys: Buy[] = [];
  const earnedBy: number[] = [];
  let earned = 0;
  for (let lv = 1; lv <= maxLevel && owned.size < ITEMS.length; lv++) {
    seconds += playSeconds(lv) + PANEL_S + (doubled ? AD_S : 0);
    const c = winCoins(starsAt(lv), hard(lv), doubled);
    coins += c;
    earned += c;
    earnedBy[lv] = earned;
    for (;;) {
      const next = ITEMS.filter((i) => !owned.has(i.id) && (i.kind === 'decor' || DISH_ENTERS[i.dish] <= lv)).sort((a, b) => a.price - b.price)[0];
      if (!next || next.price > coins) break;
      coins -= next.price;
      owned.add(next.id);
      seconds += buys.length === 0 ? SHOP_VISIT_S : 0;
      buys.push({ level: lv, seconds, item: next });
    }
  }
  return { buys, earnedBy, done: owned.size === ITEMS.length };
}

const mmss = (s: number) => `${Math.floor(s / 60)}:${String(Math.round(s % 60)).padStart(2, '0')}`;

test('price table', () => {
  const total = ITEMS.reduce((n, i) => n + i.price, 0);
  const out: string[] = [`items ${ITEMS.length}, total price ${total}`];
  const perfect = () => 3;
  const dropped = (lv: number) => (hard(lv) || lv % 4 === 0 ? 2 : 3);
  for (const [label, stars] of [['3 stars everywhere', perfect], ['a star lost on Hard levels and every 4th level', dropped]] as const) {
    for (const doubled of [false, true]) {
      const r = run(doubled, stars);
      out.push('', `== ${label}, ${doubled ? 'x2 ad on every win' : 'no x2'}: earned by level 5 ${r.earnedBy[5]}, 10 ${r.earnedBy[10]}, 20 ${r.earnedBy[20]}`);
      for (const b of r.buys) out.push(`  L${String(b.level).padStart(2)}  ${mmss(b.seconds).padStart(5)}  ${String(b.item.price).padStart(4)}  ${b.item.name}`);
      const last = r.buys.at(-1);
      out.push(r.done && last ? `  everything bought at level ${last.level}` : '  not everything bought by level 80');
    }
  }
  console.log(out.join('\n'));
});
