"""SB-T10 chat 2 option sheets: the candidates of t10_jobs.py chat2 at game size.

  python art/pipeline/t10_sheet_c2.py items <out.png>      # cloche, coin, paw, logo sprite, app icon
  python art/pipeline/t10_sheet_c2.py backdrops <out.png>  # each backdrop as the strip behind the customers

The backdrop sheet puts each candidate where it would sit on the 540x960 design (src/view/layout.ts on
sb-t08-meta-screens): the strip from the top bar (y 80) to the counter (y 252), the A decor picks in their five slots
(DECOR_SPOTS), three customers at the seats and one at the door, the counter band drawn in its colours. A mock-up
for judging, not the game's code.
"""
import glob, json, os, subprocess, sys
from PIL import Image, ImageDraw

ROOT = os.path.normpath(os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", ".."))
sys.path.insert(0, os.path.join(ROOT, "tools"))
from option_sheet import fit, font, shadow, tint_plate, trim  # noqa: E402

GEN = os.path.join(ROOT, "art", "work", "t10", "c2", "gen")
T10 = os.path.join(ROOT, "art", "sprites", "t10")
SBT03 = os.path.join(ROOT, "art", "sprites", "sbt03")
WASHI, INK = (239, 227, 204), (27, 29, 42)
INDIGO, COUNTER, COUNTER_EDGE, HUD = (43, 58, 103), (199, 154, 98), (138, 98, 56), (22, 32, 61)
# layout.ts (sb-t08-meta-screens), design pixels
STRIP_TOP, COUNTER_TOP, COUNTER_BOTTOM = 80, 252, 340
DECOR_SPOTS = {"lantern": (28, 140, 36, 76), "wallArt": (160, 142, 56, 66), "plant": (290, 210, 46, 84),
               "sign": (468, 108, 104, 34), "curtain": (470, 154, 88, 40)}
DECOR_A = {"lantern": "decor_paper_lantern", "wallArt": "decor_wave_print", "plant": "decor_bonsai",
           "sign": "decor_wooden_sign", "curtain": "decor_indigo_curtain"}
SEAT_XS, DOOR_X = [95, 225, 355], 470


def cands(prefix, cut=True):
    files = glob.glob(os.path.join(GEN, f"{prefix}__*.png"))
    files = [f for f in files if f.endswith("_cut.png") == cut]
    return sorted(files,
                  key=lambda p: int(os.path.basename(p).split("__")[1].split("_")[0].split(".")[0]))


def tag(p):
    return os.path.basename(p).split("__")[1].split("_")[0].split(".")[0]


def place(canvas, im, cx, bottom, h):
    im = trim(im)
    im = im.resize((max(1, round(im.width * h / im.height)), h), Image.LANCZOS)
    canvas.alpha_composite(im, (round(cx - im.width / 2), round(bottom - im.height)))


DECOR_B = {"lantern": "lantern", "wallArt": "decor_fuji_print", "plant": "decor_bamboo_pot",
           "sign": "decor_lit_sign", "curtain": "decor_wave_curtain"}


def sprite(name):
    """A master by name: art/sprites/t10/, else SB-T03's art/sprites/sbt03/."""
    p = os.path.join(T10, name + ".png")
    return Image.open(p if os.path.exists(p) else os.path.join(SBT03, name + ".png")).convert("RGBA")


def board_strip(backdrop_png, scale=1.0, decor=None, cast=("cat", "fox", "bear", "rabbit")):
    """The design's top 340 px with this backdrop: top bar, strip, decor, customers, counter."""
    W = 540
    c = Image.new("RGBA", (W, COUNTER_BOTTOM), WASHI + (255,))
    bd = Image.open(backdrop_png).convert("RGBA")
    h = round(bd.height * W / bd.width)
    bd = bd.resize((W, h), Image.LANCZOS)
    strip_h = COUNTER_TOP - STRIP_TOP
    c.alpha_composite(bd.crop((0, max(0, h - strip_h) // 2, W, max(0, h - strip_h) // 2 + strip_h)), (0, STRIP_TOP))
    d = ImageDraw.Draw(c)
    d.rectangle((0, 0, W, STRIP_TOP), fill=HUD)
    for slot, (x, y, w, hh) in DECOR_SPOTS.items():
        im = trim(sprite((decor or DECOR_A)[slot]))
        k = min(w / im.width, hh / im.height)
        im = im.resize((max(1, round(im.width * k)), max(1, round(im.height * k))), Image.LANCZOS)
        c.alpha_composite(im, (round(x - im.width / 2), round(y - im.height / 2)))
    for x, who in zip(SEAT_XS, cast[:3]):
        place(c, sprite(f"cust_{who}"), x, COUNTER_TOP + 30, 130)
    place(c, sprite(f"cust_{cast[3]}"), DOOR_X, COUNTER_TOP + 10, 104)
    d.rectangle((0, COUNTER_TOP, W, COUNTER_BOTTOM), fill=COUNTER)
    d.rectangle((0, COUNTER_TOP, W, COUNTER_TOP + 6), fill=COUNTER_EDGE)
    if scale != 1.0:
        c = c.resize((round(W * scale), round(COUNTER_BOTTOM * scale)), Image.LANCZOS)
    return c


def backdrops(out):
    files = cands("backdrop_wood", cut=False) + cands("backdrop_light", cut=False)
    cols, pad = 2, 16
    cw, ch = 540, COUNTER_BOTTOM
    rows = (len(files) + cols - 1) // cols
    sheet = Image.new("RGBA", (cols * (cw + pad) + pad, 50 + rows * (ch + 30)), WASHI + (255,))
    d = ImageDraw.Draw(sheet)
    d.text((pad, 12), "SB-T10 chat 2: backdrop candidates behind the customers, decor A picks in their slots "
                      "(game size, 540 px design width)", fill=INK, font=font(18))
    for i, f in enumerate(files):
        x, y = pad + (i % cols) * (cw + pad), 50 + (i // cols) * (ch + 30)
        sheet.alpha_composite(board_strip(f), (x, y))
        name = "W" if "wood" in f else "L"
        d.text((x, y + ch + 4), f"{name}{tag(f)}  ({'warm wood slats' if name == 'W' else 'light wood and plaster'})",
               fill=INK, font=font(14))
    sheet.convert("RGB").save(out)
    print(out, sheet.size)


def on_plate(cloche_png, s):
    plate = fit(tint_plate(Image.open(os.path.join(T10, "plate_round.png")).convert("RGBA"), (0xcf, 0x24, 0x22)), s)
    cl = fit(Image.open(cloche_png).convert("RGBA"), int(s * 0.86))
    plate.alpha_composite(cl, ((plate.width - cl.width) // 2, max(0, plate.height * 3 // 5 - cl.height)))
    return plate


def icon(png, s):
    """The icon sticker on an indigo rounded square, as a launcher or portal would show it."""
    base = Image.new("RGBA", (s, s), (0, 0, 0, 0))
    ImageDraw.Draw(base).rounded_rectangle((0, 0, s - 1, s - 1), radius=s // 5, fill=INDIGO)
    im = fit(Image.open(png).convert("RGBA"), int(s * 0.9))
    base.alpha_composite(im, ((s - im.width) // 2, (s - im.height) // 2))
    return base


def items(out):
    rows = []  # (label, size, [(image, tag)])
    for kind, name in [("cloche_silver", "Cloche: silver"), ("cloche_lacquer", "Cloche: lacquer")]:
        rows.append((name + ", on a plate, 96 px", 96, [(on_plate(f, 96), "SL"[kind.endswith("lacquer")] + tag(f))
                                                    for f in cands(kind)]))
    for kind, name in [("coin_nigiri", "Coin: nigiri"), ("coin_hole", "Coin: square hole")]:
        letter = "N" if kind.endswith("nigiri") else "H"
        rows.append((name + ", 64 px", 64, [(fit(Image.open(f).convert("RGBA"), 64), letter + tag(f))
                                            for f in cands(kind)]))
        rows.append((name + ", 26 px (top bar)", 26, [(fit(Image.open(f).convert("RGBA"), 26), letter + tag(f))
                                                      for f in cands(kind)]))
    rows.append(("Chef's paw (hint), 72 px", 72, [(fit(Image.open(f).convert("RGBA"), 72), "P" + tag(f))
                                                  for f in cands("paw")]))
    rows.append(("Logo sprite, 120 px", 120, [(fit(Image.open(f).convert("RGBA"), 120), "G" + tag(f))
                                              for f in cands("logo_chef")]))
    rows.append(("App icon, 128 px", 128, [(icon(f, 128), "I" + tag(f)) for f in cands("icon_chef")]))
    rows.append(("App icon, 48 px", 48, [(icon(f, 48), "I" + tag(f)) for f in cands("icon_chef")]))
    pad, label_w = 12, 250
    W = label_w + max(sum(r[1] + 2 * pad for _ in r[2]) for r in rows)
    H = 50 + sum(r[1] + 2 * pad + 22 for r in rows)
    sheet = Image.new("RGBA", (W, H), WASHI + (255,))
    d = ImageDraw.Draw(sheet)
    d.text((pad, 12), "SB-T10 chat 2: cloche, coin, paw, logo sprite, app icon (game size)", fill=INK, font=font(20))
    y = 50
    for label, s, ims in rows:
        d.text((pad, y + s // 2 - 6), label, fill=INK, font=font(15))
        x = label_w
        for im, t in ims:
            im = shadow(im) if s >= 48 else im
            sheet.alpha_composite(im, (x + pad + (s - im.width) // 2, y + pad + (s - im.height) // 2))
            d.text((x + pad, y + s + pad + 2), t, fill=INK, font=font(13))
            x += s + 2 * pad
        y += s + 2 * pad + 22
    sheet.convert("RGB").save(out)
    print(out, sheet.size)


DISHES = [("california", 0x3244a4), ("salmon_nigiri", 0xcf2422), ("salmon_avocado_maki", 0xe6c957),
          ("philadelphia", 0x4e8364), ("shrimp_tempura", 0x5d324b), ("dragon", 0xe77ea3)]  # src/data/dishes.ts
DELUXE = {"california": "crispy_california", "salmon_nigiri": "deluxe_salmon_nigiri",
          "salmon_avocado_maki": "deluxe_salmon_avocado_maki", "philadelphia": "deluxe_philadelphia",
          "shrimp_tempura": "deluxe_shrimp_tempura", "dragon": "deluxe_dragon"}
PLATE_D = 88  # layout.ts PLATE_R 44
STAR = [(0.0, -1.0), (0.22, -0.31), (0.95, -0.31), (0.36, 0.12), (0.59, 0.81), (0.0, 0.38), (-0.59, 0.81),
        (-0.36, 0.12), (-0.95, -0.31), (-0.22, -0.31)]


def plated(dish, colour, s=PLATE_D, cover=False):
    rgb = ((colour >> 16) & 255, (colour >> 8) & 255, colour & 255)
    plate = fit(tint_plate(sprite("plate_round"), rgb), s)
    food = fit(sprite(dish), int(s * (0.86 if cover else 0.72)))
    top = plate.height * 3 // 5 - food.height if cover else plate.height // 2 - food.height + 4
    plate.alpha_composite(food, ((plate.width - food.width) // 2, max(0, top)))
    return plate


def final(out, paws):
    """Round 2 (Done when 4): every master at game size on the board colours, judged one style."""
    W, pad = 1140, 20
    sheet = Image.new("RGBA", (W, 1800), (243, 233, 216, 255))  # layout.ts COLOURS.wall
    d = ImageDraw.Draw(sheet)
    d.text((pad, 10), "SB-T10 final sheet: every master at game size on the board colours", fill=INK, font=font(22))
    bd = os.path.join(T10, "backdrop.png")
    y = 46
    for k, (decor, cast, lab) in enumerate([(DECOR_A, ("cat", "fox", "bear", "rabbit"), "decor A"),
                                            (DECOR_B, ("tanuki", "rabbit", "cat", "fox"), "decor B")]):
        sheet.alpha_composite(board_strip(bd, decor=decor, cast=cast), (pad + k * 560, y))
        d.text((pad + k * 560, y + COUNTER_BOTTOM + 2), f"Backdrop W5, {lab} in the slots", fill=INK, font=font(14))
    y += COUNTER_BOTTOM + 30
    # the belt: an indigo-framed washi band, every dish plain (top) and deluxe (below), the cloche
    bh = 2 * PLATE_D + 70
    d.rounded_rectangle((pad, y, W - pad, y + bh), radius=60, fill=INDIGO)
    d.rounded_rectangle((pad + 10, y + 10, W - pad - 10, y + bh - 10), radius=52, fill=WASHI)
    x = pad + 46
    for dish, col in DISHES:
        sheet.alpha_composite(shadow(plated(dish, col)), (x, y + 22))
        sheet.alpha_composite(shadow(plated(DELUXE[dish], col)), (x, y + 30 + PLATE_D))
        x += PLATE_D + 34
    sheet.alpha_composite(shadow(plated("cloche", 0xcf2422, cover=True)), (x + 20, y + 22 + PLATE_D // 2))
    d.text((pad + 30, y + bh + 2), "Belt: six dishes (top) and their deluxe versions on the tinted plate, 88 px; "
                                   "the cloche over a plate", fill=INK, font=font(14))
    y += bh + 30
    # the cast in its moods, the chef
    x = pad
    for who in ["cat", "tanuki", "fox", "rabbit", "bear", "chef"]:
        names = (["chef_mouse", "chef_mouse_alarmed", "chef_mouse_happy"] if who == "chef" else
                 [f"cust_{who}", f"cust_{who}_happy", f"cust_{who}_annoyed"])
        for n in names:
            im = shadow(fit(sprite(n), 112 if who == "chef" else 96))
            sheet.alpha_composite(im, (x, y + 112 - im.height))
            x += 60
        x += 3
    d.text((pad, y + 118), "Cast: waiting, happy, annoyed (anger mark drawn in code); the chef calm, alarmed, happy",
           fill=INK, font=font(14))
    y += 150
    # the top bar: the coin as made and gold-shifted, the stars beside them
    d.rectangle((pad, y, pad + 540, y + 80), fill=HUD)
    coins = [("as made", os.path.join(T10, "coin.png")),
             ("gold", os.path.join(ROOT, "art", "work", "t10", "c2", "coin_gold.png"))]
    for i, (lab, f) in enumerate(coins):
        sheet.alpha_composite(fit(Image.open(f).convert("RGBA"), 26), (pad + 40 + i * 170, y + 27))
        d.text((pad + 72 + i * 170, y + 29), "1,050", fill=(255, 255, 255), font=font(20))
        sheet.alpha_composite(shadow(fit(Image.open(f).convert("RGBA"), 64)), (pad + 570 + i * 90, y + 6))
        d.text((pad + 570 + i * 90, y + 76), lab, fill=INK, font=font(13))
    for sx in [400, 432, 464]:
        d.polygon([(pad + sx + 14 * a, y + 40 + 14 * b) for a, b in STAR], fill=(246, 193, 59))
    d.text((pad, y + 84), "Top bar: coin as made (left) and gold-shifted (right) at 26 px, the stars' gold beside "
                          "them", fill=INK, font=font(14))
    y += 120
    # hint paw candidates, logo sprite, app icon
    x = pad
    for p in paws:
        sheet.alpha_composite(shadow(fit(Image.open(p).convert("RGBA"), 72)), (x, y))
        d.text((x, y + 80), os.path.basename(p).replace("_cut.png", ""), fill=INK, font=font(13))
        x += 120
    sheet.alpha_composite(shadow(fit(sprite("logo_chef"), 120)), (x + 30, y - 10))
    d.text((x + 30, y + 114), "logo sprite", fill=INK, font=font(13))
    sheet.alpha_composite(icon(os.path.join(T10, "app_icon.png"), 128), (x + 190, y - 10))
    sheet.alpha_composite(icon(os.path.join(T10, "app_icon.png"), 48), (x + 330, y + 70))
    d.text((x + 190, y + 122), "app icon, 128 and 48 px", fill=INK, font=font(13))
    d.text((pad, y + 100), "Hint paw candidates, 72 px (the redo)", fill=INK, font=font(14))
    y += 150
    # the bamboo pot judged again (SB-T10-Q22) beside the other plant; both lanterns
    for i, n in enumerate(["decor_bamboo_pot", "decor_bonsai", "lantern", "decor_paper_lantern"]):
        sheet.alpha_composite(shadow(fit(sprite(n), 100)), (pad + i * 130, y))
    d.text((pad, y + 108), "Plant slot: bamboo pot (judged again) and bonsai; lantern slot: red and paper lantern, "
                           "100 px", fill=INK, font=font(14))
    y += 136
    sheet = sheet.crop((0, 0, W, y))
    sheet.convert("RGB").save(out)
    print(out, sheet.size)


if __name__ == "__main__":
    if sys.argv[1] == "final":
        final(sys.argv[2], sys.argv[3:])
        sys.exit()
    {"items": items, "backdrops": backdrops}[sys.argv[1]](sys.argv[2])
