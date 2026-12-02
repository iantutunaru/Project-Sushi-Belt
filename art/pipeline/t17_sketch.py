"""SB-T17 chat 4: the 2D sketch before the 3D model (SB-T17-Q18): today's closed loop with room for the chef to duck
under it (Q17), as a top-down plan at game scale beside a flat screen view drawn with chat 3's camera
(t17_world.project), for each place his lane could meet the belt; and side cuts of the gap under the belt.

  python art/pipeline/t17_sketch.py measure     # the numbers on the sheet
  python art/pipeline/t17_sketch.py sheet       # docs/design/sb-t17-sketch.png

World units are design px at scale 1 (t17_world: x right, y away, z up, floor 0). The station is Q14's steel counter
meeting the belt's inner rail, the chef in a well behind its front strip (waist up), his lane floor sunk 8 (STATIONS
steel). Variants (LANES):
  far    the lane runs straight back from the well to the far run (the user's lane sketch) and ducks under it
  right  the lane runs from the well to the right run and ducks under it, out to the kitchen off screen right
  ell    the lane runs back (long, as the user's sketch), then turns right and ducks under the right run near the back
"""
import math, os, sys

HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, HERE)
import t17_world as tw  # noqa: E402
from t17_world import (project, scale_at, lap_point, BAND, BELT_H, RAIL_H, RAIL_W, BELT_WH, BELT_R, YN, YF,  # noqa: E402
                       COUNTER, TRAY, SEATS, WALL_Y, ISLAND, STATIONS, chef_y)

ROOT = tw.ROOT
HB = BAND / 2
ST = STATIONS["steel"]
TOP, FLOOR = ST["top"], ST["floor"]
IX, IY0, IY1 = ISLAND["x"], ISLAND["y0"], ISLAND["y1"]
WX = 50  # the well's and the lane's half width
WY0 = IY0 + ST["front"]  # the well's front edge (the front strip's back edge)
WY1 = WY0 + 92
CY = chef_y("steel")
RX = BELT_WH - HB  # the right run's inner edge (x)
FY = YF - HB  # the far run's inner edge (y)
CHEF_H, CROUCH_H = 155, 95  # the chef standing and crouched (about 0.6 of his height), sprite px at scale 1
BAND_UNDER = 28  # the band's underside if the belt stands on legs (top 40, band and chain 12)

# Lanes: rectangles (x0, x1, y0, y1) of the lane floor, and the gap: which run, its span along that run.
LANES = {
    "far": {"title": "1  Under the far run", "sub": "the lane straight back, as your lane sketch",
            "rects": [(-WX, WX, WY0, FY)], "gap": ("far", -WX, WX)},
    "right": {"title": "2  Under the right run", "sub": "a short lane out to the kitchen, off screen right",
              "rects": [(-WX, RX, WY0, WY1)], "gap": ("right", WY0, WY1)},
    "ell": {"title": "3  Back, then under the right run", "sub": "the lane long (your sketch), out at the back right",
            "rects": [(-WX, WX, WY0, FY - 70), (WX - 1, RX, FY - 70 - 92, FY - 70)], "gap": ("right", FY - 162, FY - 70)},
}

# The station's props per variant (world x, y), kept off the lane.
PROPS = {
    "far": {"sink": (-IX + 14, -WX - 10, WY0 + 6, WY0 + 70), "tub": (WX + 30, WY0 + 40, 26),
            "stacks": [(-IX + 30, IY1 - 70), (-IX + 30, IY1 - 120), (IX - 30, IY1 - 70)]},
    "right": {"sink": (-IX + 14, -WX - 10, WY0 + 6, WY0 + 70), "tub": (WX + 30, WY1 + 44, 26),
              "stacks": [(-IX + 30, IY1 - 70), (-IX + 30, IY1 - 120), (IX - 30, IY1 - 70)]},
    "ell": {"sink": (-IX + 14, -WX - 10, WY0 + 6, WY0 + 70), "tub": (WX + 30, WY0 + 40, 26),
            "stacks": [(-IX + 30, IY1 - 70), (-IX + 30, IY1 - 120), (IX - 30, IY1 - 34)]},
}
BOARD = (-44, 44, IY0 + 22, IY0 + 64)
SIGN = (74, IY0 + 20)

COL = {"floor": (104, 70, 46), "floor_line": (92, 62, 40), "band": (240, 230, 208), "slat": (196, 182, 156),
       "rail": (43, 58, 103), "body": (40, 52, 88), "steel": (204, 210, 214), "steel_side": (150, 158, 166),
       "mat": (46, 50, 49), "mat_line": (32, 36, 35), "gap": (18, 16, 20), "counter": (226, 196, 150),
       "counter_side": (196, 160, 112), "hole": (142, 100, 62), "sink": (128, 136, 144), "tub": (214, 176, 122),
       "board": (236, 220, 184), "plate": (240, 232, 214), "paper": (243, 233, 216), "text": (40, 30, 25),
       "note": (176, 58, 46)}


def rounded_rect(left, right, near, far, r, steps=16):
    r = max(0.0, min(r, (right - left) / 2, (far - near) / 2))
    pts = []
    for (cx, cy), a0 in (((right - r, near + r), -90), ((right - r, far - r), 0), ((left + r, far - r), 90),
                         ((left + r, near + r), 180)):
        for i in range(steps + 1):
            a = math.radians(a0 + 90.0 * i / steps)
            pts.append((cx + r * math.cos(a), cy + r * math.sin(a)))
    return pts


def belt_edge(d):
    """The belt's centre line moved outward by d (inward if negative), world (x, y)."""
    return rounded_rect(-BELT_WH - d, BELT_WH + d, YN - d, YF + d, BELT_R + d)


def spots(n=12, off=0.03):
    return [lap_point(i / n + off) for i in range(n)]


def measure():
    out = {}
    ws = [93.18 * scale_at(y) for _, y in spots(48, 0)]
    out["plates_px"] = (round(min(ws), 1), round(max(ws), 1))
    out["lap"] = round(tw.lap_length())
    for k, v in LANES.items():
        area = sum((x1 - x0) * (y1 - y0) for x0, x1, y0, y1 in v["rects"])
        length = sum(max(x1 - x0, y1 - y0) for x0, x1, y0, y1 in v["rects"])
        run, a, b = v["gap"]
        out[k] = {"lane_length": round(length), "lane_area": round(area), "gap_run": run, "gap_span": round(b - a)}
    # Where the far-run passage would lead: the gap between the far run's outer edge and the customers' counter.
    out["far_run_to_counter"] = round(COUNTER["y0"] - (YF + HB))
    _, a = project(0, COUNTER["y0"], COUNTER["h"])
    _, b = project(0, COUNTER["y0"] + 80, COUNTER["h"])
    out["counter_front_sy_now_and_80_back"] = (round(a), round(b))
    # Ducking: the floor under the belt a crouched chef needs.
    out["drop_needed_for_crouch"] = round(CROUCH_H - BAND_UNDER)
    return out


# ---- the screen view --------------------------------------------------------------------------------------------

def screen(key):
    from PIL import Image, ImageDraw
    import t17_sheet as ts
    S = ts.S
    INK = ts.INK
    atlas = ts.Atlas()
    W, H = 540, 960
    cv = Image.new("RGBA", (W * S, H * S), (23, 15, 11, 255))
    lane = LANES[key]
    props = PROPS[key]

    def P(x, y, z):
        sx, sy = project(x, y, z)
        return (sx * S, sy * S)

    def poly(d, pts3, fill, ink=True, width=1.4):
        d.polygon([P(*p) for p in pts3], fill=fill, outline=INK if ink else None, width=round(width * S) if ink else 0)

    def flat(d, pts2, z, fill, ink=True):
        poly(d, [(x, y, z) for x, y in pts2], fill, ink)

    def disc(d, x, y, z, r, fill, n=32):
        flat(d, [(x + r * math.cos(2 * math.pi * i / n), y + r * math.sin(2 * math.pi * i / n)) for i in range(n)], z, fill)

    bw, bh = atlas.size("backdrop")
    _, foot = project(0, WALL_Y, 0)
    atlas.place(cv, "backdrop", 0, foot - bh * W / bw, W / bw)
    d = ImageDraw.Draw(cv)
    flat(d, [(-1400, YN - 900), (1400, YN - 900), (1400, WALL_Y), (-1400, WALL_Y)], 0, COL["floor"], ink=False)
    for gy in range(int(YN - 900), int(WALL_Y), 40):
        d.line([P(-1400, gy, 0), P(1400, gy, 0)], fill=COL["floor_line"], width=S)
    for x, animal, mood in zip(SEATS["xs"], ("fox", "bear", "cat"), ("waiting", "annoyed", "happy")):
        sx, sy = project(x, SEATS["y"], SEATS["z"])
        atlas.place(cv, f"cust:{animal}:{mood}", sx, sy, 1.0)
    atlas.place(cv, "cust:tanuki:waiting", 453, foot - 4, 0.8)
    d = ImageDraw.Draw(cv)
    C = COUNTER
    poly(d, [(-C["x"], C["y0"], 0), (C["x"], C["y0"], 0), (C["x"], C["y0"], C["h"]), (-C["x"], C["y0"], C["h"])], COL["counter_side"])
    flat(d, [(-C["x"], C["y0"]), (C["x"], C["y0"]), (C["x"], C["y1"]), (-C["x"], C["y1"])], C["h"], COL["counter"])
    for x in TRAY["xs"]:
        disc(d, x, TRAY["y"], C["h"] + 0.5, TRAY["r"], COL["hole"])

    # The belt: the outer wall, then the top as nested outlines (rail, band, rail), slats; no seams.
    oe = belt_edge(HB)
    poly(d, [(x, y, BELT_H) for x, y in oe] + [(x, y, 0) for x, y in reversed(oe)], COL["body"], ink=False)
    d.line([P(x, y, 0) for x, y in oe] + [P(*oe[0], 0)], fill=INK, width=round(1.4 * S))
    flat(d, oe, BELT_H, COL["rail"])
    flat(d, belt_edge(HB - RAIL_W), BELT_H, COL["band"], ink=False)
    for i in range(36):
        f = i / 36 + 0.013
        ax, ay = lap_point(f)
        bx, by = lap_point(f + 0.002)
        a = math.atan2(by - ay, bx - ax) + math.pi / 2
        h = BAND * 0.42
        d.line([P(ax - math.cos(a) * h, ay - math.sin(a) * h, BELT_H), P(ax + math.cos(a) * h, ay + math.sin(a) * h, BELT_H)],
               fill=COL["slat"], width=round(1.2 * S))
    flat(d, belt_edge(-HB + RAIL_W), BELT_H, COL["rail"], ink=False)
    ie = belt_edge(-HB)
    # The station's top (meets the inner rail), then the lane cut into it: its walls, its mat, the gap under the belt.
    flat(d, ie, TOP, COL["steel"])
    for x0, x1, y0, y1 in lane["rects"]:
        flat(d, [(x0, y0), (x1, y0), (x1, y1), (x0, y1)], TOP, COL["steel_side"], ink=False)
    for x0, x1, y0, y1 in lane["rects"]:
        flat(d, [(x0, y0), (x1, y0), (x1, y1), (x0, y1)], FLOOR, COL["mat"], ink=False)
        for gx in range(int(x0) + 6, int(x1), 8):
            d.line([P(gx, y0, FLOOR), P(gx, y1, FLOOR)], fill=COL["mat_line"], width=1)
    run, a, b = lane["gap"]
    if run == "far":
        quad = [(a, FY, FLOOR), (b, FY, FLOOR), (b, FY, BELT_H), (a, FY, BELT_H)]
    else:
        quad = [(RX, a, FLOOR), (RX, b, FLOOR), (RX, b, BELT_H), (RX, a, BELT_H)]
    poly(d, quad, COL["gap"])
    for x0, x1, y0, y1 in lane["rects"]:
        d.line([P(x0, y0, TOP), P(x0, y1, TOP)], fill=INK, width=round(1.4 * S))
        d.line([P(x1, y0, TOP), P(x1, y1, TOP)], fill=INK, width=round(1.4 * S))
    # Props on the back part of the station.
    x0, x1, y0, y1 = props["sink"]
    flat(d, [(x0, y0), (x1, y0), (x1, y1), (x0, y1)], TOP + 2.5, COL["sink"])
    flat(d, [(x0 + 5, y0 + 5), (x1 - 5, y0 + 5), (x1 - 5, y1 - 5), (x0 + 5, y1 - 5)], TOP + 2.6, COL["steel_side"])
    tx = (x0 + x1) / 2
    d.line([P(tx, y1 + 8, TOP), P(tx, y1 + 8, TOP + 30), P(tx, y1 - 18, TOP + 30)], fill=INK, width=round(3 * S))
    for x, y in props["stacks"]:
        for j in range(6):
            disc(d, x, y, TOP + j * 3.2, 19, COL["plate"] if j % 3 != 2 else COL["rail"])
    x, y, r = props["tub"]
    poly(d, [(x + r * math.cos(t), y + r * math.sin(t), TOP) for t in [2 * math.pi * i / 32 for i in range(17)]]
         + [(x + r * math.cos(t), y + r * math.sin(t), TOP + 18) for t in [math.pi - 2 * math.pi * i / 32 for i in range(17)]],
         COL["tub"])
    disc(d, x, y, TOP + 18, r, (246, 244, 236))
    # The chef, then the front strip over his legs, the cutting board and the countdown sign on it.
    s = scale_at(CY)
    sx, sy = project(0, CY, FLOOR)
    atlas.place(cv, "chef:calm", sx, sy - CHEF_H * s * (1 - 0.48387), s)
    d = ImageDraw.Draw(cv)
    strip = [p for p in ie if p[1] < WY0] + [(RX, WY0), (-RX, WY0)]
    cx_, cy_ = sum(p[0] for p in strip) / len(strip), sum(p[1] for p in strip) / len(strip)
    strip.sort(key=lambda p: math.atan2(p[1] - cy_, p[0] - cx_))
    flat(d, strip, TOP, COL["steel"], ink=False)
    d.line([P(-RX + 2, WY0, TOP), P(-WX, WY0, TOP)], fill=INK, width=round(1.4 * S))
    d.line([P(WX, WY0, TOP), P(RX - 2, WY0, TOP)], fill=INK, width=round(1.4 * S))
    x0, x1, y0, y1 = BOARD
    flat(d, [(x0, y0), (x1, y0), (x1, y1), (x0, y1)], TOP + 4, COL["board"])
    gx, gy = project(SIGN[0], SIGN[1], TOP + 16)
    ts.rrect(d, (gx - 18, gy - 17, gx + 18, gy + 17), 5, fill=(110, 70, 42, 255))
    d.text((gx * S, gy * S), "6", font=ts.font(28 * S), fill=(246, 237, 218), anchor="mm")
    # Plates, far first.
    dishes = ["salmonNigiri", "california", "dragon", "philadelphia", "shrimpTempura", "salmonAvocado"]
    pl = [(y, x, i) for i, (x, y) in enumerate(spots()) if i not in (3, 7, 10)]
    for y, x, i in sorted(pl, reverse=True):
        px_, py_ = project(x, y, BELT_H)
        atlas.place(cv, f"plate:{dishes[i % len(dishes)]}:plain", px_, py_, scale_at(y))
    d = ImageDraw.Draw(cv)
    # The chef's bubble and the customers' bubbles (placeholders, as t17_world.compose), the top bar.
    hx, hy = project(0, CY, FLOOR + CHEF_H)
    bw_, bh_ = 92, 72
    by_ = hy - bh_ / 2 - 10
    d.polygon([((hx - 8) * S, (by_ + bh_ / 2 - 2) * S), ((hx + 8) * S, (by_ + bh_ / 2 - 2) * S), (hx * S, (by_ + bh_ / 2 + 12) * S)],
              fill="white", outline=INK)
    ts.rrect(d, (hx - bw_ / 2, by_ - bh_ / 2, hx + bw_ / 2, by_ + bh_ / 2), 14, fill="white")
    atlas.place(cv, "plate:california:plain", hx, by_, 0.62)
    for x, n in zip(SEATS["xs"] + [None], (3, 2, 1, 1)):
        if x is None:
            bx_, top_y, kk = 453, foot - 4 - 110 * 0.8 * 0.95, 0.8
        else:
            bx_, sy_ = project(x, SEATS["y"], SEATS["z"])
            top_y, kk = sy_ - 110 * 0.95, 1.0
        w, h = (n * 38 + 14) * kk, 50 * kk
        y = top_y - h / 2 - 8
        d.polygon([((bx_ - 6) * S, (y + h / 2 - 2) * S), ((bx_ + 6) * S, (y + h / 2 - 2) * S), (bx_ * S, (y + h / 2 + 9) * S)],
                  fill="white", outline=INK)
        ts.rrect(d, (bx_ - w / 2, y - h / 2, bx_ + w / 2, y + h / 2), 10 * kk, fill="white")
        for j in range(n):
            atlas.place(cv, "plate:salmonNigiri:plain", bx_ + (j - (n - 1) / 2) * 38 * kk, y, 16 * kk / 44)
    d.rectangle([0, 0, W * S, tw.TOP_Y * S], fill=(43, 58, 103, 255))
    return cv.resize((W, H), Image.LANCZOS).convert("RGB")


# ---- the plan --------------------------------------------------------------------------------------------------

def plan(key):
    """Top-down at 1 px per world unit: x -270..270, y from YN - 110 (bottom) to WALL_Y (top)."""
    from PIL import Image, ImageDraw
    import t17_sheet as ts
    k = 2
    W, Y0 = 540, YN - 110
    H = int(WALL_Y - Y0)
    im = Image.new("RGB", (W * k, H * k), COL["floor"])
    d = ImageDraw.Draw(im)
    INK = ts.INK

    def Q(x, y):
        return ((x + 270) * k, (WALL_Y - y) * k)

    def pg(pts, fill, ink=True, w=1.4):
        d.polygon([Q(*p) for p in pts], fill=fill, outline=INK if ink else None, width=round(w * k) if ink else 0)

    def circ(x, y, r, fill, ink=INK, w=1.2):
        d.ellipse([Q(x - r, y + r), Q(x + r, y - r)], fill=fill, outline=ink, width=round(w * k))

    for gy in range(int(Y0), int(WALL_Y), 40):
        d.line([Q(-270, gy), Q(270, gy)], fill=COL["floor_line"], width=k)
    d.rectangle([Q(-270, WALL_Y), Q(270, WALL_Y - 14)], fill=(150, 112, 80))
    C = COUNTER
    pg([(-C["x"], C["y0"]), (C["x"], C["y0"]), (C["x"], C["y1"]), (-C["x"], C["y1"])], COL["counter"])
    for x in TRAY["xs"]:
        circ(x, TRAY["y"], TRAY["r"], COL["hole"])
    for x in SEATS["xs"]:
        circ(x, SEATS["y"] + 40, 30, (180, 150, 120))
    f = ts.font(14 * k)
    for x, name in zip(SEATS["xs"], ("seat", "seat", "seat")):
        d.text(Q(x, SEATS["y"] + 40), name, font=f, fill=COL["text"], anchor="mm")
    pg(belt_edge(HB), COL["rail"])
    pg(belt_edge(HB - RAIL_W), COL["band"], ink=False)
    for i in range(36):
        fr = i / 36 + 0.013
        ax, ay = lap_point(fr)
        bx, by = lap_point(fr + 0.002)
        a = math.atan2(by - ay, bx - ax) + math.pi / 2
        h = BAND * 0.42
        d.line([Q(ax - math.cos(a) * h, ay - math.sin(a) * h), Q(ax + math.cos(a) * h, ay + math.sin(a) * h)], fill=COL["slat"], width=k)
    pg(belt_edge(-HB + RAIL_W), COL["rail"], ink=False)
    pg(belt_edge(-HB), COL["steel"])
    lane = LANES[key]
    for x0, x1, y0, y1 in lane["rects"]:
        pg([(x0, y0), (x1, y0), (x1, y1), (x0, y1)], COL["mat"], ink=False)
        for gx in range(int(x0) + 6, int(x1), 8):
            d.line([Q(gx, y0), Q(gx, y1)], fill=COL["mat_line"], width=1)
    # The gap under the belt: hatched across the run, an arrow out.
    run, a, b = lane["gap"]
    if run == "far":
        box = [(a, FY - 2), (b, FY - 2), (b, YF + HB + 2), (a, YF + HB + 2)]
        arrow = [(0, FY - 30), (0, YF + HB + 18)]
    else:
        box = [(RX - 2, a), (BELT_WH + HB + 2, a), (BELT_WH + HB + 2, b), (RX - 2, b)]
        arrow = [(RX - 30, (a + b) / 2), (BELT_WH + HB + 40, (a + b) / 2)]
    from PIL import Image as _I, ImageDraw as _D
    hatch = _I.new("L", im.size, 0)
    hd = _D.Draw(hatch)
    for t in range(-im.size[1], im.size[0], 14):
        hd.line([(t, im.size[1]), (t + im.size[1], 0)], fill=255, width=k)
    clip = _I.new("L", im.size, 0)
    _D.Draw(clip).polygon([Q(*p) for p in box], fill=255)
    from PIL import ImageChops
    im.paste(COL["note"], (0, 0), ImageChops.multiply(hatch, clip))
    d = ImageDraw.Draw(im)
    d.polygon([Q(*p) for p in box], outline=COL["note"], width=round(2.4 * k))
    ax0, ay0 = Q(*arrow[0])
    ax1, ay1 = Q(*arrow[1])
    d.line([(ax0, ay0), (ax1, ay1)], fill=COL["note"], width=round(3 * k))
    ang = math.atan2(ay1 - ay0, ax1 - ax0)
    for s_ in (2.6, -2.6):
        d.line([(ax1, ay1), (ax1 - 14 * k * math.cos(ang + s_ / 6), ay1 - 14 * k * math.sin(ang + s_ / 6))], fill=COL["note"], width=round(3 * k))
    # Props.
    p = PROPS[key]
    x0, x1, y0, y1 = p["sink"]
    pg([(x0, y0), (x1, y0), (x1, y1), (x0, y1)], COL["sink"])
    pg([(x0 + 5, y0 + 5), (x1 - 5, y0 + 5), (x1 - 5, y1 - 5), (x0 + 5, y1 - 5)], COL["steel_side"])
    for x, y in p["stacks"]:
        circ(x, y, 19, COL["plate"])
    x, y, r = p["tub"]
    circ(x, y, r, COL["tub"])
    circ(x, y, r - 4, (246, 244, 236))
    x0, x1, y0, y1 = BOARD
    pg([(x0, y0), (x1, y0), (x1, y1), (x0, y1)], COL["board"])
    sx_, sy_ = Q(*SIGN)
    d.rounded_rectangle([sx_ - 14 * k, sy_ - 10 * k, sx_ + 14 * k, sy_ + 10 * k], 4 * k, fill=(110, 70, 42), outline=INK)
    # The chef: his shoulders from above, his hat.
    d.ellipse([Q(-40, CY + 22), Q(40, CY - 22)], fill=(250, 250, 248), outline=INK, width=round(1.4 * k))
    circ(0, CY, 18, (255, 255, 255))
    d.text(Q(0, CY + 40), "chef", font=ts.font(15 * k), fill=(246, 237, 218), anchor="mm")
    # Plates at their spots, outlines only, at scale 1 (on screen 0.92 to 1.20 of this).
    for i, (x, y) in enumerate(spots()):
        if i in (3, 7, 10):
            continue
        d.ellipse([Q(x - 46.6, y + 46.6), Q(x + 46.6, y - 46.6)], outline=(170, 60, 60), width=round(1.6 * k))
    # Numbers.
    fn = ts.font(15 * k)
    ln = sum(max(x1 - x0, y1 - y0) for x0, x1, y0, y1 in lane["rects"])
    d.text(Q(-262, YN - 96), f"lane {2 * WX} wide, {ln:.0f} long; belt band {BAND:.0f}, plates 93 (drawn 86 to 112)",
           font=fn, fill=(246, 237, 218))
    return im.resize((W, H), Image.LANCZOS)


# ---- side cuts of the gap --------------------------------------------------------------------------------------

def cuts():
    """Two side cuts across the belt where the lane meets it (u across the belt, z up), 2 px per world unit: A steps
    down into a passage under the belt; B the belt on legs, open under it, no steps (the chef crawls)."""
    from PIL import Image, ImageDraw
    import t17_sheet as ts
    k = 2
    W, H = 540, 300
    INK = ts.INK
    out = []
    bu0, bu1 = 200, 200 + BAND  # the belt across u
    for name in ("steps", "legs"):
        im = Image.new("RGB", (W * k, H * k), COL["paper"])
        d = ImageDraw.Draw(im)

        def Q(u, z):
            return ((u + 40) * k, (190 - z) * k)

        def rect(u0, z0, u1, z1, fill, ink=True):
            (x0, y0), (x1, y1) = Q(u0, z0), Q(u1, z1)
            d.rectangle([min(x0, x1), min(y0, y1), max(x0, x1), max(y0, y1)], fill=fill, outline=INK if ink else None,
                        width=k if ink else 0)

        # The ground's top edge from the station (left) to the kitchen side (right).
        if name == "steps":
            drop = CROUCH_H - BAND_UNDER
            prof = [(-40, TOP), (0, TOP), (0, FLOOR)]
            n = 6
            for i in range(n):  # down from u 80 to bu0
                u = 80 + i * (bu0 - 80) / n
                prof += [(u, FLOOR - i * (drop + FLOOR) / n), (u, FLOOR - (i + 1) * (drop + FLOOR) / n)]
            prof += [(bu1, -drop)]
            for i in range(n):  # up on the kitchen side
                u = bu1 + i * 110 / n
                prof += [(u, -drop + i * drop / n), (u, -drop + (i + 1) * drop / n)]
            prof += [(500, 0)]
        else:
            prof = [(-40, TOP), (0, TOP), (0, FLOOR), (bu1 + 40, FLOOR), (bu1 + 40, 0), (500, 0)]
        poly = [Q(u, z) for u, z in prof] + [Q(500, -110), Q(-40, -110)]
        d.polygon(poly, fill=COL["floor"])
        d.line([Q(u, z) for u, z in prof], fill=INK, width=k)
        rect(-40, TOP, 0, -110, COL["steel_side"])
        # The belt: rails and band on top, the body down to BAND_UNDER, legs (B) or the passage's open frame (A).
        rect(bu0, BELT_H + RAIL_H, bu1, BELT_H, COL["rail"])
        rect(bu0, BELT_H, bu1, BAND_UNDER, COL["body"])
        for u in (bu0 + 4, bu1 - 8):
            rect(u, BAND_UNDER, u + 4, 0 if name == "legs" else BAND_UNDER - 1, COL["body"], ink=False)

        def figure(u, z, h, col):
            d.rectangle([Q(u - 14, z + h)[0], Q(u - 14, z + h)[1], Q(u + 14, z)[0], Q(u + 14, z)[1]], outline=col, width=round(1.6 * k))
            c = Q(u, z + h + 11)
            d.ellipse([c[0] - 11 * k, c[1] - 11 * k, c[0] + 11 * k, c[1] + 11 * k], outline=col, width=round(1.6 * k))
        figure(30, FLOOR, CHEF_H - 22, INK)
        if name == "steps":
            figure((bu0 + bu1) / 2, -drop, CROUCH_H - 22, COL["note"])
            label = f"A  Steps down: floor {drop} lower under the belt; he crouches"
        else:
            x0, y0 = Q((bu0 + bu1) / 2 - 50, FLOOR + 20)
            x1, y1 = Q((bu0 + bu1) / 2 + 40, FLOOR)
            d.rectangle([x0, y0, x1, y1], outline=COL["note"], width=round(1.6 * k))
            label = f"B  Belt on legs, no steps: {BAND_UNDER - FLOOR} px high; he crawls"
        d.text((10 * k, 8 * k), label, font=ts.font(14 * k), fill=COL["text"])
        d.text(Q(-36, TOP + 24), "station", font=ts.font(13 * k), fill=COL["text"])
        d.text(Q(bu0 + 30, BELT_H + 26), "belt", font=ts.font(13 * k), fill=COL["text"])
        d.text(Q(380, 40), "kitchen side", font=ts.font(13 * k), fill=COL["text"])
        out.append(im.resize((W, H), Image.LANCZOS))
    return out


def sheet():
    from PIL import Image, ImageDraw
    import t17_sheet as ts
    keys = list(LANES)
    gap, head = 20, 70
    ph = int(WALL_Y - (YN - 110))
    Wc = 540
    sh = Image.new("RGB", (gap + len(keys) * (Wc + gap), head + ph + 16 + 960 + 30 + 300 + gap), COL["paper"])
    d = ImageDraw.Draw(sh)
    for i, key in enumerate(keys):
        x = gap + i * (Wc + gap)
        d.text((x, 10), LANES[key]["title"], font=ts.font(24), fill=COL["text"])
        d.text((x, 40), LANES[key]["sub"], font=ts.font(17), fill=(90, 70, 60))
        sh.paste(plan(key), (x, head))
        sh.paste(screen(key), (x, head + ph + 16))
    y = head + ph + 16 + 960 + 30
    for j, im in enumerate(cuts()):
        sh.paste(im, (gap + j * (Wc + gap), y))
    m = measure()
    d.text((gap + 2 * (Wc + gap), y + 10), "The gap under the belt (side cuts, left)", font=ts.font(20), fill=COL["text"])
    notes = [f"Far run to the customers' counter: {m['far_run_to_counter']} px,",
             "so a passage under the far run leads nowhere",
             "unless the counter moves back.",
             f"A crouched chef needs the floor {m['drop_needed_for_crouch']} px lower",
             "under a band 28 px off the floor.",
             f"Plates {m['plates_px'][0]:.0f} to {m['plates_px'][1]:.0f} px, lap {m['lap']}: as today in all three."]
    for j, t in enumerate(notes):
        d.text((gap + 2 * (Wc + gap), y + 44 + j * 28), t, font=ts.font(17), fill=COL["text"])
    out = os.path.join(ROOT, "docs", "design", "sb-t17-sketch.png")
    sh.save(out, optimize=True)
    print(out, sh.size)


if __name__ == "__main__":
    cmd = sys.argv[1]
    if cmd == "measure":
        print(measure())
    elif cmd == "sheet":
        sheet()
