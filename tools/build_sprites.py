"""Build the game's sprite sheets from the masters (SB-T15 Done when 1; SB-T15-Q3, Q4, Q6).

  python tools/build_sprites.py          # writes src/assets/sprites/ (art1, art2: .webp sheet + .json atlas, manifest)
  python tools/build_sprites.py --check  # exit 1 if a master or this script changed since the last build

Every frame is cut at DENSITY device pixels per design pixel (the iPhone 13's 0.72 fit x ratio 3 = 2.17), at its
largest size on screen (src/view/layout.ts), with the style's hard shadow baked in (ink at 35%, 5 design px down and
right), and a pivot at the point the game places it. Two sheets, one per load group (SB-T15-Q4): `art1` is what
level 1 and the first screen need, `art2` the rest (the later dishes, the deluxe dishes, the decor). Sheets are
power-of-two squares or halves, so WebGL makes mipmaps (sharp on a PC screen at 1 device pixel per design pixel).
Saved as WebP at quality 90 (SB-T15-Q6). The atlas is Phaser's JSON hash with `pivot`; `meta.density` is DENSITY.

The plates are composed here: SB-T10's round plate in the dish's plate colour (SB-T10-Q7; the fill and the dish's
size and place: FILL, DISH_FIT, DISH_CENTRED, SB-T15-Q18, Q19) with the dish on it; the plate of a dish not met yet
is the same plate in dark grey with the roll's ink silhouette. The customers are full body (SB-T17-Q22: the painted
counter layer hides what it covers), 165 design px tall, the pivot at their feet.

SB-T17: a third sheet, `board`, holds the painted board's layers (art/sprites/t17/board/, cut by
art/pipeline/t17_layers.py: base, counter, front, the two runners) and the tray hole (art/sprites/t17/tray_hole.png)
at the render's own 2 device px per design px (its `meta.density`), not resampled; it loads with art1.
The kit (SB-T17-Q36 to Q45, `kit_frames`): panel, buttons by role with the shadow, round buttons, the whole top bar,
the bubbles at their sizes, the 9 icons (art1), the flat runners for the shop (art2); it uses art/pipeline's
t17_kit and t17_pop (nine, bubble, recolour, the bar's darkening), tracked as inputs.
"""
import argparse, hashlib, io, json, os, sys
from PIL import Image, ImageChops, ImageDraw, ImageFilter

ROOT = os.path.normpath(os.path.join(os.path.dirname(os.path.abspath(__file__)), ".."))
T10, SBT03 = os.path.join(ROOT, "art", "sprites", "t10"), os.path.join(ROOT, "art", "sprites", "sbt03")
OUT = os.path.join(ROOT, "src", "assets", "sprites")
DENSITY = 2.2
QUALITY = 90
SHADOW, SHADOW_ALPHA = 5, 90  # design px; 0.35 of 255
INK = (27, 29, 42)
PAD = 6  # px between frames, so mipmaps do not bleed

# src/data/dishes.ts: id -> (master, deluxe master, plate colour); src/meta/economy.ts decor ids -> master.
DISHES = {
    "california": ("california", "crispy_california", 0x3244A4),
    "salmonNigiri": ("salmon_nigiri", "deluxe_salmon_nigiri", 0xCF2422),
    "salmonAvocado": ("salmon_avocado_maki", "deluxe_salmon_avocado_maki", 0xE6C957),
    "philadelphia": ("philadelphia", "deluxe_philadelphia", 0x4E8364),
    "shrimpTempura": ("shrimp_tempura", "deluxe_shrimp_tempura", 0x5D324B),
    "dragon": ("dragon", "deluxe_dragon", 0xE77EA3),
}
LEVEL1_DISHES = {"california", "salmonNigiri"}  # levels 1 and 2 (rules section 8): the first visit's dishes
UNKNOWN_RIM = 0x3A3D4A
# id: (master, w, h in design px; None keeps the master's shape). SB-T17-Q30 to Q32: lanterns 58 tall, the picture
# 100 wide, plants 90 tall; Q23: the curtains short across the door frame (106 x 32), painted short in chat 13
# (Q66, Q68; art/pipeline/t17_curtains.py). The runners (`decor:sign:*`, Q34) are on the board sheet.
DECOR = {
    "decor:lantern:0": ("lantern", None, 58), "decor:lantern:1": ("decor_paper_lantern", None, 58),
    "decor:wallArt:0": ("decor_wave_print", 100, None), "decor:wallArt:1": ("decor_fuji_print", 100, None),
    "decor:plant:0": ("decor_bamboo_pot", None, 90), "decor:plant:1": ("decor_bonsai", None, 90),
    "decor:curtain:0": ("decor_indigo_curtain_short", 106, 32),
    "decor:curtain:1": ("decor_wave_curtain_short", 106, 32),
}
# SB-T17-Q12, Q65: a plain white curtain always hangs in the doorway, painted short (white__1_r35, chat 14).
CURTAIN_PLAIN = "decor_white_curtain_short"
T17 = os.path.join(ROOT, "art", "sprites", "t17")
BOARD_DENSITY = 2.0
ANIMALS = ["cat", "tanuki", "fox", "rabbit", "bear"]
MOODS = {"waiting": "", "happy": "_happy", "annoyed": "_annoyed"}
CHEF_MOODS = {"calm": "", "alarmed": "_alarmed", "happy": "_happy"}
PLATE_D = 88      # layout.ts PLATE_R 44
CARD_SCALE = 1.5  # the new-dish card's plate (src/screens/LevelCards.ts), its own frames (SB-T15-Q10)
CUSTOMER_H = 165  # SB-T15-Q1; full body since SB-T17-Q22
CHEF_H = 150  # layout.ts CHEF.h
COIN_D = 60
PAW_H = 72
LOGO_W = 440  # SB-T17-Q53: the painted logo, at its first-visit width (Q55); Home draws it smaller
BACKDROP = (540, 172)  # the strip on the back wall, its foot on the floor (src/view/world.ts WALL_FOOT_Y)

used = {}


T19 = os.path.join(ROOT, "art", "sprites", "t19")
# SB-T19 (Q4 to Q6): the anger mark, the linked pair's board and the frost, which were drawn in code. Design px.
MARK_W = 40  # the sticker's larger side (SB-T19-Q7: 52 ran into the next order bubble; the code-drawn mark was about 25)
PAIR_BOARD = (140, 78)  # layout.ts PAIR.boardW, boardH
FROST_W = 96  # (PLATE_R + 4) * 2, the code-drawn frost's width; flattened to the plate's ellipse
STAR_D = 92  # SB-T19-Q8: the strike star's larger side at the Win panel's size (src/view/art.ts STAR_D); the bar shows it at 28


def master(name):
    p = os.path.join(T10, name + ".png")
    for folder in (SBT03, T17, T19):
        if not os.path.exists(p):
            p = os.path.join(folder, name + ".png")
    used[os.path.relpath(p, ROOT).replace("\\", "/")] = p
    return Image.open(p).convert("RGBA")


def px(design):
    return max(1, round(design * DENSITY))


def trim(im):
    box = im.getchannel("A").point(lambda a: 255 if a > 16 else 0).getbbox()
    return im.crop(box) if box else im


def fit(im, w, h=None):
    """Trimmed, scaled to fit inside w x h device px (h defaults to w)."""
    im = trim(im)
    k = min(w / im.width, (h or w) / im.height)
    return im.resize((max(1, round(im.width * k)), max(1, round(im.height * k))), Image.LANCZOS)


def tint_plate(plate, colour):
    """SB-T10's tint (tools/option_sheet.py): multiply the light-grey rim, and only it, by the colour."""
    rgb = plate.convert("RGB")
    rim = rgb.convert("L").point(lambda v: 255 if 150 < v < 232 else 0).filter(ImageFilter.MedianFilter(5))
    col = Image.new("RGB", rgb.size, ((colour >> 16) & 255, (colour >> 8) & 255, colour & 255))
    mixed = ImageChops.multiply(rgb, ImageChops.add(col, Image.new("RGB", rgb.size, (40, 40, 40))))
    out = Image.composite(mixed, rgb, rim).convert("RGBA")
    out.putalpha(plate.getchannel("A"))
    return out


def with_shadow(im):
    """The image with the hard shadow under it; returns (image, the original's size) so pivots stay on the shape."""
    off = px(SHADOW)
    a = im.getchannel("A").point(lambda v: SHADOW_ALPHA if v > 128 else 0)
    out = Image.new("RGBA", (im.width + off, im.height + off), (0, 0, 0, 0))
    out.paste(Image.new("RGBA", im.size, INK + (255,)), (off, off), a)
    out.alpha_composite(im, (0, 0))
    return out


def frame(im, pivot, shadow=True):
    """A frame: the image (shadow added) and the pivot in pixels of the image before the shadow."""
    return (with_shadow(im) if shadow else im), pivot


# The plate's look (SB-T15-Q18, Q19): FILL is "rim" (SB-T10's: only the grey rim tinted, the centre white), "a" (the
# whole plate in the dish colour, the rim darker) or "b" (the whole plate in the colour, a lighter ring inside the
# rim); DISH_FIT is the dish's larger side against the plate's width; DISH_CENTRED puts the dish's middle on the
# plate's middle (else SB-T10's: the dish's foot 4 px below the plate's centre); DISH_INSIDE shrinks a dish that
# would reach past the plate's edge until none of it does (SB-T15-Q22: no dish hangs off the plate).
# SB-T15-Q21 to Q23: fill b, the dish centred at up to 65% of the plate's width (Q22 reopened, chat 5), inside the
# plate.
FILL, DISH_FIT, DISH_CENTRED, DISH_INSIDE = "b", 0.65, True, True
_plate_masks = {}


def plate_masks():
    """The round plate master split into its parts, at master size: (plate RGBA, luminance, centre, rim, inner ring).
    The ink outline and the white cut edge outside it are the pixels in neither the centre nor the rim."""
    if not _plate_masks:
        plate = master("plate_round")
        lum = plate.convert("RGB").convert("L")
        a = plate.getchannel("A")
        # Inside the ink outline: flood the non-ink pixels from the middle (the ink ring, thickened by 2 px, walls it).
        ink = Image.composite(lum.point(lambda v: 255 if v < 140 else 0), Image.new("L", plate.size, 0), a)
        wall = ink.filter(ImageFilter.MaxFilter(5))
        flood = Image.eval(wall, lambda v: 0 if v else 255).convert("RGB")
        from PIL import ImageDraw
        ImageDraw.floodfill(flood, (plate.width // 2, plate.height // 2), (128, 0, 0), thresh=0)
        inside = flood.getchannel("R").point(lambda v: 255 if v == 128 else 0).filter(ImageFilter.MaxFilter(5))
        inside = ImageChops.multiply(inside, Image.eval(ink, lambda v: 255 - v))
        centre = ImageChops.multiply(inside, lum.point(lambda v: 255 if v >= 232 else 0).filter(ImageFilter.MedianFilter(5)))
        rim = ImageChops.subtract(inside, centre)
        # The inner ring: a band along the centre's edge, 2.5% of the plate's width wide.
        k = max(3, round(plate.width * 0.025)) | 1
        ring = ImageChops.subtract(centre, centre.filter(ImageFilter.MinFilter(k)))
        _plate_masks.update(plate=plate, lum=lum, centre=centre, rim=rim, ring=ring)
    m = _plate_masks
    return m["plate"], m["lum"], m["centre"], m["rim"], m["ring"]


def rgb_of(colour):
    return ((colour >> 16) & 255, (colour >> 8) & 255, colour & 255)


def fill_plate(colour, fill):
    """The plate master in one of the fills (see FILL), at master size, with the master's own shading kept."""
    if fill == "rim":
        return tint_plate(master("plate_round"), colour)
    plate, lum, centre, rim, ring = plate_masks()
    c = rgb_of(colour)

    def shaded(rgb, ref):
        # The colour times the master's light (its luminance over the part's typical value), so the rim keeps its
        # highlight band and the centre its soft shading.
        col = Image.new("RGB", plate.size, rgb)
        k = lum.point(lambda v: min(255, round(255 * v / ref)))
        return ImageChops.multiply(col, Image.merge("RGB", (k, k, k)))

    out = plate.convert("RGB")
    out = Image.composite(shaded(c, 244), out, centre)
    if fill == "a":
        dark = tuple(round(v * 0.68) for v in c)
        out = Image.composite(shaded(dark, 205), out, rim)
    else:  # "b"
        out = Image.composite(shaded(c, 205), out, rim)
        light = tuple(round(v + (255 - v) * 0.55) for v in c)
        out = Image.composite(Image.new("RGB", plate.size, light), out, ring)
    out = out.convert("RGBA")
    out.putalpha(plate.getchannel("A"))
    return out


def place_dish(plate, food_name, s, dish_fit, centred, inside, scale=1.0):
    """The dish cut for a plate image `plate` (s px wide) and the y of its top edge on the plate. With `inside`, the
    largest size up to dish_fit at which no opaque pixel of the dish falls outside the plate's own opaque pixels."""
    src = master(food_name)

    def at(k):
        food = fit(src, round(s * k))
        top = plate.height // 2 - food.height // 2 if centred else plate.height // 2 - food.height + round(4 * scale)
        return food, top

    def off_plate(food, top):
        x0 = (plate.width - food.width) // 2
        pa, fa = plate.getchannel("A"), food.getchannel("A")
        for y in range(food.height):
            py = top + y
            for x in range(food.width):
                if fa.getpixel((x, y)) > 128 and not (0 <= py < plate.height and pa.getpixel((x0 + x, py)) > 128):
                    return True
        return False

    food, top = at(dish_fit)
    if not inside or not off_plate(food, top):
        return food, top
    lo, hi = 0.3, dish_fit  # lo fits, hi does not
    while hi - lo > 0.004:
        mid = (lo + hi) / 2
        if off_plate(*at(mid)):
            hi = mid
        else:
            lo = mid
    return at(lo)


def plate_frame(food_name, colour, silhouette=False, scale=1.0, fill=None, dish_fit=None, centred=None, inside=None):
    fill = FILL if fill is None else fill
    dish_fit = DISH_FIT if dish_fit is None else dish_fit
    centred = DISH_CENTRED if centred is None else centred
    inside = DISH_INSIDE if inside is None else inside
    s = px(PLATE_D * scale)
    plate = fit(fill_plate(colour, fill), s)
    food, top = place_dish(plate, food_name, s, dish_fit, centred, inside, scale)
    if silhouette:
        # Ink on today's white centre; on a full dark plate the ink would vanish, so there it is light (washi cream).
        ink = Image.new("RGBA", food.size, (INK if fill == "rim" else (239, 227, 204)) + (255,))
        ink.putalpha(food.getchannel("A").point(lambda v: int(v * (0.55 if fill == "rim" else 0.5))))
        food = ink
    lift = max(0, -top)
    drop = max(0, top + food.height - plate.height)
    im = Image.new("RGBA", (plate.width, plate.height + lift + drop), (0, 0, 0, 0))
    im.alpha_composite(plate, (0, lift))
    im.alpha_composite(food, ((plate.width - food.width) // 2, top + lift))
    return frame(im, (plate.width / 2, lift + plate.height / 2))


def frames():
    """name -> (group, image, pivot px)."""
    f = {}
    for dish, (plain, deluxe, colour) in DISHES.items():
        g = 1 if dish in LEVEL1_DISHES else 2
        f[f"plate:{dish}:plain"] = (g, *plate_frame(plain, colour))
        f[f"plate:{dish}:deluxe"] = (2, *plate_frame(deluxe, colour))
        # The card shows a dish the player has not met, so always plain; level 1 has no card (src/meta/flow.ts).
        f[f"card:{dish}"] = (2, *plate_frame(plain, colour, scale=CARD_SCALE))
    f["plate:unknown"] = (2, *plate_frame("california", UNKNOWN_RIM, silhouette=True))
    for a in ANIMALS:
        for mood, suffix in MOODS.items():
            im = trim(master(f"cust_{a}{suffix}"))
            h = px(CUSTOMER_H)
            im = im.resize((max(1, round(im.width * h / im.height)), h), Image.LANCZOS)
            # Pivot: the middle of the figure at its feet (SB-T17-Q22: full body, the counter layer hides the rest).
            f[f"cust:{a}:{mood}"] = (1, *frame(im, (im.width / 2, h)))
    for mood, suffix in CHEF_MOODS.items():
        im = fit(master(f"chef_mouse{suffix}"), 10_000, px(CHEF_H))
        f[f"chef:{mood}"] = (1, *frame(im, (im.width / 2, im.height / 2)))
    for item, (name, w, h) in DECOR.items():
        im = trim(master(name))
        if w and h:  # fitted to the box (the short curtains, painted at its shape)
            im = im.resize((px(w), px(h)), Image.LANCZOS)
        else:
            k = px(w) / im.width if w else px(h) / im.height
            im = im.resize((max(1, round(im.width * k)), max(1, round(im.height * k))), Image.LANCZOS)
        # Pivot: the middle of the top edge (lanterns hang from the cord, the picture and curtains from their top),
        # except plants, which stand on the counter (the middle of the bottom edge).
        f[item] = (2, *frame(im, (im.width / 2, im.height if ":plant:" in item else 0)))
    plain = trim(master(CURTAIN_PLAIN)).resize((px(DECOR["decor:curtain:0"][1]), px(DECOR["decor:curtain:0"][2])), Image.LANCZOS)
    f["curtainPlain"] = (1, *frame(plain, (plain.width / 2, 0)))
    coin = fit(master("coin"), px(COIN_D))
    f["coin"] = (1, *frame(coin, (coin.width / 2, coin.height / 2)))
    paw = fit(master("paw"), 10_000, px(PAW_H))
    # Pivot at the fingertip: the middle of the opaque pixels in the top rows.
    a = paw.getchannel("A")
    row = [x for x in range(paw.width) if a.getpixel((x, 2)) > 128] or [paw.width // 2]
    f["paw"] = (1, *frame(paw, ((row[0] + row[-1]) / 2, 0)))
    bd = master("backdrop").convert("RGB")
    w, h = px(BACKDROP[0]), px(BACKDROP[1])
    full_h = round(bd.height * w / bd.width)
    bd = bd.resize((w, full_h), Image.LANCZOS)
    top = (full_h - h) // 2
    bd = bd.crop((0, top, w, top + h))
    # Its plain left plank read as a white gap (SB-T15-Q16): covered by the plank next to it, as t17_world.compose does
    # (there at 1 px per design px: columns 32 to 58 over 6, 32 to 38 over 0).
    bd.paste(bd.crop((px(32), 0, px(58), h)), (px(6), 0))
    bd.paste(bd.crop((px(32), 0, px(38), h)), (0, 0))
    f["backdrop"] = (1, bd.convert("RGBA"), (0, 0))
    # SB-T19. The anger mark on art1: every seated customer is annoyed while the chef's countdown runs, which level 1
    # can reach (an idle player loses on every level). Its white sticker edge, no shadow (as the code-drawn mark).
    mark = fit(master("anger_mark"), px(MARK_W))
    f["anger"] = (1, mark, (mark.width / 2, mark.height / 2))
    # The strike stars (Q8), kept and lost (art/pipeline/t19_stars.py: the gold shift, the lost grey from the same
    # picture), on art1 (the top bar shows them on level 1), with the hard shadow as the code-drawn ones; pivot centre.
    for key, name in (("star", "strike_star"), ("starLost", "strike_star_lost")):
        star = fit(master(name), px(STAR_D))
        f[key] = (1, *frame(star, (star.width / 2, star.height / 2)))
    # The pair's board (Q5) at PAIR.boardW x boardH with the hard shadow, pivot on the board's centre; art2, as linked
    # pairs come after level 1 (SB-T14-Q1).
    board = trim(master("pair_board")).resize((px(PAIR_BOARD[0]), px(PAIR_BOARD[1])), Image.LANCZOS)
    f["pairBoard"] = (2, *frame(board, (board.width / 2, board.height / 2)))
    # The frost (Q6; SB-T21-Q2), see-through (art/pipeline/t19_cut.py, ice at 0.85 over the dish, the rim clear), flattened to the plate
    # disc's ellipse (its height against its width). Both steps share one shape (the cracked step was clipped to the
    # whole one's); no shadow; pivot the centre. art2: frozen plates come after level 1 (SB-T14-Q2). Keys as
    # src/view/art.ts frostFrame: 2 whole, 1 cracked.
    disc = fit(fill_plate(DISHES["california"][2], FILL), px(PLATE_D))
    fw, fh = px(FROST_W), px(FROST_W * disc.height / disc.width)
    whole = master("frost_whole")
    box = whole.getchannel("A").getbbox()  # one box for both steps, so the cracked one lies exactly on the whole
    for steps, im in ((2, whole), (1, master("frost_cracked"))):
        im = im.crop(box).resize((fw, fh), Image.LANCZOS)
        f[f"frost:{steps}"] = (2, im, (fw / 2, fh / 2))
    return f


def board_frames():
    """The board sheet's frames (SB-T17): name -> (image, pivot px), at BOARD_DENSITY, not resampled."""
    f = {}
    lay = json.load(open(os.path.join(T17, "board", "layers.json"), encoding="utf-8"))
    assert lay["density"] == BOARD_DENSITY
    names = {"base": "board:base", "counter": "board:counter", "front": "board:front", "runner0": "decor:sign:0", "runner1": "decor:sign:1"}
    for src, name in names.items():
        p = os.path.join(T17, "board", src + ".png")
        used[os.path.relpath(p, ROOT).replace("\\", "/")] = p
        f[name] = (Image.open(p).convert("RGBA"), (0, 0))  # placed by its top-left (layers.json, src/view/board.ts)
    p = os.path.join(T17, "tray_hole.png")
    used[os.path.relpath(p, ROOT).replace("\\", "/")] = p
    piv = json.load(open(p.replace(".png", ".json"), encoding="utf-8"))
    f["board:hole"] = (Image.open(p).convert("RGBA"), (piv["x"], piv["y"]))
    # The logo (SB-T17-Q53) rides in this sheet at its density: art1 has no room left, and this sheet loads with art1
    # (the logo shows before level 1's first tap, Q55). Pivot: its centre.
    logo = fit(master("logo"), round(LOGO_W * BOARD_DENSITY), 10_000)
    f["logo"] = (logo, (logo.width / 2, logo.height / 2))
    return f


# SB-T17's kit (Q36 to Q45): painted pieces in art/sprites/t17/, cut as stretchable frames. Design px; the code
# nine-slices the panel and the buttons (src/ui/kit.ts KIT_SLICE holds the same margins).
KIT_PANEL_W, KIT_PANEL_M = 230, 46  # the panel's width in the frame, its corner (0.2 of the width)
KIT_BUTTON_H, KIT_BUTTON_M = 62, 26  # every long button's height in the frame, its corner (0.42 of the height)
KIT_ROUND_D = 74
KIT_SHADOW_PAD, KIT_SHADOW_BLUR, KIT_SHADOW_ALPHA = 8, 2.5, 0.45  # Q38's soft cast shadow
KIT_ICON = 46  # an icon's drawn part at its largest
KIT_SHOP_SIGN_W = 84  # the flat runner in the shop's cell (Q34)
# Q38, Q42: go in the game's green, main a lighter indigo; ad, danger, off are masters already in their colours.
KIT_RECOLOUR = {"go": 0x2F8F4E, "main": 0x4F67A8}
KIT_ROUND = {"main": 0x4F67A8, "danger": 0xD8342C, "off": 0x8A8F9C}
ICONS = ["pause", "home", "shop", "collection", "settings", "close", "restart", "play", "ad"]
# The order bubbles (src/view/CustomersView.ts bubbleShape: w = n 38 k + 14 k, h 50 k, the tail 12 k under it), the
# chef's (src/view/layout.ts CHEF: 133 x 104, the tail 20 under it; SB-T19-Q10, was 92 x 72 and 14).
BUBBLE_ICON_GAP, BUBBLE_BODY_H, BUBBLE_TAIL = 38, 50, 12
BUBBLE_MIN_W = 62  # SB-T17-Q63: a one-dish bubble at 52 x 50 read tall; the body is never narrower than this
DOOR_K = 0.65
CHEF_BUBBLE = (133, 104, 20)


def pipeline():
    """art/pipeline's kit helpers (t17_kit: nine, bubble, recolour, cut; t17_pop: the bar's darkening), tracked as
    inputs."""
    pdir = os.path.join(ROOT, "art", "pipeline")
    if pdir not in sys.path:
        sys.path.insert(0, pdir)
    import t17_kit, t17_pop
    for m in (t17_kit, t17_pop):
        used[os.path.relpath(m.__file__, ROOT).replace("\\", "/")] = m.__file__
    return t17_kit, t17_pop


def silhouette_shadow(face):
    """Q38's soft cast shadow: the piece's silhouette in ink, padded, blurred."""
    pad = px(KIT_SHADOW_PAD)
    a = face.getchannel("A").point(lambda v: round(v * KIT_SHADOW_ALPHA))
    out = Image.new("RGBA", (face.width + 2 * pad, face.height + 2 * pad), INK + (0,))
    alpha = Image.new("L", out.size, 0)
    alpha.paste(a, (pad, pad))
    out.putalpha(alpha.filter(ImageFilter.GaussianBlur(KIT_SHADOW_BLUR * DENSITY)))
    return out


def bubble_frame(tk, src, w, h, tail):
    """The B1 bubble at body w x h design px with its tail `tail` under it, pivot the body's centre."""
    W, H = px(w), px(h + tail)
    k = H * 0.9 / src.height  # the kept corners and tail, as chat 6's mock (t17_kit.mock)
    return tk.bubble(src, W, H, k), (W / 2, px(h) / 2)


def kit_frames():
    """The kit's frames: name -> (group, image, pivot px). Group 1 (level 1 shows the bar, the pause button and the
    panels); the shop's runner pictures in group 2."""
    tk, tp = pipeline()
    f = {}
    pan = master("kit_panel")
    pan = pan.resize((px(KIT_PANEL_W), round(pan.height * px(KIT_PANEL_W) / pan.width)), Image.LANCZOS)
    f["kit:panel"] = (1, pan, (pan.width / 2, pan.height / 2))
    for role in ("go", "main", "ad", "danger", "off"):
        b = master(f"kit_button_{role}")
        if role in KIT_RECOLOUR:
            b = tk.recolour(b, KIT_RECOLOUR[role])
        h = px(KIT_BUTTON_H)
        b = b.resize((round(b.width * h / b.height), h), Image.LANCZOS)
        f[f"kit:button:{role}"] = (1, b, (b.width / 2, b.height / 2))
        if role == "go":
            s = silhouette_shadow(b)
            f["kit:button:shadow"] = (1, s, (s.width / 2, s.height / 2))
    rnd = master("kit_round")
    for role, col in KIT_ROUND.items():
        r = tk.recolour(rnd, col).resize((px(KIT_ROUND_D), px(KIT_ROUND_D)), Image.LANCZOS)
        f[f"kit:round:{role}"] = (1, r, (r.width / 2, r.height / 2))
        if role == "main":
            s = silhouette_shadow(r)
            f["kit:round:shadow"] = (1, s, (s.width / 2, s.height / 2))
    # The top bar, whole (Q41, T2): its ends squashed sideways, which a nine-slice in code cannot do.
    bar = master("kit_bar")
    mb = bar.height * 0.42
    img = tk.nine(bar, px(540), px(80), (bar.height * 0.4, mb, bar.height * 0.4, mb), (px(14), px(30), px(14), px(30)))
    import numpy as np
    a = np.asarray(img).astype(float)
    blue = a[..., 2] > a[..., 0] + 25  # the cloth, not its white hem or the ink
    a[..., :3][blue] = np.clip(a[..., :3][blue] * (np.array(tp.OLD_BAR) / np.array(tp.PAINTED_BAR)), 0, 255)
    f["kit:bar"] = (1, Image.fromarray(a.astype("uint8"), "RGBA"), (0, 0))
    bsrc = master("kit_bubble")
    for door, k in ((False, 1.0), (True, DOOR_K)):
        for n in (1, 2, 3):
            bw = max(BUBBLE_MIN_W, n * BUBBLE_ICON_GAP + 14)
            im, pv = bubble_frame(tk, bsrc, bw * k, BUBBLE_BODY_H * k, BUBBLE_TAIL * k)
            f[f"kit:bubble:{'door' if door else 'seat'}:{n}"] = (1, im, pv)
    im, pv = bubble_frame(tk, bsrc, *CHEF_BUBBLE)
    f["kit:bubble:chef"] = (1, im, pv)
    for name in ICONS:
        ic = master(f"icon_{name}")
        x0, y0, x1, y1 = ic.getchannel("A").getbbox()
        cx, cy = ic.width / 2, ic.height / 2  # the master is centred on its weight (t17_icons.masters)
        half = max(cx - x0, x1 - cx, cy - y0, y1 - cy)
        ic = ic.crop((round(cx - half), round(cy - half), round(cx + half), round(cy + half)))
        k = px(KIT_ICON) / max(x1 - x0, y1 - y0)
        ic = ic.resize((max(1, round(ic.width * k)),) * 2, Image.LANCZOS)
        f[f"icon:{name}"] = (1, ic, (ic.width / 2, ic.height / 2))
    for opt, name in enumerate(("decor_indigo_runner", "decor_red_runner")):
        im = master(name).convert("RGB")
        x0, y0, x1, y1 = im.convert("L").point(lambda v: 255 if v < 80 else 0).getbbox()
        im = im.crop((x0 + 3, y0 + 3, x1 - 3, y1 - 3)).convert("RGBA")  # inside its ink line (t17_world.cloth_texture)
        w = px(KIT_SHOP_SIGN_W)
        im = im.resize((w, round(im.height * w / im.width)), Image.LANCZOS)
        f[f"shop:sign:{opt}"] = (2, *frame(im, (im.width / 2, im.height / 2)))
    return f


# SB-T16: the effects' particle pieces, drawn here (no master): white, tinted in the game (a burst in a plate's colour,
# gold, confetti colours), with an ink edge where a paper piece has one, so they read as the stickers' paper. On art1,
# so a burst batches with the plates (one texture per batch on phones, SB-T16 facts). Design px; pivot the centre.
FX = {
    "fx:bit": ("rect", 12, 8, 1.4),       # a paper bit of the order burst
    "fx:confetti": ("rect", 7, 14, 1.2),  # the win's confetti
    "fx:spark": ("star", 22, 22, 1.4),    # the deluxe burst's gold sparks, the stars' stamp
    "fx:puff": ("puff", 26, 26, 0),       # the soft puff where a plate leaves the belt
    "fx:ring": ("ring", 44, 44, 3.0),     # a ripple round a landing
    "fx:dot": ("dot", 12, 12, 0),         # a plain round bit
}


def fx_frames():
    """name -> (group, image, pivot px): the particle pieces, drawn at 4x and scaled down for smooth edges."""
    f = {}
    ss = 4
    for name, (kind, w, h, edge) in FX.items():
        W, H = px(w) * ss, px(h) * ss
        im = Image.new("RGBA", (W, H), (0, 0, 0, 0))
        d = ImageDraw.Draw(im)
        e = max(1, round(edge * DENSITY * ss))
        if kind == "rect":
            d.rounded_rectangle((0, 0, W - 1, H - 1), radius=min(W, H) // 4, fill=INK + (255,))
            d.rounded_rectangle((e, e, W - 1 - e, H - 1 - e), radius=max(1, min(W, H) // 4 - e), fill=(255, 255, 255, 255))
        elif kind == "star":
            import math
            cx, cy = W / 2, H / 2
            def pts(r, k):
                out = []
                for i in range(8):
                    a = -math.pi / 2 + i * math.pi / 4
                    rr = r if i % 2 == 0 else r * k
                    out.append((cx + rr * math.cos(a), cy + rr * math.sin(a)))
                return out
            d.polygon(pts(W / 2 - 1, 0.42), fill=INK + (255,))
            d.polygon(pts(W / 2 - 1 - e * 1.6, 0.36), fill=(255, 255, 255, 255))
        elif kind == "puff":
            # A soft disc: white, alpha falling off from the middle.
            for r in range(W // 2, 0, -1):
                a = round(255 * (1 - (r / (W / 2)) ** 2) ** 0.8)
                d.ellipse((W / 2 - r, H / 2 - r, W / 2 + r, H / 2 + r), fill=(255, 255, 255, a))
        elif kind == "ring":
            d.ellipse((0, 0, W - 1, H - 1), outline=(255, 255, 255, 255), width=e)
        elif kind == "dot":
            d.ellipse((0, 0, W - 1, H - 1), fill=(255, 255, 255, 255))
        im = im.resize((W // ss, H // ss), Image.LANCZOS)
        f[name] = (1, im, (im.width / 2, im.height / 2))
    return f


def skyline(items, order, width):
    """Each frame goes where the top of what is already placed under it is lowest (then leftmost)."""
    sky = [PAD] * width  # the lowest free y in every column
    pos = {}
    for n in order:
        w, h = items[n].width + PAD, items[n].height + PAD
        best = None
        for x in range(PAD, width - w + 1, 2):
            y = max(sky[x:x + w])
            if best is None or y < best[1]:
                best = (x, y)
        x, y = best
        pos[n] = (x, y)
        for i in range(x, x + w):
            sky[i] = y + h
    return pos, max(sky)


def pack(items, width=2048):
    """Skyline packing, the lowest of four orders (tallest, widest, largest, longest side first).
    Returns ({name: (x, y)}, sheet height as a power of two)."""
    keys = [lambda n: (-items[n].height, -items[n].width, n), lambda n: (-items[n].width, -items[n].height, n),
            lambda n: (-items[n].width * items[n].height, n), lambda n: (-max(items[n].size), n)]
    pos, used_h = min((skyline(items, sorted(items, key=k), width) for k in keys), key=lambda r: r[1])
    h = 1
    while h < used_h:
        h *= 2
    if h > width:
        sys.exit(f"sheet too tall: {used_h} px > {width}")
    return pos, h


def sha(path):
    """First 16 hex of SHA-256; text files with their line ends as LF (a Windows checkout may give CRLF)."""
    b = open(path, "rb").read()
    if not path.endswith(".png"):
        b = b.replace(b"\r\n", b"\n")
    return hashlib.sha256(b).hexdigest()[:16]


def inputs_hash():
    return {"script": sha(os.path.abspath(__file__)), **{k: sha(v) for k, v in sorted(used.items())}}


def build():
    fr = frames()
    fr.update(kit_frames())
    fr.update(fx_frames())
    for n, (im, pv) in board_frames().items():
        fr[n] = ("board", im, pv)
    os.makedirs(OUT, exist_ok=True)
    report = {}
    for g in (1, 2, "board"):
        names = {n: im for n, (gg, im, _) in fr.items() if gg == g}
        pos, h = pack(names)
        sheet = Image.new("RGBA", (2048, h), (0, 0, 0, 0))
        atlas = {}
        for n, (x, y) in pos.items():
            im = names[n]
            sheet.alpha_composite(im, (x, y))
            pv = fr[n][2]
            atlas[n] = {"frame": {"x": x, "y": y, "w": im.width, "h": im.height}, "rotated": False, "trimmed": False,
                        "spriteSourceSize": {"x": 0, "y": 0, "w": im.width, "h": im.height},
                        "sourceSize": {"w": im.width, "h": im.height},
                        "pivot": {"x": round(pv[0] / im.width, 5), "y": round(pv[1] / im.height, 5)}}
        b = io.BytesIO()
        sheet.save(b, "WEBP", quality=QUALITY, method=6)
        key = "board" if g == "board" else f"art{g}"
        open(os.path.join(OUT, f"{key}.webp"), "wb").write(b.getvalue())
        meta = {"image": f"{key}.webp", "size": {"w": 2048, "h": h}, "scale": 1, "density": BOARD_DENSITY if g == "board" else DENSITY}
        if g == "board":  # each layer's top-left in design px (src/view/board.ts places them)
            meta["layers"] = json.load(open(os.path.join(T17, "board", "layers.json"), encoding="utf-8"))["layers"]
        with open(os.path.join(OUT, f"{key}.json"), "w", encoding="utf-8", newline="\n") as fh:
            json.dump({"frames": dict(sorted(atlas.items())), "meta": meta}, fh, indent=1)
            fh.write("\n")
        report[key] = {"frames": len(names), "size": f"2048x{h}", "bytes": len(b.getvalue())}
    manifest = {"density": DENSITY, "quality": QUALITY, "sheets": report, "inputs": inputs_hash()}
    with open(os.path.join(OUT, "manifest.json"), "w", encoding="utf-8", newline="\n") as fh:
        json.dump(manifest, fh, indent=1)
        fh.write("\n")
    for k, v in report.items():
        print(f"{k}: {v['frames']} frames, {v['size']}, {v['bytes'] / 1024:.0f} KB")
    print(f"total {sum(v['bytes'] for v in report.values()) / 1024:.0f} KB")


def check():
    frames()  # fills `used` with every master the sheets read
    kit_frames()
    board_frames()
    old = json.load(open(os.path.join(OUT, "manifest.json"), encoding="utf-8"))["inputs"]
    new = inputs_hash()
    stale = sorted(k for k in set(old) | set(new) if old.get(k) != new.get(k))
    if stale:
        print("sprite sheets are stale; run python tools/build_sprites.py. Changed: " + ", ".join(stale))
        sys.exit(1)
    print("sprite sheets match the masters")


if __name__ == "__main__":
    ap = argparse.ArgumentParser()
    ap.add_argument("--check", action="store_true")
    check() if ap.parse_args().check else build()
