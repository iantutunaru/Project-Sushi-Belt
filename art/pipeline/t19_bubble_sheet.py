"""SB-T19 chat 4 (Q10): the chef's bubble sizes on one sheet at design size (540 px wide game), from
art/pipeline/t19_bubble_sizes.mjs's shots (<shots dir>/o_<state>_<f>.png).
python art/pipeline/t19_bubble_sheet.py <shots dir> <out.jpg> [<base w>x<base h>]
The labels are each f times the base bubble (default 133x104, the build since SB-T19-Q10; Q10's sheet used 92x72)."""
import sys, os
from PIL import Image, ImageDraw, ImageFont

src, out = sys.argv[1], sys.argv[2]
STATES = [("pair", "Linked pair (level 7)"), ("stack", "Stack of two"), ("single", "One plate"),
          ("frost", "Frozen plate (level 9)"), ("count", "Countdown (red)")]
BW, BH = map(int, (sys.argv[3] if len(sys.argv) > 3 else "133x104").split("x"))
OPTS = [(f, ("Today" if f == "1" else n) + f"  {round(BW * float(f))} x {round(BH * float(f))}")
        for f, n in (("1", ""), ("1.25", "A"), ("1.45", "B"), ("1.65", "C"))]
BOX = (60, 330, 330, 620)  # css px around the station
K = 3 * 390 / 540  # device px per design px
cw, ch = int((BOX[2] - BOX[0]) * 3 / K), int((BOX[3] - BOX[1]) * 3 / K)
font = ImageFont.truetype("arial.ttf", 18)
small = ImageFont.truetype("arial.ttf", 15)
rows = [s for s in STATES if os.path.exists(os.path.join(src, f"o_{s[0]}_1.png"))]
LW, TH, G = 150, 30, 8
W, H = LW + len(OPTS) * (cw + G), TH + len(rows) * (ch + G)
sheet = Image.new("RGB", (W, H), (245, 242, 235))
d = ImageDraw.Draw(sheet)
for j, (_, lab) in enumerate(OPTS):
    d.text((LW + j * (cw + G) + 6, 6), lab, fill=(20, 20, 20), font=font)
for i, (st, lab) in enumerate(rows):
    y = TH + i * (ch + G)
    d.multiline_text((6, y + ch // 2 - 10), lab.replace(" (", "\n("), fill=(20, 20, 20), font=small)
    for j, (f, _) in enumerate(OPTS):
        im = Image.open(os.path.join(src, f"o_{st}_{f}.png")).convert("RGB")
        im = im.crop(tuple(v * 3 for v in BOX)).resize((cw, ch), Image.LANCZOS)
        sheet.paste(im, (LW + j * (cw + G), y))
sheet.save(out, quality=90)
print(out, sheet.size, "rows", [r[0] for r in rows])
