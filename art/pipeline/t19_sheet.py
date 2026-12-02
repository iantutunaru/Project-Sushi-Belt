"""SB-T19's option sheets: each candidate placed where the game draws it, on the game's own layers and frames (the
painted board, the backdrop, the customers, the counter, the chef, the plates), at design size (the phone shows the
board at 0.72 of it). Geometry from the game: tools/t19_layout.probe.ts writes art/work/t19/layout.json.

  python art/pipeline/t19_sheet.py mark  <A.png> <B.png> <C.png> <out.png>
  python art/pipeline/t19_sheet.py board <A.png> <B.png> <C.png> <out.png>
  python art/pipeline/t19_sheet.py frost <A whole> <A cracked> <B whole> <B cracked> <C whole> <C cracked> <out.png>

Candidates are RGBA cut-outs (the frost already made see-through by t19_cut.py). The board gets the game's hard
shadow; the mark and the frost none, as today.

The frost sheet reads T19_TINT=<w> (each frost tinted toward its plate's colour, see tint; 1 = none), T19_TITLE and
T19_LABELS (three labels, comma-separated) for the denser rounds.
"""
import json, math, os, sys
from PIL import Image, ImageChops, ImageDraw, ImageFont

ROOT = os.path.normpath(os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", ".."))
SPR = os.path.join(ROOT, "src", "assets", "sprites")
L = json.load(open(os.path.join(ROOT, "art", "work", "t19", "layout.json"), encoding="utf-8"))
INK = (27, 29, 42)
SHADOW, SHADOW_ALPHA = 5, 90  # tools/build_sprites.py: 5 design px, ink at 0.35
CREAM = (239, 227, 204)
_sheets = {}


def sheet(name):
    if name not in _sheets:
        _sheets[name] = (Image.open(os.path.join(SPR, name + ".webp")).convert("RGBA"),
                         json.load(open(os.path.join(SPR, name + ".json"), encoding="utf-8")))
    return _sheets[name]


def frame(name):
    """A sheet frame at design size (1 px per design px) and its pivot in those px."""
    for s in ("art1", "art2", "board"):
        im, at = sheet(s)
        if name in at["frames"]:
            f = at["frames"][name]
            r = f["frame"]
            d = at["meta"]["density"]
            crop = im.crop((r["x"], r["y"], r["x"] + r["w"], r["y"] + r["h"]))
            return crop, (f["pivot"]["x"] * r["w"], f["pivot"]["y"] * r["h"]), d
    raise KeyError(name)


class Canvas:
    """The 540 x 960 design board drawn at K sheet px per design px."""

    def __init__(self, k=1.0):
        self.k = k
        self.im = Image.new("RGBA", (round(540 * k), round(960 * k)), CREAM + (255,))

    def put(self, im, x, y, scale, pivot=(0.5, 0.5), angle=0.0, alpha=1.0):
        """Paste `im` (its own px) with its pivot (px of `im`, or fractions if both <= 1) at design (x, y), scaled by
        `scale` (design px per px of im) and rotated by `angle` radians."""
        px_, py_ = pivot
        if px_ <= 1 and py_ <= 1:
            px_, py_ = px_ * im.width, py_ * im.height
        f = scale * self.k
        w, h = max(1, round(im.width * f)), max(1, round(im.height * f))
        im = im.resize((w, h), Image.LANCZOS)
        px_, py_ = px_ * f, py_ * f
        if angle:
            # Rotate about the pivot: pad so the pivot is the centre, then rotate.
            pad = int(math.hypot(w, h)) + 2
            big = Image.new("RGBA", (2 * pad, 2 * pad), (0, 0, 0, 0))
            big.alpha_composite(im, (round(pad - px_), round(pad - py_)))
            im = big.rotate(-math.degrees(angle), resample=Image.BICUBIC)
            px_, py_ = pad, pad
        if alpha < 1:
            a = im.getchannel("A").point(lambda v: round(v * alpha))
            im.putalpha(a)
        self.im.alpha_composite(im, (round(x * self.k - px_), round(y * self.k - py_)))

    def put_frame(self, name, x, y, scale=1.0, angle=0.0):
        im, piv, d = frame(name)
        self.put(im, x, y, scale / d, piv, angle)

    def layer(self, name):
        """A board layer at its own place (board.json meta.layers)."""
        lay = sheet("board")[1]["meta"]["layers"][name.split(":")[1]]
        im, _, d = frame(name)
        self.put(im, lay["x"], lay["y"], 1 / d, (0, 0))

    def crop(self, x0, y0, x1, y1):
        k = self.k
        return self.im.crop((round(x0 * k), round(y0 * k), round(x1 * k), round(y1 * k)))


def shadowed(im, design_w):
    """The game's hard shadow under a cut-out shown `design_w` design px wide (offset SHADOW design px)."""
    off = max(1, round(SHADOW * im.width / design_w))
    a = im.getchannel("A").point(lambda v: SHADOW_ALPHA if v > 128 else 0)
    out = Image.new("RGBA", (im.width + off, im.height + off), (0, 0, 0, 0))
    out.paste(Image.new("RGBA", im.size, INK + (255,)), (off, off), a)
    out.alpha_composite(im, (0, 0))
    return out, (im.width / 2, im.height / 2)


def trim(im):
    box = im.getchannel("A").point(lambda a: 255 if a > 16 else 0).getbbox()
    return im.crop(box) if box else im


def board_scene():
    c = Canvas()
    bd, _, d = frame("backdrop")
    c.put(bd, 0, L["wallFoot"] - 172, 1 / d, (0, 0))
    c.layer("board:base")
    return c


def belt(f):
    i = round(f * len(L["belt"])) % len(L["belt"])
    return L["belt"][i]


def font(px, bold=False):
    return ImageFont.truetype("arialbd.ttf" if bold else "arial.ttf", px)


def assemble(title, note, panels, out):
    """panels: [(label, image)], laid out in one row under a title."""
    gap, head = 14, 64
    w = sum(p.width for _, p in panels) + gap * (len(panels) + 1)
    h = head + max(p.height for _, p in panels) + 40
    s = Image.new("RGB", (w, h), CREAM)
    dr = ImageDraw.Draw(s)
    dr.text((gap, 10), title, fill=INK, font=font(22, True))
    dr.text((gap, 38), note, fill=INK, font=font(14))
    x = gap
    for label, p in panels:
        s.paste(p.convert("RGB"), (x, head))
        dr.text((x, head + p.height + 8), label, fill=INK, font=font(18, True))
        x += p.width + gap
    s.save(out)
    print(out, s.size)


# --- the anger mark --------------------------------------------------------------------------------------------------
MARK_W = 40  # design px, the sticker's larger side (SB-T19-Q7; the code-drawn mark was about 25 across)


def mark_panel(mark, animals, moods):
    c = board_scene()
    seats = L["seats"]
    for x, a, m in zip(seats["xs"], animals, moods):
        c.put_frame(f"cust:{a}:{m}", x, seats["feet"])
    c.layer("board:counter")
    m = trim(mark)
    for x, mood in zip(seats["xs"], moods):
        if mood == "annoyed":
            an = L["anger"]
            c.put(m, x + an["dx"], seats["feet"] + an["dy"], MARK_W / max(m.width, m.height))
    return c.crop(20, 80, 440, 330)


def mark_sheet(paths, out):
    panels = []
    for label, p in zip("ABC", paths):
        im = Image.open(p).convert("RGBA")
        top = mark_panel(im, ["cat", "tanuki", "fox"], ["annoyed"] * 3)
        bot = mark_panel(im, ["rabbit", "bear", "cat"], ["annoyed", "annoyed", "waiting"])
        col = Image.new("RGBA", (top.width, top.height * 2 + 6), CREAM + (255,))
        col.alpha_composite(top, (0, 0))
        col.alpha_composite(bot, (0, top.height + 6))
        panels.append((label, col))
    assemble("SB-T19 anger mark: A ink edge, B white sticker edge, C puff of steam",
             "On all five animals in the seats, annoyed (the right cat waits, for comparison). Design size; the phone "
             "shows 0.72 of it.", panels, out)


# --- the pair's board ------------------------------------------------------------------------------------------------
def pair_at(c, board, f, plates=("plate:california:plain", "plate:salmonNigiri:plain")):
    p = belt(f)
    k, ang = p["s"], p["ang"]
    pr = L["pair"]
    b, piv = board
    c.put(b, p["x"], p["y"], k * pr["boardW"] / BOARD_SRC_W[0], piv, ang)
    for i, name in enumerate(plates):
        side = -1 if i == 0 else 1
        c.put_frame(name, p["x"] + math.cos(ang) * side * pr["dx"] * k, p["y"] + math.sin(ang) * side * pr["dx"] * k,
                    pr["scale"] * k)


BOARD_SRC_W = [1]


def board_panel(cut):
    pr = L["pair"]
    im = trim(cut).resize((round(pr["boardW"] * 4), round(pr["boardH"] * 4)), Image.LANCZOS)
    BOARD_SRC_W[0] = im.width
    board = shadowed(im, pr["boardW"])
    c = board_scene()
    pair_at(c, board, 0.5)
    pair_at(c, board, 0.27, ("plate:dragon:plain", "plate:philadelphia:plain"))
    pair_at(c, board, 0.04, ("plate:salmonAvocado:plain", "plate:shrimpTempura:plain"))
    # The chef with the pair in his bubble (SB-T19-Q2): the board under the two plates, at the held scale.
    ch = L["chef"]
    c.put_frame("chef:calm", ch["x"], ch["y"], ch["s"])
    c.layer("board:front")
    c.put_frame("kit:bubble:chef", ch["x"], ch["bubbleY"])
    hs = L["heldScale"]
    c.put(board[0], ch["x"], ch["bubbleY"], hs * pr["boardW"] / im.width, board[1])
    off = pr["dx"] * hs
    c.put_frame("plate:dragon:plain", ch["x"] - off, ch["bubbleY"], hs * pr["scale"])
    c.put_frame("plate:california:plain", ch["x"] + off, ch["bubbleY"], hs * pr["scale"])
    return c.crop(40, 340, 500, 960)


def board_sheet(paths, out):
    panels = [(label, board_panel(Image.open(p).convert("RGBA"))) for label, p in zip("ABC", paths)]
    assemble("SB-T19 pair's board: A light hinoki, B red-brown wood, C black lacquer",
             "Under a pair on the far run, a side run and the near run, and in the chef's bubble (SB-T19-Q2). Design "
             "size; the phone shows 0.72 of it.", panels, out)


# --- the frost -------------------------------------------------------------------------------------------------------
FROST_D = 96  # design px: (PLATE_R + 4) * 2, today's frost
PLATE_ASPECT = 0.701  # the plain plate frame's height against its width (t19_cut.py PLATE_ASPECT): plates are flattened
DISH_COLOUR = {"california": 0x3244a4, "salmonNigiri": 0xcf2422, "salmonAvocado": 0xe6c957,  # src/data/dishes.ts
               "philadelphia": 0x4e8364, "shrimpTempura": 0x5d324b, "dragon": 0xe77ea3}


def tint(fr, dish, w):
    """The frost tinted toward the dish's plate colour as Phaser's setTint would draw it: the ice's RGB multiplied by
    the colour mixed with white by `w` (1 = white, no tint). Lets the ice be denser and still carry the colour."""
    if w >= 1:
        return fr
    c = DISH_COLOUR[dish]
    t = tuple(round(v + (255 - v) * w) for v in ((c >> 16) & 255, (c >> 8) & 255, c & 255))
    r, g, b, a = fr.split()
    mul = ImageChops.multiply(Image.merge("RGB", (r, g, b)), Image.new("RGB", fr.size, t))
    return Image.merge("RGBA", (*mul.split(), a))


def flat_frost(fr):
    """The frost trimmed and flattened to the plate's ellipse, 4 px per design px (put it with scale s / 4)."""
    return trim(fr).resize((FROST_D * 4, round(FROST_D * PLATE_ASPECT * 4)), Image.LANCZOS)


def frost_panel(whole, cracked, w=1.0):
    c = board_scene()
    # Indigo on the near run: plain, whole, cracked; ochre on the far run: cracked, whole, plain.
    for plate, fs, frs in (("plate:california:plain", [0.94, 0.0, 0.06], [None, whole, cracked]),
                           ("plate:salmonAvocado:plain", [0.44, 0.5, 0.56], [cracked, whole, None])):
        for f, fr in zip(fs, frs):
            p = belt(f)
            c.put_frame(plate, p["x"], p["y"], p["s"])
            if fr is not None:
                c.put(tint(fr, plate.split(":")[1], w), p["x"], p["y"], p["s"] / 4)
    ch = L["chef"]
    c.put_frame("chef:alarmed", ch["x"], ch["y"], ch["s"])
    c.layer("board:front")
    c.put_frame("kit:bubble:chef", ch["x"], ch["bubbleY"])
    hs = L["heldScale"]
    c.put_frame("plate:dragon:plain", ch["x"], ch["bubbleY"], hs)
    c.put(tint(whole, "dragon", w), ch["x"], ch["bubbleY"], hs / 4)
    return c.crop(40, 350, 500, 960)


def frost_sheet(paths, out):
    w = float(os.environ.get("T19_TINT", "1"))
    labels = os.environ.get("T19_LABELS", "A,B,C").split(",")
    panels = []
    for i, label in enumerate(labels):
        whole = flat_frost(Image.open(paths[2 * i]).convert("RGBA"))
        cracked = flat_frost(Image.open(paths[2 * i + 1]).convert("RGBA"))
        panels.append((label, frost_panel(whole, cracked, w)))
    assemble(os.environ.get("T19_TITLE", "SB-T19 frost: A ring over the rim, B ice glaze clear in the middle, "
                                         "C chunky ice"),
             "Left to right on both runs: cracked, whole, bare (indigo near, ochre far). In the bubble: whole "
             "frost on a sakura plate. Design size; the phone shows 0.72 of it.", panels, out)


if __name__ == "__main__":
    kind, args = sys.argv[1], sys.argv[2:]
    {"mark": mark_sheet, "board": board_sheet, "frost": frost_sheet}[kind](args[:-1], args[-1])
