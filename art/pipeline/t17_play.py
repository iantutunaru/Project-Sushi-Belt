"""SB-T17 chat 13: the play icon straightened (the user: the Resume icon reads skewed).

Measured: both painted A seeds of the play triangle (art/work/t17/icons/A_play__1, __2) lean about 25 degrees and their
sides are uneven, so the icon on Resume and Next points down-right. Three ways to a straight one, on one sheet:

  S1  today's painted master turned so its tip points right, then mirrored top to bottom (tried, left off the
      sheet: its sides are uneven, so it reads as a notched shield)
  S2  drawn: an even rounded triangle with the set's ink colour and widths, measured on the pause icon's master
  S3  painted again with a stricter prompt (12 seeds; the LoRA still tilts most), each turned so a corner points
      right, the two most even by measurement

  python art/pipeline/t17_play.py jobs    -> art/work/t17/play/jobs.json (then tools/comfy_gen.py, as t17_icons)
  python art/pipeline/t17_play.py sheet   -> docs/design/sb-t17-play.png (measures every candidate, prints the numbers)
  python art/pipeline/t17_play.py master S1|S2|S3  -> art/sprites/t17/icon_play.png (and its graph or recipe)
"""
import json
import math
import os
import sys

import numpy as np
from PIL import Image, ImageDraw, ImageFilter

HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, HERE)
import t17_kit as tk  # noqa: E402
import t17_pop as tp  # noqa: E402
import t17_icons as ti  # noqa: E402

ROOT = tk.ROOT
WORK = os.path.join(ROOT, "art", "work", "t17", "play")
MASTERS = tk.MASTERS
PROMPT = ("sbwb sticker, a simple bold play icon: an equilateral triangle with softly rounded corners, pointing "
          "exactly to the right, its left side perfectly vertical, symmetrical top and bottom, upright and not "
          "tilted, solid white with a thick dark brown ink outline and faint grey washi shading, flat, as a game "
          "button icon." + ti.NO_TEXT + ti.BG)
SEEDS = range(9301, 9313)
INK = (58, 38, 28)  # t17_sheet.INK


def jobs():
    os.makedirs(WORK, exist_ok=True)
    out = [{"name": f"S3__{s}", "seed": s, "w": 512, "h": 512, "prompt": PROMPT} for s in SEEDS]
    json.dump(out, open(os.path.join(WORK, "jobs.json"), "w"), indent=1)
    print(len(out), "jobs ->", os.path.join(WORK, "jobs.json"))


# ---------------------------------------------------------------- measuring

def corner_angles(im):
    """The three corners' directions from the weight centre (degrees, image y down, 0 = right): the opaque edge's
    distance from the centre in 1-degree bins, smoothed, its three highest peaks at least 60 degrees apart."""
    al = np.asarray(im.getchannel("A")) > 128
    ys, xs = np.nonzero(al)
    cx, cy = ti.weight_centre(im)
    ang = (np.degrees(np.arctan2(ys - cy, xs - cx)) + 360) % 360
    rad = np.hypot(xs - cx, ys - cy)
    prof = np.zeros(360)
    np.maximum.at(prof, ang.astype(int) % 360, rad)
    k = np.exp(-0.5 * (np.arange(-8, 9) / 3.0) ** 2)
    sm = np.convolve(np.concatenate([prof[-8:], prof, prof[:8]]), k / k.sum(), "valid")
    peaks = []
    for i in np.argsort(-sm):
        if all(min(abs(i - j), 360 - abs(i - j)) >= 60 for j in peaks):
            peaks.append(int(i))
        if len(peaks) == 3:
            break
    return sorted(peaks), sm


def measure(im):
    """How straight a play triangle is: tilt = the turn that brings its nearest corner to pointing right (3-fold
    mean of the corner directions, so all three corners count); spread = how far the corners are from 120 degrees
    apart (0 for an even triangle); mirror = the share of opaque weight that differs when flipped top to bottom
    about the weight centre's row (0 for a symmetric icon)."""
    peaks, _ = corner_angles(im)
    z = sum(np.exp(3j * np.radians(t)) for t in peaks)
    tilt = math.degrees(np.angle(z)) / 3
    tilt = (tilt + 60) % 120 - 60
    gaps = np.diff(sorted(peaks) + [sorted(peaks)[0] + 360])
    spread = float(np.abs(gaps - 120).max())
    al = np.asarray(im.getchannel("A")).astype(float) / 255
    cx, cy = ti.weight_centre(im)
    c = int(round(cy))
    r = min(c, al.shape[0] - 1 - c)
    top = al[c - r:c, :]
    bot = al[c + 1:c + 1 + r, :][::-1]
    mis = float(np.abs(top - bot).sum() / max(1.0, (top + bot).sum() / 2))
    return {"tilt": tilt, "spread": spread, "mirror": mis}


def straighten(im):
    """Turned so a corner points exactly right (at 2x, bicubic, then back), trimmed."""
    big = im.resize((im.width * 2, im.height * 2), Image.LANCZOS)
    big = big.rotate(measure(im)["tilt"], resample=Image.BICUBIC, expand=True)  # PIL turns anticlockwise on screen
    big = big.crop(big.getchannel("A").getbbox())
    return big.resize((big.width // 2, big.height // 2), Image.LANCZOS)


def mirrored(im):
    """The top half mirrored onto the bottom about the weight centre's row."""
    cx, cy = ti.weight_centre(im)
    ay = int(round(cy))
    hh = max(ay, im.height - ay)
    can = Image.new("RGBA", (im.width, 2 * hh), (0, 0, 0, 0))
    can.alpha_composite(im, (0, hh - ay))
    top = can.crop((0, 0, can.width, hh))
    out = Image.new("RGBA", can.size, (0, 0, 0, 0))
    out.alpha_composite(top, (0, 0))
    out.alpha_composite(top.transpose(Image.FLIP_TOP_BOTTOM), (0, hh))
    return out.crop(out.getchannel("A").getbbox())


# ---------------------------------------------------------------- the three options

def s1():
    """Today's painted master turned so its tip points right, then its top half mirrored onto the bottom half."""
    return mirrored(straighten(Image.open(os.path.join(MASTERS, "icon_play.png")).convert("RGBA")))


def set_style():
    """The set's ink colour, ink width and white edge width, measured on the pause icon's master (upright bars):
    along the middle row, from outside in: transparent, white sticker edge, ink, white fill."""
    im = np.asarray(Image.open(os.path.join(MASTERS, "icon_pause.png")).convert("RGBA")).astype(float)
    row = im[im.shape[0] // 2]
    op = row[:, 3] > 128
    x0 = int(np.argmax(op))
    lum = row[:, :3].mean(1)
    i = x0
    while lum[i] > 150:
        i += 1
    edge = i - x0
    j = i
    while lum[j] <= 150:
        j += 1
    ink_w = j - i
    ink = row[i:j, :3]
    ink_col = tuple(int(v) for v in ink[np.argsort(ink.mean(1))[: max(1, len(ink) // 2)]].mean(0))
    fill = tuple(int(v) for v in row[j + 4:j + 14, :3].mean(0))
    rim = tuple(int(v) for v in row[x0 + 1:x0 + max(2, edge - 1), :3].mean(0))
    return {"edge": edge, "ink_w": ink_w, "ink": ink_col, "fill": fill, "rim": rim, "size": im.shape[0]}


def rounded_triangle(size, core_r, r, S=4):
    """An equilateral triangle pointing right, centred on the canvas: a core triangle of circumradius core_r drawn with
    a round pen of radius r, so its corners are rounded by r. Growing it by d is the same core with r + d, which gives
    the ink ring and the sticker edge exact, even widths. At S times size, as a mask."""
    W = size * S
    m = Image.new("L", (W, W), 0)
    d = ImageDraw.Draw(m)
    c = W / 2
    pts = [(c + core_r * S * math.cos(math.radians(t)), c + core_r * S * math.sin(math.radians(t))) for t in (0, 120, 240)]
    d.polygon(pts, fill=255)
    rr = r * S
    for x, y in pts:
        d.ellipse((x - rr, y - rr, x + rr, y + rr), fill=255)
    for p, q in zip(pts, pts[1:] + pts[:1]):
        d.line([p, q], fill=255, width=int(round(2 * rr)))
    return m


def s2():
    """Drawn: the white fill, the ink ring and the white sticker edge at the pause master's widths on a canvas of its
    size, so they read the same at game size; faint grey grain in the fill (the set's washi shading, very light).
    Weight centred, like every master."""
    st = set_style()
    size = st["size"]
    S = 4
    ink_w, edge = st["ink_w"], st["edge"]
    r_fill = 0.06 * size
    core = size / 2 - (r_fill + ink_w + edge) - 2
    fill = rounded_triangle(size, core, r_fill, S)
    ink = rounded_triangle(size, core, r_fill + ink_w, S)
    out_edge = rounded_triangle(size, core, r_fill + ink_w + edge, S)
    W = size * S
    img = Image.new("RGBA", (W, W), (0, 0, 0, 0))
    img.paste(Image.new("RGBA", (W, W), st["rim"] + (255,)), (0, 0), out_edge)
    img.paste(Image.new("RGBA", (W, W), st["ink"] + (255,)), (0, 0), ink)
    rng = np.random.default_rng(13)
    grain = Image.fromarray((rng.normal(0, 1, (W // 16, W // 16)) * 255 / 6 + 128).clip(0, 255).astype("uint8"))
    grain = grain.resize((W, W), Image.BICUBIC).filter(ImageFilter.GaussianBlur(S * 2))
    g = (np.asarray(grain).astype(float) - 128) / 128
    f = np.array(st["fill"], float)
    tex = np.clip(f[None, None, :] - 6 * np.maximum(g, 0)[..., None], 0, 255).astype("uint8")
    img.paste(Image.fromarray(tex, "RGB").convert("RGBA"), (0, 0), fill)
    img = img.resize((size, size), Image.LANCZOS)
    cx, cy = ti.weight_centre(img)
    out = Image.new("RGBA", img.size, (0, 0, 0, 0))
    out.alpha_composite(img, (round(size / 2 - cx), round(size / 2 - cy)))
    return out.crop(out.getchannel("A").getbbox()), st


def s3_candidates():
    out = []
    for s in SEEDS:
        if os.path.exists(os.path.join(WORK, f"S3__{s}.png")):
            im = straighten(_clean(s))
            out.append((s, im, measure(im)))
    return out


def _clean(seed):
    # t17_icons.clean builds the path as <look>_<name>__<seed>; S3's files are S3__<seed>
    src = os.path.join(WORK, f"S3__{seed}.png")
    dst = os.path.join(WORK, f"S3_play__{seed}.png")
    if not os.path.exists(dst) or os.path.getmtime(dst) < os.path.getmtime(src):
        Image.open(src).save(dst)
    old = ti.ICONS
    ti.ICONS = WORK
    try:
        return ti.clean("S3", "play", seed)
    finally:
        ti.ICONS = old


def score(m):
    return abs(m["tilt"]) + m["spread"] + 100 * m["mirror"]


def centred(im):
    """On a square canvas centred on its weight centre (t17_icons.masters)."""
    cx, cy = ti.weight_centre(im)
    half = int(np.ceil(max(cx, im.width - cx, cy, im.height - cy))) + 2
    sq = Image.new("RGBA", (2 * half, 2 * half), (0, 0, 0, 0))
    sq.alpha_composite(im, (round(half - cx), round(half - cy)))
    return sq


def on_button(ic0, role_col, dsz, S):
    """The icon on its R2 round button at game size (as t17_icons.final), and on the long go button's face."""
    tile = Image.new("RGBA", (96 * S, 96 * S), (246, 240, 228, 255))
    tile.alpha_composite(tp.round_img("R2", dsz, role_col), ((48 - dsz // 2) * S, (48 - dsz // 2) * S))
    px = round(dsz * 0.6 * S * ic0.width / max(ic0.getchannel("A").getbbox()[2:]))
    ic = ic0.resize((px, px), Image.LANCZOS)
    tile.alpha_composite(ic, (48 * S - px // 2, 48 * S - px // 2))
    return tile.resize((96, 96), Image.LANCZOS)


def sheet():
    S = tp.S
    opts = []
    cur = Image.open(os.path.join(MASTERS, "icon_play.png")).convert("RGBA")
    opts.append(("now", "today's master (A1)", cur, measure(cur)))
    # S1 (today's master turned and mirrored) was tried and left off: its painted sides are uneven, so mirrored it
    # reads as a notched shield (tilt -5.8 deg, corners off 120 by 18 deg, chat 13)
    b, st = s2()
    opts.append(("S2", "drawn, the pause icon's ink and edge", centred(b), measure(b)))
    print("set style (pause master):", st)
    cands = sorted(s3_candidates(), key=lambda t: score(t[2]))
    for s, im, m in cands:
        print(f"S3 seed {s}: tilt {m['tilt']:+.1f} deg, corners off 120 by {m['spread']:.0f} deg, mirror {m['mirror']:.3f}")
    for s, im, m in cands[:2]:
        opts.append((f"S3-{s}", f"painted again, seed {s}, turned", centred(im), m))
    for k, _, _, m in opts:
        print(f"{k}: tilt {m['tilt']:+.1f} deg, corners off 120 by {m['spread']:.0f} deg, mirror {m['mirror']:.3f}")
    pause = Image.open(os.path.join(MASTERS, "icon_pause.png")).convert("RGBA")
    cw = 330
    W = 16 + len(opts) * (cw + 12)
    H = 520
    sh = Image.new("RGB", (W, H), (246, 240, 228))
    d = ImageDraw.Draw(sh)
    d.text((16, 12), "SB-T17 chat 13: the play icon straightened (Resume, Next). At game size on their buttons; "
                     "at 160 px over a checker", font=tk.font(18), fill=INK)
    for j, (k, label, ic0, m) in enumerate(opts):
        x = 16 + j * (cw + 12)
        d.text((x, 48), k, font=tk.font(22), fill=INK)
        d.text((x, 76), label, font=tk.font(14), fill=INK)
        d.text((x, 96), f"tilt {m['tilt']:+.1f} deg, corners off 120 by {m['spread']:.0f}, mirror {m['mirror']:.2f}",
               font=tk.font(13), fill=INK)
        # the Resume button at game size: 290 x 72 go (Sheets.ts), the icon at the button's icon size
        sh.paste(resume(ic0, S).convert("RGB"), (x, 124))
        sh.paste(on_button(ic0, tp.GO, 72, S).convert("RGB"), (x, 226))
        sh.paste(on_button(ic0, tp.MAIN_LIGHT, 64, S).convert("RGB"), (x + 100, 226))
        sh.paste(on_button(pause, tp.MAIN_LIGHT, 64, S).convert("RGB"), (x + 200, 226))  # the set's ink, for comparison
        d.text((x + 248, 314), "pause", font=tk.font(12), fill=INK, anchor="mm")
        big = ic0.resize((160, 160), Image.LANCZOS)
        chk = Image.new("RGBA", (160, 160), (246, 240, 228, 255))
        for yy in range(0, 160, 10):
            for xx in range(0, 160, 10):
                if (xx // 10 + yy // 10) % 2:
                    chk.paste((190, 185, 175, 255), (xx, yy, xx + 10, yy + 10))
        chk.alpha_composite(big)
        # a cross through the centre: the eye checks the tip sits on the middle row
        cd = ImageDraw.Draw(chk)
        cd.line((0, 80, 160, 80), fill=(200, 60, 60, 255), width=1)
        sh.paste(chk.convert("RGB"), (x, 320))
    out = os.path.join(ROOT, "docs", "design", "sb-t17-play.png")
    sh.save(out, optimize=True)
    print(out, sh.size)


def resume(ic0, S):
    """The Pause menu's Resume at game size (290 x 72 go, src/screens/Sheets.ts) as kit.ts lays it out: the icon 0.55
    of the height at h/2 from the left edge, the label h*0.3 right of centre."""
    w, h = 290, 72
    tile = Image.new("RGBA", (330 * S, 96 * S), (246, 240, 228, 255))
    tile.alpha_composite(tp.button_img("P3", "go", w, h), ((165 - w // 2) * S, (44 - h // 2) * S))
    px = round(h * 0.55 * S * ic0.width / max(ic0.getchannel("A").getbbox()[2:]))
    ic = ic0.resize((px, px), Image.LANCZOS)
    tile.alpha_composite(ic, (round((165 - w / 2 + h * 0.5) * S - px / 2), round(44 * S - px / 2)))
    dd = ImageDraw.Draw(tile)
    dd.text((round((165 + h * 0.3) * S), 44 * S), "Resume", font=tk.font(26 * S), fill=(255, 255, 255, 255), anchor="mm")
    return tile.resize((330, 96), Image.LANCZOS)


def master(which):
    import shutil
    if which == "S1":
        im = centred(s1())
        note = "S1: the A1 painted master turned to point right and mirrored top to bottom (t17_play.s1)"
        src_graph = os.path.join(MASTERS, "icon_play.workflow.json")
    elif which == "S2":
        im = centred(s2()[0])
        note = "S2: drawn by art/pipeline/t17_play.py s2 (no graph)"
        src_graph = None
    else:
        seed = int(which.split("-")[1])
        im = centred(straighten(_clean(seed)))
        note = f"S3: painted, seed {seed}"
        src_graph = os.path.join(WORK, f"S3__{seed}.workflow.json")
    im.save(os.path.join(MASTERS, "icon_play.png"))
    if src_graph and os.path.abspath(src_graph) != os.path.abspath(os.path.join(MASTERS, "icon_play.workflow.json")):
        shutil.copy(src_graph, os.path.join(MASTERS, "icon_play.workflow.json"))
    print("icon_play.png", im.size, note, measure(im))


if __name__ == "__main__":
    cmd = sys.argv[1:]
    if cmd == ["jobs"]:
        jobs()
    elif cmd == ["sheet"]:
        sheet()
    elif cmd[:1] == ["master"]:
        master(cmd[1])
