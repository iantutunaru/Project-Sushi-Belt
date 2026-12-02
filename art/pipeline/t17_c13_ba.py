# SB-T17 chat 13: python art/pipeline/t17_c13_ba.py -> docs/design/sb-t17-c13-before-after.png (needs the c12 and c13
# play-check shots in art/work/t17/, gitignored: SB_SHOTS=art/work/t17/c13/shots node tools/play_check.mjs <url>)
"""Before (chat 12 shots) and after (chat 13) crops at game size: the pause menu and win panel (lip, play icon),
the top of a level (bubbles)."""
from PIL import Image, ImageDraw, ImageFont
R = r"E:/Documents/Claude/Games for CV/Project Sushi Belt/art/work/t17/"
k = 1170 / 540  # device px per design px in the shots
rows = [("11-pause-menu", (120, 280, 420, 560)), ("08-fail-panel", (90, 250, 450, 520)),
        ("07-countdown", (0, 50, 540, 250)), ("02-level-1-playing", (0, 50, 540, 250))]
tiles = []
for name, (x0, y0, x1, y1) in rows:
    pair = []
    for c in ("c12", "c13"):
        im = Image.open(R + f"{c}/shots/{name}.png").convert("RGB")
        oy = (im.height - 960 * k) / 2
        im = im.crop((round(x0 * k), round(y0 * k + oy), round(x1 * k), round(y1 * k + oy))).resize((x1 - x0, y1 - y0), Image.LANCZOS)
        pair.append(im)
    tiles.append((name, pair))
W = max(p[0].width for _, p in tiles) * 2 + 60
H = sum(p[0].height + 30 for _, p in tiles) + 50
sh = Image.new("RGB", (W, H), (246, 240, 228))
d = ImageDraw.Draw(sh)
f = ImageFont.truetype("arial.ttf", 16)
d.text((16, 12), "SB-T17 chat 13: before (chat 12) | after (Q60 play icon, Q62 door bubble, Q63 one-dish bubble, Q64 lip). Game size.", font=f, fill=(58, 38, 28))
y = 44
cw = max(p[0].width for _, p in tiles)
for name, (a, b) in tiles:
    d.text((16, y), name, font=f, fill=(58, 38, 28))
    sh.paste(a, (16, y + 22)); sh.paste(b, (16 + cw + 24, y + 22))
    y += a.height + 30
out = r"E:/Documents/Claude/Games for CV/Project Sushi Belt/docs/design/sb-t17-c13-before-after.png"
sh.save(out, optimize=True); print(out, sh.size)
# the lip close-up at the phone's own pixels (2.17 per design px)
big = Image.open(out)
lip = Image.new("RGB", (big.width, 300), (246, 240, 228))
dl = ImageDraw.Draw(lip)
dl.text((16, 6), "Resume's lip close up, at the phone's pixels (before | after)", font=f, fill=(58, 38, 28))
for i, c in enumerate(("c12", "c13")):
    im = Image.open(R + f"{c}/shots/11-pause-menu.png").convert("RGB")
    oy = (im.height - 960 * k) / 2
    cr = im.crop((round(130 * k), round(355 * k + oy), round(375 * k), round(470 * k + oy)))
    lip.paste(cr, (16 + i * (cr.width + 20), 30))
s2 = Image.new("RGB", (big.width, big.height + lip.height), (246, 240, 228))
s2.paste(big, (0, 0)); s2.paste(lip, (0, big.height))
s2.save(out, optimize=True); print(out, s2.size)
