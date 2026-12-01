"""SB-T10-Q25: a copy of the picked coin with its gold pushed toward the top bar's star gold (#f6c13b, layout.ts
COLOURS.star): the coin's mid tones (not the white cut edge, not the dark ink) get more saturation and a small hue
step. The master keeps its graph; this copy is a colour shift only.

  python art/pipeline/t10_coin_gold.py <coin.png> <out.png>
"""
import sys
import numpy as np
from PIL import Image


def shift(src, out, sat=2.3, hue=0.008):
    im = Image.open(src).convert("RGBA")
    a = np.array(im)
    hsv = np.array(im.convert("RGB").convert("HSV")).astype(float) / 255
    m = (hsv[..., 1] > 0.15) & (hsv[..., 2] > 0.35)
    hsv[..., 1] = np.where(m, np.minimum(1, hsv[..., 1] * sat), hsv[..., 1])
    hsv[..., 0] = np.where(m, (hsv[..., 0] + hue) % 1, hsv[..., 0])
    rgb = np.array(Image.fromarray((hsv * 255).astype(np.uint8), "HSV").convert("RGB"))
    a[..., :3] = rgb
    Image.fromarray(a, "RGBA").save(out)
    l = rgb[a[..., 3] > 250].astype(float)
    body = l[(l.mean(1) > 90) & (l.mean(1) < 225)]
    print(out, "median gold", np.median(body, 0).astype(int))


if __name__ == "__main__":
    shift(sys.argv[1], sys.argv[2])
