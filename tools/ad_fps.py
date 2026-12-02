"""The frame rate while the mock ad is up, from a round's events files (SB-T11 round 2).

    python tools/ad_fps.py <events file> [...]
    python tools/ad_fps.py --round t11r2          every events file of that round

The ad's own time is not logged, only its close (`ad_offer` with shown true), and its Close button shows 5 s after it
opens (AD_SECONDS, src/screens/Sheets.ts): so the 5 s before each close are inside the ad for certain. The `fps`
events hold the frames of each whole second of a window (src/platform/frameRate.ts); a full window (10 seconds)
started 10 s before its event, a cut one where the window before it ended (or, after a hidden page, at about the
`session_start`; marked `~`). Printed per ad: the seconds that lie wholly inside its last 5 s, their average, and
SB-T04's bar read on them (average at least 58, no second under 50); the 3 s after the close as numbers only. Per file:
the canvas and the density it was drawn at (canvas width over page width) from the frames file of the same page load,
and the levels' own seconds.
"""
import glob
import json
import os
import sys
from datetime import datetime, timedelta

AD_S = 5.0
BAR_AVG = 58.0
BAR_SECOND = 50
WINDOW_S = 10


def when(iso: str) -> datetime:
    return datetime.fromisoformat(iso.replace("Z", "+00:00"))


def seconds_of(events):
    """Every logged second as (start, end, frames, scene, sure)."""
    out = []
    prev_end = None  # the end of the window before, if this one follows it without a stop
    last_start = None  # the last session_start
    for e in events:
        if e["name"] == "session_start":
            last_start = when(e["at"])
            prev_end = None
            continue
        if e["name"] == "session_end":
            prev_end = None
            continue
        if e["name"] != "fps":
            continue
        d = e.get("data", {})
        counts = [int(x) for x in d.get("s", "").split(",") if x != ""]
        at = when(e["at"])
        if len(counts) >= WINDOW_S:
            start, sure = at - timedelta(seconds=WINDOW_S), True
        elif prev_end is not None:
            # A window shorter than a second is never logged (frameRate.ts, flush): when one lies between, this
            # window began later than `prev_end`, and it shows as more time than its seconds and a stall can fill.
            start, sure = prev_end, (at - prev_end).total_seconds() <= len(counts) + 1.5
        elif last_start is not None:
            start, sure = last_start, False
        else:
            start, sure = at - timedelta(seconds=len(counts)), False
        for i, c in enumerate(counts):
            out.append((start + timedelta(seconds=i), start + timedelta(seconds=i + 1), c, d.get("scene", "?"), sure))
        # The next window starts at the frame that cut this one (a full window, or a stall of over 0.5 s); after a
        # hidden page the `session_end` that follows clears it.
        prev_end = at
    return out


def inside(secs, a: datetime, b: datetime):
    return [s for s in secs if s[0] >= a and s[1] <= b]


def bar(counts):
    if not counts:
        return "no whole second inside"
    avg = sum(counts) / len(counts)
    ok = avg >= BAR_AVG and min(counts) >= BAR_SECOND
    return f"avg {avg:4.1f}  worst {min(counts)}  {'at the bar' if ok else 'BELOW the bar'}"


def show(counts_with_flags):
    return ",".join(f"{c}{'' if sure else '~'}" for c, sure in counts_with_flags) or "-"


def frames_head(events_path: str):
    path = os.path.join(os.path.dirname(os.path.dirname(os.path.abspath(events_path))), "frames", os.path.basename(events_path) + "l")
    try:
        with open(path, encoding="utf-8") as f:
            return json.loads(f.readline())
    except (OSError, ValueError):
        return None


def read(path: str) -> int:
    with open(path, encoding="utf-8") as f:
        doc = json.load(f)
    events = doc["events"]
    head = frames_head(path)
    if head:
        drawn = int(head["canvas"].split("x")[0]) / head["vw"]
        smooth = {1: ", smoothing on", 0: ", smoothing OFF"}.get(head.get("smooth"), "")  # no field before round 3
        density = f"canvas {head['canvas']}, drawn at {drawn:g}x (the screen's own {head['dpr']}x){smooth}"
    else:
        density = "canvas unknown (no frames file)"
    print(f"{os.path.basename(path)}\n  {doc.get('browser', '?')}  {density}")
    secs = seconds_of(events)
    ads = 0
    for e in events:
        if e["name"] != "ad_offer" or not e.get("data", {}).get("shown"):
            continue
        ads += 1
        close = when(e["at"])
        during = inside(secs, close - timedelta(seconds=AD_S), close)
        after = inside(secs, close, close + timedelta(seconds=3))
        print(f"  ad {ads} ({e['data'].get('placement')}, closed {e['at'][11:19]})")
        unsure = "" if all(s[4] for s in during) else "  NOT SURE: the seconds marked ~ are placed by guess"
        print(f"    in the ad   {show([(s[2], s[4]) for s in during]):<20} {bar([s[2] for s in during])}{unsure}")
        print(f"    3 s after   {show([(s[2], s[4]) for s in after])}")
    if not ads:
        print("  no ad shown in this file")
    # The levels' own seconds, for the same file: from each level_start to its end.
    start = None
    for e in events:
        if e["name"] == "level_start":
            start = (when(e["at"]), e["data"]["level"])
        elif e["name"] in ("level_complete", "level_fail") and start:
            play = inside(secs, start[0], when(e["at"]))
            print(f"  level {start[1]} in play   {len(play):3d} s  {bar([s[2] for s in play])}")
            start = None
    return ads


def main() -> int:
    args = sys.argv[1:]
    if len(args) == 2 and args[0] == "--round":
        here = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
        args = sorted(glob.glob(os.path.join(here, "docs", "sessions", "events", f"*_{args[1]}_*.json")))
    if not args:
        print(__doc__)
        return 2
    total = sum(read(p) for p in args)
    return 0 if total else 1


if __name__ == "__main__":
    sys.exit(main())
