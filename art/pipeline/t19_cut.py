"""SB-T19's cut-outs made ready for the game, and the frost's readability measured (Done when 4).

  python art/pipeline/t19_cut.py edge <in_cut.png> <out.png>
      strips the white sticker edge (a flood from outside through light, unsaturated pixels, stopped by the ink line)
  python art/pipeline/t19_cut.py frost <whole_cut.png> <cracked_cut.png> <out_whole.png> <out_cracked.png> [base]
                                       [r0,r1] [invert]   (the glaze's clear middle, see see_through; `invert`, SB-T21-Q2:
                                       the frost over the middle, clear from r1 out, the cracked step clipped to the
                                       whole cut before its fade)
      T19_ERODE=<px> shrinks the shape instead of the flood (option A's ring has no closed ink line)
      the frost made see-through (SB-T16-Q24): edge stripped, ink and white highlights kept strong, the pale ice at
      `base` opacity; the cracked step clipped to the whole one's shape (the model fills the ring's empty middle), so
      both steps are one piece of ice; then measured
  python art/pipeline/t19_cut.py measure <whole.png> <cracked.png>
      T19_TINT=<w> (frost and measure) measures the frost tinted toward each plate's colour, as Phaser's setTint does
      (the ice's RGB multiplied by the dish colour mixed with white by w; 1 = no tint): denser ice, colour kept

The measure: each of the six plain plate frames (the game's sheets) under the frost at game size; the median colour
of the plate's band (0.78 to 0.95 of its radius, outside the dish) per plate. Reported: the closest pair of the six
under the frost in normal, protan, deutan and tritan views (SB-T03-Q2's bar: 10), and how far each plate moves from
its bare self (the frost must show) for both steps.
"""
import os, sys
from collections import deque
from PIL import Image, ImageFilter

sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "..", "tools"))
from palette_check import MACHADO, de2000, lin, sim, to_lab  # noqa: E402

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from t19_sheet import frame, tint  # noqa: E402

DISHES = ["california", "salmonNigiri", "salmonAvocado", "philadelphia", "shrimpTempura", "dragon"]
TINT = float(os.environ.get("T19_TINT", "1"))


def lum(p):
    return 0.299 * p[0] + 0.587 * p[1] + 0.114 * p[2]


def light(p):
    r, g, b = p[:3]
    return lum(p) > 200 and max(r, g, b) - min(r, g, b) < 40


def strip_edge(im):
    """Clear the white sticker edge: flood from the transparent outside through light, unsaturated pixels."""
    im = im.copy()
    w, h = im.size
    px = im.load()
    seen = bytearray(w * h)
    q = deque()
    for x in range(w):
        for y in (0, h - 1):
            q.append((x, y))
    for y in range(h):
        for x in (0, w - 1):
            q.append((x, y))
    while q:
        x, y = q.popleft()
        i = y * w + x
        if seen[i]:
            continue
        seen[i] = 1
        p = px[x, y]
        if p[3] > 24 and not light(p):
            continue
        px[x, y] = (p[0], p[1], p[2], 0)
        for nx, ny in ((x + 1, y), (x - 1, y), (x, y + 1), (x, y - 1)):
            if 0 <= nx < w and 0 <= ny < h and not seen[ny * w + nx]:
                q.append((nx, ny))
    # The flood leaves a 1 px light fringe where the edge met the ink: one step of erosion on light pixels only.
    a = im.getchannel("A")
    eroded = a.filter(ImageFilter.MinFilter(3))
    out = im.load()
    ea = eroded.load()
    for y in range(h):
        for x in range(w):
            p = out[x, y]
            if p[3] and not ea[x, y] and light(p):
                out[x, y] = (p[0], p[1], p[2], 0)
    return im


def erode_edge(im, n):
    """Clear the white sticker edge by shrinking the shape n px: for a frost with no closed ink line round it (the
    ring, option A), where strip_edge's flood leaks into the pale frost and clears it."""
    out = im.copy()
    out.putalpha(Image.composite(im.getchannel("A"), Image.new("L", im.size, 0),
                                 im.getchannel("A").point(lambda v: 255 if v > 128 else 0).filter(ImageFilter.MinFilter(2 * n + 1))))
    return out


def see_through(im, base, radial=None, invert=False):
    """Opacity from the pixel: the ink (dark) stays solid, white highlights strong, the pale ice at `base`. With
    `radial` (r0, r1), the user's idea for the glaze: clear in the middle, the frost fading in from r0 to r1 of the
    radius (a smoothstep), so the dish shows whole and the rim carries the frost. `invert` (SB-T21-Q2, the user's idea
    after SB-T09's round 2: the rim's frost hid the frost itself): the other way round, the frost whole up to r0 and
    gone by r1, so the dish looks frozen and the plate's coloured rim stays clear."""
    im = im.copy()
    px = im.load()
    box = im.getchannel("A").getbbox()
    cx, cy = (box[0] + box[2]) / 2, (box[1] + box[3]) / 2
    rr = max(box[2] - box[0], box[3] - box[1]) / 2
    for y in range(im.height):
        for x in range(im.width):
            r, g, b, a = px[x, y]
            if not a:
                continue
            ramp = 1.0
            if radial:
                t = min(1.0, max(0.0, (((x - cx) ** 2 + (y - cy) ** 2) ** 0.5 / rr - radial[0]) / (radial[1] - radial[0])))
                ramp = t * t * (3 - 2 * t)
                if invert:
                    ramp = 1.0 - ramp
            L = lum((r, g, b))
            if L < 120:
                k = 1.0
            elif L < 170:
                k = 1.0 - (L - 120) / 50 * (1.0 - base)
            else:
                k = base + max(0.0, (L - 215) / 40) * (0.9 - base)
            px[x, y] = (r, g, b, round(a * min(1.0, k) * ramp))
    return im


def clip_to(im, shape):
    a = Image.composite(im.getchannel("A"), Image.new("L", im.size, 0), shape.getchannel("A").resize(im.size))
    out = im.copy()
    out.putalpha(a)
    return out


def labs(rgb):
    rl = [lin(c / 255) for c in rgb]
    return {"normal": to_lab(rl), **{m: to_lab(sim(rl, MACHADO[m])) for m in MACHADO}}


def band_colour(img, centre, radii):
    """Median colour of the band 0.78 to 0.95 of the plate's (elliptical) radius round its centre."""
    cx, cy = centre
    px = img.load()
    vals = [[], [], []]
    for y in range(img.height):
        for x in range(img.width):
            d = (((x - cx) / radii[0]) ** 2 + ((y - cy) / radii[1]) ** 2) ** 0.5
            if 0.78 <= d <= 0.95:
                for c in range(3):
                    vals[c].append(px[x, y][c])
    return tuple(sorted(v)[len(v) // 2] for v in vals)


# The plates are drawn flattened in perspective (SB-T17): the plain plate frame is 88 x 62 design px plus the shadow,
# so the frost is flattened to the same shape: FROST_W across, FROST_W * PLATE_ASPECT high.
FROST_W = 96  # (PLATE_R + 4) * 2, as today's frost
_pim, _ppiv, _pd = frame("plate:california:plain")
PLATE_ASPECT = _ppiv[1] / _ppiv[0]  # the pivot is the plate's centre: half the plate's width and height


def flatten(frost, d):
    """The frost at `d` px per design px, flattened to the plate's ellipse."""
    box = frost.getchannel("A").getbbox()
    return frost.crop(box).resize((round(FROST_W * d), round(FROST_W * PLATE_ASPECT * d)), Image.LANCZOS)


def plate_under(frost, dish):
    """The plain plate frame at its sheet size (2.2 px per design px) with the frost over it, centred on the plate."""
    im, piv, d = frame(f"plate:{dish}:plain")
    canvas = Image.new("RGBA", im.size, (239, 227, 204, 255))
    canvas.alpha_composite(im)
    bare = canvas.copy()
    if frost is not None:
        f = flatten(frost, d)
        # The frost overhangs the frame (96 against 88 design px): paste onto a layer, which clips, then composite.
        layer = Image.new("RGBA", canvas.size, (0, 0, 0, 0))
        layer.paste(f, (round(piv[0] - f.width / 2), round(piv[1] - f.height / 2)), f)
        canvas = Image.alpha_composite(canvas, layer)
    return bare, canvas, piv, piv


def measure(whole, cracked):
    print(f"{'step':8} {'worst pair: normal protan deutan tritan':44} frost shows (dE bare->frosted, min..max)"
          + (f"  [tint w {TINT}]" if TINT < 1 else ""))
    for name, fr in (("whole", whole), ("cracked", cracked)):
        cols, moved = [], []
        for dish in DISHES:
            bare, frosted, *r = plate_under(tint(fr, dish, TINT), dish)
            cb, cf = band_colour(bare, *r), band_colour(frosted, *r)
            cols.append(labs(cf))
            moved.append(de2000(labs(cb)["normal"], labs(cf)["normal"]))
        worst = {m: min(de2000(cols[i][m], cols[j][m]) for i in range(6) for j in range(i + 1, 6)) for m in cols[0]}
        print(f"{name:8} {'  '.join(f'{worst[m]:5.1f}' for m in ('normal', 'protan', 'deutan', 'tritan')):44} "
              f"{min(moved):.1f}..{max(moved):.1f}")
    bare = [labs(band_colour(*plate_under(None, d)[1:]))["normal"] for d in DISHES]  # (canvas, centre, radii)
    w = min(de2000(bare[i], bare[j]) for i in range(6) for j in range(i + 1, 6))
    print(f"bare plates, normal view worst pair: {w:.1f}")


if __name__ == "__main__":
    cmd = sys.argv[1]
    if cmd == "edge":
        strip_edge(Image.open(sys.argv[2]).convert("RGBA")).save(sys.argv[3])
    elif cmd == "frost":
        base = float(sys.argv[6]) if len(sys.argv) > 6 else 0.5
        radial = tuple(float(v) for v in sys.argv[7].split(",")) if len(sys.argv) > 7 else None
        erode = int(os.environ.get("T19_ERODE", "0"))  # px; 0 = strip_edge's flood
        edge = (lambda im: erode_edge(im, erode)) if erode else strip_edge
        invert = len(sys.argv) > 8 and sys.argv[8] == "invert"
        whole_cut = edge(Image.open(sys.argv[2]).convert("RGBA"))
        whole = see_through(whole_cut, base, radial, invert)
        # Inverted, the faded whole is clear at its rim, so the cracked step is clipped to the whole cut instead.
        cracked = see_through(clip_to(edge(Image.open(sys.argv[3]).convert("RGBA")), whole_cut if invert else whole),
                              base, radial, invert)
        whole.save(sys.argv[4])
        cracked.save(sys.argv[5])
        measure(whole, cracked)
    elif cmd == "measure":
        measure(Image.open(sys.argv[2]).convert("RGBA"), Image.open(sys.argv[3]).convert("RGBA"))
    else:
        sys.exit(__doc__)
