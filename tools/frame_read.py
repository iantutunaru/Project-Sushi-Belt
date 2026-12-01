"""SB-T18: where a slow step's time goes, from a round's frames files (docs/sessions/frames/<file>.jsonl).

  python tools/frame_read.py docs/sessions/frames/<file>.jsonl [more files]

The page writes one line per frame worth reading and one per 10 s window (src/platform/frameProbe.ts). Printed per file:
  - the head: browser, the experiment switches (`x`), how fast plain JavaScript runs there, the clock's step;
  - all frames (from the windows): the step's average and its halves, WebGL calls and ms per frame;
  - the long frames (gap over 34 ms): how many had a slow step, the step against the time outside it;
  - the slow steps (10 ms or more): the average split into parts, and the WebGL functions the time landed in;
  - by trigger: frames with renders into off-screen textures (by how many), with a Text redraw, with a core event
    only, with none of these: how many, the step's average and 90th percentile, the share slow, the share long;
  - by core event, and for the slow steps by time since the last touch.
Times in ms. The iPhone's clock ticks in whole ms, so one frame's small parts read 0 or 1; averages hold.
"""
import json, sys
from collections import defaultdict

LONG, SLOW = 34, 10


def pct(xs, p):
    xs = sorted(xs)
    return xs[min(len(xs) - 1, int(len(xs) * p))] if xs else 0.0


def mean(xs):
    return sum(xs) / len(xs) if xs else 0.0


def fns(text):
    for part in filter(None, str(text).split(",")):
        name, n, ms = part.rsplit(":", 2)
        yield name, int(n), float(ms)


def row(label, fr):
    if not fr:
        return f"  {label:34s} {0:5d}"
    st = [f["step"] for f in fr]
    slow = sum(1 for f in fr if f["step"] >= SLOW)
    lng = sum(1 for f in fr if f["gap"] > LONG)
    return (f"  {label:34s} {len(fr):5d}  step avg {mean(st):5.1f}  p90 {pct(st, 0.9):5.1f}  max {max(st):5.1f}"
            f"  slow {slow:4d} ({100 * slow / len(fr):3.0f}%)  long {lng:4d} ({100 * lng / len(fr):3.0f}%)")


def read(path):
    lines = [json.loads(l) for l in open(path, encoding="utf-8") if l.strip()]
    head = next((l for l in lines if l.get("head")), {})
    wins = [l for l in lines if "fns" in l]
    fr = [l for l in lines if "gap" in l and not l.get("stop")]
    g = lambda f, k: f.get(k, 0)
    print(f"\n=== {path}")
    print(f"{head.get('browser')}  x=[{head.get('x', '')}]  loaded {head.get('loadedAt')}  canvas {head.get('canvas')}  batch {head.get('batchSize')}")
    print(f"plain JavaScript: number loop {head.get('benchMath')} ms, allocation loop {head.get('benchAlloc')} ms; clock step {head.get('clockStep')} ms; {head.get('gpu')}")

    for scene in sorted({w["scene"] for w in wins}):
        ws = [w for w in wins if w["scene"] == scene]
        n = sum(w["n"] for w in ws)
        s = lambda k: sum(w[k] for w in ws)
        secs = s("ms") / 1000
        print(f"\nall frames, scene {scene}: {n} frames in {secs:.0f} s ({n / secs:.1f} a second), long {s('long'):.0f} ({s('long') / secs:.2f} a second), slow steps {s('slow'):.0f}")
        print(f"  step avg {s('step') / n:.2f} = logic {s('logic') / n:.2f} (core {s('sim') / n:.2f}, redraw {s('refresh') / n:.2f}, views {s('views') / n:.2f}) + drawing {(s('step') - s('logic')) / n:.2f}")
        print(f"  WebGL: {s('gl') / n:.0f} calls and {s('glMs') / n:.2f} ms a frame ({s('glLogic') / n:.2f} ms of it in the logic half); renders into textures {s('dt'):.0f} ({s('dtMs'):.0f} ms), Text redraws {s('text'):.0f} ({s('textMs'):.0f} ms), objects made {s('made'):.0f}")
        tot = defaultdict(lambda: [0, 0.0])
        for w in ws:
            for name, c, ms in fns(w.get("fns", "")):
                tot[name][0] += c
                tot[name][1] += ms
        top = sorted(tot.items(), key=lambda kv: -kv[1][1])[:8]
        print("  by function (calls a frame, ms a frame): " + ", ".join(f"{k} {v[0] / n:.1f}/{v[1] / n:.3f}" for k, v in top))

    lv = [f for f in fr if f.get("scene") == "level"]
    long_ = [f for f in lv if f["gap"] > LONG]
    slow = [f for f in lv if f["step"] >= SLOW]
    print(f"\nlogged frames in a level: {len(lv)}; long (gap > {LONG}) {len(long_)}; slow steps (>= {SLOW}) {len(slow)}")
    if long_:
        ls = sum(1 for f in long_ if f["step"] >= SLOW)
        print(f"  long frames: {ls} with a slow step ({100 * ls / len(long_):.0f}%); gap median {pct([f['gap'] for f in long_], .5):.0f},"
              f" step median {pct([f['step'] for f in long_], .5):.0f}, outside the step median {pct([f['gap'] - f['step'] for f in long_], .5):.0f}")
        ss = sum(1 for f in slow if f["gap"] > LONG)
        print(f"  slow steps: {ss} of {len(slow)} in a long frame; step median {pct([f['step'] for f in slow], .5):.0f}, p90 {pct([f['step'] for f in slow], .9):.0f}, max {max(f['step'] for f in slow):.0f}")
    if slow:
        m = lambda fn: mean([fn(f) for f in slow])
        print("  a slow step's average, split:")
        print(f"    step {m(lambda f: f['step']):.1f} = core {m(lambda f: g(f, 'sim')):.1f} + redraw without texture renders {m(lambda f: g(f, 'refresh') - g(f, 'dtMs')):.1f}"
              f" + texture renders {m(lambda f: g(f, 'dtMs')):.1f} + views {m(lambda f: g(f, 'views')):.1f}"
              f" + rest of logic {m(lambda f: f['logic'] - g(f, 'sim') - g(f, 'refresh') - g(f, 'views')):.1f} + drawing {m(lambda f: f['step'] - f['logic']):.1f}")
        print(f"    inside WebGL calls {m(lambda f: g(f, 'glMs')):.1f} ({m(lambda f: g(f, 'glLogic')):.1f} in the logic half), outside them {m(lambda f: f['step'] - g(f, 'glMs')):.1f};"
              f" per slow step: texture renders {m(lambda f: g(f, 'dt')):.1f}, framebuffer binds {m(lambda f: g(f, 'fb')):.1f}, buffer uploads {m(lambda f: g(f, 'bs')):.1f}, draws {m(lambda f: g(f, 'dr')):.1f}, objects made {m(lambda f: g(f, 'made')):.1f}")
        tot = defaultdict(lambda: [0, 0, 0.0])
        for f in slow:
            for name, c, ms in fns(f.get("top", "")):
                t = tot[name]
                t[0] += 1
                t[1] += c
                t[2] += ms
        print("    functions with 1 ms or more in a slow step (steps, calls, ms in all):")
        for k, v in sorted(tot.items(), key=lambda kv: -kv[1][2])[:8]:
            print(f"      {k:24s} {v[0]:5d} {v[1]:7d} {v[2]:8.0f}")

    print("\nby trigger (frames in a level):")
    dt = lambda f: g(f, "dt")
    print(row("texture renders 10 or more", [f for f in lv if dt(f) >= 10]))
    print(row("texture renders 5 to 9", [f for f in lv if 5 <= dt(f) < 10]))
    print(row("texture renders 1 to 4", [f for f in lv if 1 <= dt(f) < 5]))
    print(row("Text redraw", [f for f in lv if g(f, "text") > 0]))
    print(row("core event, no texture render", [f for f in lv if f.get("ev") and dt(f) == 0]))
    print(row("none of these (logged as long/slow)", [f for f in lv if not f.get("ev") and dt(f) == 0 and g(f, "text") == 0]))
    print(row("no touch in the last 2 s, renders", [f for f in lv if dt(f) > 0 and f.get("touch", 99999) > 2000]))
    print(row("touch in the last 2 s, renders", [f for f in lv if dt(f) > 0 and f.get("touch", 99999) <= 2000]))
    evs = defaultdict(list)
    for f in lv:
        for e in filter(None, str(f.get("ev", "")).split(",")):
            evs[e].append(f)
    if evs:
        print("by core event:")
        for e, fs in sorted(evs.items(), key=lambda kv: -len(kv[1])):
            print(row(e, fs))
    if slow:
        near = lambda a, b: [f for f in slow if a <= f.get("touch", 99999) < b]
        print(f"slow steps by time since the last touch: under 100 ms {len(near(0, 100))}, 100 to 500 ms {len(near(100, 500))}, 500 ms to 2 s {len(near(500, 2000))}, later or none {len(near(2000, 1e9))}")


if __name__ == "__main__":
    if len(sys.argv) < 2:
        sys.exit(__doc__)
    for p in sys.argv[1:]:
        read(p)
