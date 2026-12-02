import { createHash } from 'node:crypto';
import { existsSync, readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { describe, expect, it } from 'vitest';
import manifest from '../assets/audio/manifest.json';
import { MUSIC, SFX } from './sounds';

const root = resolve(__dirname, '../..');
const sha = (p: string) => createHash('sha256').update(readFileSync(p)).digest('hex');

describe('the sound files (SB-T09; built by tools/build_audio.py)', () => {
  it('has a built file for every effect and loop the code names, and nothing it does not', () => {
    expect(Object.keys(manifest.sfx).sort()).toEqual(Object.keys(SFX).sort());
    expect(Object.keys(manifest.music).sort()).toEqual(Object.keys(MUSIC).sort());
    for (const cue of Object.keys(SFX)) expect(existsSync(resolve(root, `src/assets/audio/sfx/${cue}.mp3`)), cue).toBe(true);
    for (const m of Object.keys(MUSIC))
      for (const ext of ['m4a', 'mp3']) expect(existsSync(resolve(root, `src/assets/audio/music/music_${m}.${ext}`)), m).toBe(true);
  });

  it('was built from the masters as they are now (rerun the build after changing one)', () => {
    const all = { ...manifest.sfx, ...manifest.music } as Record<string, { master: string; sha256: string }>;
    for (const [k, v] of Object.entries(all)) expect(sha(resolve(root, 'art/audio', v.master)), k).toBe(v.sha256);
  });

  it('keeps the effects small enough to load before the first tap and each loop under 1 MB (SB-Q13)', () => {
    const fx = Object.values(manifest.sfx).reduce((n, v) => n + v.bytes, 0);
    expect(fx).toBeLessThan(150_000);
    for (const v of Object.values(manifest.music)) for (const b of Object.values(v.bytes)) expect(b).toBeLessThan(1_000_000);
  });
});
