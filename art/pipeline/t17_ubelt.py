"""SB-T17 chat 4: the belt as a U open to the kitchen (SB-T17-Q16), the layout options measured and drawn as a
schematic at game size on chat 3's camera (t17_world.py: the same f, cz, H0, the same customers' counter and wall).

  python art/pipeline/t17_ubelt.py measure      # every option's numbers
  python art/pipeline/t17_ubelt.py sheet        # docs/design/sb-t17-ubelt.png

The options (OPTIONS below):
  right2, left2  the kitchen on the right (left): one loop folded into a U of two lanes, out along the outer lane round
                 three sides, a hairpin turn at the kitchen end, back along the inner lane, a hairpin back; plates on
                 both lanes. The chef stands in a lane that runs in from the kitchen between the station's counters.
  near2          the kitchen on the player's side: the same fold with the U's arms up the screen's sides; two lanes on
                 each side leave no room for the station at today's size, so the whole belt is drawn smaller (u).
  right1         the kitchen on the right, one lane: today's closed loop made narrower, its right run passing the
                 kitchen's pass counter, the chef behind that counter outside the loop; the loop's middle a counter.
Not drawn: the kitchen on the far side, between the belt and the customers' counter.

Draw order: wall, customers, their counter, floor and kitchen floor, belt walls, band, rails, station, plates behind
the chef, the chef, everything nearer than him, the plates in front, bubbles. Placeholder bubbles and top bar as in
t17_world.compose. One world unit is one design px at scale 1; the core's lap is 16 s (src/core/tuning.ts).
"""
import math, os, sys

HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, HERE)
import t17_world as tw  # noqa: E402
from t17_world import CAM, project, scale_at, BELT_H, RAIL_H, YN, YF, COUNTER, TRAY, SEATS, WALL_Y  # noqa: E402

ROOT = tw.ROOT
OUT = os.path.join(ROOT, "art", "work", "t17", "ubelt")
LAP_S = 16.0
PLATE_W, PLATE_H = 93.18, 66.82  # the plate frame at scale 1 (atlas)
B0 = 104.0  # a lane's width (today's band)
STATION_TOP = 48
Y0, Y1 = YN - B0 / 2, YF + B0 / 2  # the belt's outer edges in depth today (near, far)
X0 = tw.BELT_WH + B0 / 2  # today's outer half width (217)

OPTIONS = {
    "right2": {"title": "A  Kitchen right, two lanes", "sub": "one loop folded into a U; the chef in a lane from the kitchen",
               "kind": "fold", "open": "right", "u": 1.0},
    "left2": {"title": "B  Kitchen left, two lanes", "sub": "A mirrored", "kind": "fold", "open": "left", "u": 1.0},
    "near2": {"title": "C  Kitchen on your side, two lanes", "sub": "the U open towards you; drawn smaller to fit",
              "kind": "fold", "open": "near", "u": None},
    "right1": {"title": "D  Kitchen right, one lane", "sub": "today's loop narrower; the chef outside it, behind the pass",
               "kind": "single", "open": "right", "u": 1.0},
}


# ---- geometry ------------------------------------------------------------------------------------------------------

def arc_pts(cx, cy, r, a0, a1, step=4.0):
    n = max(2, int(abs(a1 - a0) * r / step) + 1)
    return [(cx + r * math.cos(a0 + (a1 - a0) * i / (n - 1)), cy + r * math.sin(a0 + (a1 - a0) * i / (n - 1))) for i in range(n)]


def line_pts(a, b, step=4.0):
    n = max(2, int(math.dist(a, b) / step) + 1)
    return [(a[0] + (b[0] - a[0]) * i / (n - 1), a[1] + (b[1] - a[1]) * i / (n - 1)) for i in range(n)]


def join(*parts):
    out = []
    for p in parts:
        for q in p:
            if not out or math.dist(out[-1], q) > 1e-6:
                out.append(q)
    return out


def u_lane(lu_end, hv, base_u, r):
    """An open U in the local frame (u along the arms towards the kitchen, v across): from (lu_end, -hv) along the
    arm to the base at u = base_u, round, along the base, round, out to (lu_end, +hv)."""
    return join(line_pts((lu_end, -hv), (base_u + r, -hv)),
                arc_pts(base_u + r, -hv + r, r, -math.pi / 2, -math.pi),
                line_pts((base_u, -hv + r), (base_u, hv - r)),
                arc_pts(base_u + r, hv - r, r, math.pi, math.pi / 2),
                line_pts((base_u + r, hv), (lu_end, hv)))


def fold_loop(Lu, Hv, B, r_o):
    """The folded loop in the local frame: footprint u 0..Lu (open at Lu), v -Hv..Hv (outer edges)."""
    u_end = Lu - B
    outer = u_lane(u_end, Hv - B / 2, B / 2, r_o)
    inner = u_lane(u_end, Hv - 1.5 * B, 1.5 * B, r_o - B)
    hp_far = arc_pts(u_end, Hv - B, B / 2, math.pi / 2, -math.pi / 2)  # outer +v end -> inner +v end, via u_end + B/2
    hp_near = arc_pts(u_end, -Hv + B, B / 2, math.pi / 2, -math.pi / 2)  # inner -v end -> outer -v end
    return join(outer, hp_far, list(reversed(inner)), hp_near)


def rect_loop(x0, x1, y0, y1, r):
    """A closed rounded rectangle centre line (world x, y), clockwise seen from above with y away."""
    return join(line_pts((x1 - r, y0), (x0 + r, y0)), arc_pts(x0 + r, y0 + r, r, -math.pi / 2, -math.pi),
                line_pts((x0, y0 + r), (x0, y1 - r)), arc_pts(x0 + r, y1 - r, r, math.pi, math.pi / 2),
                line_pts((x0 + r, y1), (x1 - r, y1)), arc_pts(x1 - r, y1 - r, r, math.pi / 2, 0),
                line_pts((x1, y1 - r), (x1, y0 + r)), arc_pts(x1 - r, y0 + r, r, 0, -math.pi / 2))


class Layout:
    """One option's world: the loop's centre line (closed polyline, world x, y), the lane width B, the plate scale u,
    the station's boxes, the lane (mat), the chef's feet, the kitchen floor's rectangle."""

    def __init__(self, key):
        o = OPTIONS[key]
        self.key, self.o = key, o
        u = o["u"]
        if o["kind"] == "fold" and o["open"] in ("right", "left"):
            u = 1.0
            B = B0 * u
            Lu, Hv = 2 * X0, (Y1 - Y0) / 2
            yc = (Y0 + Y1) / 2
            loc = fold_loop(Lu, Hv, B, 130)
            sgn = 1 if o["open"] == "right" else -1
            self.path = [(sgn * (-X0 + a), yc + b) for a, b in loc]
            # The interior between the arms: depth Y0 + 2B .. Y1 - 2B; the station from the base's inner edge to the
            # arms' ends; a lane 80 deep from the kitchen edge in, the chef at its inner end.
            iy0, iy1 = Y0 + 2 * B, Y1 - 2 * B
            ix_base = -X0 + 2 * B
            ix_end = X0 + 120  # off screen in the kitchen
            lane0 = iy0 + 70
            lane1 = lane0 + 84
            chef_x = 70
            self.boxes = [  # (x0, x1, y0, y1, z top, material, layer) in the right-open frame, mirrored below
                (ix_base, X0 - B, lane1, iy1, STATION_TOP, "steel", "back"),
                (ix_base, chef_x - 70, lane0, lane1, STATION_TOP, "steel", "back"),
                (ix_base, X0 - B, iy0, lane0, STATION_TOP, "steel", "front"),
            ]
            self.lane = (chef_x - 70, ix_end, lane0, lane1)
            self.kitchen = (X0, X0 + 600, Y0 - 400, Y1)
            self.chef = (chef_x, lane0 + 12, 0)
            self.props = {"sink": (ix_base + 20, ix_base + 80, lane1 + 10, lane1 + 66), "tub": (ix_base + 50, lane0 - 36, 24),
                          "stacks": [(X0 - B - 40, lane1 + 40), (X0 - B - 80, lane1 + 40)], "board": (chef_x - 44, chef_x + 44, iy0 + 18, iy0 + 58)}
            if sgn < 0:
                self.mirror()
        elif o["kind"] == "fold":
            # near: arms up the sides, base along the far side, open towards the camera. Two lanes a side and room for
            # the chef's lane (120) between: world width 4B + 120 must fit today's 434 at the near edge.
            u = (2 * X0) / (4 * B0 + 120)
            B = B0 * u
            Hv = X0
            Lu = Y1 - Y0
            loc = fold_loop(Lu, Hv, B, 130 * u + 10)
            self.path = [(b, Y1 - a) for a, b in loc]  # u runs from the far edge towards the camera
            ix = X0 - 2 * B
            self.boxes = [(-ix, ix, Y1 - 2 * B - 120 * u, Y1 - 2 * B, STATION_TOP, "steel", "back")]
            self.lane = (-ix, ix, Y0 - 300, Y1 - 2 * B - 120 * u)
            self.kitchen = (-1400, 1400, Y0 - 900, Y0)
            self.chef = (0, Y1 - 2 * B - 120 * u - 40, 0)
            self.props = {"stacks": [(-ix + 22, Y1 - 2 * B - 40), (ix - 22, Y1 - 2 * B - 40)]}
        else:
            # single, right: the loop's outer edge x -217..113, the kitchen's pass counter beyond its right run.
            B = B0
            xr = X0 - B
            self.path = rect_loop(-X0 + B / 2, xr - B / 2, YN, YF, 80)
            self.path = list(reversed(self.path))
            ix0, ix1 = -X0 + B, xr - B
            cy = (YN + YF) / 2
            self.boxes = [(ix0, ix1, YN + B / 2, YF - B / 2, STATION_TOP, "steel", "back"),
                          (xr + 6, X0 + 300, cy - 96, cy - 20, STATION_TOP, "steel", "front")]
            self.lane = (xr + 6, X0 + 300, cy - 20, cy + 80)
            self.kitchen = (xr, X0 + 600, Y0 - 400, Y1)
            self.chef = (xr + 64, cy - 8, 0)
            self.props = {"sink": (ix0 + 14, ix0 + 74, cy + 30, cy + 86), "tub": (ix1 - 30, cy - 40, 24),
                          "stacks": [(ix0 + 30, YF - B / 2 - 40), (ix1 - 26, YF - B / 2 - 40)]}
        self.u, self.B = u, B
        self.cum = [0.0]
        for a, b in zip(self.path, self.path[1:] + self.path[:1]):
            self.cum.append(self.cum[-1] + math.dist(a, b))
        self.L = self.cum[-1]
        # The drop point (lap fraction 0): the path point nearest the chef, on the nearer lane.
        cx, cyy, _ = self.chef
        best = min(range(len(self.path)), key=lambda i: math.dist(self.path[i], (cx, cyy - 140)))
        self.d0 = self.cum[best]

    def mirror(self):
        self.boxes = [(-x1, -x0, y0, y1, z, m, l) for x0, x1, y0, y1, z, m, l in self.boxes]
        x0, x1, y0, y1 = self.lane
        self.lane = (-x1, -x0, y0, y1)
        x0, x1, y0, y1 = self.kitchen
        self.kitchen = (-x1, -x0, y0, y1)
        self.chef = (-self.chef[0], self.chef[1], self.chef[2])
        p = self.props
        p["sink"] = (-p["sink"][1], -p["sink"][0], p["sink"][2], p["sink"][3])
        p["tub"] = (-p["tub"][0], p["tub"][1], p["tub"][2])
        p["stacks"] = [(-x, y) for x, y in p["stacks"]]
        p["board"] = (-p["board"][1], -p["board"][0], p["board"][2], p["board"][3])

    def at(self, d):
        """World (x, y) at distance d along the loop from the drop point."""
        d = (d + self.d0) % self.L
        lo, hi = 0, len(self.cum) - 1
        while hi - lo > 1:
            m = (lo + hi) // 2
            if self.cum[m] <= d:
                lo = m
            else:
                hi = m
        a, b = self.path[lo], self.path[(lo + 1) % len(self.path)]
        t = (d - self.cum[lo]) / max(1e-9, self.cum[lo + 1] - self.cum[lo])
        return a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t

    def spots(self, n=12, offset=0.0):
        return [self.at((i + 0.5) * self.L / n + offset) for i in range(n)]

    # ---- measurement --------------------------------------------------------------------------------------------
    def measure(self):
        u = self.u
        ws, speeds, gaps = [], [], []
        n = 12
        for k in range(60):
            off = k / 60 * self.L / n
            pts = self.spots(n, off)
            scr = []
            for x, y in pts:
                s = scale_at(y) * u
                sx, sy = project(x, y, BELT_H)
                scr.append((sx, sy, PLATE_W * s / 2, PLATE_H * s / 2))
                ws.append(PLATE_W * s)
                speeds.append(self.L / LAP_S * scale_at(y))
            for i in range(n):
                for j in range(i + 1, n):
                    ax, ay, aa, ab = scr[i]
                    bx, by, ba, bb = scr[j]
                    dx, dy = bx - ax, by - ay
                    dd = math.hypot(dx, dy)
                    th = math.atan2(dy, dx)

                    def rad(a, b):
                        return a * b / math.hypot(b * math.cos(th), a * math.sin(th))
                    gaps.append(dd - rad(aa, ab) - rad(ba, bb))
        # Screen extent of the belt's outer edge.
        xs, ys = [], []
        for x, y in self.path:
            sx, sy = project(x, y, BELT_H)
            xs.append(sx)
            ys.append(sy)
        cx, cy, cz = self.chef
        cs = scale_at(cy) * u
        hx, hy = project(cx, cy, cz + 155 * u)
        fx, fy = project(cx, cy, cz)
        return {"u": round(u, 3), "lap": round(self.L), "spacing_12": round(self.L / 12), "lap_vs_today": round(self.L / tw.lap_length(), 2),
                "plate_px": (round(min(ws), 1), round(max(ws), 1)),
                "speed_px_s": (round(min(speeds)), round(max(speeds))), "today_speed_px_s": (round(tw.lap_length() / LAP_S * 0.92), round(tw.lap_length() / LAP_S * 1.2)),
                "min_plate_gap_px": round(min(gaps), 1),
                "belt_centre_x": (round(min(xs)), round(max(xs))), "belt_centre_y": (round(min(ys)), round(max(ys))),
                "chef_screen": {"x": round(fx), "feet": round(fy), "hat": round(hy), "scale": round(cs, 3)}}


# ---- drawing --------------------------------------------------------------------------------------------------------
COL = {"floor": (104, 70, 46), "kitchen": (150, 150, 146), "kitchen_line": (128, 128, 124), "band": (240, 230, 208),
       "band_line": (196, 182, 156), "rail": (43, 58, 103), "body": (40, 52, 88), "steel": (200, 206, 210),
       "steel_side": (150, 158, 166), "mat": (44, 48, 47), "counter": (226, 196, 150), "counter_side": (196, 160, 112),
       "hole": (142, 100, 62), "sink": (120, 128, 136), "tub": (214, 176, 122), "board": (236, 220, 184), "plate": (240, 232, 214)}


def draw(lay, path_out):
    from PIL import Image, ImageDraw
    import t17_sheet as ts
    Sx = ts.S
    INK = ts.INK
    atlas = ts.Atlas()
    W, H = 540, 960
    cv = Image.new("RGBA", (W * Sx, H * Sx), (23, 15, 11, 255))
    u = lay.u

    def P(x, y, z):
        sx, sy = project(x, y, z)
        return (sx * Sx, sy * Sx)

    def poly(d, pts3, fill, outline=None, width=1.4):
        d.polygon([P(*p) for p in pts3], fill=fill, outline=outline, width=round(width * Sx) if outline else 0)

    def box(d, x0, x1, y0, y1, z0, z1, top, side, ink=True):
        o = INK if ink else None
        poly(d, [(x0, y0, z0), (x1, y0, z0), (x1, y0, z1), (x0, y0, z1)], side, o)  # the front face
        # a side face shows when it is off the camera's axis
        if x0 > 0:
            poly(d, [(x0, y0, z0), (x0, y1, z0), (x0, y1, z1), (x0, y0, z1)], side, o)
        if x1 < 0:
            poly(d, [(x1, y0, z0), (x1, y1, z0), (x1, y1, z1), (x1, y0, z1)], side, o)
        poly(d, [(x0, y0, z1), (x1, y0, z1), (x1, y1, z1), (x0, y1, z1)], top, o)

    def ellipse_w(d, cx, cy, z, r, fill, n=32):
        poly(d, [(cx + r * math.cos(2 * math.pi * i / n), cy + r * math.sin(2 * math.pi * i / n), z) for i in range(n)], fill, INK, 1.2)

    # The wall: the backdrop on the wall plane.
    bw, bh = atlas.size("backdrop")
    _, foot = project(0, WALL_Y, 0)
    atlas.place(cv, "backdrop", 0, foot - bh * W / bw, W / bw)
    d = ImageDraw.Draw(cv)
    # The floor and the kitchen floor (tiles).
    poly(d, [(-1400, YN - 900, 0), (1400, YN - 900, 0), (1400, WALL_Y, 0), (-1400, WALL_Y, 0)], COL["floor"])
    for gy in range(int(YN - 900), int(WALL_Y), 40):
        d.line([P(-1400, gy, 0), P(1400, gy, 0)], fill=(92, 62, 40), width=Sx)
    kx0, kx1, ky0, ky1 = lay.kitchen
    poly(d, [(kx0, ky0, 0), (kx1, ky0, 0), (kx1, ky1, 0), (kx0, ky1, 0)], COL["kitchen"])
    for gx in range(int(kx0), int(kx1), 36):
        d.line([P(gx, ky0, 0), P(gx, ky1, 0)], fill=COL["kitchen_line"], width=Sx)
    for gy in range(int(ky0), int(ky1), 36):
        d.line([P(kx0, gy, 0), P(kx1, gy, 0)], fill=COL["kitchen_line"], width=Sx)
    # Customers, then their counter over their lower half.
    for x, animal, mood in zip(SEATS["xs"], ("fox", "bear", "cat"), ("waiting", "annoyed", "happy")):
        sx, sy = project(x, SEATS["y"], SEATS["z"])
        atlas.place(cv, f"cust:{animal}:{mood}", sx, sy, 1.0)
    door_sx = 453
    atlas.place(cv, "cust:tanuki:waiting", door_sx, foot - 4, 0.8)
    d = ImageDraw.Draw(cv)
    C = COUNTER
    box(d, -C["x"], C["x"], C["y0"], C["y1"], 0, C["h"], COL["counter"], COL["counter_side"])
    for x in TRAY["xs"]:
        ellipse_w(d, x, TRAY["y"], C["h"] + 0.5, TRAY["r"], COL["hole"])

    # The belt: per segment of the centre line, the band's two edges.
    hb = lay.B / 2
    segs = []
    pts = lay.path
    for i in range(len(pts)):
        a, b = pts[i], pts[(i + 1) % len(pts)]
        dx, dy = b[0] - a[0], b[1] - a[1]
        ln = math.hypot(dx, dy) or 1
        nx, ny = -dy / ln, dx / ln
        segs.append(((a[0] + nx * hb, a[1] + ny * hb), (b[0] + nx * hb, b[1] + ny * hb),
                     (b[0] - nx * hb, b[1] - ny * hb), (a[0] - nx * hb, a[1] - ny * hb)))
    # Body walls (both edges, z 0..BELT_H), far first; then the band; then the rails.
    walls = []
    for q in segs:
        for e0, e1 in ((q[0], q[1]), (q[2], q[3])):
            walls.append(((e0[1] + e1[1]) / 2, e0, e1))
    for _, e0, e1 in sorted(walls, key=lambda w: -w[0]):
        poly(d, [(*e0, 0), (*e1, 0), (*e1, BELT_H), (*e0, BELT_H)], COL["body"])
    for q in segs:
        poly(d, [(*p, BELT_H) for p in q], COL["band"])
        d.line([P(*q[0], BELT_H), P(*q[3], BELT_H)], fill=COL["band"], width=Sx)
    # Slats every ~44 world px.
    nxt = 0.0
    for i, q in enumerate(segs):
        if lay.cum[i] >= nxt:
            d.line([P(*q[0], BELT_H), P(*q[3], BELT_H)], fill=COL["band_line"], width=Sx)
            nxt += 44 * u
    for k in (0, 2):
        line = [P(*segs[i][k], BELT_H + RAIL_H) for i in range(len(segs))]
        d.line(line + line[:1], fill=COL["rail"], width=round(5 * Sx * u), joint="curve")

    # The lane (mat) and the station's back boxes.
    lx0, lx1, ly0, ly1 = lay.lane
    poly(d, [(lx0, ly0, 0), (lx1, ly0, 0), (lx1, ly1, 0), (lx0, ly1, 0)], COL["mat"])
    for gx in range(int(lx0), int(lx1), 10):
        d.line([P(gx, ly0, 0.1), P(gx, ly1, 0.1)], fill=(30, 34, 33), width=1)
    def boxes(layer):
        for x0, x1, y0, y1, z, m, l in sorted(lay.boxes, key=lambda b: -b[3]):
            if l == layer:
                box(d, x0, x1, y0, y1, 0, z, COL[m], COL["steel_side"])
    boxes("back")
    p = lay.props
    if "sink" in p:
        x0, x1, y0, y1 = p["sink"]
        poly(d, [(x0, y0, STATION_TOP + 0.5), (x1, y0, STATION_TOP + 0.5), (x1, y1, STATION_TOP + 0.5), (x0, y1, STATION_TOP + 0.5)], COL["sink"], INK)
    for x, y in p.get("stacks", []):
        for j in range(5):
            ellipse_w(d, x, y, STATION_TOP + j * 3.2, 19, COL["plate"] if j % 3 != 2 else COL["rail"])
    if "tub" in p:
        x, y, r = p["tub"]
        ellipse_w(d, x, y, STATION_TOP + 16, r, COL["tub"])

    # Plates and the chef in depth order, the front boxes over the chef.
    dishes = ["salmonNigiri", "california", "dragon", "philadelphia", "shrimpTempura", "salmonAvocado"]
    items = []
    for i, (x, y) in enumerate(lay.spots(12)):
        if i in (3, 7, 10):
            continue
        items.append((y, "plate", x, i))
    cx, cy, cz = lay.chef
    items.append((cy, "chef", cx, 0))
    for y, kind, x, i in sorted(items, key=lambda t: -t[0]):
        if kind == "plate":
            sx, sy = project(x, y, BELT_H)
            atlas.place(cv, f"plate:{dishes[i % len(dishes)]}:plain", sx, sy, scale_at(y) * u)
        else:
            s = scale_at(cy) * u
            sx, sy = project(cx, cy, cz)
            atlas.place(cv, "chef:calm", sx, sy - 155 * s * (1 - 0.48387), s)
            d = ImageDraw.Draw(cv)
            boxes("front")
            if "board" in p:
                x0, x1, y0, y1 = p["board"]
                poly(d, [(x0, y0, STATION_TOP + 3), (x1, y0, STATION_TOP + 3), (x1, y1, STATION_TOP + 3), (x0, y1, STATION_TOP + 3)], COL["board"], INK)
            # The countdown sign on the front edge, right of the chef (left of him when he stands at the right edge).
            side = 1 if lay.o["kind"] == "single" else (-1 if cx > 0 else 1)
            gx, gy = project(cx + side * 75 * u, cy - 40, STATION_TOP + 16)
            ts.rrect(d, (gx - 18, gy - 17, gx + 18, gy + 17), 5, fill=(110, 70, 42, 255))
            d.text((gx * Sx, gy * Sx), "6", font=ts.font(28 * Sx), fill=(246, 237, 218), anchor="mm")
            # Plates nearer than the chef drawn after: re-sort handled by the loop order.
    d = ImageDraw.Draw(cv)
    # The chef's bubble over his head.
    s = scale_at(cy) * u
    hx, hy = project(cx, cy, cz + 155 * u)
    bw_, bh_ = 92, 72
    hx_b = min(max(hx, bw_ / 2 + 6), W - bw_ / 2 - 6)
    by_ = hy - bh_ / 2 - 10
    d.polygon([((hx - 8) * Sx, (by_ + bh_ / 2 - 2) * Sx), ((hx + 8) * Sx, (by_ + bh_ / 2 - 2) * Sx), (hx * Sx, (by_ + bh_ / 2 + 12) * Sx)],
              fill="white", outline=INK)
    ts.rrect(d, (hx_b - bw_ / 2, by_ - bh_ / 2, hx_b + bw_ / 2, by_ + bh_ / 2), 14, fill="white")
    atlas.place(cv, "plate:california:plain", hx_b, by_, 0.62)
    # Order bubbles over the customers (placeholders, as compose).
    for x, n in zip(SEATS["xs"] + [None], (3, 2, 1, 1)):
        if x is None:
            sx, top_y, kk = door_sx, foot - 4 - 110 * 0.8 * 0.95, 0.8
        else:
            sx, sy = project(x, SEATS["y"], SEATS["z"])
            top_y, kk = sy - 110 * 0.95, 1.0
        w, h = (n * 38 + 14) * kk, (2 * 16 + 18) * kk
        y = top_y - h / 2 - 8
        d.polygon([((sx - 6) * Sx, (y + h / 2 - 2) * Sx), ((sx + 6) * Sx, (y + h / 2 - 2) * Sx), (sx * Sx, (y + h / 2 + 9) * Sx)],
                  fill="white", outline=INK)
        ts.rrect(d, (sx - w / 2, y - h / 2, sx + w / 2, y + h / 2), 10 * kk, fill="white")
        for j in range(n):
            atlas.place(cv, "plate:salmonNigiri:plain", sx + (j - (n - 1) / 2) * 38 * kk, y, 16 * kk / 44)
    d.rectangle([0, 0, W * Sx, tw.TOP_Y * Sx], fill=(43, 58, 103, 255))
    out = cv.resize((W, H), Image.LANCZOS).convert("RGB")
    os.makedirs(os.path.dirname(path_out), exist_ok=True)
    out.save(path_out)
    return out


def sheet():
    from PIL import Image, ImageDraw
    import t17_sheet as ts
    keys = list(OPTIONS)
    gap, head, foot_h = 20, 70, 150
    sh = Image.new("RGB", (len(keys) * (540 + gap) + gap, head + 960 + foot_h), (243, 233, 216))
    d = ImageDraw.Draw(sh)
    for i, k in enumerate(keys):
        lay = Layout(k)
        m = lay.measure()
        im = draw(lay, os.path.join(OUT, f"{k}.png"))
        x = gap + i * (540 + gap)
        d.text((x, 10), OPTIONS[k]["title"], font=ts.font(24), fill=(40, 30, 25))
        d.text((x, 40), OPTIONS[k]["sub"], font=ts.font(17), fill=(90, 70, 60))
        sh.paste(im, (x, head))
        lines = [f"plates {m['plate_px'][0]:.0f} to {m['plate_px'][1]:.0f} px (bar 85; today 86 to 112)",
                 f"lap {m['lap']} world px, {m['lap_vs_today']}x today; 12 spots {m['spacing_12']} apart",
                 f"plates move {m['speed_px_s'][0]} to {m['speed_px_s'][1]} px/s (today {m['today_speed_px_s'][0]} to {m['today_speed_px_s'][1]})",
                 f"closest two plates: {m['min_plate_gap_px']:.0f} px apart (edge to edge)"]
        for j, t in enumerate(lines):
            d.text((x, head + 960 + 12 + j * 30), t, font=ts.font(18), fill=(40, 30, 25))
    out = os.path.join(ROOT, "docs", "design", "sb-t17-ubelt.png")
    sh.save(out, optimize=True)
    print(out, sh.size)


if __name__ == "__main__":
    cmd = sys.argv[1]
    if cmd == "measure":
        for k in OPTIONS:
            print(k, Layout(k).measure())
    elif cmd == "sheet":
        sheet()
    elif cmd == "one":
        draw(Layout(sys.argv[2]), os.path.join(OUT, sys.argv[2] + ".png"))
