"""SB-T10 Done when 3: sprite checks by measurement.

  python tools/sprite_check.py dish <dish.png> <plate hex> [...pairs]
      median colour of the dish's opaque pixels against the plate colour, CIEDE2000 (SB-T03-Q8: at least 15).
  python tools/sprite_check.py edge <sprite.png> [...]
      partly transparent pixels as a share of the master's visible pixels (a soft one-pixel edge: under 1 %), and, at 64 px (the
      longer side), how close the opaque edge
      ring is to the cream ground (a cream halo would read as a light fringe on the belt); a bright white ring is the
      sticker's cut edge, wanted.
  python tools/sprite_check.py body <base.png> <mood.png> [...]
      the mood keeps the base's body: mean colour difference (0-255) of the lower 55 % of the two trimmed sprites
      scaled to 48 px tall (colour layout, not pixel detail), and the size change of the trimmed box, in %.
"""
import os, statistics, sys
from PIL import Image, ImageChops, ImageFilter

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from palette_check import de2000, hex2rgb, lin, to_lab  # noqa: E402

CREAM = (239, 227, 204)


def lab255(rgb):
    return to_lab([lin(c / 255) for c in rgb])


def opaque(im, a=200):
    px = im.get_flattened_data()
    return [p[:3] for p in px if p[3] >= a]


def dish(path, hexcol):
    im = Image.open(path).convert("RGBA")
    im.thumbnail((256, 256))
    px = opaque(im)
    med = tuple(statistics.median(p[i] for p in px) for i in range(3))
    return de2000(lab255(med), to_lab([lin(c) for c in hex2rgb(hexcol)])), med


def trimmed(path):
    im = Image.open(path).convert("RGBA")
    box = im.getchannel("A").point(lambda v: 255 if v > 16 else 0).getbbox()
    return im.crop(box)


def semi_master(path):
    """Partly transparent pixels as a share of all visible pixels of the master: a soft mask edge one or two pixels
    wide gives well under 1 %; a smeared mask (a halo) gives more."""
    ap = trimmed(path).getchannel("A").get_flattened_data()
    vis = sum(1 for v in ap if v >= 8)
    return sum(1 for v in ap if 8 <= v <= 247) / max(1, vis)  # BiRefNet leaves the inside at 254, not 255


def edge(path):
    im = trimmed(path)
    s = 64 / max(im.size)
    im = im.resize((max(1, round(im.width * s)), max(1, round(im.height * s))), Image.LANCZOS)
    a = im.getchannel("A")
    inside = a.point(lambda v: 255 if v > 0 else 0)
    ring = ImageChops.subtract(inside, inside.filter(ImageFilter.MinFilter(3)))
    pts = [(x, y) for y in range(im.height) for x in range(im.width) if ring.getpixel((x, y))]
    semi = semi_master(path)
    ring_rgb = [im.getpixel(p)[:3] for p in pts if a.getpixel(p) >= 128]
    med = tuple(statistics.median(c[i] for c in ring_rgb) for i in range(3)) if ring_rgb else (0, 0, 0)
    return semi, de2000(lab255(med), lab255(CREAM)), med


def body(base, mood):
    a, b = trimmed(base), trimmed(mood)
    size = (b.width * b.height) / (a.width * a.height) * 100 - 100
    small = (max(1, round(a.width * 48 / a.height)), 48)
    a, b = a.resize(small, Image.LANCZOS), b.resize(small, Image.LANCZOS)
    y0 = int(a.height * 0.45)
    ca, cb = a.crop((0, y0, a.width, a.height)).convert("RGB"), b.crop((0, y0, a.width, a.height)).convert("RGB")
    diff = ImageChops.difference(ca, cb).convert("L")
    return statistics.mean(diff.get_flattened_data()), size


def main():
    mode, args = sys.argv[1], sys.argv[2:]
    if mode == "dish":
        for p, h in zip(args[0::2], args[1::2]):
            d, med = dish(p, h)
            print(f"{'OK ' if d >= 15 else 'LOW'} {d:5.1f}  median {med} on {h}  {os.path.basename(p)}")
    elif mode == "edge":
        for p in args:
            semi, dc, med = edge(p)
            print(f"partly transparent {semi * 100:4.1f} %  ring vs cream dE {dc:5.1f}  ring {med}  "
                  f"{os.path.basename(p)}")
    elif mode == "body":
        for b, m in zip(args[0::2], args[1::2]):
            d, s = body(b, m)
            print(f"body diff {d:5.1f}  size {s:+5.1f} %  {os.path.basename(m)}")


if __name__ == "__main__":
    main()
