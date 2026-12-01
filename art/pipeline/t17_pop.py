"""SB-T17 chat 7: how much the kit's buttons pop. Four treatments of the painted K3 buttons (art/sprites/t17/kit_button_*),
shown at game size on the pause menu and the win panel over the dimmed board, with a greyscale copy (what lightness
alone says: the hierarchy a quick look and a colour-blind player get).

  P0  as picked (SB-T17-Q36): go is the painted sage, the other roles recoloured to BUTTON_FILL.
  P1  go recoloured to BUTTON_FILL.go like the other roles; nothing else.
  P2  P1 plus depth: a darker lip under each button and a soft cast shadow on the panel (the button stands up).
  P3  P2 plus rank: go taller and the main buttons a lighter indigo, smaller, so the way on leads.

Run: python art/pipeline/t17_pop.py  ->  docs/design/sb-t17-buttons-pop.png
"""
import os
import sys

HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, HERE)
import t17_kit as tk  # noqa: E402

ROOT = tk.ROOT
MASTERS = tk.MASTERS
S = 2  # canvas px per design px
GO = 0x2F8F4E  # src/ui/kit.ts BUTTON_FILL.go (COLOURS.tick)
MAIN_LIGHT = 0x4F67A8


def m(name):
    from PIL import Image
    return Image.open(os.path.join(MASTERS, name + ".png")).convert("RGBA")


def button_img(opt, role, w, h):
    """One button at w x h design px, drawn at S, with its lip and shadow for P2 and P3; returns (image, dy) where the
    image's top-left sits dy design px above the button's top (room for nothing above; lip and shadow below)."""
    from PIL import Image, ImageFilter, ImageEnhance
    src = m(f"kit_button_{role}")
    if role == "go" and opt != "P0":
        src = tk.recolour(src, GO)
    if role == "main" and opt == "P3":
        src = tk.recolour(src, MAIN_LIGHT)
    face = tk.nine(src, w * S, h * S, src.height * 0.42, 26 * S)
    if opt in ("P0", "P1"):
        return face
    lip = 5 * S
    out = Image.new("RGBA", (face.width, face.height + lip + 6 * S), (0, 0, 0, 0))
    a = face.getchannel("A")
    shadow = Image.new("RGBA", face.size, (27, 29, 42, 0))
    shadow.putalpha(a.point(lambda v: v * 0.45))
    shadow = shadow.filter(ImageFilter.GaussianBlur(2.5 * S))
    out.alpha_composite(shadow, (0, lip + 3 * S))
    side = ImageEnhance.Brightness(face).enhance(0.55)
    out.alpha_composite(side, (0, lip))
    out.alpha_composite(face, (0, 0))
    return out


# per option: the pause menu's and the win panel's buttons (role, label, w, h)
MENU = {
    "P0": [("go", "Resume", 230, 60), ("main", "Restart", 230, 60), ("main", "Home", 230, 60)],
    "P3": [("go", "Resume", 250, 72), ("main", "Restart", 210, 52), ("main", "Home", 210, 52)],
}
WIN = {
    "P0": [("go", "Next", 230, 60), ("ad", "x2", 150, 52)],
    "P3": [("go", "Next", 250, 72), ("ad", "x2", 150, 52)],
}


def panel_screen(board, opt, rows, title=None, stars=False):
    """The dimmed board with one panel and its buttons, cropped round the panel; at game size."""
    from PIL import Image, ImageDraw
    cv = board.resize((540 * S, 960 * S), Image.LANCZOS).convert("RGBA")
    cv.alpha_composite(Image.new("RGBA", cv.size, (16, 18, 28, 120)))
    pan = m("kit_panel")
    top = 330
    hgt = 40 + sum(h + 16 for *_, h in rows) + (70 if title else 0) + 20
    cv.alpha_composite(tk.nine(pan, 350 * S, hgt * S, pan.width * 0.2, 46 * S), (95 * S, top * S))
    d = ImageDraw.Draw(cv)
    y = top + 34
    if title:
        tk.label(d, 270, y + 22, title, 44, S)
        y += 70
    for role, text, w, h in rows:
        img = button_img(opt, role, w, h)
        cv.alpha_composite(img, ((270 - w // 2) * S, y * S))
        tk.label(d, 270, y + h / 2 + 1, text, 34 if h >= 66 else 30, S)
        y += h + 16
    crop = (70 * S, (top - 20) * S, 470 * S, (top + hgt + 20) * S)
    return cv.crop(crop).resize((400, (crop[3] - crop[1]) // S), Image.LANCZOS)


def sheet():
    from PIL import Image, ImageDraw, ImageOps
    import t17_sheet as ts
    import t17_world as tw
    os.environ.update({"SB_DECOR": "C", "SB_BUBBLES": "none", "SB_COMPOSED": "kit_board.png"})
    board = tw.compose("steel", os.path.join(tw.WORK, "steel_ell"))
    opts = [("P0", "P0  as picked (go painted sage)"), ("P1", "P1  go in the game's green"),
            ("P2", "P2  P1 + lip and shadow"), ("P3", "P3  P2 + go bigger, main lighter")]
    cols = []
    for key, name in opts:
        menu = panel_screen(board, key, MENU.get(key, MENU["P0"]))
        win = panel_screen(board, key, WIN.get(key, WIN["P0"]), title="+30")
        cols.append((name, menu, win))
    pad, head, gap = 20, 44, 14
    cw = 400
    h_menu = max(c[1].height for c in cols)
    h_win = max(c[2].height for c in cols)
    grey_h = 160
    H = 50 + head + h_menu + gap + h_win + gap + 26 + grey_h + pad + 60
    W = pad + len(cols) * (cw + pad)
    sh = Image.new("RGB", (W, H), (246, 240, 228))
    d = ImageDraw.Draw(sh)
    d.text((pad, 14), "SB-T17 chat 7: button pop, game size (pause menu, win panel; greyscale = lightness only)",
           font=ts.font(22), fill=ts.INK)
    for i, (name, menu, win) in enumerate(cols):
        x = pad + i * (cw + pad)
        d.text((x, 56), name, font=ts.font(18), fill=ts.INK)
        y = 50 + head
        sh.paste(menu.convert("RGB"), (x, y))
        y += h_menu + gap
        sh.paste(win.convert("RGB"), (x, y))
        y += h_win + gap
        d.text((x, y), "greyscale, pause menu", font=ts.font(15), fill=ts.INK)
        g = ImageOps.grayscale(menu.convert("RGB"))
        g = g.resize((round(g.width * grey_h / g.height), grey_h), Image.LANCZOS)
        sh.paste(g.convert("RGB"), (x, y + 24))
    d.text((pad, H - 50), "P1 to P3 keep the painted washi face and ink outline; only colour, a lip, a shadow and sizes change.",
           font=ts.font(16), fill=ts.INK)
    out = os.path.join(ROOT, "docs", "design", "sb-t17-buttons-pop.png")
    sh.save(out, optimize=True)
    print(out, sh.size)


if __name__ == "__main__":
    sheet()
