"""SB-T15 Done when 6: a round's frame rate, from its event log (docs/sessions/events/<file>.json).

  python tools/fps_read.py docs/sessions/events/<file>.json

The page logs one `fps` event per 10 s window in a round (src/platform/frameRate.ts): frames in each second (`s`, comma
separated), the window's average, frames over 34 ms, the longest gap. Printed against SB-T04's bar (average at least
58, no second under 50):
  - each level played: its first 30 s (the 30 s run) and the whole level, from `level_start` to its end;
  - the trend over the session, minute by minute (a phone that heats up slows down as the minutes pass);
  - the first tap accepted (`first_tap`, ms since the page started loading).
From SB-T15 chat 4 each window also says what its long frames held (SB-T15-Q20): how many came just after a touch,
how many had a slow step of the game's own (10 ms or more), the touches and their longest handling, the longest step.
"""
import json, sys
from datetime import datetime

BAR_AVG, BAR_MIN = 58, 50


def t(e):
    return datetime.fromisoformat(e["at"].replace("Z", "+00:00")).timestamp()


def stats(wins):
    secs = [int(x) for w in wins for x in str(w["data"]["s"]).split(",") if x != ""]
    if not secs:
        return None
    avg = sum(secs) / len(secs)
    worst = min(secs)
    long34 = sum(int(w["data"]["long34"]) for w in wins)
    gap = max(float(w["data"]["maxGap"]) for w in wins)
    ok = "meets" if avg >= BAR_AVG and worst >= BAR_MIN else "MISSES"
    line = f"{len(secs):4d} s  avg {avg:5.1f}  worst second {worst:3d}  frames >34 ms {long34:4d}  longest gap {gap:6.1f} ms  {ok} the bar"
    # SB-T15-Q20 (chat 4 on): what the long frames hold, when the page sent it.
    if all("longTouch" in w["data"] for w in wins):
        n = lambda k: sum(int(w["data"][k]) for w in wins)
        mx = lambda k: max(float(w["data"][k]) for w in wins)
        line += (f"\n{'':16}long: {n('longTouch')} near a touch, {n('longSlow')} with a slow step;"
                 f" touches {n('touches')}, input max {mx('inputMax')} ms; step max {mx('stepMax')} ms")
    return line


def main():
    f = json.load(open(sys.argv[1], encoding="utf-8"))
    ev = sorted(f["events"], key=t)
    print(f"{sys.argv[1]}  ({f.get('browser')}, loaded {f.get('loadedAt')})")
    for e in ev:
        if e["name"] == "first_tap":
            print(f"first tap accepted at {e['data']['ms']} ms")
    fps = [e for e in ev if e["name"] == "fps"]
    if not fps:
        sys.exit("no fps events (was the link opened with ?round=...?)")
    # Each level: from level_start to the next level_complete / level_fail / level_start.
    starts = [e for e in ev if e["name"] == "level_start"]
    print("\nlevels (a window counts for a level when it ended inside it):")
    for i, s in enumerate(starts):
        ends = [e for e in ev if t(e) > t(s) and e["name"] in ("level_complete", "level_fail", "level_start")]
        end = ends[0] if ends else None
        stop = t(end) if end else float("inf")
        wins = [w for w in fps if t(s) < t(w) <= stop + 0.5 and w["data"]["scene"] == "level"]
        if not wins:
            continue
        how = end["name"] if end else "open"
        print(f"  level {s['data']['level']} ({how})")
        print(f"    first 30 s  {stats(wins[:3])}")
        print(f"    whole level {stats(wins)}")
    print("\ntrend, minute by minute since the first window:")
    t0 = t(fps[0])
    minutes = {}
    for w in fps:
        minutes.setdefault(int((t(w) - t0) // 60), []).append(w)
    for m, wins in sorted(minutes.items()):
        scenes = ",".join(sorted({w["data"]["scene"] for w in wins}))
        print(f"  min {m:3d}  {stats(wins)}  ({scenes})")
    print(f"\nall windows  {stats(fps)}")


if __name__ == "__main__":
    main()
