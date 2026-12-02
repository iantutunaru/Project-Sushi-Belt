"""SB-T09-Q3: original sound candidates made from scratch in Python (no source file, so no licence question), for cues
where the packs have little that fits the setting: a koto-like pluck (Karplus-Strong string), a wood-block tick, a
bright chime arpeggio on a pentatonic scale, a soft pop, a koto win run and a falling koto fail run.

  python art/pipeline/t09_synth.py [--out art/work/audio/synth]

Writes 16-bit mono WAV at 44.1 kHz; the build script encodes the picks (SB-T09-Q1).
"""
import argparse, os, wave
import numpy as np

SR = 44100
RNG = np.random.default_rng(9)
# The major pentatonic from D (D E F# A B), the steps SB-T09-Q4's rising served sound climbs.
PENTA = [0, 2, 4, 7, 9, 12, 14, 16, 19, 21, 24]


def hz(semis, base=293.66):
    return base * 2 ** (semis / 12)


def pluck(f, dur=0.6, bright=0.5, decay=0.996):
    """Karplus-Strong: a noise burst through a delay line with a lowpass; `bright` mixes in less filtering."""
    n = int(SR * dur)
    p = max(2, int(SR / f))
    buf = RNG.uniform(-1, 1, p)
    # A softer pick: the burst lowpassed once.
    buf = np.convolve(buf, [0.5, 0.5], mode="same")
    out = np.empty(n)
    for i in range(n):
        out[i] = buf[i % p]
        j = (i + 1) % p
        buf[i % p] = decay * ((1 - bright) * 0.5 * (buf[i % p] + buf[j]) + bright * buf[i % p])
    return out * np.exp(-np.arange(n) / (SR * dur * 0.45))


def env(n, a=0.002, d=0.08):
    t = np.arange(n) / SR
    return np.minimum(1, t / a) * np.exp(-t / d)


def woodblock(f=900, dur=0.09):
    n = int(SR * dur)
    t = np.arange(n) / SR
    tone = np.sin(2 * np.pi * f * t) + 0.5 * np.sin(2 * np.pi * f * 2.76 * t)
    click = RNG.uniform(-1, 1, n) * np.exp(-t / 0.003)
    return (tone * env(n, 0.0005, 0.025) + 0.4 * click) * 0.6


def bell(f, dur=0.9):
    n = int(SR * dur)
    t = np.arange(n) / SR
    parts = [(1, 1.0, 0.35), (2.0, 0.5, 0.2), (3.01, 0.3, 0.12), (4.2, 0.15, 0.06)]
    return sum(a * np.sin(2 * np.pi * f * m * t) * np.exp(-t / d) for m, a, d in parts) * np.minimum(1, t / 0.002)


def pop(dur=0.07):
    n = int(SR * dur)
    t = np.arange(n) / SR
    f = 500 * np.exp(-t / 0.02) + 180
    ph = 2 * np.pi * np.cumsum(f) / SR
    return np.sin(ph) * env(n, 0.001, 0.018)


def seq(notes, gap, maker):
    parts = [maker(n) for n in notes]
    total = int(SR * gap * (len(parts) - 1)) + max(len(p) for p in parts) + int(SR * 0.05)
    out = np.zeros(total)
    for i, p in enumerate(parts):
        s = int(SR * gap * i)
        out[s:s + len(p)] += p
    return out


def save(path, x, level=0.8):
    x = x / (np.max(np.abs(x)) + 1e-9) * level
    fade = int(SR * 0.005)
    x[-fade:] *= np.linspace(1, 0, fade)
    with wave.open(path, "wb") as w:
        w.setnchannels(1)
        w.setsampwidth(2)
        w.setframerate(SR)
        w.writeframes((x * 32767).astype(np.int16).tobytes())


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--out", default="art/work/audio/synth")
    a = ap.parse_args()
    os.makedirs(a.out, exist_ok=True)
    o = lambda n: os.path.join(a.out, n)
    save(o("synth_koto_pluck.wav"), pluck(hz(12), 0.7, 0.3))
    # The served sound's five steps in a row, as SB-T09-Q4 would play them on a run.
    save(o("synth_koto_steps.wav"), seq([hz(12 + s) for s in PENTA[:5]], 0.32, lambda f: pluck(f, 0.5, 0.3)))
    save(o("synth_woodblock.wav"), woodblock())
    save(o("synth_woodblock_low.wav"), woodblock(620, 0.11))
    save(o("synth_chime.wav"), seq([hz(24 + s) for s in (0, 4, 7, 12)], 0.07, lambda f: bell(f, 0.8)), 0.7)
    save(o("synth_pop.wav"), pop(), 0.7)
    save(o("synth_koto_win.wav"), seq([hz(12 + s) for s in (0, 2, 4, 7, 9, 12, 16, 19, 24)], 0.085, lambda f: pluck(f, 0.9, 0.35)))
    save(o("synth_koto_fail.wav"), seq([hz(12 + s) for s in (12, 9, 7, 4, 0)], 0.16, lambda f: pluck(f, 0.8, 0.2)))
    print("written to", a.out)


if __name__ == "__main__":
    main()
