"""SB-T15 chat 4's question round: the plates fully coloured, the dish centred and larger (SB-T15-Q18, Q19).

  python art/pipeline/t15_plate_sheet.py <out.png> [measures.json]

One column per option, at the game's own size (the build's 2.2 device px per design px, an iPhone 13's pixels):
today's plate (SB-T10's: the grey rim tinted, the dish at 72% with its foot below the centre), then fills a (the whole
plate in the dish colour, the rim darker) and b (the whole plate in the colour, a lighter ring inside the rim), each
with the dish centred at 80%, 88% and 95% of the plate's width. Rows: the six dishes, their deluxe looks, a linked
pair (0.68, on its board), a tray plate (0.72), an order bubble's icons (16/44 of the plate), the plate of a dish not
met yet. The plates are made by tools/build_sprites.py's own plate_frame, so the pick goes into the game unchanged.
Each option is measured: the dish against the plate colour around it (CIEDE2000, bar 15, SB-T03-Q8), and how much
of the plate shows its colour around the dish (share of the plate's area inside the outline; today's white centre
counts as no colour). The plate of a dish not met yet: dark grey with the roll's silhouette in light ink.
"""
import json, os, sys
from PIL import Image, ImageChops, ImageDraw

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.normpath(os.path.join(HERE, "..", ".."))
sys.path.insert(0, os.path.join(ROOT, "tools"))
import build_sprites as B  # noqa: E402
from option_sheet import font  # noqa: E402
from sprite_check import dish as dish_de  # noqa: E402

OPTIONS = [("today", "rim", 0.72, False, False)] + [(f"{f}{round(d * 100)}", f, d, True, False) for f in "ab"
                                                    for d in (0.80, 0.88, 0.95)]
# --picked: today's plate beside the pick (SB-T15-Q21 to Q23: b, up to 80%, no dish past the plate's edge).
if "--picked" in sys.argv:
    sys.argv.remove("--picked")
    OPTIONS = [OPTIONS[0], ("b80 inside", "b", 0.80, True, True)]
# --fits 0.72,0.65,...: today's plate beside fill b centred inside the plate at those dish sizes (SB-T15-Q22 reopened).
if "--fits" in sys.argv:
    i = sys.argv.index("--fits")
    fits = [float(v) for v in sys.argv[i + 1].split(",")]
    del sys.argv[i:i + 2]
    OPTIONS = [OPTIONS[0]] + [(f"b{round(v * 100)}", "b", v, True, True) for v in fits]
CREAM, BOARD, COUNTER, WHITE, INK = (239, 227, 204), (214, 196, 160), (190, 150, 105), (255, 255, 255), B.INK
COL_W, LABEL_W, PAD = 230, 200, 12
ICON_K = 16 / 44  # layout.ts SEATS.iconR / PLATE_R


def scaled(im, k):
    return im.resize((max(1, round(im.width * k)), max(1, round(im.height * k))), Image.LANCZOS)


def plate(dish, opt, deluxe=False):
    plain, dl, colour = B.DISHES[dish]
    _, fill, fit, centred, inside = opt
    im, pv = B.plate_frame(dl if deluxe else plain, colour, fill=fill, dish_fit=fit, centred=centred, inside=inside)
    return im, pv


def measure(opt):
    """Per dish: CIEDE2000 of the dish's median colour against the colour shown around it, and the share of the plate
    (its coloured area: centre and rim) the dish leaves showing."""
    _, fill, fit, centred, inside = opt
    out = {}
    for dish, (plain, dl, colour) in B.DISHES.items():
        row = {}
        for look, name in (("plain", plain), ("deluxe", dl)):
            B.master(name)
            path = next(v for k, v in B.used.items() if k.endswith("/" + name + ".png"))
            hexes = [f"{colour:06X}"]
            if fill == "a":
                hexes.append("".join(f"{round(v * 0.68):02X}" for v in B.rgb_of(colour)))
            row[look] = round(min(dish_de(path, h)[0] for h in hexes), 1)
        # Plate colour left showing: the plate's coloured parts (centre and rim; today the rim only) cut and scaled as
        # plate_frame does, the dish's mask placed over them as it places the dish.
        s = B.px(B.PLATE_D)
        plate_m, _, centre, rim, _ = B.plate_masks()
        box = plate_m.getchannel("A").point(lambda v: 255 if v > 16 else 0).getbbox()
        coloured = rim if fill == "rim" else ImageChops.add(centre, rim)
        whole = ImageChops.add(centre, rim)
        size = B.fit(plate_m, s).size
        mask = coloured.crop(box).resize(size, Image.LANCZOS)
        base = whole.crop(box).resize(size, Image.LANCZOS)
        food, top = B.place_dish(B.fit(B.fill_plate(colour, fill), s), plain, s, fit, centred, inside)
        food = food.getchannel("A")
        hole = Image.new("L", size, 0)
        hole.paste(food, ((size[0] - food.width) // 2, top))
        m, h = list(mask.get_flattened_data()), list(hole.get_flattened_data())
        tot = sum(1 for v in base.get_flattened_data() if v > 128)
        show = sum(1 for v, w in zip(m, h) if v > 128 and w <= 128)
        row["shows"] = round(show / max(1, tot), 2)
        row["dishPx"] = food.width
        out[dish] = row
    return out


def main():
    out = sys.argv[1]
    rows = [("plain", d) for d in B.DISHES] + [("deluxe", d) for d in B.DISHES] + [("pair", None), ("tray", None),
                                                                                   ("bubble", None), ("unknown", None)]
    row_h = {"plain": 200, "deluxe": 200, "pair": 150, "tray": 150, "bubble": 100, "unknown": 200}
    head = 120
    W = LABEL_W + COL_W * len(OPTIONS)
    H = head + sum(row_h[r[0]] for r in rows) + 230
    sheet = Image.new("RGBA", (W, H), CREAM + (255,))
    d = ImageDraw.Draw(sheet)
    f, fb, fs = font(22), font(26), font(17)
    d.text((PAD, 10), "SB-T15-Q19 plates at game size (iPhone 13 device pixels): fill a = whole plate coloured, darker rim;"
           " fill b = whole plate coloured, lighter inner ring; the number = dish width % of the plate", fill=INK, font=fs)
    measures = {o[0]: measure(o) for o in OPTIONS}
    for i, o in enumerate(OPTIONS):
        x = LABEL_W + i * COL_W
        d.text((x + PAD, 50), o[0], fill=INK, font=fb)
        low = min(min(v["plain"], v["deluxe"]) for v in measures[o[0]].values())
        shows = min(v["shows"] for v in measures[o[0]].values())
        d.text((x + PAD, 84), f"low dE {low}  colour {round(shows * 100)}%", fill=INK, font=fs)
    y = head
    for kind, dish in rows:
        h = row_h[kind]
        label = {"plain": dish, "deluxe": f"{dish} deluxe", "pair": "linked pair 0.68", "tray": "tray 0.72",
                 "bubble": "order bubble", "unknown": "not met yet"}[kind]
        d.text((PAD, y + h // 2 - 12), label, fill=INK, font=f)
        for i, o in enumerate(OPTIONS):
            cx, cy = LABEL_W + i * COL_W + COL_W // 2, y + h // 2
            if kind in ("plain", "deluxe"):
                im, pv = plate(dish, o, kind == "deluxe")
                sheet.alpha_composite(im, (round(cx - pv[0]), round(cy - pv[1])))
            elif kind == "pair":
                bw, bh = B.px(140) * 0.72, B.px(78) * 0.72  # layout.ts PAIR board, the column is narrower than a slot
                d.rounded_rectangle([cx - bw / 2, cy - bh / 2, cx + bw / 2, cy + bh / 2], 16, fill=BOARD, outline=INK, width=3)
                for j, dish2 in enumerate(("salmonNigiri", "philadelphia")):
                    im, pv = plate(dish2, o)
                    k = 0.68 * 0.72
                    im = scaled(im, k)
                    off = (j * 2 - 1) * B.px(31) * 0.72
                    sheet.alpha_composite(im, (round(cx + off - pv[0] * k), round(cy - pv[1] * k)))
            elif kind == "tray":
                d.rectangle([cx - COL_W // 2 + 4, y + 8, cx + COL_W // 2 - 4, y + h - 8], fill=COUNTER)
                im, pv = plate("dragon", o)
                im = scaled(im, 0.72)
                sheet.alpha_composite(im, (round(cx - pv[0] * 0.72), round(cy - pv[1] * 0.72)))
            elif kind == "bubble":
                bw, bh = COL_W - 16, B.px(50)
                d.rounded_rectangle([cx - bw / 2, cy - bh / 2, cx + bw / 2, cy + bh / 2], 20, fill=WHITE, outline=INK, width=4)
                for j, dish2 in enumerate(("california", "dragon", "shrimpTempura")):
                    im, pv = plate(dish2, o)
                    im = scaled(im, ICON_K)
                    gx = cx + (j - 1) * B.px(38) * 0.8
                    sheet.alpha_composite(im, (round(gx - pv[0] * ICON_K), round(cy - pv[1] * ICON_K)))
            else:
                _, fill, fit, centred, inside = o
                im, pv = B.plate_frame("california", B.UNKNOWN_RIM, silhouette=True, fill=fill, dish_fit=fit,
                                       centred=centred, inside=inside)
                sheet.alpha_composite(im, (round(cx - pv[0]), round(cy - pv[1])))
        y += h
    # The measures, under the sheet.
    d.text((PAD, y + 10), "dE dish vs plate colour around it (bar 15) plain/deluxe; colour = share of the plate's"
           " area (centre and rim) showing its colour around the dish; dish width in device px", fill=INK, font=fs)
    yy = y + 40
    for dish in B.DISHES:
        d.text((PAD, yy), dish, fill=INK, font=fs)
        for i, o in enumerate(OPTIONS):
            m = measures[o[0]][dish]
            d.text((LABEL_W + i * COL_W + PAD, yy), f"{m['plain']}/{m['deluxe']}  {round(m['shows'] * 100)}%  {m['dishPx']}px",
                   fill=INK, font=fs)
        yy += 28
    sheet.convert("RGB").save(out)
    if len(sys.argv) > 2:
        json.dump(measures, open(sys.argv[2], "w", encoding="utf-8"), indent=1)
    print(out, sheet.size)


if __name__ == "__main__":
    main()
