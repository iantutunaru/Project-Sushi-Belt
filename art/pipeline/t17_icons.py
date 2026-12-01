"""SB-T17 chat 7 (SB-T17-Q44): the 9 button icons painted, in two looks, and their option sheet at game size.

  A  simple white symbols with the thick ink outline and faint washi shading (one version on every button colour)
  B  small full-colour pictures

  python art/pipeline/t17_icons.py jobs     -> art/work/t17/icons/jobs.json (then tools/comfy_gen.py, see the handoff)
  python art/pipeline/t17_icons.py sheet    -> docs/design/sb-t17-icons.png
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


def icon_img(look, name, seed, px):
    """The cut icon fitted in a px square (at the canvas scale)."""
    from PIL import Image
    im = tk.cut(os.path.join(ICONS, f"{look}_{name}__{seed}.png"))
    k = px / max(im.size)
    return im.resize((max(1, round(im.width * k)), max(1, round(im.height * k))), Image.LANCZOS)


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
    ic = icon_img(look, name, seed, round(d * 0.6 * S))
    tile.alpha_composite(ic, (48 * S - ic.width // 2, 46 * S - ic.height // 2))
    big = icon_img(look, name, seed, 80 * S)
    tile.alpha_composite(big, (140 * S - big.width // 2, 46 * S - big.height // 2))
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
    elif sys.argv[1:] == ["sheet"]:
        print("bar group", SPAN, "shift", SHIFT)
        sheet()
