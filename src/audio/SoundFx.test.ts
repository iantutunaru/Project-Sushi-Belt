import { describe, expect, it } from 'vitest';
import type { SimEvent } from '../core/events';
import type { Flight, Phase, Plate } from '../core/types';
import type { HapticCause } from './haptics';
import { RunPitch } from './runPitch';
import { SoundFx } from './SoundFx';
import { AUDIO, type Sfx } from './sounds';

describe('the rising served sound (SB-T09-Q4)', () => {
  it('climbs a step per serve inside the window, holds at the top, and starts again after a gap or a reset', () => {
    const r = new RunPitch(AUDIO.runSteps, AUDIO.runWindowMs);
    const run = [0, 1000, 2000, 3000, 4000, 5000, 6000].map((t) => r.next(t));
    expect(run).toEqual([0, 200, 400, 700, 900, 1200, 1200]);
    expect(r.next(6000 + AUDIO.runWindowMs + 1)).toBe(0);
    expect(r.next(7600)).toBe(200);
    r.reset();
    expect(r.next(7700)).toBe(0);
  });
});

class FakeSim {
  phase: Phase = 'playing';
  kitchen = { warning: null as number | null };
  tuning = { ticksPerSecond: 60 };
  private fns: ((e: SimEvent) => void)[] = [];
  on(fn: (e: SimEvent) => void) {
    this.fns.push(fn);
  }
  emit(e: SimEvent) {
    for (const f of this.fns) f(e);
  }
}

const plate = { id: 1, dish: 'salmon' } as unknown as Plate;
const flight = (from: 'belt' | 'tray', to: 'seat' | 'tray') =>
  ({ plate, from: { kind: from, slot: 0 }, to: to === 'seat' ? { kind: 'seat', seat: 0 } : { kind: 'tray', slot: 0 }, total: 20, left: 0 }) as unknown as Flight;

function rig() {
  const sim = new FakeSim();
  const played: string[] = [];
  const buzzes: HapticCause[] = [];
  const music: string[] = [];
  const fx = new SoundFx(sim, {
    play: (cue: Sfx, detune = 0) => played.push(detune ? `${cue}@${detune}` : cue),
    endMusic: () => music.push('end'),
    restartMusic: () => music.push('restart'),
  }, { buzz: (c) => buzzes.push(c) });
  return { sim, played, buzzes, music, fx };
}

describe('a level\'s sounds (SB-T09 Done when 1, 4; SB-T09-Q5, Q6)', () => {
  it('plays each cue on its event, the served sound rising on a run', () => {
    const { sim, played, buzzes } = rig();
    sim.emit({ type: 'plateSent', tick: 0, flight: flight('belt', 'seat') });
    sim.emit({ type: 'plateSent', tick: 1, flight: flight('tray', 'seat') });
    sim.emit({ type: 'plateLanded', tick: 20, flight: flight('belt', 'seat') });
    sim.emit({ type: 'plateLanded', tick: 80, flight: flight('belt', 'seat') });
    sim.emit({ type: 'plateLanded', tick: 90, flight: flight('belt', 'tray') });
    sim.emit({ type: 'orderComplete', tick: 90, customer: {} as never, seat: 0 });
    sim.emit({ type: 'tapRefused', tick: 95, plate, slot: 0, why: 'full' });
    sim.emit({ type: 'frostMelted', tick: 96, plate, slot: 0, stepsLeft: 1 });
    sim.emit({ type: 'frostMelted', tick: 97, plate, slot: 0, stepsLeft: 0 });
    sim.emit({ type: 'strike', tick: 98, fallen: [], left: 2, slot: 0 });
    expect(played).toEqual(['tap', 'served', 'served@200', 'tray', 'order', 'refused', 'crack', 'thaw', 'strike']);
    expect(buzzes).toEqual(['served', 'served']);
  });

  it('stays silent on the chef\'s set-down, the change-over and the countdown cleared', () => {
    const { sim, played } = rig();
    sim.emit({ type: 'plateAdded', tick: 0, plate, covered: [], slot: 0, slid: false });
    sim.emit({ type: 'customerLeft', tick: 1, customer: {} as never, seat: 0 });
    sim.emit({ type: 'customerSeated', tick: 1, customer: {} as never, seat: 0 });
    sim.emit({ type: 'overflowCleared', tick: 2 });
    expect(played).toEqual([]);
  });

  it('a strike starts the run again; a win and a fail play their jingle and end the music; Continue restarts it', () => {
    const { sim, played, music } = rig();
    sim.emit({ type: 'plateLanded', tick: 0, flight: flight('belt', 'seat') });
    sim.emit({ type: 'strike', tick: 10, fallen: [], left: 2, slot: 0 });
    sim.emit({ type: 'plateLanded', tick: 20, flight: flight('belt', 'seat') });
    sim.emit({ type: 'won', tick: 30 });
    sim.emit({ type: 'failed', tick: 40, cause: 'overflow' });
    sim.emit({ type: 'continued', tick: 50, cleared: [] });
    expect(played).toEqual(['served', 'strike', 'served', 'win', 'fail']);
    expect(music).toEqual(['end', 'end', 'restart']);
  });

  it('buzzes twice-patterned once as the countdown starts and ticks once per whole second shown', () => {
    const { sim, played, buzzes, fx } = rig();
    sim.emit({ type: 'overflowWarning', tick: 0, ticksLeft: 360 });
    expect(buzzes).toEqual(['warning']);
    for (let w = 360; w >= 1; w -= 5) {
      sim.kitchen.warning = w;
      fx.frame();
    }
    // 6 s shown: 6, 5, 4, 3, 2, 1.
    expect(played.filter((p) => p === 'tick')).toHaveLength(6);
    sim.kitchen.warning = null;
    fx.frame();
    sim.kitchen.warning = 300;
    fx.frame();
    expect(played.filter((p) => p === 'tick')).toHaveLength(7);
    sim.phase = 'won';
    sim.kitchen.warning = 120;
    fx.frame();
    expect(played.filter((p) => p === 'tick')).toHaveLength(7);
  });
});
