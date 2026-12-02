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


#  ---- Sheet 2 (after SB-T17-Q38 to Q40): the round buttons and the top bar with its real marks ----
ROUND = os.path.join(ROOT, "art", "work", "t17", "kit_round")
INK = (27, 29, 42)
CLOSE = 0xD8342C  # BUTTON_FILL.danger
OLD_BAR = (43, 58, 103)  # COLOURS.beltFrame, the old flat bar
PAINTED_BAR = (65, 99, 141)  # measured, the painted cloth's middle


def depth(face):
    """SB-T17-Q38's lip and soft cast shadow under a piece drawn at S."""
    from PIL import Image, ImageFilter, ImageEnhance
    lip = 5 * S
    out = Image.new("RGBA", (face.width, face.height + lip + 6 * S), (0, 0, 0, 0))
    shadow = Image.new("RGBA", face.size, INK + (0,))
    shadow.putalpha(face.getchannel("A").point(lambda v: v * 0.45))
    out.alpha_composite(shadow.filter(ImageFilter.GaussianBlur(2.5 * S)), (0, lip + 3 * S))
    out.alpha_composite(ImageEnhance.Brightness(face).enhance(0.55), (0, lip))
    out.alpha_composite(face, (0, 0))
    return out


def round_src(kind):
    """R1 painted circle with a gloss (seed 1), R2 painted circle with the top band (seed 4), R3 the rectangular
    button nine-sliced to a square."""
    if kind == "R3":
        return m("kit_button_main")
    return tk.cut(os.path.join(ROUND, f"K3_round__{1 if kind == 'R1' else 4}.png"))


def round_img(kind, d, colour):
    """A round button d design px across at S, in `colour`, with lip and shadow."""
    from PIL import Image
    src = tk.recolour(round_src(kind), colour)
    if kind == "R3":
        face = tk.nine(src, d * S, d * S, src.height * 0.42, 0.42 * d * S)
    else:
        face = src.resize((d * S, d * S), Image.LANCZOS)
    return depth(face)


def icon(d, kind, cx, cy, r):
    """White icons with an ink edge, as src/ui/kit.ts drawIcon draws them (simplified for the mock), at S."""
    import math
    w = max(2, round(r * 0.16))
    st = dict(fill="white", outline=INK, width=w)
    if kind == "pause":
        for sx in (-0.42, 0.14):
            d.rounded_rectangle((cx + sx * r, cy - 0.6 * r, cx + (sx + 0.3) * r, cy + 0.6 * r), r * 0.08, **st)
    elif kind == "home":
        d.polygon([(cx - 0.75 * r, cy - 0.05 * r), (cx, cy - 0.75 * r), (cx + 0.75 * r, cy - 0.05 * r),
                   (cx + 0.52 * r, cy - 0.05 * r), (cx + 0.52 * r, cy + 0.65 * r), (cx - 0.52 * r, cy + 0.65 * r),
                   (cx - 0.52 * r, cy - 0.05 * r)], **st)
    elif kind == "close":
        for a in (45, -45):
            pts = []
            for px, py in ((-0.7, -0.17), (0.7, -0.17), (0.7, 0.17), (-0.7, 0.17)):
                t = math.radians(a)
                pts.append((cx + r * (px * math.cos(t) - py * math.sin(t)), cy + r * (px * math.sin(t) + py * math.cos(t))))
            d.polygon(pts, **st)
    elif kind == "settings":
        pts = []
        for i in range(16):
            a = i * math.pi / 8
            rr = r * (0.75 if (i // 1) % 2 == 0 else 0.55)
            pts.append((cx + rr * math.cos(a), cy + rr * math.sin(a)))
        d.polygon(pts, **st)
        d.ellipse((cx - 0.22 * r, cy - 0.22 * r, cx + 0.22 * r, cy + 0.22 * r), fill=INK)
    elif kind == "collection":
        d.ellipse((cx - 0.7 * r, cy - 0.7 * r, cx + 0.7 * r, cy + 0.7 * r), **st)
        d.ellipse((cx - 0.38 * r, cy - 0.38 * r, cx + 0.38 * r, cy + 0.38 * r), fill=(230, 80, 70), outline=INK, width=w)
    elif kind == "shop":
        d.rounded_rectangle((cx - 0.7 * r, cy - 0.4 * r, cx + 0.7 * r, cy + 0.6 * r), r * 0.15, **st)
        d.arc((cx - 0.35 * r, cy - 0.8 * r, cx + 0.35 * r, cy - 0.1 * r), 180, 360, fill=INK, width=w * 2)


def bar_img(kind):
    """The painted cloth bar at 540 x 80 design px. T1 as painted; T2 the cloth darkened to the old bar's indigo, its
    texture kept (each channel scaled by old over painted); T3 as painted with a dark plate under the stars and meter."""
    from PIL import Image
    import numpy as np
    bar = m("kit_bar")
    mb = bar.height * 0.42
    img = tk.nine(bar, 540 * S, 80 * S, (bar.height * 0.4, mb, bar.height * 0.4, mb), (14 * S, 30 * S, 14 * S, 30 * S))
    if kind == "T2":
        a = np.asarray(img).astype(float)
        k = np.array(OLD_BAR) / np.array(PAINTED_BAR)
        blue = (a[..., 2] > a[..., 0] + 25)  # the cloth, not its white hem or the ink
        a[..., :3][blue] = np.clip(a[..., :3][blue] * k, 0, 255)
        img = Image.fromarray(a.astype("uint8"), "RGBA")
    return img


def hud(cv, bar_kind, round_kind, atlas, shift=0):
    """The top bar with its marks at HUD's places (src/view/layout.ts): pause, level, 3 stars (one lost), the meter
    (12 spots, 8 filled), the coin and 335."""
    from PIL import ImageDraw
    import t17_sheet as ts
    cv.alpha_composite(bar_img(bar_kind), (0, 0))
    d = ImageDraw.Draw(cv)
    y = 40
    if bar_kind == "T3":
        d.rounded_rectangle(((132 + shift) * S, (y - 19) * S, (388 + shift) * S, (y + 19) * S), 12 * S, fill=(22, 32, 61), outline=INK,
                            width=2 * S)
    pr = round_img(round_kind, 54, MAIN_LIGHT)
    cv.alpha_composite(pr, ((40 + shift - 27) * S, (y - 27) * S))
    icon(ImageDraw.Draw(cv), "pause", (40 + shift) * S, y * S, 17 * S)
    d = ImageDraw.Draw(cv)
    tk.label(d, 96 + shift, y, "2", 30, S)
    for i, x in enumerate((148, 180, 212)):
        fill = (246, 193, 59) if i < 2 else (138, 143, 156)
        star(d, x + shift, y, 14, fill)
    seg = 140 / 12
    d.rectangle(((240 + shift - 2) * S, (y - 9 - 2) * S, (380 + shift + 2) * S, (y + 9 + 2) * S), outline=INK, width=3 * S)
    for i in range(12):
        col = (239, 227, 204) if i < 8 else (22, 32, 61)
        d.rectangle(((240 + shift + i * seg) * S, (y - 9) * S, (240 + shift + (i + 1) * seg - 2) * S, (y + 9) * S), fill=col)
    ts.S, keep = S, ts.S
    atlas.place(cv, "coin", 410 + shift, y, 26 / atlas.size("coin")[1])  # HUD.coins.r 13
    ts.S = keep
    tk.label(ImageDraw.Draw(cv), 455 + shift, y, "335", 26, S)


def star(d, x, y, r, fill):
    import math
    def pts(cx, cy, rr):
        return [(cx + (rr if i % 2 == 0 else rr * 0.48) * math.cos(-math.pi / 2 + i * math.pi / 5),
                 cy + (rr if i % 2 == 0 else rr * 0.48) * math.sin(-math.pi / 2 + i * math.pi / 5)) for i in range(10)]
    d.polygon(pts((x + 2) * S, (y + 2) * S, r * S), fill=(27, 29, 42, 90))
    d.polygon(pts(x * S, y * S, r * S), fill=INK)
    d.polygon(pts(x * S, (y + 0.25) * S, (r - 2) * S), fill=fill)


def home_row(board, round_kind, back="panel", close=True):
    """The home screen's go button (Q38 size) over the three round buttons with captions, and a panel corner with the
    red close button; cropped, at game size. back: what separates the menu from the busy station behind it (the
    user, chat 7): "none", "panel" (the washi panel behind the menu) or "dim" (the board dimmed, as behind a panel)."""
    from PIL import Image, ImageDraw
    cv = board.resize((540 * S, 960 * S), Image.LANCZOS).convert("RGBA")
    if back == "dim":
        cv.alpha_composite(Image.new("RGBA", cv.size, (16, 18, 28, 120)))
    if back == "panel":
        pan = m("kit_panel")
        cv.alpha_composite(tk.nine(pan, 360 * S, 300 * S, pan.width * 0.2, 46 * S), (90 * S, 525 * S))
    # HOME in src/view/layout.ts: the play button 300 x 100 at y 600, round buttons d 74 at y 735, x 178, 270, 362,
    # captions in ink at y 790
    g = depth(tk.nine(tk.recolour(m("kit_button_go"), GO), 300 * S, 100 * S, m("kit_button_go").height * 0.42, 30 * S))
    cv.alpha_composite(g, ((270 - 150) * S, 550 * S))
    d = ImageDraw.Draw(cv)
    tk.label(d, 270, 601, "Level 2", 44, S)
    for x, kind, cap in ((178, "shop", "Shop"), (270, "collection", "Collection"), (362, "settings", "Settings")):
        cv.alpha_composite(round_img(round_kind, 74, MAIN_LIGHT), ((x - 37) * S, (735 - 37) * S))
        icon(ImageDraw.Draw(cv), kind, x * S, 735 * S, 22 * S)
        if back == "dim":
            tk.label(ImageDraw.Draw(cv), x, 790, cap, 19, S)
        else:
            ImageDraw.Draw(cv).text((x * S, 790 * S), cap, font=tk.font(19 * S), fill=INK, anchor="mm")
    if not close:
        crop = (70 * S, 505 * S, 470 * S, 850 * S)
        return cv.crop(crop).resize(((crop[2] - crop[0]) // S, (crop[3] - crop[1]) // S), Image.LANCZOS)
    # a panel's top-right corner with the close button
    pan = m("kit_panel")
    cv.alpha_composite(tk.nine(pan, 230 * S, 100 * S, pan.width * 0.2, 46 * S), (280 * S, 855 * S))
    cv.alpha_composite(round_img(round_kind, 46, CLOSE), ((500 - 23) * S, (855 - 12) * S))
    icon(ImageDraw.Draw(cv), "close", 500 * S, (855 + 11) * S, 15 * S)
    crop = (70 * S, 505 * S, 540 * S, 960 * S)
    return cv.crop(crop).resize(((crop[2] - crop[0]) // S, (crop[3] - crop[1]) // S), Image.LANCZOS)


def sheet2():
    from PIL import Image, ImageDraw
    import t17_sheet as ts
    import t17_world as tw
    os.environ.update({"SB_DECOR": "C", "SB_BUBBLES": "none", "SB_COMPOSED": "kit_board.png"})
    board = tw.compose("steel", os.path.join(tw.WORK, "steel_ell"))
    atlas = ts.Atlas()
    pad = 20
    W = pad + 3 * (540 + pad)
    bars = [("T1", "T1  the cloth as painted"), ("T2", "T2  the cloth darkened to the old bar's indigo"),
            ("T3", "T3  as painted, a dark plate under stars and meter")]
    rounds = [("R1", "R1  painted circle, gloss"), ("R2", "R2  painted circle, top band (as the long buttons)"),
              ("R3", "R3  rounded square cut from the long button")]
    H = 50 + 3 * (30 + 160) + 30 + 30 + 455 + 20 + 30 + 345 + pad
    sh = Image.new("RGB", (W, H), (246, 240, 228))
    d = ImageDraw.Draw(sh)
    d.text((pad, 14), "SB-T17 chat 7: the top bar with its real marks, and the round buttons (game size, Q38's pop)",
           font=ts.font(22), fill=ts.INK)
    y = 50
    for kind, name in bars:
        row = Image.new("RGB", (W, 190), (246, 240, 228))
        dd = ImageDraw.Draw(row)
        dd.text((pad, 4), name, font=ts.font(18), fill=ts.INK)
        for j, rk in enumerate(("R1", "R2", "R3")):
            cv = board.resize((540 * S, 960 * S), Image.LANCZOS).convert("RGBA")
            hud(cv, kind, rk, atlas)
            top = cv.crop((0, 0, 540 * S, 160 * S)).resize((540, 160), Image.LANCZOS)
            row.paste(top.convert("RGB"), (pad + j * (540 + pad), 30))
        sh.paste(row, (0, y))
        y += 190
    d.text((pad, y + 4), "Columns: the pause button in R1, R2, R3. Below: the home menu on the panel and a panel's close "
           "button in each round style; last row: what goes behind the home menu.", font=ts.font(16), fill=ts.INK)
    y += 30
    for j, (rk, name) in enumerate(rounds):
        x = pad + j * (540 + pad)
        d.text((x, y + 4), name, font=ts.font(18), fill=ts.INK)
        sh.paste(home_row(board, rk).convert("RGB"), (x + 35, y + 30))
    y += 30 + 455 + 20
    for j, (bk, name) in enumerate((("none", "H0  home menu, nothing behind it"),
                                    ("panel", "H1  home menu on the washi panel"),
                                    ("dim", "H2  home menu, the board dimmed"))):
        x = pad + j * (540 + pad)
        d.text((x, y + 4), name + " (R2)", font=ts.font(18), fill=ts.INK)
        sh.paste(home_row(board, "R2", bk, close=False).convert("RGB"), (x + 70, y + 30))
    out = os.path.join(ROOT, "docs", "design", "sb-t17-bar-round.png")
    sh.save(out, optimize=True)
    print(out, sh.size)


if __name__ == "__main__":
    sheet2() if sys.argv[1:] == ["round"] else sheet()
