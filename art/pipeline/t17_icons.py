"""SB-T17 chat 7 (SB-T17-Q44): the 9 button icons painted, in two looks, and their option sheet at game size.

  A  simple white symbols with the thick ink outline and faint washi shading (one version on every button colour)
  B  small full-colour pictures

  python art/pipeline/t17_icons.py jobs     -> art/work/t17/icons/jobs.json (then tools/comfy_gen.py, see the handoff)
  python art/pipeline/t17_icons.py sheet    -> docs/design/sb-t17-icons.png
  python art/pipeline/t17_icons.py masters  -> art/sprites/t17/icon_*.png, kit_round.png (SB-T17-Q42, Q45)
  python art/pipeline/t17_icons.py final    -> docs/design/sb-t17-icons-final.png
"""
import json
import os
import sys

HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, HERE)
import t17_kit as tk  # noqa: E402
import t17_pop as tp  # noqa: E402

ROOT = tk.ROOT
ICONS = os.path.join(ROOT, "art", "work", "t17", "icons")
TRIGGER = "sbwb sticker"
NO_TEXT = " No letters, no numbers, no writing anywhere."
BG = " Front view, centred, alone on a plain flat warm cream background. No sticker border, no shadow."
# src/ui/kit.ts IconKind (the coin is already a sprite)
ICON = {
    "pause": ("a pause symbol, two thick upright rounded bars side by side",
              "two thick upright rounded bars side by side, painted red lacquer with a soft highlight"),
    "home": ("a simple house with a pitched roof and a door", "a little Japanese restaurant house with a red tiled roof "
             "and an indigo noren curtain over its door"),
    "shop": ("a shopping bag with two handles", "a red paper shopping bag with rope handles and a gold coin on it"),
    "collection": ("an open book", "an open recipe book with a piece of salmon sushi drawn on its pages"),
    "settings": ("a gear cog with eight teeth and a round hole", "a steel grey gear cog with eight teeth and a round hole"),
    "close": ("a close mark: exactly two thick rounded bars crossed diagonally in an X shape, four arms only", "a bold red X cross"),
    "restart": ("a circular arrow, an open ring with an arrowhead at one end", "a green circular arrow, an open ring "
                "with an arrowhead at one end"),
    "play": ("a play triangle pointing right with rounded corners", "a green play triangle pointing right with rounded "
             "corners"),
    "ad": ("a small video screen with a play triangle on it", "a small orange television with a white play triangle "
           "on its screen"),
}
LOOK = {
    "A": lambda t: f"{TRIGGER}, a simple bold {t} icon, solid white with a thick dark brown ink outline and faint grey "
                   f"washi shading, flat, as a game button icon.{NO_TEXT}{BG}",
    "B": lambda t: f"{TRIGGER}, a small full-colour icon of {t}, simple bold shapes, as a game button icon. Thick dark "
                   f"brown ink outline, flat colours with two-tone shading, washi paper texture.{NO_TEXT}{BG}",
}


def jobs():
    out = []
    for look in ("A", "B"):
        for i, (name, (a, b)) in enumerate(ICON.items()):
            for s in (1, 2):
                out.append({"name": f"{look}_{name}__{s}", "seed": 9000 + 100 * (look == "B") + 10 * i + s,
                            "w": 512, "h": 512, "prompt": LOOK[look](a if look == "A" else b)})
    os.makedirs(ICONS, exist_ok=True)
    json.dump(out, open(os.path.join(ICONS, "jobs.json"), "w"), indent=1)
    print(len(out), "jobs ->", os.path.join(ICONS, "jobs.json"))


PICK = {n: ("A", 1) for n in ICON}  # SB-T17-Q45: set A1


def clean(look, name, seed):
    """The icon cut out, and transparent where it is not drawn (SB-T17-Q45): the flood fill of tk.cut stops at the ink,
    so background trapped inside a shape (the restart ring, the gear's hole) stayed; every pixel near the painted
    background's colour (the median of the four corners) is cleared, with a soft ramp so the ink's edge stays smooth.
    The icon's white fill (about 254,254,252) is 40 or more away from the warm cream (about 251,239,211) and its grey
    washi shading further, so neither is touched."""
    import numpy as np
    from PIL import Image
    path = os.path.join(ICONS, f"{look}_{name}__{seed}.png")
    raw = Image.open(path).convert("RGB")
    W, H = raw.size
    bg = np.median(np.array([raw.getpixel(p) for p in ((2, 2), (W - 3, 2), (2, H - 3), (W - 3, H - 3))]), 0)
    im = tk.cut(path)
    a = np.asarray(im).astype(float)
    dist = np.sqrt(((a[..., :3] - bg) ** 2).sum(-1))
    keep = np.clip((dist - 14) / (30 - 14), 0, 1)
    # the painted rim outside the white sticker edge (a warm beige, like a shadow, though the prompt says none):
    # bright and warm, where the white fill is neutral and the ink dark
    r, b = a[..., 0], a[..., 2]
    keep = keep * np.clip(1 - ((r - b) - 14) / (24 - 14), 0, 1) ** (r > 160)
    a[..., 3] = a[..., 3] * keep
    out = Image.fromarray(a.astype("uint8"), "RGBA")
    return out.crop(out.getchannel("A").point(lambda v: 255 if v > 24 else 0).getbbox())


def weight_centre(im):
    """The icon's centre of mass by opacity (its optical centre: a play triangle's sits left of its box's centre)."""
    import numpy as np
    al = np.asarray(im.getchannel("A")).astype(float)
    ys, xs = np.indices(al.shape)
    t = al.sum()
    return (xs * al).sum() / t, (ys * al).sum() / t


def icon_img(look, name, seed, px):
    """The clean icon fitted in a px square (at the canvas scale), and its weight centre in that image."""
    from PIL import Image
    im = clean(look, name, seed)
    k = px / max(im.size)
    im = im.resize((max(1, round(im.width * k)), max(1, round(im.height * k))), Image.LANCZOS)
    return im, weight_centre(im)


# Where each icon sits in the game (role colour of its button, button size in design px)
ON = {"pause": ("main", 54), "home": ("main", 60), "shop": ("main", 74), "collection": ("main", 74),
      "settings": ("main", 74), "close": ("danger", 46), "restart": ("main", 52), "play": ("go", 72), "ad": ("ad", 52)}
ROLE = {"main": tp.MAIN_LIGHT, "danger": tp.CLOSE, "go": tp.GO, "ad": 0xD98A1F}


def cell(look, name, seed):
    """The icon on its round button at game size, and on a 2x zoom beside it; a white tile."""
    from PIL import Image
    S = tp.S
    role, d = ON[name]
    tile = Image.new("RGBA", (190 * S, 96 * S), (246, 240, 228, 255))
    b = tp.round_img("R2", d, ROLE[role])
    tile.alpha_composite(b, ((48 - d // 2) * S, (46 - d // 2) * S))
    ic, (cx, cy) = icon_img(look, name, seed, round(d * 0.6 * S))
    tile.alpha_composite(ic, (round(48 * S - cx), round(46 * S - cy)))
    big, _ = icon_img(look, name, seed, 80 * S)
    chk = Image.new("RGBA", big.size, (0, 0, 0, 0))
    for yy in range(0, big.height, 8 * S):  # a checker behind the zoom: transparency shows as squares
        for xx in range(0, big.width, 8 * S):
            if (xx // (8 * S) + yy // (8 * S)) % 2:
                chk.paste((205, 200, 190, 255), (xx, yy, xx + 8 * S, yy + 8 * S))
    chk.alpha_composite(big)
    tile.alpha_composite(chk, (140 * S - big.width // 2, 46 * S - big.height // 2))
    return tile.resize((190, 96), Image.LANCZOS)


def sheet():
    from PIL import Image, ImageDraw
    import t17_sheet as ts
    pad = 16
    names = list(ICON)
    cols = [("A", 1), ("A", 2), ("B", 1), ("B", 2)]
    cw, ch = 190, 96
    W = 110 + len(cols) * (cw + pad) + pad
    H = 60 + 30 + len(names) * (ch + 6) + 30 + 230 + pad
    sh = Image.new("RGB", (W, H), (246, 240, 228))
    d = ImageDraw.Draw(sh)
    d.text((pad, 14), "SB-T17 chat 7: the button icons painted (on their R2 button at game size; at 80 px beside it)",
           font=ts.font(22), fill=ts.INK)
    for j, (look, s) in enumerate(cols):
        d.text((110 + j * (cw + pad), 60), f"{look}{s}  " + ("white symbol" if look == "A" else "full colour"),
               font=ts.font(17), fill=ts.INK)
    for i, n in enumerate(names):
        y = 90 + i * (ch + 6)
        d.text((pad, y + ch // 2), n, font=ts.font(17), fill=ts.INK, anchor="lm")
        for j, (look, s) in enumerate(cols):
            sh.paste(cell(look, n, s).convert("RGB"), (110 + j * (cw + pad), y))
    y = 90 + len(names) * (ch + 6) + 10
    d.text((pad, y), "The top bar T2 (Q41), its elements recentred (Q41): before, after", font=ts.font(17), fill=ts.INK)
    os.environ.update({"SB_DECOR": "C", "SB_BUBBLES": "none", "SB_COMPOSED": "kit_board.png"})
    import t17_world as tw
    board = tw.compose("steel", os.path.join(tw.WORK, "steel_ell"))
    atlas = ts.Atlas()
    for k, shift in enumerate((0, SHIFT)):
        cv = board.resize((540 * tp.S, 960 * tp.S), Image.LANCZOS).convert("RGBA")
        tp.hud(cv, "T2", "R2", atlas, shift=shift)
        top = cv.crop((0, 0, 540 * tp.S, 90 * tp.S)).resize((540, 90), Image.LANCZOS)
        sh.paste(top.convert("RGB"), (pad, y + 28 + k * 100))
    out = os.path.join(ROOT, "docs", "design", "sb-t17-icons.png")
    sh.save(out, optimize=True)
    print(out, sh.size)


MASTERS = tk.MASTERS


def masters():
    """art/sprites/t17/icon_<name>.png (SB-T17-Q45): each A1 icon cleaned, on a square canvas whose centre is its weight
    centre, so the game only centres the image on the button; and kit_round.png (SB-T17-Q42, R2, seed 4); graphs
    beside them. Prints each icon's shift from its box centre and the background-coloured pixels left."""
    import shutil
    import numpy as np
    from PIL import Image
    for n, (look, seed) in PICK.items():
        im = clean(look, n, seed)
        cx, cy = weight_centre(im)
        half = int(np.ceil(max(cx, im.width - cx, cy, im.height - cy))) + 2
        sq = Image.new("RGBA", (2 * half, 2 * half), (0, 0, 0, 0))
        sq.alpha_composite(im, (round(half - cx), round(half - cy)))
        sq.save(os.path.join(MASTERS, f"icon_{n}.png"))
        shutil.copy(os.path.join(ICONS, f"{look}_{n}__{seed}.workflow.json"),
                    os.path.join(MASTERS, f"icon_{n}.workflow.json"))
        a = np.asarray(sq).astype(float)
        warm = (a[..., 3] > 128) & (a[..., 0] - a[..., 2] > 25) & (a[..., 0] > 200)
        print(f"icon_{n}: {sq.size}, weight centre off the box centre by "
              f"{cx - im.width / 2:+.1f}, {cy - im.height / 2:+.1f} px; cream pixels left {int(warm.sum())}")
    src = os.path.join(ROOT, "art", "work", "t17", "kit_round", "K3_round__4")
    tk.cut(src + ".png").save(os.path.join(MASTERS, "kit_round.png"))
    shutil.copy(src + ".workflow.json", os.path.join(MASTERS, "kit_round.workflow.json"))
    print("kit_round.png")


def final():
    """docs/design/sb-t17-icons-final.png: the A1 icons from their masters, centred on their buttons at game size, on
    every role colour they appear on, and at 80 px over a checker (transparency shows as squares)."""
    from PIL import Image, ImageDraw
    import t17_sheet as ts
    S = tp.S
    names = list(ICON)
    roles = [("main", tp.MAIN_LIGHT), ("go", tp.GO), ("ad", 0xD98A1F), ("danger", tp.CLOSE)]
    pad, cw, ch = 16, 96, 96
    W = 110 + len(roles) * cw + 120 + pad
    H = 60 + 30 + len(names) * ch + pad
    sh = Image.new("RGB", (W, H), (246, 240, 228))
    d = ImageDraw.Draw(sh)
    d.text((pad, 14), "SB-T17: icons A1 (Q45), centred, transparent", font=ts.font(20), fill=ts.INK)
    for j, (r, _) in enumerate(roles):
        d.text((110 + j * cw + cw // 2, 70), r, font=ts.font(15), fill=ts.INK, anchor="mm")
    d.text((110 + len(roles) * cw + 60, 70), "80 px", font=ts.font(15), fill=ts.INK, anchor="mm")
    for i, n in enumerate(names):
        y = 90 + i * ch
        d.text((pad, y + ch // 2), n, font=ts.font(17), fill=ts.INK, anchor="lm")
        ic0 = Image.open(os.path.join(MASTERS, f"icon_{n}.png")).convert("RGBA")
        dsz = ON[n][1]
        for j, (r, col) in enumerate(roles):
            tile = Image.new("RGBA", (cw * S, ch * S), (246, 240, 228, 255))
            tile.alpha_composite(tp.round_img("R2", dsz, col), ((cw // 2 - dsz // 2) * S, (ch // 2 - dsz // 2) * S))
            px = round(dsz * 0.6 * S * ic0.width / max(ic0.getchannel("A").getbbox()[2:]))  # the drawn part at 0.6 d
            ic = ic0.resize((px, px), Image.LANCZOS)
            tile.alpha_composite(ic, (cw // 2 * S - px // 2, ch // 2 * S - px // 2))
            sh.paste(tile.resize((cw, ch), Image.LANCZOS).convert("RGB"), (110 + j * cw, y))
        big = ic0.resize((80, 80), Image.LANCZOS)
        chk = Image.new("RGBA", (80, 80), (246, 240, 228, 255))
        for yy in range(0, 80, 8):
            for xx in range(0, 80, 8):
                if (xx // 8 + yy // 8) % 2:
                    chk.paste((190, 185, 175, 255), (xx, yy, xx + 8, yy + 8))
        chk.alpha_composite(big)
        sh.paste(chk.convert("RGB"), (110 + len(roles) * cw + 20, y + 8))
    out = os.path.join(ROOT, "docs", "design", "sb-t17-icons-final.png")
    sh.save(out, optimize=True)
    print(out, sh.size)


# The bar's group runs from the pause button's left edge (40 - 27 = 13) to the end of "335"; recentring (Q41) moves it
# so both margins are equal on the 540 bar.
def _shift():
    from PIL import Image, ImageDraw
    d = ImageDraw.Draw(Image.new("RGB", (10, 10)))
    l, t, r, b = d.textbbox((0, 0), "335", font=tk.font(26), anchor="mm")
    left, right = 13, 455 + r
    return round((540 - right - left) / 2), (left, right)


if __name__ == "__main__":
    SHIFT, SPAN = _shift()
    if sys.argv[1:] == ["jobs"]:
        jobs()
    elif sys.argv[1:] == ["masters"]:
        masters()
    elif sys.argv[1:] == ["final"]:
        final()
    elif sys.argv[1:] == ["sheet"]:
        print("bar group", SPAN, "shift", SHIFT)
        sheet()
