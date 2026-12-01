"""SB-T15's question round: bytes of the game's sprites at game size, per image format, before the build step exists.

  python tools/sprite_sizes.py [--scale 2.2]

Each master is trimmed, resized so its longer side is its largest size on screen (design px, the SB-T10 Result
table and SB-T15's framing options) times --scale (the device pixels per design pixel: iPhone 13 0.72 fit x 3 = 2.2),
and saved one file per sprite in each format; the totals are printed per group. Sheets pack the same pixels, so
their bytes are close to these sums (measured again by the build step).
"""
import argparse, io, os
from PIL import Image

ROOT = os.path.normpath(os.path.join(os.path.dirname(os.path.abspath(__file__)), ".."))
T10, SBT03 = os.path.join(ROOT, "art", "sprites", "t10"), os.path.join(ROOT, "art", "sprites", "sbt03")
DISHES = ["california", "salmon_nigiri", "salmon_avocado_maki", "philadelphia", "shrimp_tempura", "dragon"]
ANIMALS = ["cat", "tanuki", "fox", "rabbit", "bear"]


def master(name):
    p = os.path.join(T10, name + ".png")
    return Image.open(p if os.path.exists(p) else os.path.join(SBT03, name + ".png")).convert("RGBA")


def trim(im):
    box = im.getchannel("A").point(lambda a: 255 if a > 16 else 0).getbbox()
    return im.crop(box) if box else im


def at(im, side, crop_bottom=0.0):
    im = trim(im)
    if crop_bottom:
        im = im.crop((0, 0, im.width, round(im.height * (1 - crop_bottom))))
    k = side / max(im.size)
    return im.resize((max(1, round(im.width * k)), max(1, round(im.height * k))), Image.LANCZOS)


def sprites(scale):
    """(group, name, image at game size). Group 1: what level 1 and the first screen need; 2: the rest."""
    s = lambda d: round(d * scale)  # noqa: E731
    out = [(1, "plate_round", at(master("plate_round"), s(88)))]
    for i, d in enumerate(DISHES):
        out.append((1 if i < 2 else 2, d, at(master(d), s(64))))
        out.append((2, "deluxe_" + d, at(master("crispy_california" if d == "california" else "deluxe_" + d), s(64))))
    for a in ANIMALS:
        for mood in ["", "_happy", "_annoyed"]:
            # Framing B: 165 design px tall, the bottom 38% behind the counter.
            out.append((1, f"cust_{a}{mood}", at(master(f"cust_{a}{mood}"), s(165), crop_bottom=0.38)))
    for mood in ["", "_alarmed", "_happy"]:
        out.append((1, "chef_mouse" + mood, at(master("chef_mouse" + mood), s(150))))
    decor = {"decor_paper_lantern": 76, "lantern": 76, "decor_wave_print": 66, "decor_fuji_print": 66,
             "decor_bonsai": 84, "decor_bamboo_pot": 84, "decor_wooden_sign": 104, "decor_lit_sign": 104,
             "decor_indigo_curtain": 88, "decor_wave_curtain": 88}
    out += [(2, n, at(master(n), s(h))) for n, h in decor.items()]
    out.append((1, "coin", at(master("coin"), s(60))))
    out.append((1, "paw", at(master("paw"), s(72))))
    out.append((1, "logo_chef", at(master("logo_chef"), s(120))))
    bd = master("backdrop").convert("RGB")
    out.append((1, "backdrop", bd.resize((s(540), round(bd.height * s(540) / bd.width)), Image.LANCZOS)))
    return out


def size(im, fmt, **kw):
    b = io.BytesIO()
    im.save(b, fmt, **kw)
    return b.tell()


FORMATS = {
    "PNG": lambda im: size(im, "PNG", optimize=True),
    "PNG 256 colours": lambda im: size(im.quantize(256, method=Image.Quantize.FASTOCTREE) if im.mode == "RGBA"
                                       else im.quantize(256), "PNG", optimize=True),
    "WebP q80": lambda im: size(im, "WEBP", quality=80, method=6),
    "WebP q90": lambda im: size(im, "WEBP", quality=90, method=6),
    "WebP lossless": lambda im: size(im, "WEBP", lossless=True, method=6),
    "AVIF q60": lambda im: size(im, "AVIF", quality=60),
}


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--scale", type=float, default=2.2)
    a = ap.parse_args()
    sp = sprites(a.scale)
    px = sum(im.width * im.height for _, _, im in sp)
    print(f"{len(sp)} sprites at x{a.scale}: {px / 1e6:.2f} Mpx")
    print(f"{'format':18} {'group 1':>10} {'group 2':>10} {'total':>10}")
    for name, f in FORMATS.items():
        g = {1: 0, 2: 0}
        for grp, _, im in sp:
            g[grp] += f(im)
        print(f"{name:18} {g[1] / 1024:9.0f}K {g[2] / 1024:9.0f}K {(g[1] + g[2]) / 1024:9.0f}K")


if __name__ == "__main__":
    main()
