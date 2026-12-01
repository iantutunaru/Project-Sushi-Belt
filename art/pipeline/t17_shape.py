"""SB-T17's shape test (Done when 2): does the woodblock style pass keep the Blender belt's shapes exact enough for the
plates to ride the band's centre line?

  python art/pipeline/t17_shape.py jobs      # art/work/t17/shape/jobs.json for tools/comfy_gen.py
  python tools/comfy_gen.py art/work/t17/shape/jobs.json --out art/work/t17/shape/out --tag t17shape \
      --lora "sbt03\\sb_woodblock_v1_000001000.safetensors"
  python art/pipeline/t17_shape.py measure   # the band's centre line per column, render against each pass
  python art/pipeline/t17_shape.py sheet [names...]   # docs/design/sb-t17-shape.png: the picks with the game's plates

The render (art/pipeline/t17_board.py, region 0 752 560 960 at 2 px per design px) shows the belt's bottom straight
run. Measured on the straight part only (design x 160 to 380): in each image column the two rails are found as the
darkest run near where the render has them; the band's centre is halfway between. Bar: the pass's centre within 2
design px of the render's in every column, and the render's within 2 of BELT.bottom (875).
"""
import json, os, re, sys

import numpy as np
from PIL import Image, ImageDraw, ImageFont

ROOT = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
W = os.path.join(ROOT, "art", "work", "t17", "shape")
RENDER = os.path.join(W, "render.png")  # plain materials
RENDER2 = os.path.join(W, "render2.png")  # textured materials (wood grain, paper)
Y0, PX = 752, 2.0  # the render's region top (design px) and image px per design px
X_RANGE = (160, 380)  # the straight run, clear of the corners (BELT.left + r = 155, BELT.right - r = 385)
CENTRE = 875  # BELT.bottom: the plates' line

TRIGGER = "sbwb sticker"
LOOK = ("Flat woodblock-print illustration: thick dark brown ink outlines, flat muted colours with two-tone shading, "
        "soft bokashi gradient, washi paper texture. Full bleed edge to edge, no sticker border, no plates, no food, "
        "no people, no text.")
SCENE = ("a sushi conveyor belt seen from above at an angle: a cream band with dark indigo rails along both edges "
         "and a dark indigo side, running round on a warm wooden counter")


def jobs():
    out = []
    render = RENDER
    for seed in (1, 2):
        for d in (0.4, 0.55, 0.7):
            out.append({"name": f"init{int(d * 100)}_s{seed}", "init": render, "denoise": d, "steps": 8, "seed": seed,
                        "w": 1120, "h": 416, "prompt": f"{TRIGGER}, {SCENE}. {LOOK}"})
        out.append({"name": f"edit_s{seed}", "refs": [render], "seed": seed, "w": 1120, "h": 416,
                    "prompt": f"{TRIGGER}, redraw image 1 exactly, every shape, edge and position kept the same: "
                              f"{SCENE}. {LOOK}"})
        out.append({"name": f"editinit70_s{seed}", "refs": [render], "init": render, "denoise": 0.7, "steps": 8,
                    "seed": seed, "w": 1120, "h": 416,
                    "prompt": f"{TRIGGER}, redraw image 1 exactly, every shape, edge and position kept the same: "
                              f"{SCENE}. {LOOK}"})
    json.dump(out, open(os.path.join(W, "jobs.json"), "w", encoding="utf-8"), indent=1)
    print(len(out), "jobs")


def lum(path):
    a = np.asarray(Image.open(path).convert("RGB")).astype(float)
    return 0.299 * a[..., 0] + 0.587 * a[..., 1] + 0.114 * a[..., 2]


def dark_run(col, lo, hi):
    """Centre (image px) of the darkest run in col[lo:hi]: the rows within half way from the minimum to the median."""
    seg = np.convolve(col[lo:hi], np.ones(3) / 3, mode="same")
    m = int(np.argmin(seg))
    thr = seg[m] + 0.5 * (np.median(seg) - seg[m])
    a = m
    while a > 0 and seg[a - 1] < thr:
        a -= 1
    b = m
    while b < len(seg) - 1 and seg[b + 1] < thr:
        b += 1
    return lo + (a + b) / 2


def bright_span(col, lo, hi):
    """Centre (image px) of the longest bright run in col[lo:hi]: the cream band between the rails. Bright = above
    halfway between the window's darkest (the rails) and its 90th percentile (the band)."""
    seg = np.convolve(col[lo:hi], np.ones(3) / 3, mode="same")
    thr = (seg.min() + np.percentile(seg, 90)) / 2
    best, run_start, best_span = 0, None, (0, 0)
    for i, v in enumerate(list(seg) + [-1]):
        if v > thr and run_start is None:
            run_start = i
        elif v <= thr and run_start is not None:
            if i - run_start > best:
                best, best_span = i - run_start, (run_start, i - 1)
            run_start = None
    return lo + (best_span[0] + best_span[1]) / 2


def centres(path, win):
    L = lum(path)
    xs = range(int(X_RANGE[0] * PX), int(X_RANGE[1] * PX))
    return np.array([bright_span(L[:, x], *win) / PX + Y0 for x in xs])


def measure():
    # The window spans both rails with room: design y 805 to 945 (rails at 820 to 830 and 917 to 930 in the render).
    win = (int((805 - Y0) * PX), int((945 - Y0) * PX))
    ref = centres(RENDER, win)
    rows = [{"name": "render", "centre_median": round(float(np.median(ref)), 2),
             "vs_belt": round(float(np.median(ref)) - CENTRE, 2)}]
    ref2 = centres(RENDER2, win)
    rows.append({"name": "render2", "centre_median": round(float(np.median(ref2)), 2),
                 "vs_belt": round(float(np.median(ref2)) - CENTRE, 2)})
    outdir = os.path.join(W, "out")
    for f in sorted(os.listdir(outdir)):
        if not f.endswith(".png") or f.endswith("_cut.png"):
            continue
        c = centres(os.path.join(outdir, f), win)
        d = c - (ref2 if f.startswith("r2") else ref)  # passes named r2... start from the textured render
        rows.append({"name": f[:-4], "centre_median": round(float(np.median(c)), 2),
                     "drift_median": round(float(np.median(d)), 2), "drift_max": round(float(np.max(np.abs(d))), 2),
                     "cols_over_2px": int(np.sum(np.abs(d) > 2)), "cols": len(d)})
    json.dump(rows, open(os.path.join(W, "measure.json"), "w"), indent=1)
    for r in rows:
        print(r)


def plate_frames():
    d = json.load(open(os.path.join(ROOT, "src", "assets", "sprites", "art1.json")))
    sheet = Image.open(os.path.join(ROOT, "src", "assets", "sprites", "art1.webp")).convert("RGBA")
    out = []
    for k, v in d["frames"].items():
        if k.startswith("plate:") and k.endswith(":plain"):
            f = v["frame"]
            out.append(sheet.crop((f["x"], f["y"], f["x"] + f["w"], f["y"] + f["h"])))
    return out


def with_plates(img):
    """The image with the game's plates on the band's centre line, at this image's scale (frames are 2.2 px per
    design px), and a thin red line on y 875."""
    im = img.convert("RGBA").copy()
    frames = plate_frames()
    for i, x in enumerate((190, 270, 350)):
        fr = frames[i % len(frames)]
        fr = fr.resize((round(fr.width * PX / 2.2), round(fr.height * PX / 2.2)), Image.LANCZOS)
        cx, cy = x * PX, (CENTRE - Y0) * PX
        im.alpha_composite(fr, (round(cx - fr.width / 2), round(cy - fr.height / 2)))
    d = ImageDraw.Draw(im)
    y = (CENTRE - Y0) * PX
    d.line([(0, y), (60, y)], fill=(220, 30, 30, 255), width=2)
    d.line([(im.width - 60, y), (im.width, y)], fill=(220, 30, 30, 255), width=2)
    return im


def sheet():
    names = sys.argv[2:] or ["init55_s1", "init70_s1", "edit_s1"]
    m = {r["name"]: r for r in json.load(open(os.path.join(W, "measure.json")))}
    try:
        f = ImageFont.truetype("arial.ttf", 22)
    except OSError:
        f = ImageFont.load_default()
    r2 = all(n.startswith("r2") for n in names)
    tiles = [("render (Blender, textured)" if r2 else "render (Blender)", Image.open(RENDER2 if r2 else RENDER))]
    for n in names:
        r = m[n]
        tiles.append((f"{n}: centre drift median {r['drift_median']} px, max {r['drift_max']} px (design px)",
                      Image.open(os.path.join(W, "out", n + ".png"))))
    tw, th = 1120, 416
    out = Image.new("RGB", (tw + 20, len(tiles) * (th + 40) + 10), (245, 240, 230))
    d = ImageDraw.Draw(out)
    for i, (label, im) in enumerate(tiles):
        y = 10 + i * (th + 40)
        d.text((10, y), label, fill=(30, 30, 40), font=f)
        out.paste(with_plates(im).convert("RGB"), (10, y + 30))
    p = os.path.join(ROOT, "docs", "design", "sb-t17-shape.png")
    out.save(p, optimize=True)
    print(p, out.size)


if __name__ == "__main__":
    {"jobs": jobs, "measure": measure, "sheet": sheet}[sys.argv[1]]()
