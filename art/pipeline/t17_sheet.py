"""SB-T17: the board laid out as the game will show it, from a board image (a Blender render or its style pass) and the
game's own sprite frames, for the board option sheet (Done when 3 and 4's decor part) and the island height check.

  python art/pipeline/t17_sheet.py board A [--image pass.png] [--out x.png]   one board, 1 px per design px
  python art/pipeline/t17_sheet.py sheet [--image pass.png] [--out docs/design/sb-t17-board.png]   A, B, C side by side

The board image covers design x -10 to 550, y 240 to 960 at 2 px per design px (art/pipeline/t17_board.py's default
region) with its layer masks next to it (`counter_mask.png`, `front_mask.png`). Layers, back to front (the hand-over's
item 5): the backdrop (y 80 to 252), the decor on the wall, the customers (waist up behind the counter), the board's
counter layer, the base (the rest of the board), the slats as thin ink lines (SB-T17-Q6), the plates on the belt, the
chef, the board's front layer (the island's front over him), the countdown as a small sign on the wall's face, the
chef's bubble, the counter decor (a plant at each end), the order bubbles, the top bar. The positions are read from
src/view/layout.ts and the frames from the atlases in src/assets/sprites/, so nothing is placed by eye except the decor
layout this ticket proposes (DECOR below, SB-T15-Q16, Q17).

Placeholders, marked so on the sheet: the top bar, the bubbles and the tray holes are flat shapes (their painted look
is the kit sheet's, Done when 4); the countdown's digit is a system font, not the game's.
"""
import json, math, os, re, sys

from PIL import Image, ImageDraw, ImageFilter, ImageFont

ROOT = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
S = 2  # canvas px per design px while composing; the sheet is scaled down to 1
REGION = (-10, 240)  # the board image's top-left corner in design px
INK = (58, 38, 28)


def layout():
    src = open(os.path.join(ROOT, "src", "view", "layout.ts"), encoding="utf-8").read()

    def obj(name):
        body = re.search(r"export const " + name + r" = (\{.*?\});", src, re.S).group(1)
        body = re.sub(r"/\*\*.*?\*/", "", body, flags=re.S)
        body = re.sub(r"(\w+):", r'"\1":', body)
        body = re.sub(r",(\s*[}\]])", r"\1", body)
        return json.loads(body)

    return {n: obj(n) for n in ("HUD", "SEATS", "DOOR", "COUNTER", "TRAY", "BELT", "CHEF")}


L = layout()


class Atlas:
    def __init__(self):
        self.frames = {}
        for name in ("art1", "art2"):
            base = os.path.join(ROOT, "src", "assets", "sprites", name)
            sheet = Image.open(base + ".webp").convert("RGBA")
            data = json.load(open(base + ".json", encoding="utf-8"))
            self.density = data["meta"]["density"]
            for k, v in data["frames"].items():
                f = v["frame"]
                self.frames[k] = (sheet.crop((f["x"], f["y"], f["x"] + f["w"], f["y"] + f["h"])), v["pivot"])

    def place(self, canvas, key, x, y, scale=1.0, sx=None, sy=None):
        """Draw a frame with its pivot at design point (x, y), `scale` times its design size."""
        im, piv = self.frames[key]
        k = S / self.density
        w, h = im.size
        nw, nh = max(1, round(w * k * (sx or scale))), max(1, round(h * k * (sy or scale)))
        im = im.resize((nw, nh), Image.LANCZOS)
        canvas.alpha_composite(im, (round(x * S - piv["x"] * nw), round(y * S - piv["y"] * nh)))

    def size(self, key):
        im, _ = self.frames[key]
        return im.size[0] / self.density, im.size[1] / self.density


def point_at(b, f):
    """beltPath.ts pointAt: the centre line at a lap fraction, 0 at the bottom centre, clockwise on screen."""
    w, h, r = b["right"] - b["left"] - 2 * b["r"], b["bottom"] - b["top"] - 2 * b["r"], b["r"]
    arc = math.pi * r / 2
    total = 2 * w + 2 * h + 2 * math.pi * r
    d = (f % 1) * total
    cx = (b["left"] + b["right"]) / 2
    segs = [
        (w / 2, lambda d: (cx - d, b["bottom"])),
        (arc, lambda d: (b["left"] + r + r * math.cos(math.pi / 2 + d / r), b["bottom"] - r + r * math.sin(math.pi / 2 + d / r))),
        (h, lambda d: (b["left"], b["bottom"] - r - d)),
        (arc, lambda d: (b["left"] + r + r * math.cos(math.pi + d / r), b["top"] + r + r * math.sin(math.pi + d / r))),
        (w, lambda d: (b["left"] + r + d, b["top"])),
        (arc, lambda d: (b["right"] - r + r * math.cos(-math.pi / 2 + d / r), b["top"] + r + r * math.sin(-math.pi / 2 + d / r))),
        (h, lambda d: (b["right"], b["top"] + r + d)),
        (arc, lambda d: (b["right"] - r + r * math.cos(d / r), b["bottom"] - r + r * math.sin(d / r))),
        (w / 2, lambda d: (b["right"] - r - d, b["bottom"])),
    ]
    for length, fn in segs:
        if d <= length:
            return fn(d)
        d -= length
    return segs[-1][1](segs[-1][0])


def font(px):
    for name in ("arialbd.ttf", "segoeuib.ttf"):
        try:
            return ImageFont.truetype(name, px)
        except OSError:
            pass
    return ImageFont.load_default()


def rrect(draw, box, r, fill, outline=INK, width=None):
    x0, y0, x1, y1 = box
    draw.rounded_rectangle([x0 * S, y0 * S, x1 * S, y1 * S], r * S, fill=fill, outline=outline,
                           width=round((width or 1.6) * S))


# ---- the decor layout this ticket proposes (SB-T15-Q16, Q17) -----------------------------------------------------
# The wall between the top bar (y 80) and the counter (252) is mostly the order bubbles' (y 77 to 147 over each seat)
# and the customers' (their heads from about y 144): the decor sits behind them, in the gaps where it can.
DOORWAY_X = 455  # the doorway's centre in the backdrop picture (measured in chat 1)
BEAM_Y = 98  # the backdrop's top beam's lower edge (its picture, 40 of 378 px at 2.2 px per design px, plus HUD.h 80)
DECOR = {
    # Lanterns: one purchase shows a row hanging from a cord under the beam, in the gaps between the customers and on
    # the plain panel right of the doorway (SB-T15-Q17).
    "lantern": {"xs": [22, 290, 524], "w": 26, "top": BEAM_Y + 4},
    # The wall picture: in the gap between seats 1 and 2, high on the wall.
    "wallArt": {"x": 160, "y": 128, "w": 46},
    # The curtain hangs inside the doorway from its lintel, as wide as the doorway (about 80 design px).
    "curtain": {"x": DOORWAY_X, "top": 107, "w": 80},
    # The sign: larger and centred, on the island's front wall (the new wall, SB-T15-Q16), where no bubble reaches;
    # over the doorway the door customer's bubble covers it. The countdown sits under it (CHEF.countY 770).
    "sign": {"x": 270, "y": 716, "w": 116},
    # Plants: one at each end of the counter, standing on its front edge, clear of the tray holes (x 116 to 424).
    "plant": {"xs": [40, 504], "base": 326, "h": 94},
}


def compose(atlas, board_dir, image, island, decor_set=0, plates=True):
    W, H = 540, 960
    cv = Image.new("RGBA", (W * S, H * S), (29, 42, 51, 255))
    d = ImageDraw.Draw(cv)
    hud, seats, door, counter, tray, belt, chef = (L[k] for k in ("HUD", "SEATS", "DOOR", "COUNTER", "TRAY", "BELT", "CHEF"))

    # The backdrop, its plain left plank (a white gap, SB-T15-Q16) covered by the plank next to it.
    bd, _ = atlas.frames["backdrop"]
    bd = bd.copy()
    plank = bd.crop((32, 0, 58, bd.size[1]))
    bd.paste(plank, (6, 0))
    bd.paste(bd.crop((32, 0, 38, bd.size[1])), (0, 0))
    atlas.frames["backdrop_fixed"] = (bd, {"x": 0, "y": 0})
    atlas.place(cv, "backdrop_fixed", 0, hud["h"])

    # Wall decor: the cord and lanterns, the sign, the curtain.
    lw, lh = atlas.size(f"decor:lantern:{decor_set}")
    lk = DECOR["lantern"]["w"] / lw
    cord_y = BEAM_Y + 2
    for x in DECOR["lantern"]["xs"]:
        top = DECOR["lantern"]["top"]
        d.line([(x * S, cord_y * S), (x * S, (top + 4) * S)], fill=INK, width=round(1.4 * S))
        atlas.place(cv, f"decor:lantern:{decor_set}", x, top + lh * lk * 0.47, lk)
    cw, ch = atlas.size(f"decor:curtain:{decor_set}")
    ck = DECOR["curtain"]["w"] / cw
    atlas.place(cv, f"decor:curtain:{decor_set}", DECOR["curtain"]["x"], DECOR["curtain"]["top"] + ch * ck * 0.44, ck)

    aw, ah = atlas.size(f"decor:wallArt:{decor_set}")
    atlas.place(cv, f"decor:wallArt:{decor_set}", DECOR["wallArt"]["x"], DECOR["wallArt"]["y"], DECOR["wallArt"]["w"] / aw)
    body_y = counter["top"] + 2  # the customers' feet on the counter's top line (CustomersView: BODY_Y)

    # The board: base under everything, the counter layer over the customers, the front layer over the chef.
    img = Image.open(os.path.join(board_dir, image)).convert("RGBA")
    ox, oy = REGION[0] * S, REGION[1] * S
    k = S / 2  # the board image is at 2 px per design px

    def layer(mask_name):
        m = Image.open(os.path.join(board_dir, mask_name)).getchannel("A").filter(ImageFilter.MaxFilter(5))
        out = img.copy()
        out.putalpha(m)
        return out

    def paste(im):
        if k != 1:
            im = im.resize((round(im.size[0] * k), round(im.size[1] * k)), Image.LANCZOS)
        cv.alpha_composite(im, (round(ox), round(oy)) if ox >= 0 else (0, round(oy)), (round(-ox), 0) if ox < 0 else (0, 0))

    paste(img)
    # The customers, waist up, over the base and under the counter layer.
    for x, animal, mood in zip(seats["xs"], ("fox", "bear", "cat"), ("waiting", "annoyed", "happy")):
        atlas.place(cv, f"cust:{animal}:{mood}", x, body_y)
    atlas.place(cv, "cust:tanuki:waiting", door["x"], body_y, door["faceScale"])
    paste(layer("counter_mask.png"))

    # The tray holes (placeholder: the kit sheet paints them).
    for i in range(4):
        x = tray["x0"] + i * tray["gap"]
        r = tray["slotR"]
        d.ellipse([(x - r) * S, (tray["y"] - r * 0.8) * S, (x + r) * S, (tray["y"] + r * 0.8) * S], fill=(150, 108, 66, 255),
                  outline=INK, width=round(1.6 * S))

    # The slats: thin ink lines across the band (SB-T17-Q6), 36 in a lap as in BeltView.
    half = belt["band"] * 0.42
    for i in range(36):
        f = i / 36 + 0.013
        ax, ay = point_at(belt, f)
        bx, by = point_at(belt, f + 0.002)
        a = math.atan2(by - ay, bx - ax) + math.pi / 2
        dx, dy = math.cos(a) * half, math.sin(a) * half
        line = Image.new("RGBA", cv.size, (0, 0, 0, 0))
        ImageDraw.Draw(line).line([((ax - dx) * S, (ay - dy) * S), ((ax + dx) * S, (ay + dy) * S)], fill=(*INK, 90),
                                  width=round(1.2 * S))
        cv.alpha_composite(line)

    # Plates on the belt: a run of plates as in a level, some spots empty.
    if plates:
        dishes = ["salmonNigiri", "california", "dragon", "philadelphia", "shrimpTempura", "salmonAvocado"]
        spots = 14
        for i in range(spots):
            if i in (3, 7, 10, 12):
                continue
            x, y = point_at(belt, i / spots + 0.02)
            atlas.place(cv, f"plate:{dishes[i % len(dishes)]}:plain", x, y)

    # The chef, then the island's front over him.
    atlas.place(cv, "chef:calm", chef["x"], chef["y"])
    paste(layer("front_mask.png"))

    sw, sh = atlas.size(f"decor:sign:{decor_set}")
    atlas.place(cv, f"decor:sign:{decor_set}", DECOR["sign"]["x"], DECOR["sign"]["y"], DECOR["sign"]["w"] / sw)

    # The countdown as a small sign on the wall's face (SB-T15-Q14), at CHEF.countY.
    cy = chef["countY"]
    rrect(d, (chef["x"] - 20, cy - 18, chef["x"] + 20, cy + 18), 5, fill=(110, 70, 42, 255))
    d.text((chef["x"] * S, cy * S), "6", font=font(30 * S), fill=(246, 237, 218), anchor="mm")

    # The chef's bubble over his head, a plate in it (ChefView, placeholder look).
    bx, by, bw, bh = chef["x"], chef["bubbleY"], chef["bubbleW"], chef["bubbleH"]
    d.polygon([((bx - 8) * S, (by + bh / 2 - 2) * S), ((bx + 8) * S, (by + bh / 2 - 2) * S), (bx * S, (by + bh / 2 + 12) * S)],
              fill="white", outline=INK)
    rrect(d, (bx - bw / 2, by - bh / 2, bx + bw / 2, by + bh / 2), 14, fill="white")
    atlas.place(cv, "plate:california:plain", bx, by, 0.62)

    # Counter decor: a plant at each end on the counter's front edge (SB-T15-Q16, Q17).
    pw, ph = atlas.size(f"decor:plant:{decor_set}")
    pk = DECOR["plant"]["h"] / ph
    for x in DECOR["plant"]["xs"]:
        atlas.place(cv, f"decor:plant:{decor_set}", x, DECOR["plant"]["base"] - ph * pk * 0.54, pk)

    # The order bubbles over the seats and the door (placeholder look): 3, 2, 1 dishes and the door's 1.
    for x, n, kk in ((seats["xs"][0], 3, 1), (seats["xs"][1], 2, 1), (seats["xs"][2], 1, 1), (door["x"], 1, door["faceScale"])):
        w, h = (n * seats["iconGap"] + 14) * kk, (2 * seats["iconR"] + 18) * kk
        y = seats["bubbleY"] - (0 if kk == 1 else 8)
        d.polygon([((x - 6) * S, (y + h / 2 - 2) * S), ((x + 6) * S, (y + h / 2 - 2) * S), (x * S, (y + h / 2 + 9) * S)],
                  fill="white", outline=INK)
        rrect(d, (x - w / 2, y - h / 2, x + w / 2, y + h / 2), 10 * kk, fill="white")
        for j in range(n):
            ix = x + (j - (n - 1) / 2) * seats["iconGap"] * kk
            atlas.place(cv, "plate:salmonNigiri:plain", ix, y, seats["iconR"] * kk / 44)

    # The top bar (placeholder: the kit sheet paints it).
    d.rectangle([0, 0, W * S, hud["h"] * S], fill=(43, 58, 103, 255))
    return cv.resize((W, H), Image.LANCZOS)


def main():
    argv = sys.argv[1:]
    opts = {"--image": "render.png", "--out": None, "--decor": "0"}
    pos = []
    i = 0
    while i < len(argv):
        if argv[i] in opts:
            opts[argv[i]] = argv[i + 1]
            i += 2
        else:
            pos.append(argv[i])
            i += 1
    atlas = Atlas()
    board = os.path.join(ROOT, "art", "work", "t17", "board")
    if pos[0] == "board":
        isl = pos[1]
        im = compose(atlas, os.path.join(board, isl), opts["--image"], isl, int(opts["--decor"]))
        out = opts["--out"] or os.path.join(board, isl, "composed.png")
        im.save(out)
        print("WROTE", out)
    else:
        ims = [compose(atlas, os.path.join(board, isl), opts["--image"], isl, int(opts["--decor"])) for isl in "ABC"]
        gap, head = 24, 40
        sheet = Image.new("RGB", (3 * 540 + 4 * gap, 960 + head + gap), (243, 233, 216))
        d = ImageDraw.Draw(sheet)
        for n, (isl, im) in enumerate(zip("ABC", ims)):
            x = gap + n * (540 + gap)
            sheet.paste(im.convert("RGB"), (x, head))
            d.text((x, 8), isl, font=font(26), fill=INK)
        out = opts["--out"] or os.path.join(board, "sheet.png")
        sheet.save(out)
        print("WROTE", out)


if __name__ == "__main__":
    main()
