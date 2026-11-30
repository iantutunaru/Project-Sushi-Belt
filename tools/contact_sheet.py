"""SB-T03 contact sheet: the 10 cut-out sprites at game size, plus the plate palette options in context.

  python tools/contact_sheet.py <sprite dir> <out.png>

<sprite dir> holds <name>.png RGBA cut-outs (BiRefNet) for the names in SPRITES. Each sprite is trimmed, fitted to
the size, and given the hard drop shadow in code (the white cut edge comes from the art). Section 2 tints the plain
plate with each palette's six colours (multiply inside the plate, the white edge left white) and sets each dish on
its plate, with the palette's colour-blind views as swatch strips.
"""
import os, sys
from PIL import Image, ImageChops, ImageDraw, ImageFilter, ImageFont

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from palette_check import MACHADO, closest_pairs, hex2rgb, lin, sim  # noqa: E402

SPRITES = ["california", "salmon_nigiri", "salmon_avocado_maki", "philadelphia", "shrimp_tempura", "dragon",
           "plate", "customer", "lantern", "crispy_california"]
LABELS = ["California", "Salmon nigiri", "Salmon avo maki", "Philadelphia", "Shrimp tempura", "Dragon",
          "Plain plate", "Customer", "Lantern", "Crispy Calif. (deluxe)"]
DISHES = SPRITES[:6]
PALETTES = {  # round 1 showed P1 to P3; SB-T03-Q2 picked P1
    "P1 Muted woodblock (SB-T03-Q2)": ["#3244a4", "#cf2422", "#e6c957", "#4e8364", "#5d324b", "#e77ea3"],
}
WASHI, INDIGO, INK, PAPER = (239, 227, 204), (46, 75, 143), (42, 36, 32), (60, 56, 52)


def font(px):
    for f in ["arial.ttf", "segoeui.ttf"]:
        try:
            return ImageFont.truetype(f, px)
        except OSError:
            pass
    return ImageFont.load_default()


def load(name, d):
    im = Image.open(os.path.join(d, name + ".png")).convert("RGBA")
    return im.crop(im.getchannel("A").point(lambda a: 255 if a > 24 else 0).getbbox())


def fit(im, size):
    im = im.copy()
    im.thumbnail((size, size), Image.LANCZOS)
    return im


def with_shadow(im, size):
    """Sprite fitted to size on a transparent square, with a hard ink shadow offset down-right."""
    s = fit(im, int(size * 0.9))
    canvas = Image.new("RGBA", (size, size), (0, 0, 0, 0))
    x, y = (size - s.width) // 2 - size // 40, (size - s.height) // 2 - size // 40
    off = max(2, size // 22)
    shadow = Image.new("RGBA", s.size, INK + (0,))
    shadow.putalpha(s.getchannel("A").point(lambda a: int(a * 0.45)))
    canvas.alpha_composite(shadow, (x + off, y + off))
    canvas.alpha_composite(s, (x, y))
    return canvas


def tint_plate(plate, hexcol):
    """Multiply the plate's inside by the colour; the outer white cut edge (an eroded-alpha ring) stays white."""
    a = plate.getchannel("A")
    k = max(3, int(min(plate.size) * 0.035)) | 1
    inner = a.filter(ImageFilter.MinFilter(k)).filter(ImageFilter.MinFilter(k)).filter(ImageFilter.GaussianBlur(1))
    col = Image.new("RGB", plate.size, tuple(int(hexcol[i:i + 2], 16) for i in (1, 3, 5)))
    tinted = ImageChops.multiply(plate.convert("RGB"), col)
    rgb = Image.composite(tinted, plate.convert("RGB"), inner)
    out = rgb.convert("RGBA")
    out.putalpha(a)
    return out


def plated(dish, plate, hexcol, size):
    """Dish standing on its tinted plate (three-quarter view, SB-T03-Q9/Q10): the plate fills the lower part of the
    square, the dish's base sits a little below the plate's centre."""
    big = 512
    p = tint_plate(fit(plate, int(big * 0.98)), hexcol)
    base = Image.new("RGBA", (big, big), (0, 0, 0, 0))
    py = big - p.height - big // 20
    base.alpha_composite(p, ((big - p.width) // 2, py))
    d = dish.copy()
    d.thumbnail((int(p.width * 0.74), int(big * 0.78)), Image.LANCZOS)
    dy = min(py + int(p.height * 0.62) - d.height, big - d.height)
    base.alpha_composite(d, ((big - d.width) // 2, max(0, dy)))
    return with_shadow(base, size)


def sim_hex(h, mode):
    r = sim([lin(c) for c in hex2rgb(h)], MACHADO[mode])
    enc = lambda c: 12.92 * c if c <= 0.0031308 else 1.055 * c ** (1 / 2.4) - 0.055
    return tuple(int(round(max(0, min(1, enc(c))) * 255)) for c in r)


def main():
    src, out = sys.argv[1], sys.argv[2]
    sp = {n: load(n, src) for n in SPRITES}
    W, pad = 1180, 16
    f14, f12, f18 = font(14), font(12), font(18)
    rows = []

    # Section 1: the 10 at 96 and 64 px, on washi and on indigo
    for bg, bgname in [(WASHI, "washi cream"), (INDIGO, "indigo (old sheet's belt)")]:
        for size in (96, 64):
            band = Image.new("RGB", (W, size + 34), bg)
            dr = ImageDraw.Draw(band)
            dr.text((8, 4), f"{size} px on {bgname}", fill=INK if bg == WASHI else (255, 255, 255), font=f12)
            step = (W - 16) // 10
            for i, n in enumerate(SPRITES):
                im = with_shadow(sp[n], size)
                band.paste(im, (8 + i * step + (step - size) // 2, 20), im)
            rows.append(band)
    lab = Image.new("RGB", (W, 18), (255, 255, 255))
    step = (W - 16) // 10
    for i, t in enumerate(LABELS):
        ImageDraw.Draw(lab).text((8 + i * step + 4, 2), t, fill=INK, font=f12)
    rows.insert(0, lab)

    # Section 2: palettes, dishes on tinted plates at 80 px on washi, with colour-blind swatch strips
    for name, cols in PALETTES.items():
        pr = closest_pairs(cols)
        band = Image.new("RGB", (W, 230), WASHI)
        dr = ImageDraw.Draw(band)
        nums = "  ".join(f"{m} {r[0]:.1f}" for m, r in zip(["normal", "protan", "deutan", "tritan"], pr))
        dr.text((8, 4), f"{name}   worst pair (CIEDE2000, floor 10): {nums}   dishes on their plates, 96 and 64 px",
                fill=INK, font=f14)
        for i, (dish, c) in enumerate(zip(DISHES, cols)):
            im = plated(sp[dish], sp["plate"], c, 96)
            band.paste(im, (8 + i * 102, 26), im)
            im = plated(sp[dish], sp["plate"], c, 64)
            band.paste(im, (8 + i * 102 + 16, 140), im)
        x0 = 640
        for j, mode in enumerate(["normal", "protan", "deutan", "tritan"]):
            y = 30 + j * 28
            dr.text((x0, y + 4), mode, fill=INK, font=f12)
            for i, c in enumerate(cols):
                rgb = tuple(int(c[k:k + 2], 16) for k in (1, 3, 5)) if mode == "normal" else sim_hex(c, mode)
                dr.rectangle([x0 + 60 + i * 76, y, x0 + 60 + i * 76 + 70, y + 22], fill=rgb, outline=INK)
        rows.append(band)

    H = sum(r.height for r in rows) + pad * (len(rows) + 1) + 30
    sheet = Image.new("RGB", (W + 2 * pad, H), (250, 248, 244))
    ImageDraw.Draw(sheet).text((pad, 8), "SB-T03 contact sheet: 10 sprites (FLUX.2 Klein 4B + style LoRA, BiRefNet cut-out) "
                               "and plate palette options", fill=INK, font=f18)
    y = 30 + pad
    for r in rows:
        sheet.paste(r, (pad, y))
        y += r.height + pad
    sheet.save(out)
    print("wrote", out, sheet.size)


if __name__ == "__main__":
    main()
