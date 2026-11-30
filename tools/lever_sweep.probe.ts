// SB-T07 chat 3: the lever sweep at the user's two speeds (SB-T07-Q17, Q21). Which levers turn a generated level
// into a puzzle: the careful player wins, also when slowed, and the player who taps everything loses?
// One lever changes per line from the base; every line plays the same seeds (paired). Per level: the planner at
// the user's careful speed, the same slowed by half, a fast planner (a look every 0.33 s: a level it loses is a
// dead end set by the seed, or beyond this bot), the player who never digs, and five plays of tapping everything
// at one tap every 0.2 s.
// Run: npx vitest run --config vitest.probe.config.ts tools/lever_sweep.probe.ts --reporter=verbose
// Env: SB_N=<levels per line> (default 200).
import { test } from 'vitest';
import { TUNING, type Tuning } from '../src/core/tuning';
import { CAREFUL_GAPS, MASH_TICKS, play, slowed } from './dig_bots';
import { BASE_CFG, genLevel, type GenCfg } from './probe_gen';

const N = Number(process.env.SB_N ?? 200);
const MASHES = 5;
const SLOW = slowed(CAREFUL_GAPS, 1.5);

export const SWEEP_BASE: GenCfg = { ...BASE_CFG, dishes: 6, customers: 14, minOrder: 1, maxOrder: 3, disorder: 14, junk: 8, stackShare: 1, belt: 6, startPlates: 5, tray: 4, seats: 3 };
export const SWEEP_TUNING: Tuning = { ...TUNING, overflowSeconds: 6, strikes: 1 };

const pct = (n: number, of: number) => (of ? Math.round((100 * n) / of) : 0).toString().padStart(3) + '%';
const med = (xs: number[]) => (xs.length ? [...xs].sort((a, b) => a - b)[Math.floor(xs.length / 2)] : NaN);

export function line(name: string, part: Partial<GenCfg>, tun: Partial<Tuning> = {}): string {
  const cfg = { ...SWEEP_BASE, ...part };
  cfg.startPlates = Math.min(cfg.startPlates, cfg.belt - 1);
  const tuning = { ...SWEEP_TUNING, ...tun };
  let careful = 0, slow = 0, fast = 0, never = 0, mash = 0;
  let wall = 0, slope = 0, mashable = 0;
  const secs: number[] = [];
  const parks: number[] = [];
  for (let s = 1; s <= N; s++) {
    const level = genLevel(cfg, s * 7919);
    const c = play(level, 'plan', CAREFUL_GAPS, s, tuning);
    const sl = play(level, 'plan', SLOW, s, tuning);
    if (play(level, 'plan', 20, s, tuning).won) fast++;
    if (play(level, 'serveOnly', CAREFUL_GAPS, s, tuning).won) never++;
    let m = 0;
    for (let k = 1; k <= MASHES; k++) if (play(level, 'human', MASH_TICKS, s * 100 + k, tuning).won) m++;
    mash += m;
    if (c.won) {
      careful++;
      secs.push(c.secs);
      parks.push(c.parks);
    }
    if (sl.won) slow++;
    if (c.won && sl.won) {
      if (m === 0) wall++;
      else if (m <= 3) slope++;
      else mashable++;
    }
  }
  return `${name.padEnd(34)} careful ${pct(careful, N)}  slowed ${pct(slow, N)}  fast ${pct(fast, N)}  never digs ${pct(never, N)}  taps all ${pct(mash, N * MASHES)}  | of ${N} levels the careful win both ways and tapping all wins 0 of 5: ${String(wall).padStart(3)}, 1 to 3: ${String(slope).padStart(3)}, 4 or 5: ${String(mashable).padStart(3)}  | careful win ${med(secs).toFixed(0)} s, ${med(parks)} to the reserve`;
}

test('lever sweep at the user speeds', () => {
  const out: string[] = [
    `LEVER SWEEP, ${N} levels a line, seeds s*7919 for s = 1..${N}. Base: 6 dishes, 14 customers ordering 1 to 3, every drop a stack of two, 8 plates nobody ordered at their place in the list (random dishes), belt 6, reserve 4, 3 seats, kitchen 1.6 s, countdown 6 s, fail form A.`,
    line('base', {}),
    '-- plates nobody ordered (junk)',
    ...[0, 4, 12, 16].map((junk) => line(`junk ${junk}`, { junk })),
    line('junk 8, all of one dish nobody orders', { junkMode: 'oneDish' }),
    '-- share of drops that are a stack',
    ...[0, 0.5].map((stackShare) => line(`stacks ${stackShare}`, { stackShare })),
    '-- belt spots',
    ...[8, 12].map((belt) => line(`belt ${belt}`, { belt, startPlates: 6 })),
    '-- reserve slots',
    ...[2, 3, 5].map((tray) => line(`reserve ${tray}`, { tray })),
    '-- dishes',
    ...[3, 4].map((dishes) => line(`dishes ${dishes}`, { dishes })),
    '-- seats',
    line('seats 2', { seats: 2 }),
    '-- order size',
    line('orders 1 to 2', { maxOrder: 2 }),
    line('orders 2 to 3', { minOrder: 2 }),
    '-- customers',
    ...[8, 20].map((customers) => line(`customers ${customers}`, { customers })),
    '-- how far out of order the kitchen runs',
    ...[0, 6].map((disorder) => line(`disorder ${disorder}`, { disorder })),
    '-- kitchen seconds per drop',
    ...[1.2, 2.2].map((kitchen) => line(`kitchen ${kitchen}`, { kitchen })),
    '-- countdown seconds',
    ...[3, 8].map((overflowSeconds) => line(`countdown ${overflowSeconds}`, {}, { overflowSeconds })),
    '-- fail form B: three strikes',
    line('strikes 3', {}, { strikes: 3 }),
    line('strikes 3, countdown 3', {}, { strikes: 3, overflowSeconds: 3 }),
    line('strikes 3, junk 12', { junk: 12 }, { strikes: 3 }),
  ];
  console.log('\n' + out.join('\n'));
}, 1800000);
