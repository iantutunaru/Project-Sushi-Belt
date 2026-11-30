import { describe, expect, it } from 'vitest';
import { STACK_LOOKS, parseStackLook, platePose } from './stackLook';

describe('how a stack is drawn', () => {
  it('leaves a single plate on the centre in every look', () => {
    for (const look of STACK_LOOKS) expect(platePose(look, 1, 0)).toEqual({ dx: 0, dy: 0, scale: 1, over: false });
  });

  it('peek: a pile centred on the spot, each covered plate lower than the one on it', () => {
    const top = platePose('peek', 2, 0);
    const under = platePose('peek', 2, 1);
    expect(under.dy).toBeGreaterThan(top.dy);
    expect(top.dy + under.dy).toBe(0);
    const three = [0, 1, 2].map((d) => platePose('peek', 3, d).dy);
    expect(three[1] - three[0]).toBe(three[2] - three[1]);
  });

  it('ring: covered plates on the centre, each larger', () => {
    expect(platePose('ring', 2, 0).scale).toBe(1);
    expect(platePose('ring', 2, 1).scale).toBeGreaterThan(1);
    expect(platePose('ring', 3, 2).scale).toBeGreaterThan(platePose('ring', 3, 1).scale);
  });

  it('chip: the covered plate is a small tag drawn over the top plate', () => {
    const chip = platePose('chip', 2, 1);
    expect(chip.over).toBe(true);
    expect(chip.scale).toBeLessThan(0.6);
    expect(platePose('chip', 2, 0)).toEqual({ dx: 0, dy: 0, scale: 1, over: false });
  });

  it('reads the link parameter', () => {
    expect(parseStackLook('a')).toBe('peek');
    expect(parseStackLook('B')).toBe('ring');
    expect(parseStackLook('chip')).toBe('chip');
    expect(parseStackLook('x')).toBeNull();
    expect(parseStackLook(null)).toBeNull();
  });
});
