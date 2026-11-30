import { describe, expect, it } from 'vitest';
import { Sim } from '../core/sim';
import { LEVEL_FULL_LOOP } from '../data/levels';
import { LevelLog, served } from './levelLog';
import { AB_KEY, EventLog, LOG_CAP, LOG_KEY, readAb, type KeyValueStore } from './log';
import { TapRecorder, type TapFile } from './tapFile';

function memoryStore(): KeyValueStore & { map: Map<string, string> } {
  const map = new Map<string, string>();
  return { map, getItem: (k) => map.get(k) ?? null, setItem: (k, v) => void map.set(k, v), removeItem: (k) => void map.delete(k) };
}
const at = () => new Date('2026-11-30T12:00:00Z');

describe('the event log', () => {
  it('stores every event with the A/B version and survives a reload', () => {
    const store = memoryStore();
    const log = new EventLog(store, 'B', at);
    log.log('session_start');
    log.log('level_start', { level: 1, attempt: 1 });
    const again = new EventLog(store, 'B', at);
    expect(again.all()).toEqual([
      { name: 'session_start', at: '2026-11-30T12:00:00.000Z', ab: 'B' },
      { name: 'level_start', at: '2026-11-30T12:00:00.000Z', ab: 'B', data: { level: 1, attempt: 1 } },
    ]);
  });

  it('keeps only the newest events', () => {
    const log = new EventLog(memoryStore(), 'A', at);
    for (let i = 0; i < LOG_CAP + 5; i++) log.log('retry', { level: i });
    expect(log.all()).toHaveLength(LOG_CAP);
    expect(log.all()[0].data).toEqual({ level: 5 });
  });

  it('runs without a store, with a broken one, and clears', () => {
    expect(() => new EventLog(null, 'A', at).log('session_start')).not.toThrow();
    const broken: KeyValueStore = {
      getItem: () => 'not json',
      setItem: () => {
        throw new Error('full');
      },
      removeItem: () => {},
    };
    const log = new EventLog(broken, 'A', at);
    log.log('session_start');
    expect(log.all()).toHaveLength(1);
    const store = memoryStore();
    const l2 = new EventLog(store, 'A', at);
    l2.log('session_start');
    l2.clear();
    expect(l2.all()).toEqual([]);
    expect(store.map.has(LOG_KEY)).toBe(false);
  });

  it('reads the A/B version from the link, remembers it, and defaults to A', () => {
    const store = memoryStore();
    expect(readAb(null, store)).toBe('A');
    expect(readAb('b', store)).toBe('B');
    expect(store.map.get(AB_KEY)).toBe('B');
    expect(readAb(null, store)).toBe('B');
    expect(readAb('x', memoryStore())).toBe('A');
    expect(readAb(null, null)).toBe('A');
  });
});

describe('level events', () => {
  const names = (log: EventLog) => log.all().map((e) => e.name);

  it('logs start, fail with its data, retry, then complete with the attempt count', () => {
    const log = new EventLog(null, 'A', at);
    const levels = new LevelLog(log);

    const lost = new Sim(LEVEL_FULL_LOOP);
    levels.attach(lost);
    // One tap, then nothing: the tapped plate serves the first customer (one California roll), the belt overflows.
    lost.tap(lost.belt.slots.findIndex(Boolean));
    while (lost.phase === 'playing') lost.step();
    expect(lost.phase).toBe('failed');
    levels.retry(1);

    const won = new Sim(LEVEL_FULL_LOOP);
    levels.attach(won);
    // Serve what is wanted; on a crowded belt park a plate.
    won.tap(won.belt.slots.findIndex((p) => p && won.customers.seatNeeding(p.dish) >= 0));
    for (let t = 0; won.phase === 'playing'; t++) {
      if (t % 20 === 0) {
        const s = won.belt.slots.findIndex((p) => p && won.customers.seatNeeding(p.dish) >= 0);
        if (s >= 0) won.tap(s);
        else if (won.belt.count >= won.belt.spots - 1 && won.tray.freeSlot() >= 0) won.tap(won.belt.slots.findIndex(Boolean));
      }
      won.step();
    }
    expect(won.phase).toBe('won');

    expect(names(log)).toEqual(['level_start', 'level_fail', 'retry', 'level_start', 'level_complete']);
    const [, fail, , start2, done] = log.all();
    expect(fail.data).toMatchObject({ level: 1, cause: 'overflow', customers_served: 1 });
    expect(fail.data!.seconds).toBeGreaterThan(3);
    expect(start2.data).toEqual({ level: 1, attempt: 2 });
    expect(done.data).toMatchObject({ level: 1, attempts: 2 });
  });

  it('counts served customers', () => {
    const sim = new Sim(LEVEL_FULL_LOOP);
    expect(served(sim)).toBe(0);
    // The first customer orders one California roll.
    sim.tap(sim.belt.slots.findIndex((p) => p?.dish === 'california'));
    for (let i = 0; i < 30; i++) sim.step();
    expect(served(sim)).toBe(1);
  });
});

describe('the tap file', () => {
  it('is built and posted once, with every tap', () => {
    const posted: TapFile[] = [];
    const meta = { round: 'r1', level: 'dig4', stackLook: 'peek', failForm: 'A', ab: 'A', browser: 'test', viewport: { w: 390, h: 844, dpr: 3 }, play: 2 };
    const rec = new TapRecorder(meta, (f) => posted.push(f), at());
    rec.tap({ tick: 0, ms: 1500, slot: 3, dish: 'california', result: 'seat', x: 100, y: 500, touch: true });
    rec.tap({ tick: 40, ms: 2200, slot: -1, dish: null, result: 'miss', x: 10, y: 10, touch: true });
    const left = rec.snapshot(60, 2500);
    expect(left).toMatchObject({ end: 'left', endTick: 60 });
    const file = rec.finish('won', 900, 16500.4);
    expect(rec.finish('failed', 950, 17000)).toBeNull();
    expect(rec.snapshot(950, 17000)).toBeNull();
    expect(posted).toEqual([left, file]);
    expect(file).toMatchObject({ kind: 'taps', round: 'r1', level: 'dig4', play: 2, end: 'won', endTick: 900, endMs: 16500 });
    expect(file!.taps).toHaveLength(2);
  });

  it('sends nothing for a play left before its first tap', () => {
    const posted: TapFile[] = [];
    const meta = { round: 'r1', level: 'dig4', stackLook: 'peek', failForm: 'A', ab: 'A', browser: 'test', viewport: { w: 390, h: 844, dpr: 3 }, play: 1 };
    expect(new TapRecorder(meta, (f) => posted.push(f), at()).snapshot(0, 800)).toBeNull();
    expect(posted).toEqual([]);
  });
});
