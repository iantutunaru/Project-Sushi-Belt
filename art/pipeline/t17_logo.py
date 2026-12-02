"""SB-T17 chat 11: the logo for "Sushi Parade" (SB-T17-Q50), painted from text with FLUX.2 Klein.

  python art/pipeline/t17_logo.py sheet     docs/design/sb-t17-logo.png: four directions at game size

The candidates come from art/work/t17/logo/jobs_r1.json and jobs_r2.json (made in chat 11; 6 directions x 4 seeds, base model,
r1 also with the woodblock LoRA): `python tools/comfy_gen.py art/work/t17/logo/jobs_r1.json --out art/work/t17/logo/r1_base --steps 4`.
Each pick is cut from its cream background by t17_kit.cut and laid on the c10 screenshots (level 1 before the first
tap, Home), at the size the logo would have there, and small in colour and greyscale (logo-022).
"""
import os, sys

from PIL import Image, ImageDraw, ImageFont, ImageOps

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.dirname(os.path.dirname(HERE))
sys.path.insert(0, HERE)
import t17_kit as tk  # noqa: E402

WORK = os.path.join(ROOT, "art", "work", "t17", "logo")
SHOTS = os.path.join(ROOT, "art", "work", "t17", "c10", "shots")
OUT = os.path.join(ROOT, "docs", "design", "sb-t17-logo.png")

# The pick per direction (folder, file); the label under it on the sheet.
PICKS = [
    ("L1", "r1_base", "L1gold__1", "Gold pop on a red ribbon"),
    ("L2", "r1_base", "L2red__2", "Red woodblock, nigiri on top"),
    ("L3", "r1_base", "L3noren__4", "Indigo noren shop curtain"),
    ("L4", "r1_base", "L4arc__1", "Arched letters over a belt"),
    ("L5", "r2_base", "L5gnoren__1", "Gold pop on an indigo noren"),
    ("L6", "r2_base", "L6gribbon__2", "Gold pop, indigo wave ribbon"),
]
D = 540  # design width of the phone screen


def font(px):
    return ImageFont.truetype("arialbd.ttf", px)


def logo(folder, name):
    return tk.cut(os.path.join(WORK, folder, name + ".png"))


def fit_w(im, w):
    return im.resize((round(w), round(im.height * w / im.width)), Image.LANCZOS)


def screen(shot, lg, cx, cy, w, S):
    """A c10 screenshot at S sheet px per design px with the logo w design px wide centred at (cx, cy)."""
    bg = Image.open(os.path.join(SHOTS, shot)).convert("RGB")
    bg = bg.resize((round(D * S), round(bg.height * D * S / bg.width)), Image.LANCZOS).convert("RGBA")
    l = fit_w(lg, w * S)
    bg.alpha_composite(l, (round(cx * S - l.width / 2), round(cy * S - l.height / 2)))
    return bg.convert("RGB")


def sheet():
    S = 0.5
    col = round(D * S) + 24
    top = 300
    phone_h = round(1170 * S)
    H = top + 2 * (phone_h + 40) + 200
    out = Image.new("RGB", (col * len(PICKS) + 20, H), (244, 236, 222))
    d = ImageDraw.Draw(out)
    d.text((20, 10), "SB-T17 chat 11: the logo for Sushi Parade, six directions (FLUX.2 Klein base model, painted from text)",
           fill=(27, 29, 42), font=font(20))
    for i, (tag, folder, name, label) in enumerate(PICKS):
        x0 = 20 + i * col
        lg = logo(folder, name)
        d.text((x0, 44), f"{tag}  {label}", fill=(27, 29, 42), font=font(18))
        big = fit_w(lg, col - 30)
        if big.height > top - 80:
            big = big.resize((round(big.width * (top - 80) / big.height), top - 80), Image.LANCZOS)
        out.paste(big, (x0 + (col - 24 - big.width) // 2, 72), big)
        # Level 1 before the first tap: the logo where the plaque stands (centre 270, 465), 440 wide.
        y = top
        d.text((x0, y), "first visit, over level 1 (440 wide)", fill=(80, 80, 80), font=font(14))
        out.paste(screen("02-level-1-playing.png", lg, 270, 465, 440, S), (x0, y + 18))
        # Home: big at the top as in the user's references (Candy Crush Soda, Subway Surfers), 420 wide.
        y = top + phone_h + 40
        d.text((x0, y), "Home, big over the wall (420 wide)", fill=(80, 80, 80), font=font(14))
        out.paste(screen("12-home.png", lg, 270, 215, 420, S), (x0, y + 18))
        # Small: 150 design px wide at S, colour and greyscale (logo-022).
        y = top + 2 * (phone_h + 40)
        d.text((x0, y), "150 wide, colour and grey", fill=(80, 80, 80), font=font(14))
        sm = fit_w(lg, 150 * S * 1.4)
        out.paste(sm, (x0, y + 22), sm)
        g = ImageOps.grayscale(sm.convert("RGB")).convert("RGBA")
        g.putalpha(sm.getchannel("A"))
        out.paste(g, (x0 + sm.width + 12, y + 22), g)
    out.save(OUT)
    print(OUT, out.size)


if __name__ == "__main__":
    {"sheet": sheet}[sys.argv[1]]()
