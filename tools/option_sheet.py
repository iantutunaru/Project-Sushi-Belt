"""Option sheets for SB-T10: cut-out sprites at game size, in labelled rows, on the game's washi cream (SB-T03-Q3),
each with the hard drop shadow the game adds in code. Contact-sheet size, never full-size images (ticket rule).

  python tools/option_sheet.py --all <dir> <out.png> [--size 96] [--match <substring>]
      every <name>_cut.png in <dir>, one row per name prefix (the part before "__"), numbered 0, 1, ...
  python tools/option_sheet.py <spec.json> <out.png>
      spec: {"title": str, "rows": [{"label": str, "size": int, "items": [{"file": path, "tag": str,
             "plate": "#rrggbb"?}]}]}; "plate" sets the dish on the round plate tinted with that colour.
"""
import glob, json, os, sys
from PIL import Image, ImageChops, ImageDraw, ImageFilter, ImageFont

WASHI, INK = (239, 227, 204), (42, 36, 32)


def font(px):
    for f in ["arial.ttf", "segoeui.ttf"]:
        try:
            return ImageFont.truetype(f, px)
        except OSError:
            pass
    return ImageFont.load_default()


def trim(im):
    box = im.getchannel("A").point(lambda a: 255 if a > 16 else 0).getbbox()
    return im.crop(box) if box else im


def fit(im, size):
    im = trim(im)
    s = size / max(im.size)
    return im.resize((max(1, round(im.width * s)), max(1, round(im.height * s))), Image.LANCZOS)


def shadow(im, off=3):
    a = im.getchannel("A").point(lambda v: 110 if v > 128 else 0)
    sh = Image.new("RGBA", (im.width + off, im.height + off), (0, 0, 0, 0))
    sh.paste(Image.new("RGBA", im.size, INK + (255,)), (off, off), a)
    sh.alpha_composite(im, (0, 0))
    return sh


def tint_plate(plate, colour):
    """Multiply the plate's light-grey rim (and only it) by the colour: pixels clearly darker than the white centre."""
    rgb = plate.convert("RGB")
    lum = rgb.convert("L")
    rim = lum.point(lambda v: 255 if 150 < v < 232 else 0).filter(ImageFilter.MedianFilter(5))
    col = Image.new("RGB", rgb.size, colour)
    mixed = ImageChops.multiply(rgb, ImageChops.add(col, Image.new("RGB", rgb.size, (40, 40, 40))))
    out = Image.composite(mixed, rgb, rim).convert("RGBA")
    out.putalpha(plate.getchannel("A"))
    return out


def hex2rgb(h):
    h = h.lstrip("#")
    return tuple(int(h[i:i + 2], 16) for i in (0, 2, 4))


def render(spec, out):
    pad, label_w = 12, 190
    rows = spec["rows"]
    widths = [label_w + sum(r["size"] + 2 * pad for _ in r["items"]) for r in rows]
    W = max(widths + [600])
    H = 50 + sum(r["size"] + 2 * pad + 22 for r in rows)
    sheet = Image.new("RGBA", (W, H), WASHI + (255,))
    d = ImageDraw.Draw(sheet)
    d.text((pad, 12), spec.get("title", ""), fill=INK, font=font(22))
    y = 50
    plate_cache = {}
    for r in rows:
        s = r["size"]
        d.text((pad, y + s // 2), r["label"], fill=INK, font=font(16))
        x = label_w
        for it in r["items"]:
            im = Image.open(it["file"]).convert("RGBA")
            if it.get("plate"):
                pf = it.get("plate_file", spec.get("plate_file"))
                key = (pf, it["plate"])
                if key not in plate_cache:
                    plate_cache[key] = fit(tint_plate(Image.open(pf).convert("RGBA"), hex2rgb(it["plate"])), s)
                base = plate_cache[key].copy()
                dish = fit(im, int(s * 0.72))
                base.alpha_composite(dish, ((base.width - dish.width) // 2, max(0, base.height // 2 - dish.height + 4)))
                im = base
            else:
                im = fit(im, s)
            im = shadow(im)
            sheet.alpha_composite(im, (x + pad + (s - im.width) // 2, y + pad + (s - im.height) // 2))
            d.text((x + pad, y + s + pad + 2), str(it.get("tag", "")), fill=INK, font=font(13))
            x += s + 2 * pad
        y += s + 2 * pad + 22
    sheet.convert("RGB").save(out)
    print(out, sheet.size)


def all_spec(d, size, match):
    groups = {}
    for f in sorted(glob.glob(os.path.join(d, "*_cut.png"))):
        name = os.path.basename(f)[:-8]
        if match and match not in name:
            continue
        groups.setdefault(name.split("__")[0], []).append(f)
    rows = [{"label": g, "size": size, "items": [{"file": f, "tag": str(i)} for i, f in enumerate(fs)]}
            for g, fs in groups.items()]
    return {"title": d, "rows": rows}


if __name__ == "__main__":
    if sys.argv[1] == "--all":
        args = sys.argv[2:]
        size = int(args[args.index("--size") + 1]) if "--size" in args else 96
        match = args[args.index("--match") + 1] if "--match" in args else ""
        render(all_spec(args[0], size, match), args[1])
    else:
        render(json.load(open(sys.argv[1], encoding="utf-8")), sys.argv[2])
