"""SB-T17: the style pass on the whole board renders (SB-T17-Q3: the edit with the render as reference plus a 0.70
partial repaint, 8 steps, LoRA step 1000) and its measurement on the belt's four straight runs.

  python art/pipeline/t17_pass.py jobs [--seeds 1 2 3]   # art/work/t17/board/jobs.json for tools/comfy_gen.py
  python tools/comfy_gen.py art/work/t17/board/jobs.json --out art/work/t17/board/pass --tag t17board \
      --lora "sbt03\\sb_woodblock_v1_000001000.safetensors"
  python art/pipeline/t17_pass.py measure                # pass/measure.json: drift of each pass from its render

The renders are art/pipeline/t17_board.py's (region -10 240 550 960, 2 px per design px, 1120x1440) in
art/work/t17/board/<A|B|C>/render.png. Measured like the shape test (t17_shape.py): across each straight run, per image
line, the centre of the cream band's longest bright span; a pass's drift is its centre minus the render's. Runs: the
bottom and the top (y 875 and 415, design x 160 to 380) and the left and the right (x 75 and 465, design y 500 to
790), clear of the corners (BELT r 80). Bar (Done when 2, SB-T17-Q3): every line within 2 design px; a seed over it
is thrown out.
"""
import json, os, sys

import numpy as np
from PIL import Image

ROOT = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
BOARD = os.path.join(ROOT, "art", "work", "t17", "board")
X0, Y0, PX = -10, 240, 2.0
HALF = 62  # the window across a run, each side of the centre line: the band (52) and its rails, not the island

TRIGGER = "sbwb sticker"
LOOK = ("Flat woodblock-print illustration: thick dark brown ink outlines, flat muted colours with two-tone shading, "
        "soft bokashi gradient, washi paper texture. Full bleed edge to edge, no sticker border, no plates, no food, "
        "no people, no text.")
ISLAND = {
    "A": "a raised hinoki wood chef's island with a wide rim round a sunken well and a tall front wall of upright planks",
    "B": "a tatami floor inside with a low hinoki work counter",
    "C": "a flat hinoki wood island with a square well in it",
}


def scene(isl):
    return (f"a sushi restaurant board seen from above at an angle: a long hinoki wood counter across the top, a dark "
            f"wooden floor, and a sushi conveyor belt loop with a cream band and dark indigo rails running round "
            f"{ISLAND[isl]}")


def jobs():
    seeds = [int(s) for s in sys.argv[sys.argv.index("--seeds") + 1:]] if "--seeds" in sys.argv else [1, 2, 3]
    out = []
    for isl in "ABC":
        render = os.path.join(BOARD, isl, "render.png")
        for seed in seeds:
            out.append({"name": f"{isl}_s{seed}", "refs": [render], "init": render, "denoise": 0.7, "steps": 8,
                        "seed": seed, "w": 1120, "h": 1440,
                        "prompt": f"{TRIGGER}, redraw image 1 exactly, every shape, edge and position kept the same: "
                                  f"{scene(isl)}. {LOOK}"})
    json.dump(out, open(os.path.join(BOARD, "jobs.json"), "w", encoding="utf-8"), indent=1)
    print(len(out), "jobs")


def lum(path):
    a = np.asarray(Image.open(path).convert("RGB")).astype(float)
    return 0.299 * a[..., 0] + 0.587 * a[..., 1] + 0.114 * a[..., 2]


def bright_span(seg):
    """Centre of the longest bright run in a line (t17_shape.py's rule): bright = above halfway between the darkest
    (the rails) and the 90th percentile (the band)."""
    seg = np.convolve(seg, np.ones(3) / 3, mode="same")
    thr = (seg.min() + np.percentile(seg, 90)) / 2
    best, start, span = 0, None, (0, 0)
    for i, v in enumerate(list(seg) + [-1]):
        if v > thr and start is None:
            start = i
        elif v <= thr and start is not None:
            if i - start > best:
                best, span = i - start, (start, i - 1)
            start = None
    return (span[0] + span[1]) / 2


RUNS = {  # name: (axis of the line, the run's fixed coordinate, the range along it), design px
    "bottom": ("col", 875, (160, 380)),
    "top": ("col", 415, (160, 380)),
    "left": ("row", 75, (500, 790)),
    "right": ("row", 465, (500, 790)),
}


def centres(L, run):
    axis, c, (a, b) = RUNS[run]
    out = []
    if axis == "col":  # vertical lines across a horizontal run: the band's centre in y
        lo, hi = int((c - HALF - Y0) * PX), int((c + HALF - Y0) * PX)
        for x in range(int((a - X0) * PX), int((b - X0) * PX)):
            out.append((lo + bright_span(L[lo:hi, x])) / PX + Y0)
    else:  # horizontal lines across a vertical run: the band's centre in x
        lo, hi = int((c - HALF - X0) * PX), int((c + HALF - X0) * PX)
        for y in range(int((a - Y0) * PX), int((b - Y0) * PX)):
            out.append((lo + bright_span(L[y, lo:hi])) / PX + X0)
    return np.array(out)


def measure():
    rows = []
    passdir = os.path.join(BOARD, "pass")
    for isl in "ABC":
        Lr = lum(os.path.join(BOARD, isl, "render.png"))
        ref = {r: centres(Lr, r) for r in RUNS}
        rows.append({"name": f"{isl}_render", **{f"{r}_vs_belt": round(float(np.median(ref[r])) - RUNS[r][1], 2) for r in RUNS}})
        for f in sorted(os.listdir(passdir)):
            if not (f.startswith(isl + "_") and f.endswith(".png")):
                continue
            L = lum(os.path.join(passdir, f))
            row = {"name": f[:-4]}
            worst = 0.0
            for r in RUNS:
                d = centres(L, r) - ref[r]
                row[f"{r}_max"] = round(float(np.max(np.abs(d))), 2)
                worst = max(worst, row[f"{r}_max"])
            row["worst"] = worst
            row["pass"] = worst <= 2.0
            rows.append(row)
    json.dump(rows, open(os.path.join(passdir, "measure.json"), "w"), indent=1)
    for r in rows:
        print(r)


if __name__ == "__main__":
    {"jobs": jobs, "measure": measure}[sys.argv[1]]()
