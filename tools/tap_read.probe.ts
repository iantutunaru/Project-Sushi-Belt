// SB-T07: reads a guided round's tap files (docs/sessions/taps/*.json, written by the dev and preview servers),
// replays each play on the rules core and prints the timing numbers the bot is set from:
//   - the time to the first tap (the board stands still until then: pure search time);
//   - serve taps: the time from "a wanted plate can be tapped" (or the previous tap, if later) to the tap;
//   - other taps (a plate moved to the reserve): what it was (a dig that uncovered a wanted plate, a plate the
//     door customer wants, anything else), whether the belt was crowded, and the time it took.
// The replay must end as the play did; a file that does not replay is reported and left out.
// Run: npx vitest run --config vitest.probe.config.ts tools/tap_read.probe.ts --reporter=verbose
// Env: SB_ROUND=<name> reads only that round's files.
import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { test } from 'vitest';
import type { TapFile } from '../src/analytics/tapFile';
import { Sim } from '../src/core/sim';
import { TUNING } from '../src/core/tuning';
import { levelByNumber } from '../src/data/levels';
import { ROUND_LEVELS, type RoundLevel } from './rounds/roundLevels';
import { T14R1_LEVELS } from './rounds/t14r1Levels';

const DIR = resolve(import.meta.dirname, '../docs/sessions/taps');
const TPS = TUNING.ticksPerSecond;
const sec = (ticks: number) => ticks / TPS;

export interface TapRead {
  tick: number;
  kind: 'serve' | 'dig' | 'door' | 'other' | 'refused' | 'miss';
  /** Seconds from the moment this kind of move was open (or the previous tap, if later) to the tap. */
  took: number;
  /** A wanted top plate was there to tap when this tap was made. */
  wantedThere: boolean;
  crowded: boolean;
  warning: boolean;
}

export interface PlayRead {
  file: string;
  f: TapFile;
  ok: boolean;
  why: string;
  firstTapMs: number;
  taps: TapRead[];
  /** Seconds each full-belt countdown ran before a spot freed (or the level failed). */
  warnings: number[];
}

const wantedTop = (sim: Sim) => sim.belt.slots.some((p) => p && sim.customers.seatNeeding(p.dish) >= 0);
const isCrowded = (sim: Sim) => sim.belt.count >= sim.belt.spots - 1 || sim.kitchen.warning !== null;

/**
 * The level a tap file was played on: a frozen round level (SB-T07), else `L<n>`, level n of the table. SB-T14
 * round 1's files all say L1 (a logger bug, fixed after the round): their levels were found by replay
 * (tools/tap_match.probe.ts) and are listed in tools/rounds/t14r1Levels.ts.
 */
export function levelFor(file: string, f: TapFile): RoundLevel | undefined {
  const fixed = T14R1_LEVELS[file];
  const label = fixed !== undefined ? `L${fixed}` : f.level;
  if (ROUND_LEVELS[label]) return ROUND_LEVELS[label];
  const m = /^L(\d+)$/.exec(label);
  const level = m ? levelByNumber(Number(m[1])) : undefined;
  return level && { level };
}

export function readPlay(file: string, f: TapFile, given?: RoundLevel): PlayRead {
  const out: PlayRead = { file, f, ok: false, why: '', firstTapMs: f.taps[0]?.ms ?? -1, taps: [], warnings: [] };
  const rl = given ?? levelFor(file, f);
  if (!rl) return { ...out, why: `unknown level ${f.level}` };
  const sim = new Sim(rl.level, { ...TUNING, ...rl.tuning });
  let wantedSince = 0; // tick since which a wanted top plate has been there (or none has)
  let wantedNow = wantedTop(sim);
  let lastTap = 0;
  let warnSince: number | null = null;
  const stepOnce = () => {
    sim.step();
    const w = wantedTop(sim);
    if (w !== wantedNow) {
      wantedNow = w;
      wantedSince = sim.tick;
    }
    if (sim.kitchen.warning !== null && warnSince === null) warnSince = sim.tick;
    if ((sim.kitchen.warning === null || sim.phase !== 'playing') && warnSince !== null) {
      out.warnings.push(sec(sim.tick - warnSince));
      warnSince = null;
    }
  };
  for (const [i, t] of f.taps.entries()) {
    while (sim.tick < t.tick && sim.phase === 'playing') stepOnce();
    if (sim.tick !== t.tick) return { ...out, why: `tap ${i} at tick ${t.tick}: the replay stopped at ${sim.tick} (${sim.phase})` };
    const base = { tick: t.tick, wantedThere: wantedNow, crowded: isCrowded(sim), warning: sim.kitchen.warning !== null };
    const took = i === 0 ? t.ms / 1000 : sec(t.tick - Math.max(lastTap, wantedSince));
    if (t.slot < 0) {
      out.taps.push({ ...base, kind: 'miss', took });
      continue;
    }
    if (t.slot >= sim.belt.spots) return { ...out, why: `tap ${i} at tick ${t.tick}: spot ${t.slot} is past the belt's ${sim.belt.spots}` };
    const plate = sim.belt.slots[t.slot];
    const below = sim.belt.under[t.slot][sim.belt.under[t.slot].length - 1];
    const uncovers = !!below && sim.customers.seatNeeding(below.dish) >= 0;
    const doorWants = !!plate && !!sim.customers.door?.order.includes(plate.dish);
    const result = sim.tap(t.slot);
    if (result !== t.result || (plate?.dish ?? null) !== t.dish)
      return { ...out, why: `tap ${i} at tick ${t.tick}: the page saw ${t.result} ${t.dish}, the replay ${result} ${plate?.dish}` };
    const kind = result === 'seat' ? 'serve' : result === 'refused' ? 'refused' : uncovers ? 'dig' : doorWants ? 'door' : 'other';
    out.taps.push({ ...base, kind, took });
    if (result === 'seat' || result === 'tray') {
      lastTap = t.tick;
      const w = wantedTop(sim);
      if (w !== wantedNow) {
        wantedNow = w;
        wantedSince = t.tick;
      }
    }
  }
  while (sim.phase === 'playing' && sim.tick < f.endTick) stepOnce();
  const phase = sim.phase === 'playing' ? 'left' : sim.phase;
  if (phase !== f.end || sim.tick !== f.endTick)
    return { ...out, why: `the play ended ${f.end} at tick ${f.endTick}, the replay ${phase} at ${sim.tick}` };
  return { ...out, ok: true };
}

export function loadPlays(round = process.env.SB_ROUND): PlayRead[] {
  if (!existsSync(DIR)) return [];
  return readdirSync(DIR)
    .filter((n) => n.endsWith('.json'))
    .sort()
    .map((n) => [n, JSON.parse(readFileSync(resolve(DIR, n), 'utf-8')) as TapFile] as const)
    .filter(([, f]) => f.kind === 'taps' && (!round || f.round === round))
    // A play left and taken up again sends more than one file: the last one (files sort by time) is the play.
    .filter(([, f], i, all) => !all.slice(i + 1).some(([, g]) => g.startedAt === f.startedAt && g.level === f.level && g.play === f.play))
    .map(([n, f]) => readPlay(n, f));
}

export function quantiles(xs: number[]): string {
  if (!xs.length) return 'none';
  const s = [...xs].sort((a, b) => a - b);
  const q = (p: number) => s[Math.min(s.length - 1, Math.floor(p * s.length))].toFixed(2);
  return `n=${s.length} median ${q(0.5)} s, quarter ${q(0.25)}, three quarters ${q(0.75)}, nine in ten under ${q(0.9)}, longest ${s[s.length - 1].toFixed(2)}`;
}

test('tap files: replay and timing', () => {
  const plays = loadPlays();
  const lines: string[] = [`${plays.length} tap files in docs/sessions/taps${process.env.SB_ROUND ? ` for round ${process.env.SB_ROUND}` : ''}`];
  for (const p of plays) {
    const { f } = p;
    const input = f.taps.some((t) => t.touch) ? 'touch' : 'mouse';
    if (!p.ok) {
      lines.push(`NOT REPLAYED ${p.file}: ${p.why}`);
      continue;
    }
    const n = (k: TapRead['kind']) => p.taps.filter((t) => t.kind === k).length;
    const later = p.taps.slice(1);
    const parks = later.filter((t) => t.kind === 'dig' || t.kind === 'door' || t.kind === 'other');
    lines.push(
      `\n${p.file}\n  ${f.level} play ${f.play}, ${input}, look ${f.stackLook}, ${f.browser}: ${f.end} after ${sec(f.endTick).toFixed(1)} s, paused ${(f.pausedMs / 1000).toFixed(1)} s` +
        `\n  first tap after ${(p.firstTapMs / 1000).toFixed(2)} s; taps: ${n('serve')} serve, ${n('dig')} dig, ${n('door')} door-wanted to reserve, ${n('other')} other to reserve, ${n('refused')} refused, ${n('miss')} missed` +
        `\n  serve taps: ${quantiles(later.filter((t) => t.kind === 'serve').map((t) => t.took))}` +
        `\n  reserve taps with no wanted plate to tap: ${quantiles(parks.filter((t) => !t.wantedThere).map((t) => t.took))}` +
        `\n    of them digs: ${quantiles(parks.filter((t) => !t.wantedThere && t.kind === 'dig').map((t) => t.took))}` +
        `\n    on a crowded belt: ${parks.filter((t) => t.crowded).length} of ${parks.length}; while a wanted plate was there: ${parks.filter((t) => t.wantedThere).length}` +
        `\n  countdowns: ${p.warnings.length ? p.warnings.map((w) => w.toFixed(1) + ' s').join(', ') : 'none'}`,
    );
  }
  // Pooled per level and input, first taps apart.
  const groups = new Map<string, PlayRead[]>();
  for (const p of plays.filter((x) => x.ok)) {
    const key = `${p.f.level}, ${p.f.taps.some((t) => t.touch) ? 'touch' : 'mouse'}`;
    groups.set(key, [...(groups.get(key) ?? []), p]);
  }
  for (const [key, ps] of groups) {
    const later = ps.flatMap((p) => p.taps.slice(1));
    lines.push(
      `\nPOOLED ${key} (${ps.length} plays)` +
        `\n  first tap: ${ps.map((p) => (p.firstTapMs / 1000).toFixed(2) + ' s').join(', ')}` +
        `\n  serve taps: ${quantiles(later.filter((t) => t.kind === 'serve').map((t) => t.took))}` +
        `\n  reserve taps with no wanted plate to tap: ${quantiles(later.filter((t) => !t.wantedThere && ['dig', 'door', 'other'].includes(t.kind)).map((t) => t.took))}` +
        `\n  digs: ${quantiles(later.filter((t) => t.kind === 'dig').map((t) => t.took))}`,
    );
  }
  console.log('\n' + lines.join('\n'));
}, 120000);
