"""SB-T17 chat 12: the option sheet for Home (SB-T17-Q54) and the win and fail panels (Q52), drawn by the game itself.

  python art/pipeline/t17_menus.py sheet     docs/design/sb-t17-menus.png

The shots come from the game's temporary layout switch (`?lay=1|2|3`, `LAYOUT_PICK` in src/view/layout.ts):
`SB_SHOTS=art/work/t17/c12/lay<N> node tools/play_check.mjs "http://localhost:5173/?lay=<N>"` for N in 1, 2, 3, and
`lay0` without the switch (today's game). Each shot is cropped to the design area (540 x 960 design px) and shown at
contact-sheet size; the notes per option are in docs/design/sb-t17-layout-check.md.
"""
import os, sys

from PIL import Image, ImageDraw, ImageFont

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.dirname(os.path.dirname(HERE))
SHOTS = os.path.join(ROOT, "art", "work", "t17", "c12")
OUT = os.path.join(ROOT, "docs", "design", "sb-t17-menus.png")

# Screen shots are 1170 x 2532 (390 x 844 CSS at 3x); the 540 x 960 design area is letterboxed in them.
SHOT_W, SHOT_H = 1170, 2532
DESIGN_TOP = round((SHOT_H - 960 * SHOT_W / 540) / 2)
S = 0.3

ROWS = [
    ("Home", "22-home-with-decor.png", [
        ("today", "the washi panel, the name in the bar"),
        ("H1", "logo big over the wall, bottom bar"),
        ("H2", "logo over the station, bottom bar (lead)"),
        ("H3", "today's panel, lower, logo above it"),
    ]),
    ("Win", "03-win-panel.png", [
        ("today", "x2 and Home off centre, past the border"),
        ("P1", "x2 and Home as a centred pair"),
        ("P2", "x2 beside the coins, Home alone"),
        ("P3", "Home on the corner, x2 under Next"),
    ]),
    ("Fail", "08-fail-panel.png", [
        ("today", "Continue and Home past the border"),
        ("P1", "Continue and Home as a centred pair"),
        ("P2", "one column: Retry, Continue, Home"),
        ("P3", "Home on the corner, Continue under"),
    ]),
]


def font(px):
    return ImageFont.truetype("arialbd.ttf", px)


def shot(lay, name):
    im = Image.open(os.path.join(SHOTS, f"lay{lay}", name)).convert("RGB")
    im = im.crop((0, DESIGN_TOP, SHOT_W, DESIGN_TOP + round(960 * SHOT_W / 540)))
    return im.resize((round(im.width * S), round(im.height * S)), Image.LANCZOS)


def sheet():
    cw, ch = round(SHOT_W * S), round(960 * SHOT_W / 540 * S)
    pad, head, lab = 16, 60, 46
    W = pad + 4 * (cw + pad)
    H = head + 3 * (ch + lab + pad) + pad
    out = Image.new("RGB", (W, H), (244, 236, 222))
    d = ImageDraw.Draw(out)
    d.text((pad, 12), "SB-T17 chat 12: Home (H1 to H3) and the win and fail panels (P1 to P3), drawn by the game",
           fill=(27, 29, 42), font=font(20))
    d.text((pad, 36), "Left column: today's game. Pick one Home and one panel family (P is the same rule for win and fail).",
           fill=(80, 80, 80), font=font(14))
    for r, (title, name, opts) in enumerate(ROWS):
        y0 = head + r * (ch + lab + pad)
        for c, (tag, label) in enumerate(opts):
            x0 = pad + c * (cw + pad)
            d.text((x0, y0), f"{title} {tag}" if tag != "today" else f"{title}, today", fill=(27, 29, 42), font=font(17))
            d.text((x0, y0 + 21), label, fill=(80, 80, 80), font=font(13))
            out.paste(shot(c, name), (x0, y0 + lab - 4))
    out.save(OUT)
    print(OUT, out.size)


if __name__ == "__main__":
    {"sheet": sheet}[sys.argv[1]]()
