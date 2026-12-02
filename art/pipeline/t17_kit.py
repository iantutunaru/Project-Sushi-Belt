"""SB-T17 chat 6: the UI kit as painted pieces cut as stretchable frames (SB-T15-Q15, Done when 4).

  python art/pipeline/t17_kit.py jobs                 # art/work/t17/kit/jobs.json (three looks, every piece, 2 seeds)
  python tools/comfy_gen.py art/work/t17/kit/jobs.json --out art/work/t17/kit --cutout \
         --lora "sbt03\\sb_woodblock_v1_000001000.safetensors"
  python art/pipeline/t17_kit.py sheet [--seed 1]     # docs/design/sb-t17-kit.png

Looks (from the reference photos `kit_lacquer--*`, `lacquer_lid--*`; the sprites' sticker manner):
  K1 lacquer  black lacquer frames with a red inner rim, buttons as lacquered tablets
  K2 hinoki   light wood frames, buttons as painted wooden plaques
  K3 washi    cream paper cards with a thick ink outline, flat buttons (closest to today's code-drawn kit)
Pieces: panel (frame with an empty paper centre), button (go green, main indigo), top bar (a band across the screen),
bubble (white paper, tail at the bottom centre). Each is trimmed to its cut-out and drawn at any size by `nine()`: the
corners kept, the edges stretched one way, the middle both ways (the bubble five-slices across so its tail is kept).
"""
import json, os, sys

ROOT = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
KIT = os.path.join(ROOT, "art", "work", "t17", "kit")
TRIGGER = "sbwb sticker"
NO_TEXT = " No letters, no numbers, no symbols, no writing anywhere."
TAIL = (" Front view, centred, alone on a plain flat warm cream background. Thick dark brown ink outline, flat colours "
        "with two-tone shading, soft bokashi gradient, washi paper texture, white die-cut sticker border. No shadow.")
LOOKS = {
    "K1": {
        "panel": "an empty rectangular black lacquer tray frame with rounded corners and a thin red inner rim around a "
                 "large plain cream paper centre",
        "go": "a wide rounded rectangular button like a deep green lacquered wooden tablet with a thin gold edge and a "
              "soft highlight along its top",
        "main": "a wide rounded rectangular button like a deep indigo lacquered wooden tablet with a thin gold edge and "
                "a soft highlight along its top",
        "bar": "a long straight horizontal black lacquer beam with a thin red line along its lower edge, seen from the "
               "front, spanning the whole width",
    },
    "K2": {
        "panel": "an empty rectangular light hinoki wood frame with rounded corners and visible grain around a large "
                 "plain cream paper centre",
        "go": "a wide rounded rectangular button like a wooden plaque painted green, with light wood showing at its "
              "worn edges and a soft highlight along its top",
        "main": "a wide rounded rectangular button like a wooden plaque painted deep indigo, with light wood showing at "
                "its worn edges and a soft highlight along its top",
        "bar": "a long straight horizontal band of indigo noren cloth with a white stitched hem along its lower edge, "
               "seen from the front, spanning the whole width",
    },
    "K3": {
        "panel": "an empty rectangular cream washi paper card with rounded corners and a thick dark brown ink outline, "
                 "a faint darker inner border, the large centre plain",
        "go": "a wide flat rounded rectangular green button with a thick dark brown ink outline and a lighter green "
              "band along its top",
        "main": "a wide flat rounded rectangular deep indigo button with a thick dark brown ink outline and a lighter "
                "indigo band along its top",
        "bar": "a long straight horizontal dark wooden beam with a carved groove along it, seen from the front, "
               "spanning the whole width",
    },
}
BUBBLE = {
    "B1": "an empty white paper speech bubble, a wide rounded rectangle with a small pointed tail at the middle of its "
          "bottom edge, plain inside",
    "B2": "an empty cream washi paper speech bubble, a wide rounded rectangle with a small pointed tail at the middle "
          "of its bottom edge, a faint inner border, plain inside",
}
SIZES = {"panel": (768, 768), "go": (1024, 384), "main": (1024, 384), "bar": (1024, 192), "bubble": (768, 512)}


def jobs():
    out = []
    for look, parts in LOOKS.items():
        for piece, what in parts.items():
            for s in (1, 2):
                w, h = SIZES[piece]
                out.append({"name": f"{look}_{piece}__{s}", "seed": 8000 + 10 * len(out) + s, "w": w, "h": h,
                            "prompt": f"{TRIGGER}, {what}, as a game interface piece.{NO_TEXT}{TAIL}"})
    for b, what in BUBBLE.items():
        for s in (1, 2):
            w, h = SIZES["bubble"]
            out.append({"name": f"{b}_bubble__{s}", "seed": 8500 + 10 * len(out) + s, "w": w, "h": h,
                        "prompt": f"{TRIGGER}, {what}, as a game interface piece.{NO_TEXT}{TAIL}"})
    os.makedirs(KIT, exist_ok=True)
    json.dump(out, open(os.path.join(KIT, "jobs.json"), "w"), indent=1)
    print(len(out), "jobs ->", os.path.join(KIT, "jobs.json"))


PICKS = {  # the best seed per look and piece, by eye on the candidates' grid (chat 6)
    "K1": {"panel": 2, "go": 2, "main": 1, "bar": 1},
    "K2": {"panel": 1, "go": 1, "main": 1, "bar": 1},
    "K3": {"panel": 1, "go": 2, "main": 2, "bar": 1},
    "B1": {"bubble": 1}, "B2": {"bubble": 1},
}
NAMES = {"K1": "K1  lacquer", "K2": "K2  hinoki and cloth", "K3": "K3  washi paper"}


def cut(path):
    """The piece without its cream background: flood-filled from the image's edges (the white sticker border keeps the
    fill out of light interiors, which BiRefNet's cut-out ate), trimmed."""
    import numpy as np
    from PIL import Image, ImageDraw, ImageFilter
    im = Image.open(path).convert("RGB")
    probe = im.copy()
    W, H = im.size
    key = (255, 0, 255)
    for xy in ((0, 0), (W - 1, 0), (0, H - 1), (W - 1, H - 1), (W // 2, 0), (W // 2, H - 1), (0, H // 2), (W - 1, H // 2)):
        if probe.getpixel(xy) != key:
            ImageDraw.floodfill(probe, xy, key, thresh=28)
    a = np.asarray(probe)
    mask = ~((a[..., 0] == 255) & (a[..., 1] == 0) & (a[..., 2] == 255))
    m = Image.fromarray((mask * 255).astype("uint8")).filter(ImageFilter.MinFilter(3)).filter(ImageFilter.GaussianBlur(0.8))
    out = im.convert("RGBA")
    out.putalpha(m)
    return out.crop(m.point(lambda v: 255 if v > 128 else 0).getbbox())


def piece(look, name):
    return cut(os.path.join(KIT, f"{look}_{name}__{PICKS[look][name]}.png"))


def nine(src, w, h, m_src, m_dst):
    """src drawn at w x h px: corners m_src source px drawn at m_dst px, edges stretched one way, the middle both.
    Margins are one number or (left, top, right, bottom)."""
    from PIL import Image
    if isinstance(m_src, (int, float)):
        m_src = (m_src,) * 4
    if isinstance(m_dst, (int, float)):
        m_dst = (m_dst,) * 4
    sl, st, sr, sb = [round(v) for v in m_src]
    dl, dt, dr, db = [round(v) for v in m_dst]
    xs_s, ys_s = [0, sl, src.width - sr, src.width], [0, st, src.height - sb, src.height]
    xs_d, ys_d = [0, dl, w - dr, w], [0, dt, h - db, h]
    out = Image.new("RGBA", (w, h), (0, 0, 0, 0))
    for i in range(3):
        for j in range(3):
            box = (xs_s[i], ys_s[j], xs_s[i + 1], ys_s[j + 1])
            size = (xs_d[i + 1] - xs_d[i], ys_d[j + 1] - ys_d[j])
            if size[0] > 0 and size[1] > 0 and box[2] > box[0] and box[3] > box[1]:
                out.alpha_composite(src.crop(box).resize(size, Image.LANCZOS), (xs_d[i], ys_d[j]))
    return out


def bubble(src, w, h, k):
    """The bubble five-sliced across (its tail, the middle 24 percent of its width, kept) and three-sliced down (the
    bottom 34 percent, with the tail, kept); k: canvas px per source px for the kept parts."""
    from PIL import Image
    cw, tail_w = 0.17 * src.width, 0.24 * src.width
    top, bot = 0.22 * src.height, 0.34 * src.height
    half = round(src.width / 2)
    left = nine(src.crop((0, 0, half, src.height)), round(w / 2), h, (cw, top, tail_w / 2, bot),
                (cw * k, top * k, tail_w / 2 * k, bot * k))
    right = nine(src.crop((half, 0, src.width, src.height)), w - round(w / 2), h, (tail_w / 2, top, cw, bot),
                 (tail_w / 2 * k, top * k, cw * k, bot * k))
    out = Image.new("RGBA", (w, h), (0, 0, 0, 0))
    out.alpha_composite(left, (0, 0))
    out.alpha_composite(right, (round(w / 2), 0))
    return out


def font(px):
    from PIL import ImageFont
    return ImageFont.truetype(os.path.join(ROOT, "src", "assets", "fonts", "lilita-one-latin.woff2"), px)


def label(d, x, y, text, px, S):
    d.text((x * S, y * S), text, font=font(round(px * S)), fill="white", anchor="mm", stroke_width=round(px / 8 * S),
           stroke_fill=(27, 29, 42))


def mock(look, bub, board, S=2, menu=True):
    """One screen at S canvas px per design px: the board under the top bar, the order bubbles in the kit's look, and
    a dimmed overlay with the pause menu (one go button, two main)."""
    from PIL import Image, ImageDraw
    sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
    import t17_sheet as ts
    import t17_world as tw
    cv = board.resize((540 * S, 960 * S), Image.LANCZOS).convert("RGBA")
    atlas = ts.Atlas()
    bsrc = piece(bub, "bubble")
    keep, ts.S = ts.S, S
    for b in tw.BUBBLES:
        w, h = b["w"], b["h"] + 12
        k = h * S * 0.9 / bsrc.height
        cv.alpha_composite(bubble(bsrc, round(w * S), round(h * S), k),
                           (round((b["x"] - w / 2) * S), round((b["y"] - b["h"] / 2) * S)))
        kk = b["k"]
        for j in range(b["n"]):
            ix = b["x"] + (j - (b["n"] - 1) / 2) * 38 * kk
            atlas.place(cv, "plate:california:plain" if b.get("chef") else "plate:salmonNigiri:plain", ix, b["y"],
                        16 * kk / 44)
    ts.S = keep
    bar = piece(look, "bar")
    mb = bar.height * 0.42
    cv.alpha_composite(nine(bar, 540 * S, 80 * S, (bar.height * 0.4, mb, bar.height * 0.4, mb),
                            (14 * S, 30 * S, 14 * S, 30 * S)), (0, 0))
    d = ImageDraw.Draw(cv)
    label(d, 36, 40, "II", 26, S)
    label(d, 80, 40, "2", 30, S)
    label(d, 480, 40, "335", 26, S)
    if not menu:
        return cv.resize((540, 960), Image.LANCZOS)
    dim = Image.new("RGBA", cv.size, (16, 18, 28, 120))
    dim.paste((0, 0, 0, 0), (0, 0, 540 * S, 80 * S))
    cv.alpha_composite(dim)
    pan = piece(look, "panel")
    cv.alpha_composite(nine(pan, 350 * S, 310 * S, pan.width * 0.2, 46 * S), (95 * S, 320 * S))
    d = ImageDraw.Draw(cv)
    for i, (role, text) in enumerate((("go", "Resume"), ("main", "Restart"), ("main", "Home"))):
        b = piece(look, role)
        y = 372 + i * 76
        cv.alpha_composite(nine(b, 230 * S, 60 * S, b.height * 0.42, 26 * S), (155 * S, y * S))
        label(d, 270, y + 31, text, 30, S)
    return cv.resize((540, 960), Image.LANCZOS)


def sheet():
    from PIL import Image, ImageDraw
    sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
    import t17_sheet as ts
    import t17_world as tw
    os.environ.update({"SB_DECOR": "C", "SB_BUBBLES": "none", "SB_COMPOSED": "kit_board.png"})
    board = tw.compose("steel", os.path.join(tw.WORK, "steel_ell"))
    pad, head = 20, 40
    crop = (0, 80, 540, 330)
    W = pad + 4 * (540 + pad)
    H = 50 + head + 960 + pad
    sh = Image.new("RGB", (W, H), (246, 240, 228))
    d = ImageDraw.Draw(sh)
    d.text((pad, 14), "SB-T17 chat 6: the UI kit, painted and cut as stretchable frames (game size)", font=ts.font(22),
           fill=ts.INK)
    for i, look in enumerate(("K1", "K2", "K3")):
        x = pad + i * (540 + pad)
        d.text((x, 54), NAMES[look] + "; bubbles B1", font=ts.font(18), fill=ts.INK)
        sh.paste(mock(look, "B1", board).convert("RGB"), (x, 50 + head))
    x = pad + 3 * (540 + pad)
    y = 50 + head
    for bub, note in (("B1", "B1  white paper bubbles"), ("B2", "B2  cream washi bubbles")):
        if bub == "B2":
            d.text((x, y), note, font=ts.font(18), fill=ts.INK)
            y += 30
        else:
            d.text((x, 54), note, font=ts.font(18), fill=ts.INK)
        sh.paste(mock("K2", bub, board, menu=False).convert("RGB").crop(crop), (x, y))
        y += (crop[3] - crop[1]) + 20
    refs = os.path.join(ROOT, "art", "references", "photos")
    d.text((x, y), "references", font=ts.font(18), fill=ts.INK)
    rx, ry = x, y + 30
    for f in sorted(os.listdir(refs)):
        if f.startswith(("kit_lacquer", "lacquer_lid")):
            r = Image.open(os.path.join(refs, f)).convert("RGB")
            r.thumbnail((262, 180))
            if rx + r.width > x + 540:
                rx, ry = x, ry + 186
            sh.paste(r, (rx, ry))
            rx += r.width + 8
    out = os.path.join(ROOT, "docs", "design", "sb-t17-kit.png")
    sh.save(out, optimize=True)
    print(out, sh.size)


ROLE_COLOURS = {"ad": 0xD98A1F, "danger": 0xD8342C, "off": 0x8A8F9C}  # src/ui/kit.ts BUTTON_FILL
MASTERS = os.path.join(ROOT, "art", "sprites", "t17")
# SB-T17-Q36, Q37: K3's panel and buttons, K2's indigo cloth bar, B1's bubble. name: (look, piece)
KIT_PICKS = {"kit_panel": ("K3", "panel"), "kit_button_go": ("K3", "go"), "kit_button_main": ("K3", "main"),
             "kit_bar": ("K2", "bar"), "kit_bubble": ("B1", "bubble")}


def recolour(src, target):
    """The painted button's fill (inside its white border, not its ink or the light cut edge) in another colour, its
    light and shade kept: each pixel the target colour times its brightness over the fill's median brightness. The
    painted orange and grey came out too pale for white labels (chat 6), so ad, danger and off are the go button
    recoloured to the game's own role colours."""
    import numpy as np
    from PIL import Image, ImageFilter
    a = np.asarray(src).astype(float)
    rgb = a[..., :3] / 255
    mx, mn = rgb.max(-1), rgb.min(-1)
    sat = np.where(mx > 0, (mx - mn) / np.maximum(mx, 1e-6), 0)
    bw = 2 * round(src.height * 0.07) + 1
    inner = np.asarray(src.getchannel("A").filter(ImageFilter.MinFilter(bw))) > 200
    fill = inner & (mx > 0.3) & ~((sat < 0.14) & (mx > 0.78))
    t = np.array([(target >> 16) & 255, (target >> 8) & 255, target & 255]) / 255
    new = np.clip(t[None, None, :] * (mx / np.median(mx[fill]))[..., None], 0, 1)
    out = a.copy()
    out[..., :3][fill] = new[fill] * 255
    return Image.fromarray(out.astype("uint8"), "RGBA")


def masters():
    """The picked pieces, cut out, into art/sprites/t17/ with their graphs; the role buttons recoloured from go."""
    import shutil
    os.makedirs(MASTERS, exist_ok=True)
    for name, (look, part) in KIT_PICKS.items():
        src = os.path.join(KIT, f"{look}_{part}__{PICKS[look][part]}")
        cut(src + ".png").save(os.path.join(MASTERS, name + ".png"))
        shutil.copy(src + ".workflow.json", os.path.join(MASTERS, name + ".workflow.json"))
    go = cut(os.path.join(KIT, f"K3_go__{PICKS['K3']['go']}.png"))
    for role, col in ROLE_COLOURS.items():
        recolour(go, col).save(os.path.join(MASTERS, f"kit_button_{role}.png"))
    print(sorted(f for f in os.listdir(MASTERS) if f.startswith("kit_")))


def final():
    """docs/design/sb-t17-kit-final.png (Done when 4): the picked kit at game size on the board, and every button
    role."""
    from PIL import Image, ImageDraw
    sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
    import t17_sheet as ts
    import t17_world as tw
    os.environ.update({"SB_DECOR": "C", "SB_BUBBLES": "none", "SB_COMPOSED": "kit_board.png"})
    board = tw.compose("steel", os.path.join(tw.WORK, "steel_ell"))
    m = lambda n: Image.open(os.path.join(MASTERS, n + ".png")).convert("RGBA")
    global piece
    keep = piece
    piece = lambda look, part: m({"panel": "kit_panel", "go": "kit_button_go", "main": "kit_button_main",
                                  "bar": "kit_bar", "bubble": "kit_bubble"}[part])
    screen = mock("K3", "B1", board)
    S = 2
    rows = Image.new("RGBA", (540 * S, 960 * S), (246, 240, 228, 255))
    d = ImageDraw.Draw(rows)
    for i, (role, text) in enumerate((("go", "Next"), ("main", "Home"), ("ad", "x2"), ("danger", "Reset progress"),
                                      ("off", "Owned"))):
        b = m(f"kit_button_{role}")
        w = 300 if role == "danger" else 230
        y = 40 + i * 90
        rows.alpha_composite(nine(b, w * S, 60 * S, b.height * 0.42, 26 * S), ((270 - w // 2) * S, y * S))
        label(d, 270, y + 30, text, 30, S)
        d.text((20 * S, (y + 30) * S), role, font=ts.font(18 * S), fill=ts.INK, anchor="lm")
    pan = m("kit_panel")
    rows.alpha_composite(nine(pan, 360 * S, 200 * S, pan.width * 0.2, 46 * S), (90 * S, 520 * S))
    label(d, 270, 600, "Settings", 44, S)
    d.text((20 * S, 760 * S), "a short panel: the corners keep their size", font=ts.font(16 * S), fill=ts.INK)
    piece = keep
    rows = rows.resize((540, 960), Image.LANCZOS)
    pad, head = 20, 40
    sh = Image.new("RGB", (pad + 2 * (540 + pad), 50 + head + 960 + pad), (246, 240, 228))
    dd = ImageDraw.Draw(sh)
    dd.text((pad, 14), "SB-T17: the UI kit (K3 panels and buttons, K2's indigo bar, B1 bubbles), game size",
            font=ts.font(22), fill=ts.INK)
    for i, (t, im) in enumerate((("On the board: top bar, bubbles, the pause menu", screen),
                                 ("Every button role, a short panel", rows))):
        x = pad + i * (540 + pad)
        dd.text((x, 54), t, font=ts.font(18), fill=ts.INK)
        sh.paste(im.convert("RGB"), (x, 50 + head))
    out = os.path.join(ROOT, "docs", "design", "sb-t17-kit-final.png")
    sh.save(out, optimize=True)
    print(out, sh.size)


if __name__ == "__main__":
    {"jobs": jobs, "sheet": sheet, "masters": masters, "final": final}[sys.argv[1]]()
