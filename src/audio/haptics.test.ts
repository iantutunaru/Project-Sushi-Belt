import { describe, expect, it } from 'vitest';
import { HAPTIC, Haptics } from './haptics';

describe('haptics (SB-T09 Done when 4)', () => {
  const nav = () => {
    const calls: number[][] = [];
    return { calls, vibrate: (p: number[]) => (calls.push(p), true) };
  };

  it('buzzes each cause with its own pattern while the switch is on', () => {
    const n = nav();
    const h = new Haptics(n, () => true);
    expect(h.buzz('served')).toBe(true);
    expect(h.buzz('warning')).toBe(true);
    expect(n.calls).toEqual([[...HAPTIC.served], [...HAPTIC.warning]]);
  });

  it('stays still with the switch off, read at each buzz', () => {
    const n = nav();
    let on = false;
    const h = new Haptics(n, () => on);
    expect(h.buzz('served')).toBe(false);
    on = true;
    expect(h.buzz('served')).toBe(true);
    expect(n.calls).toHaveLength(1);
  });

  it('does nothing where vibrate is not a function (iPhone browsers; Phaser sets the name, so not `in`)', () => {
    const h = new Haptics({ vibrate: undefined }, () => true);
    expect(h.supported).toBe(false);
    expect(h.buzz('warning')).toBe(false);
    expect(new Haptics(undefined, () => true).buzz('served')).toBe(false);
  });

  it('survives a browser that throws', () => {
    const h = new Haptics({ vibrate: () => { throw new Error('blocked'); } }, () => true);
    expect(h.buzz('served')).toBe(false);
  });
});
