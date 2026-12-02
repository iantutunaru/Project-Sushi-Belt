"""SB-T17 chat 13 (SB-T17-Q23): the doorway's curtains painted short, 106 x 32 design px across the door frame's top.

Today the game squashes SB-T10's two shop curtains (1024 x 576, drawn tall) 2.5 times flatter, and the plain curtain
that always hangs there (Q12) is the indigo one squashed. Three short ones, painted with SB-T10's prompt base, its refs
and the woodblock LoRA, at 1056 x 320 (the 106 x 32 box's shape):

  plain   plain dyed indigo, no crest (always in the doorway, Q12)
  indigo  indigo with a white round crest (the shop's "Indigo curtain", decor:curtain:0)
  wave    indigo with white waves along the bottom (the shop's "Wave curtain", decor:curtain:1)
  white   plain undyed white cotton (SB-T17-Q65, the user: the plain one is white; "plain" above is not taken)

  python art/pipeline/t17_curtains.py jobs [look ...]  -> art/work/t17/curtains/jobs.json, then
      python tools/comfy_gen.py art/work/t17/curtains/jobs.json --out art/work/t17/curtains --tag curtains
             --lora "sbt03\\sb_woodblock_v1_000001000.safetensors"
  python art/pipeline/t17_curtains.py sheet [look ...] -> docs/design/sb-t17-curtains.png (each seed in the doorway at
      game size); with looks named, docs/design/sb-t17-curtains-<looks>.png
  python art/pipeline/t17_curtains.py repaint white=N indigo=N wave=N -> jobs: each pick stretched to the box's shape
      (the indigo crest redrawn round) and repainted at 0.35 and 0.5 (comfy_gen as above)
  python art/pipeline/t17_curtains.py final   -> docs/design/sb-t17-curtains-final.png
  python art/pipeline/t17_curtains.py masters white=N_r35 indigo=4_r35 wave=1_r35 -> art/sprites/t17/
      decor_<look>_curtain_short.png with its graph (its init image is remade by `repaint`)
"""
import json
import os
import shutil
import sys

from PIL import Image, ImageDraw

HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, HERE)
import t17_kit as tk  # noqa: E402

ROOT = tk.ROOT
WORK = os.path.join(ROOT, "art", "work", "t17", "curtains")
# copies of the files in ComfyUI/input/sbt03 (gitignored; comfy_gen copies refs into ComfyUI's input itself)
INPUT = os.path.join(WORK, "refs")
REF = {"plain": "noren--commons-noren-curtain-japan-meiji-period-honolul.jpg",
       "indigo": "noren--commons-noren-curtain-japan-meiji-period-honolul.jpg",
       "wave": "decor-noren-indigo-waves.jpg",
       "white": "noren--commons-noren-curtain-japan-meiji-period-honolul.jpg"}  # SB-T10's refs (art/references/SOURCES.md; the wave one the user's)
WHAT = {"plain": "plain dyed indigo cloth with no pattern, no crest and no symbol",
        "indigo": "a white round crest in the middle",
        "wave": "white wave pattern along the bottom",
        "white": "plain undyed off-white cotton cloth with no pattern, no crest and no symbol, soft grey shading in "
                 "its folds"}
COLOUR = {"white": "white"}  # every other look: indigo
SEED0 = {"plain": 7300, "indigo": 7310, "wave": 7320, "white": 7340}
SEEDS = 4
W, H = 1056, 320
BOX = (106, 32)  # src/view/layout.ts DECOR_SPOTS.curtain


def prompt(look):
    return (f"sbwb sticker, a very short and wide {COLOUR.get(look, 'indigo')} noren curtain like image 1, about three times wider than tall, "
            "hanging just across the top of a doorway, split into four panels hanging from a wooden rod, "
            f"{WHAT[look]}, front view, as a game decoration icon, simplified. No letters, no kanji, no writing "
            "anywhere. Centered, alone on a plain flat warm cream background. Thick dark brown ink outline, flat "
            "colours with two-tone shading, soft bokashi gradient, washi paper texture, white die-cut sticker border. "
            "No text, no shadow.")


def jobs(looks):
    os.makedirs(WORK, exist_ok=True)
    out = []
    for look in looks:
        for n in range(1, SEEDS + 1):
            out.append({"name": f"{look}__{n}", "seed": SEED0[look] + n, "w": W, "h": H,
                        "refs": [os.path.join(INPUT, REF[look])], "prompt": prompt(look)})
    json.dump(out, open(os.path.join(WORK, "jobs.json"), "w"), indent=1)
    print(len(out), "jobs ->", os.path.join(WORK, "jobs.json"))


def cut(look, n):
    """The cut-out by tk.cut (the flood fill from the edges; BiRefNet ate light interiors in SB-T10), trimmed."""
    im = tk.cut(os.path.join(WORK, f"{look}__{n}.png"))
    return im.crop(im.getchannel("A").point(lambda v: 255 if v > 24 else 0).getbbox())


def doorway():
    """The doorway at game size from chat 13's play-check shot of a level (23: decor and deluxe), 2x, and where the
    curtain box sits in it. The shot already has a curtain there; the candidate covers the same box."""
    k = 1170 / 540
    im = Image.open(os.path.join(ROOT, "art", "work", "t17", "c13", "shots", "23-level-with-decor-and-deluxe.png"))
    im = im.convert("RGBA")
    oy = (im.height - 960 * k) / 2
    x0, y0, x1, y1 = 380, 60, 540, 250  # design px
    cr = im.crop((round(x0 * k), round(y0 * k + oy), round(x1 * k), round(y1 * k + oy)))
    cr = cr.resize(((x1 - x0) * 2, (y1 - y0) * 2), Image.LANCZOS)
    # DECOR_SPOTS.curtain: x 453 (centre), top 93, 106 x 32
    return cr, ((453 - 53 - x0) * 2, (93 - y0) * 2)


def placed(im):
    """The candidate over the shot's curtain box, then the door customer's bubble pasted back from the shot (in the
    game it draws in front of the curtain): a one-dish door bubble, 62 x 50 at 0.65 plus its tail, centred at
    x 453 + 16 (Q62), y 104.5 (src/view/layout.ts DOOR)."""
    cv, (bx, by) = doorway()
    shot = cv.copy()
    c = im.resize((BOX[0] * 2, BOX[1] * 2), Image.LANCZOS)
    cv.alpha_composite(c, (bx, by))
    x0, y0 = 380, 60
    bw, bh, tail = 62 * 0.65, 50 * 0.65, 12 * 0.65
    box = tuple(round(v) for v in ((469 - bw / 2 + 1 - x0) * 2, (104.5 - bh / 2 - 2 - y0) * 2,
                                   (469 + bw / 2 - 1 - x0) * 2, (104.5 + bh / 2 + tail + 1 - y0) * 2))
    # only the bubble's own pixels (white paper, dark ink, the dish): the shot's indigo curtain round it stays covered
    import numpy as np
    b = shot.crop(box)
    a = np.asarray(b).astype(int)
    mask = Image.fromarray(np.where(a[..., 2] > a[..., 0] + 25, 0, 255).astype("uint8"))
    cx0, cx1 = (469 - 12 - x0) * 2 - box[0], (469 + 12 - x0) * 2 - box[0]  # the dish in the middle keeps its blue rim
    m = np.asarray(mask).copy()
    m[:, max(0, cx0):cx1] = 255
    cv.paste(b, box[:2], Image.fromarray(m))
    return cv


def sheet(looks):
    cw, ch = 320, 380
    sh = Image.new("RGB", (16 + (SEEDS + 1) * (cw + 10), 60 + len(looks) * (ch + 40)), (246, 240, 228))
    d = ImageDraw.Draw(sh)
    d.text((16, 14), "SB-T17 chat 13: the doorway curtains painted short (Q23), 106 x 32, in the doorway at 2x game size; "
                     "'now' is today's squashed master", font=tk.font(18), fill=(58, 38, 28))
    old = {"plain": "decor_indigo_curtain", "indigo": "decor_indigo_curtain", "wave": "decor_wave_curtain",
           "white": "decor_indigo_curtain"}
    for r, look in enumerate(looks):
        y = 50 + r * (ch + 40)
        d.text((16, y), look, font=tk.font(20), fill=(58, 38, 28))
        o = Image.open(os.path.join(tk.MASTERS.replace("t17", "t10"), old[look] + ".png")).convert("RGBA")
        o = o.crop(o.getchannel("A").getbbox())
        tiles = [("now", o)] + [(f"{look}__{n}", cut(look, n)) for n in range(1, SEEDS + 1)
                                if os.path.exists(os.path.join(WORK, f"{look}__{n}.png"))]
        for j, (lab, im) in enumerate(tiles):
            x = 16 + j * (cw + 10)
            d.text((x, y + 28), lab, font=tk.font(15), fill=(58, 38, 28))
            sh.paste(placed(im).convert("RGB"), (x, y + 50))
    name = "sb-t17-curtains.png" if looks == ["plain", "indigo", "wave"] else f"sb-t17-curtains-{'-'.join(looks)}.png"
    out = os.path.join(ROOT, "docs", "design", name)
    sh.save(out, optimize=True)
    print(out, sh.size)


def masters(picks):
    """picks: look=<seed>[_r35] (the repainted one at the box's shape, chat 13)."""
    for look, n in picks.items():
        im = cut(look, n)
        im.save(os.path.join(tk.MASTERS, f"decor_{look}_curtain_short.png"))
        shutil.copy(os.path.join(WORK, f"{look}__{n}.workflow.json"),
                    os.path.join(tk.MASTERS, f"decor_{look}_curtain_short.workflow.json"))
        print(f"decor_{look}_curtain_short.png", im.size)


if __name__ == "__main__":
    cmd = sys.argv[1:]
    if cmd[:1] == ["jobs"]:
        jobs(cmd[1:] or ["plain", "indigo", "wave"])
    elif cmd[:1] == ["sheet"]:
        sheet(cmd[1:] or ["plain", "indigo", "wave"])
    elif cmd[:1] == ["masters"]:
        masters(dict(a.split("=") for a in cmd[1:]))


# ---------------------------------------------------------------- chat 13: the picks brought to the box's shape
# The model paints the curtain about 2:1 inside its 1056 x 320 canvas, so fitted to the 106 x 32 box it is squashed
# 1.7 times (the crest an oval). Each pick is stretched to the box's shape and partly repainted (the init image, the
# same prompt), so the outlines come back even and the crest round while the layout picked stays.
REPAINT = (0.35, 0.5)  # 0.35 taken: closest to the picks, outlines even (chat 13, by eye on both)


def init_image(look, n):
    """The cut pick stretched to 3.31:1 on the cream background, 1056 x 320, as the repaint's start."""
    im = cut(look, n)
    w = 1000
    h = round(w * BOX[1] / BOX[0])
    cv = Image.new("RGB", (W, H), (251, 239, 211))
    s = im.resize((w, h), Image.LANCZOS)
    cv.paste(s, ((W - w) // 2, (H - h) // 2), s)
    if look == "indigo":
        cv = round_crest(cv)
    p = os.path.join(WORK, f"init_{look}__{n}.png")
    cv.save(p)
    return p


def round_crest(cv):
    """The stretched crest is an oval: each row of its box is filled by blending the cloth just left and right of it,
    then a white disc as tall as the oval is drawn at its centre (the repaint then blends both in)."""
    import numpy as np
    a = np.asarray(cv).astype(float)
    wm = (a.min(-1) > 225)
    # the crest: the white blob holding the white pixel nearest the canvas centre (flood-filled on a mask), not the
    # sticker edge round the curtain
    ys, xs = np.nonzero(wm)
    i = np.argmin((ys - H / 2) ** 2 + (xs - W / 2) ** 2)
    mask = Image.fromarray((wm * 255).astype("uint8")).convert("RGB")  # floodfill fills nothing on an L image here
    ImageDraw.floodfill(mask, (int(xs[i]), int(ys[i])), (128, 0, 0))
    white = np.asarray(mask)[..., 0] == 128
    ys, xs = np.nonzero(white)
    y0, y1, x0, x1 = ys.min(), ys.max(), xs.min(), xs.max()
    col = np.median(a[white], 0)
    m = 6
    for y in range(y0 - m, y1 + m + 1):
        l, r = a[y, x0 - m - 4:x0 - m].mean(0), a[y, x1 + m:x1 + m + 4].mean(0)
        t = np.linspace(0, 1, (x1 + m) - (x0 - m))[:, None]
        a[y, x0 - m:x1 + m] = l * (1 - t) + r * t
    out = Image.fromarray(a.clip(0, 255).astype("uint8"))
    d = ImageDraw.Draw(out)
    cx, cy, rad = (x0 + x1) / 2, (y0 + y1) / 2, (y1 - y0) / 2
    d.ellipse((cx - rad, cy - rad, cx + rad, cy + rad), fill=tuple(int(v) for v in col))
    print(f"crest: oval {x1 - x0}x{y1 - y0} px -> disc {2 * rad:.0f} px")
    return out


def repaint_jobs(picks):
    out = []
    for look, n in picks:
        p = init_image(look, int(n))
        for d in REPAINT:
            out.append({"name": f"{look}__{n}_r{int(d * 100)}", "seed": SEED0[look] + int(n), "w": W, "h": H,
                        "init": p, "denoise": d, "prompt": prompt(look)})
    json.dump(out, open(os.path.join(WORK, "jobs.json"), "w"), indent=1)
    print(len(out), "jobs ->", os.path.join(WORK, "jobs.json"))


def final_sheet(white, indigo, wave):
    """docs/design/sb-t17-curtains-final.png: the curtains at the box's shape (stretched and repainted at 0.35), in
    the doorway at 2x game size: the white tries for the pick (Q65), the indigo and wave picks (Q66, Q68)."""
    row = [(f"white__{n}_r35", cut("white", f"{n}_r35")) for n in white]
    row += [(f"indigo__{indigo}_r35", cut("indigo", f"{indigo}_r35")), (f"wave__{wave}_r35", cut("wave", f"{wave}_r35"))]
    cw = 320
    sh = Image.new("RGB", (16 + len(row) * (cw + 10), 60 + 410), (246, 240, 228))
    d = ImageDraw.Draw(sh)
    d.text((16, 14), "SB-T17 chat 13: the curtains at the box's shape (106 x 32, stretched then repainted at 0.35), in "
                     "the doorway at 2x game size", font=tk.font(18), fill=(58, 38, 28))
    for j, (lab, im) in enumerate(row):
        x = 16 + j * (cw + 10)
        d.text((x, 48), lab, font=tk.font(15), fill=(58, 38, 28))
        sh.paste(placed(im).convert("RGB"), (x, 70))
    out = os.path.join(ROOT, "docs", "design", "sb-t17-curtains-final.png")
    sh.save(out, optimize=True)
    print(out, sh.size)


if __name__ == "__main__" and sys.argv[1:2] == ["repaint"]:
    repaint_jobs([a.split("=") for a in sys.argv[2:]])
if __name__ == "__main__" and sys.argv[1:2] == ["final"]:
    final_sheet([1, 2, 3, 4], 4, 1)
