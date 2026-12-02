// SB-T09 round 2 (one-off): on a level, the idle player (one tap, then nothing) and the times of the warning, the
// strikes and the fail after the first tap, so a checklist row can say when each comes. SB_LEVEL picks the level (9);
// SB_FIRST=frozen makes the one tap a tap on a frozen plate (refused, it still starts the clock).
// Run: SB_LEVEL=9 npx vitest run --config vitest.probe.config.ts tools/idle_fail_times.probe.ts --reporter=verbose
import { it } from 'vitest';
import { chooseTap } from '../src/core/bot';
import { levelByNumber } from '../src/data/levels';
import { Sim } from '../src/core/sim';

it('idle player times', () => {
  const n = Number(process.env.SB_LEVEL ?? 9);
  const sim = new Sim(levelByNumber(n)!);
  const lines: string[] = [];
  sim.on((e) => {
    if (['overflowWarning', 'overflowCleared', 'strike', 'failed', 'started'].includes(e.type)) lines.push(`${(sim.tick / 60).toFixed(1)} s ${e.type}`);
  });
  const frozen = sim.belt.slots.findIndex((p) => p?.frost);
  const first = process.env.SB_FIRST === 'frozen' ? frozen : (chooseTap(sim) ?? sim.belt.slots.findIndex(Boolean));
  if (first < 0) throw new Error('no frozen plate on the belt');
  console.log(`first tap: ${sim.tap(first)}`);
  for (let t = 0; t < 60 * 300 && sim.phase === 'playing'; t++) sim.step();
  console.log(`level ${n}: ${sim.phase}\n${lines.join('\n')}`);
});
