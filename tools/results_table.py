"""SB-T04: one line per results file in spikes/results/ (what the spikes' "Send results to PC" saved).

Run: python tools/results_table.py [glob]   (default: all result files)
"""

import json
import sys
from pathlib import Path

RESULTS = Path(__file__).resolve().parent.parent / "spikes" / "results"


def main() -> None:
    pattern = sys.argv[1] if len(sys.argv) > 1 else "20*.json"
    print("| File | Lib | Browser | Build | Iframe | frame1 | soundLoaded | tap1 | fps runs (avg / min s / gaps>25ms / max gap ms) | audio states | vibrate | answers |")
    print("|---|---|---|---|---|---|---|---|---|---|---|---|")
    for f in sorted(RESULTS.glob(pattern)):
        d = json.loads(f.read_text(encoding="utf-8"))
        m = d.get("marks", {})
        runs = "; ".join(
            f"aborted {r['aborted']} at {r['durationMs']} ms" if r.get("aborted")
            else f"{r['avgFps']} / {r['minSecond']} / {r['longFrames25']} / {r['maxGapMs']}"
            for r in d.get("fpsRuns", [])
        ) or "none"
        audio = " > ".join(f"{a['state']}@{a['t']}" for a in d.get("audioStates", []))
        vib = d.get("vibrate", {})
        vib_s = f"present={vib.get('present')}" + (f", {vib['calls'][-1]['result']}" if vib.get("calls") else "")
        ans = ",".join(f"{k}={v}" for k, v in d.get("answers", {}).items() if v != "?") or "-"
        print(
            f"| {f.name[11:19]} | {d['lib']} | {d['browser']} | {d['mode']} | {d['iframe']} | {m.get('frame1', '-')} | "
            f"{m.get('soundLoaded', '-')} | {m.get('tap1', '-')} | {runs} | {audio} | {vib_s} | {ans} |"
        )


if __name__ == "__main__":
    main()
