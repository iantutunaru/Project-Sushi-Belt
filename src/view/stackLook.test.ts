import { describe, expect, it } from 'vitest';
import { stackOffsetY } from './stackLook';

describe('how a stack is drawn', () => {
  it('leaves a single plate on the centre', () => {
    expect(stackOffsetY(1, 0)).toBe(0);
  });

  it('a pile centred on the spot, each covered plate lower than the one on it', () => {
    const top = stackOffsetY(2, 0);
    const under = stackOffsetY(2, 1);
    expect(under).toBeGreaterThan(top);
    expect(top + under).toBe(0);
    const three = [0, 1, 2].map((d) => stackOffsetY(3, d));
    expect(three[1] - three[0]).toBe(three[2] - three[1]);
  });
});
