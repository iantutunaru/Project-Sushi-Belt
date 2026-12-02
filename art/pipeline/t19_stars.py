"""SB-T19-Q8: the strike stars from the generated candidates (art/pipeline/t19_jobs.py stars).

  python art/pipeline/t19_stars.py gold <cut.png> <out.png>   the LoRA's pale gold pushed to the coin's (t10_coin_gold)
  python art/pipeline/t19_stars.py lost <gold.png> <out.png>  the same star in the lost grey (layout.ts starLost #8a8f9c)
  python art/pipeline/t19_stars.py refs <out.jpg>               the references (photos.json, subject strike_star)
  python art/pipeline/t19_stars.py sheet <bar.png> <win.png> <today_bar.png> <today_win.png> <out.jpg> A=<dir> B=...

`lost` keeps the white sticker edge and the dark ink and turns the gold body grey, its light and shade kept: each body
pixel's lightness against the body's median, times the grey. `sheet` pastes each option's kept and lost star into the
shots of tools/stars_shot.mjs (stars hidden; their centres and sizes in the .json beside each shot) with the build's
hard shadow, and lays the top bar and the Win panel out per option at design size, beside the stars as the game shows
them now (a shot with SB_KEEP=1; the code-drawn ones when the sheet was made, before SB-T19-Q9).
"""
import json, os, sys
import numpy as np
from PIL import Image, ImageDraw, ImageFont

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from t10_coin_gold import shift  # noqa: E402

LOST = np.array([0x8A, 0x8F, 0x9C], float)  # the code-drawn lost star's grey before SB-T19-Q9
INK = (27, 29, 42)
SHADOW, SHADOW_ALPHA = 5, 90  # tools/build_sprites.py: design px, alpha of 255
DESIGN_PER_CSS = 540 / 390  # the game's design width over the iPhone's CSS width


def body_mask(rgb):
    """The coloured body: not the white sticker edge (low saturation, light), not the ink (dark)."""
    hsv = np.array(Image.fromarray(rgb).convert("HSV")).astype(float) / 255
    return (hsv[..., 1] > 0.15) & (hsv[..., 2] > 0.35)


def lost(src, out):
    im = Image.open(src).convert("RGBA")
    a = np.array(im)
    rgb = a[..., :3]
    m = body_mask(rgb) & (a[..., 3] > 0)
    lum = rgb.astype(float) @ np.array([0.299, 0.587, 0.114])
    k = lum / np.median(lum[m & (a[..., 3] > 250)])
    grey = np.clip(k[..., None] * LOST, 0, 255)
    a[..., :3] = np.where(m[..., None], grey, rgb).astype(np.uint8)
    Image.fromarray(a, "RGBA").save(out)
    body = a[..., :3][m & (a[..., 3] > 250)]
    print(out, "median body", np.median(body, 0).astype(int))


def trim(im):
    box = im.getchannel("A").point(lambda v: 255 if v > 16 else 0).getbbox()
    return im.crop(box) if box else im


def with_shadow(im, off):
    a = im.getchannel("A").point(lambda v: SHADOW_ALPHA if v > 128 else 0)
    out = Image.new("RGBA", (im.width + off, im.height + off), (0, 0, 0, 0))
    out.paste(Image.new("RGBA", im.size, INK + (255,)), (off, off), a)
    out.alpha_composite(im, (0, 0))
    return out


def paste_stars(shot_png, kept_png, lost_png):
    shot = Image.open(shot_png).convert("RGBA")
    meta = json.load(open(shot_png[:-4] + ".json", encoding="utf-8"))
    dpr = meta["dpr"]
    for s in meta["stars"]:
        star = trim(Image.open(kept_png if s["kept"] else lost_png).convert("RGBA"))
        side = s["size"] * dpr  # the sticker's larger side across the star's diameter, device px
        k = side / max(star.size)
        star = star.resize((max(1, round(star.width * k)), max(1, round(star.height * k))), Image.LANCZOS)
        off = round(SHADOW * s["size"] * dpr / s["design"])  # the build's shadow, design px to device px here
        star = with_shadow(star, off)
        shot.alpha_composite(star, (round(s["x"] * dpr - (star.width - off) / 2), round(s["y"] * dpr - (star.height - off) / 2)))
    return shot.convert("RGB"), dpr


def sheet(bar_png, win_png, today_bar, today_win, out, options):
    """options: [(label, kept.png or None for today, lost.png)]; the bar row (CSS y 76 to 132), the panel's star row
    (CSS y 280 to 400), at design size."""
    cols = []
    for label, kept, lost_png in options:
        if kept:
            bar, dpr = paste_stars(bar_png, kept, lost_png)
            win, _ = paste_stars(win_png, kept, lost_png)
        else:
            bar, win, dpr = Image.open(today_bar).convert("RGB"), Image.open(today_win).convert("RGB"), 3
        scale = DESIGN_PER_CSS / dpr
        crop = lambda im, y0, y1: im.crop((0, y0 * dpr, im.width, y1 * dpr)).resize(
            (round(im.width * scale), round((y1 - y0) * dpr * scale)), Image.LANCZOS)
        cols.append((label, crop(bar, 76, 132), crop(win, 280, 400)))
    w = cols[0][1].width
    gap, head = 24, 64
    col_h = 40 + cols[0][1].height + 12 + cols[0][2].height
    sh = Image.new("RGB", (len(cols) * (w + gap) + gap, head + col_h + gap), (240, 228, 205))
    d = ImageDraw.Draw(sh)
    try:
        ft, fs, fl = (ImageFont.truetype("arialbd.ttf", 26), ImageFont.truetype("arial.ttf", 17),
                      ImageFont.truetype("arialbd.ttf", 22))
    except OSError:
        ft = fs = fl = ImageFont.load_default()
    d.text((gap, 12), "SB-T19 strike stars: 2 kept, 1 lost, level 9", fill=(27, 29, 42), font=ft)
    d.text((gap, 42), "Top bar in play (28 design px) and the Win panel (92). Design size; the phone shows 0.72 of it.",
           fill=(27, 29, 42), font=fs)
    for i, (label, bar, win) in enumerate(cols):
        x = gap + i * (w + gap)
        d.text((x, head + 6), label, fill=(27, 29, 42), font=fl)
        sh.paste(bar, (x, head + 40))
        sh.paste(win, (x, head + 40 + bar.height + 12))
    sh.save(out, quality=90)
    print(out, sh.size)


def refs(out):
    root = os.path.normpath(os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", ".."))
    photos = [e for e in json.load(open(os.path.join(root, "art", "references", "photos.json"), encoding="utf-8"))
              if e["subject"] == "strike_star"]
    cell, label = 300, 54
    sh = Image.new("RGB", (len(photos) * (cell + 12) + 12, cell + label + 70), (240, 228, 205))
    d = ImageDraw.Draw(sh)
    try:
        ft, fs = ImageFont.truetype("arialbd.ttf", 24), ImageFont.truetype("arial.ttf", 15)
        fa = ImageFont.truetype("msgothic.ttc", 15)  # the authors' names include Japanese
    except OSError:
        ft = fs = fa = ImageFont.load_default()
    d.text((12, 12), "SB-T19 strike stars: references (Wikimedia Commons)", fill=INK, font=ft)
    for i, e in enumerate(photos):
        im = Image.open(os.path.join(root, "art", "references", "photos", f"{e['subject']}--{e['file']}")).convert("RGB")
        im.thumbnail((cell, cell))
        x = 12 + i * (cell + 12)
        sh.paste(im, (x + (cell - im.width) // 2, 52 + (cell - im.height) // 2))
        d.text((x, 60 + cell), f"R{i + 1}  {e['licence']}", fill=INK, font=fs)
        d.text((x, 80 + cell), e["author"][:36], fill=INK, font=fa)
    sh.save(out, quality=88)
    print(out, sh.size)


if __name__ == "__main__":
    cmd = sys.argv[1]
    if cmd == "gold":
        shift(sys.argv[2], sys.argv[3])
    elif cmd == "lost":
        lost(sys.argv[2], sys.argv[3])
    elif cmd == "refs":
        refs(sys.argv[2])
    elif cmd == "sheet":
        bar, win, tbar, twin, out = sys.argv[2:7]
        opts = [(os.environ.get("T19_TODAY", "Today"), None, None)]  # the sheet of Q9 said "Today (code-drawn)"
        for arg in sys.argv[7:]:
            label, d = arg.split("=", 1)
            opts.append((label, os.path.join(d, "kept.png"), os.path.join(d, "lost.png")))
        sheet(bar, win, tbar, twin, out, opts)
    else:
        sys.exit(__doc__)
