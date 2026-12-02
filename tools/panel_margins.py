"""SB-T17 chat 12: the menus' margins measured on play_check screenshots (the rule SB-T17-Q52: 44 design px inside the
panel's edge). Usage: python tools/panel_margins.py   (reads art/work/t17/c12/shots/ from
`SB_SHOTS=art/work/t17/c12/shots node tools/play_check.mjs <url>`; each panel's centre and size as the code computes them).
Prints the brown line's depth and the content's distance from the panel's edge per side (the corner button left out).
"""
import sys
from PIL import Image
import numpy as np
K = 1170/540; OY = 226
D = "art/work/t17/c12/shots/"
# name: (shot, cx, cy, w, h)
P = {
 "win": ("03-win-panel", 270, 500, 388, 450),
 "fail": ("08-fail-panel", 270, 500, 388, 370),
 "pause": ("11-pause-menu", 270, 480, 378, 331),
 "settings": ("16-settings", 270, 490, 388, 509),
 "shop": ("13-shop", 270, 490, 500, 616),
}
for n, (f, cx, cy, w, h) in P.items():
    im = np.asarray(Image.open(D + f + ".png").convert("RGB")).astype(int)
    x0, y0 = (cx - w/2), (cy - h/2)
    # brown line: scan inward from the left edge at the centre row for the darkest pixel
    row = int(OY + cy*K)
    xs = [int((x0 + t)*K) for t in range(0, 30)]
    lum = [im[row, x].sum() for x in xs]
    line_in = list(range(30))[int(np.argmin(lum))]
    ins = 28
    a, b = int((x0+ins)*K), int((x0+w-ins)*K)
    c, d = int(OY+(y0+ins)*K), int(OY+(y0+h-ins)*K)
    reg = im[c:d, a:b]
    bg = np.median(reg.reshape(-1,3), axis=0)
    mask = np.abs(reg - bg).sum(axis=2) > 90
    # drop the corner button's square (top-right, 70 design px)
    cut = int(70*K); mask[:cut, -cut:] = False
    ys, xs2 = np.where(mask)
    top = (ys.min()+c-OY)/K - y0; bot = y0+h - ((ys.max()+c-OY)/K)
    left = (xs2.min()+a)/K - x0; right = x0+w - (xs2.max()+a)/K
    print(f"{n}: brown line ~{line_in} px in; content from panel edge: top {top:.0f}, bottom {bot:.0f}, left {left:.0f}, right {right:.0f}")
