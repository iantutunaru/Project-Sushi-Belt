"""SB-T17-Q47: the customers' counter painted without tray holes; the game draws each hole as a sprite.

  python art/pipeline/t17_noholes.py measure   # each seed's front edge against the render's (design px)
  python art/pipeline/t17_noholes.py hole      # art/sprites/t17/tray_hole.png: one hole with its rim cut from counter D
  python art/pipeline/t17_noholes.py sheet     # docs/design/sb-t17-noholes.png: counter D beside the 8 seeds, game size

The render: `blender -b -P art/pipeline/t17_world.py -- --station steel --lane ell --holes 0 --out
art/work/t17/world/steel_ell_noholes`; the pass: `t17_world.counter_jobs('steel_ell_noholes', seeds=1..8,
denoises=(0.65,))` (Q27's method, the prompt without the recesses) through tools/comfy_gen.py.
"""
import json, os, sys
import numpy as np
from PIL import Image, ImageDraw, ImageFont

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import t17_world as w

ND = os.path.join(w.WORK, "steel_ell_noholes")
D_DIR = os.path.join(w.WORK, "steel_ell")
PAD = (w.PASS_W - 1080) // 2
# The rows shown: design y 262 to 360 (the counter's back edge at 275, its front face to about 352).
SHOW = (262, 360)


def crop_rows(im):
    """A pass image (CTR_ROWS of the padded board) -> the shown rows at 2 px per design px, unpadded."""
    r0 = (SHOW[0] - w.TOP_Y) * 2 - w.CTR_ROWS[0]
    r1 = (SHOW[1] - w.TOP_Y) * 2 - w.CTR_ROWS[0]
    return im.crop((PAD, r0, PAD + 1080, r1))


def on_board(pass_name, bd):
    """The board render with the counter pass pasted through the counter's mask (as compose does), shown rows."""
    from PIL import ImageFilter
    full = Image.open(os.path.join(bd, "board.png")).convert("RGBA")
    cp = Image.open(os.path.join(bd, "pass", pass_name)).convert("RGBA")
    cp = cp.crop((PAD, 0, PAD + 1080, cp.size[1]))
    mask = Image.open(os.path.join(bd, "counter_mask.png")).convert("RGBA").getchannel("A")
    mask = mask.filter(ImageFilter.MaxFilter(5)).crop((0, w.CTR_ROWS[0], 1080, w.CTR_ROWS[1]))
    full.paste(cp, (0, w.CTR_ROWS[0]), mask)
    bg = Image.new("RGBA", full.size, (23, 15, 11, 255))
    bg.alpha_composite(full)
    return bg.crop((0, (SHOW[0] - w.TOP_Y) * 2, 1080, (SHOW[1] - w.TOP_Y) * 2))


def front_edge(im, x0=200, x1=880):
    """The counter's front edge row (image px of the shown crop): per column the strongest step from light (top) to
    darker (front face) between design y 335 and 352; the median over the columns."""
    a = np.asarray(im.convert("L"), float)
    lo, hi = (335 - SHOW[0]) * 2, (352 - SHOW[0]) * 2
    rows = []
    for x in range(x0, x1, 4):
        col = a[lo:hi, x]
        d = col[:-2] - col[2:]
        rows.append(lo + int(np.argmax(d)) + 1)
    return float(np.median(rows))


HOLE = os.path.join(w.ROOT, "art", "sprites", "t17", "tray_hole.png")
HOLE_X = -40  # the hole cut: world x of D's second hole (the nearest the middle, the least sheared)


def hole():
    """One painted hole of counter D at 2 px per design px, on transparency: the pixels darker than halfway between
    the wood and the hole's ink, joined to the hole's middle, filled; the edge's alpha from brightness (the ink's own
    antialiasing kept). The pivot is the projected centre, stored in the file's name-free sidecar json."""
    from PIL import ImageFilter, ImageDraw as IDraw
    cp = Image.open(os.path.join(D_DIR, "pass", "ctr_d65_s8.png")).convert("RGB")
    cx, cy = w.project(HOLE_X, w.TRAY["y"], w.COUNTER["h"])
    ix, iy = cx * 2 + PAD, (cy - w.TOP_Y) * 2 - w.CTR_ROWS[0]
    hw, hh = 80, 64
    box = (round(ix) - hw, round(iy) - hh, round(ix) + hw, round(iy) + hh)
    im = cp.crop(box)
    L = np.asarray(im.convert("L"), float)
    wood = float(np.median(np.concatenate([L[:4].ravel(), L[-4:].ravel()])))
    dark = (L < (wood + 60) / 2).astype(np.uint8) * 255
    # Join to the middle: flood from the centre on the dark mask, then fill what the flood walls in.
    m = Image.fromarray(dark).convert("RGB")
    IDraw.floodfill(m, (hw, hh), (128, 0, 0), thresh=0)
    inside = np.asarray(m)[:, :, 0] == 128
    filled = Image.fromarray((inside * 255).astype(np.uint8))
    outside = filled.convert("RGB")
    IDraw.floodfill(outside, (0, 0), (7, 0, 0), thresh=0)
    filled = np.asarray(outside)[:, :, 0] != 7
    core = np.asarray(Image.fromarray((filled * 255).astype(np.uint8)).filter(ImageFilter.MaxFilter(3))) > 0
    ring = np.asarray(Image.fromarray((core * 255).astype(np.uint8)).filter(ImageFilter.MaxFilter(5))) > 0
    ramp = np.clip((wood - L) / max(1.0, wood - (wood + 60) / 2), 0, 1)
    alpha = np.where(core, 1.0, np.where(ring, ramp, 0.0))
    out = im.convert("RGBA")
    out.putalpha(Image.fromarray((alpha * 255).round().astype(np.uint8)))
    out.save(HOLE)
    piv = {"x": round(ix - box[0], 2), "y": round(iy - box[1], 2), "density": 2.0}
    json.dump(piv, open(HOLE.replace(".png", ".json"), "w"), indent=1)
    print("->", HOLE, piv, "opaque px", int((alpha > 0.5).sum()))


def with_holes(board_crop, n):
    """A shown-rows crop (2 px per design px) with n hole sprites placed as the game places them (centred, gap 80)."""
    h = Image.open(HOLE).convert("RGBA")
    piv = json.load(open(HOLE.replace(".png", ".json")))
    out = board_crop.copy()
    for i in range(n):
        x = (i - (n - 1) / 2) * 80
        cx, cy = w.project(x, w.TRAY["y"], w.COUNTER["h"])
        out.alpha_composite(h, (round(cx * 2 - piv["x"]), round((cy - SHOW[0]) * 2 - piv["y"])))
    return out


def seeds():
    return sorted(f for f in os.listdir(os.path.join(ND, "pass")) if f.startswith("ctr_d65_s") and f.endswith(".png"))


def measure():
    ref = front_edge(on_board("ctr_d65_s8.png", D_DIR))
    out = {}
    for s in seeds():
        e = front_edge(on_board(s, ND))
        out[s] = round((e - ref) / 2, 2)
        print(f"{s}: front edge {out[s]:+.2f} design px against counter D")
    json.dump(out, open(os.path.join(ND, "front_edge.json"), "w"), indent=1)


def sheet():
    font = ImageFont.truetype("arial.ttf", 18)
    small = ImageFont.truetype("arial.ttf", 15)
    rows = [("D (picked, Q27): with holes", on_board("ctr_d65_s8.png", D_DIR))]
    edges = json.load(open(os.path.join(ND, "front_edge.json"))) if os.path.exists(os.path.join(ND, "front_edge.json")) else {}
    for s in seeds():
        label = f"N{s.split('_s')[1][:-4]}  no holes, 0.65 seed {s.split('_s')[1][:-4]}"
        if s in edges:
            label += f"   front edge {edges[s]:+.1f} px"
        rows.append((label + "   4 holes", with_holes(on_board(s, ND), 4)))
    if os.path.exists(os.path.join(ND, "pass", "ctr_d65_s8.png")):
        for n in (3, 5):
            rows.append((f"N8 with {n} holes (levels {'4, 10, 15, 20' if n == 3 else '11, 16'})", with_holes(on_board("ctr_d65_s8.png", ND), n)))
    cw, ch = 540, (SHOW[1] - SHOW[0])
    cols = 2
    lab = 26
    W = cols * cw + (cols + 1) * 16
    nrow = (len(rows) + cols - 1) // cols
    H = 60 + nrow * (ch + lab + 16)
    cv = Image.new("RGB", (W, H), (246, 240, 228))
    d = ImageDraw.Draw(cv)
    d.text((16, 14), "SB-T17-Q47: the customers' counter without tray holes (game size; the game draws the holes)", font=font, fill=(27, 29, 42))
    for i, (label, im) in enumerate(rows):
        x = 16 + (i % cols) * (cw + 16)
        y = 60 + (i // cols) * (ch + lab + 16)
        d.text((x, y), label, font=small, fill=(27, 29, 42))
        cv.paste(im.resize((cw, ch), Image.LANCZOS).convert("RGB"), (x, y + lab))
    out = os.path.join(w.ROOT, "docs", "design", "sb-t17-noholes.png")
    cv.save(out)
    print("->", out)


if __name__ == "__main__":
    {"measure": measure, "sheet": sheet, "hole": hole}[sys.argv[1]]()
