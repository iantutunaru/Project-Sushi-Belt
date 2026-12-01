"""SB-T17 chat 3: the board in one-point perspective seen from about 40 degrees (SB-T17-Q8), in a world with real
proportions, and the chef station options from the reference photos (Q8, Q9).

  python art/pipeline/t17_world.py fit                       # the camera and the world's numbers, printed
  blender -b -P art/pipeline/t17_world.py -- --station steel|case|raised [--px 2] [--out art/work/t17/world/<station>]
  python art/pipeline/t17_world.py compose <station>          # the board with the game's sprites, 1 px per design px
  python art/pipeline/t17_world.py sheet                      # docs/design/sb-t17-stations.png

The world. One world unit is one design px at scale 1 (Blender: 100 per metre-unit). x to the right, y away from the
camera, z up, the floor at z 0. The camera is level (verticals stay upright) at (0, 0, CAM.cz), looking along +y, its
picture shifted down onto the board (lens shift), so the point seen at the belt's centre lies ELEV degrees below the
horizon. A point projects to the design screen as

  sx = 270 + f * x / y        sy = H0 + f * (cz - z) / y

and a sprite standing at depth y is drawn at scale f / y (its natural size at 1). So the game needs only f, cz, H0
and the world positions; `project` below is the code it will copy.

The fit (`fit`): a plate on the far run is drawn at S_FAR (86 px wide), on the near run at S_NEAR (112 px), the near
run's outer edge fills the screen's width with a few px to spare, the lap is as long as today's (12 spots about
134 world px apart; levels have 4 to 12 spots), and the near run's centre sits at design y NEAR_SY. Everything else
(the counter, the customers, the wall) is placed behind the far run in world units and lands where it lands.

Heights are real against the characters (not against the plates, which are drawn large on purpose): the chef sprite
is 155 px tall, his waist (the coat's belt) 47 px above his feet; the belt's top is at his hip (BELT_H 40), the work
surface a little higher. The customers are busts seated behind their counter.

Stations (`--station`), each from the reference photos (art/references/photos/chef_island--*, kaiten_belt--*):
  steel   the inner work counter at about belt height, stainless steel top with a sink, a rice tub, plate stacks and a
          cutting board, the chef in a well in its middle (chef_island 5843970284, kaiten_belt Seoul).
  case    a wooden island top with a glass fish case (neta case) along its front edge, the chef behind it placing the
          plates on its top shelf (chef_island tokyo-kaiten-sushi-japan-2010).
  raised  the user's sketch remade: a hinoki box whose rim stands well above the belt, its front wall showing, the
          chef on a raised floor inside; the rim dressed like a real station (cutting board, rice tub, plates).
The renders: <out>/board.png (everything), <out>/counter.png and <out>/front.png (that layer's objects only, RGBA, the
rest held out): the counter goes over the customers, the front over the chef.
"""
import json, math, os, sys

ROOT = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
WORK = os.path.join(ROOT, "art", "work", "t17", "world")
FRAMES = os.path.join(ROOT, "art", "work", "t17", "persp", "frames")

# ---- the fit ---------------------------------------------------------------------------------------------------
ELEV = 40.0
S_FAR, S_NEAR = 0.92, 1.20
BELT_D = 540  # the centre line's depth (far run to near run), world px
BELT_WH = 165  # the centre line's half width
BELT_R = 80
BAND = 104
BELT_H = 40  # the band's top above the floor
RAIL_H, RAIL_W = 4, 7
NEAR_SY = 885
SCREEN_W, TOP_Y, SCREEN_H = 540, 80, 960  # the render covers design y 80 (under the top bar) to 960


def fit():
    ratio = S_FAR / S_NEAR
    yf = BELT_D / (1 - ratio)
    yn = yf - BELT_D
    f = S_FAR * yf
    yc = (yn + yf) / 2
    cz = BELT_H + yc * math.tan(math.radians(ELEV))
    h0 = NEAR_SY - f * (cz - BELT_H) / yn
    return {"f": f, "cz": cz, "H0": h0, "Yn": yn, "Yf": yf}


CAM = fit()
YN, YF = CAM["Yn"], CAM["Yf"]


def project(x, y, z):
    """World point -> design screen point."""
    return 270 + CAM["f"] * x / y, CAM["H0"] + CAM["f"] * (CAM["cz"] - z) / y


def scale_at(y):
    return CAM["f"] / y


# The rest of the world, behind the far run (y grows away from the camera).
COUNTER = {"y0": YF + BAND / 2 + 22, "d": 118, "h": 50, "x": 420}  # front edge, depth, top height, half width
COUNTER["y1"] = COUNTER["y0"] + COUNTER["d"]
TRAY = {"xs": [-120, -40, 40, 120], "r": 34}
TRAY["y"] = COUNTER["y0"] + COUNTER["d"] * 0.48
SEATS = {"xs": [-205, -50, 105], "y": COUNTER["y1"] + 22, "z": COUNTER["h"] - 48}
WALL_Y = COUNTER["y1"] + 130
ISLAND = {"x": BELT_WH - BAND / 2 - 12, "y0": YN + BAND / 2 + 12, "y1": YF - BAND / 2 - 12}
CHEF_WAIST = 47  # px above his feet in the sprite at scale 1
# SB-T17-Q20, Q21: the chef's lane turns right at the back and goes down steps into a passage under the right run:
# its span along the run (y0, y1), the band's underside over it, the passage floor (a crouched chef, 95 px, fits under
# the band), the kitchen-side steps' end (x).
GAP = {"y0": YF - BAND / 2 - 162, "y1": YF - BAND / 2 - 70, "under": 28, "pit": -67, "kx1": BELT_WH + BAND / 2 + 55}

STATIONS = {
    # top: the work surface's height; floor: where the chef's feet are; chef_y: his depth (just behind the front strip)
    "steel": {"top": 48, "floor": -8, "front": 74},  # the top just above the rails (44), the chef's lane sunk
    "wood": {"top": 56, "floor": 0, "front": 74},  # steel's layout with a hinoki top (steel only in the sink)
    "case": {"top": 50, "floor": 22, "front": 78, "cut": 81},  # cut: the case's top shelf, not the island top
    "raised": {"top": 96, "floor": 40, "front": 40},
}


def chef_y(st):
    # Just behind the well's front edge: looking down at 40 degrees the edge cuts him about at the waist only when he
    # stands close to it (the cut drops about 0.87 px for every px he stands back).
    return ISLAND["y0"] + STATIONS[st]["front"] + 10


def lap_point(frac):
    """The belt's centre line at a lap fraction, in world (x, y): fraction 0 at the near run's middle, in front of the
    chef; clockwise on screen (left along the near run, away up the left side, right along the far run, back down).
    The same maths as src/view/beltPath.ts pointAt on the rect {left -WH, right WH, top -YF, bottom -YN}, y = -v."""
    left, right, top, bottom, r = -BELT_WH, BELT_WH, -YF, -YN, BELT_R
    w, h = right - left - 2 * r, bottom - top - 2 * r
    arc = math.pi * r / 2
    d = (frac % 1) * (2 * w + 2 * h + 2 * math.pi * r)
    cx = (left + right) / 2

    def corner(ccx, ccy, a):
        return ccx + r * math.cos(a), ccy + r * math.sin(a)

    segs = [(w / 2, lambda d: (cx - d, bottom)),
            (arc, lambda d: corner(left + r, bottom - r, math.pi / 2 + d / r)),
            (h, lambda d: (left, bottom - r - d)),
            (arc, lambda d: corner(left + r, top + r, math.pi + d / r)),
            (w, lambda d: (left + r + d, top)),
            (arc, lambda d: corner(right - r, top + r, -math.pi / 2 + d / r)),
            (h, lambda d: (right, top + r + d)),
            (arc, lambda d: corner(right - r, bottom - r, d / r)),
            (w / 2, lambda d: (right - r - d, bottom))]
    for length, fn in segs:
        if d <= length:
            x, v = fn(d)
            return x, -v
        d -= length
    x, v = segs[-1][1](segs[-1][0])
    return x, -v


def lap_length():
    w, h = 2 * BELT_WH - 2 * BELT_R, BELT_D - 2 * BELT_R
    return 2 * w + 2 * h + 2 * math.pi * BELT_R


def report():
    c = CAM
    print(f"camera: f {c['f']:.1f}  cz {c['cz']:.1f}  H0 {c['H0']:.1f}  near run y {YN:.1f}  far run y {YF:.1f}")
    print(f"  vertical view {2 * math.degrees(math.atan((SCREEN_H - TOP_Y) / 2 / c['f'])):.1f} deg; "
          f"view at the belt centre {math.degrees(math.atan((c['cz'] - BELT_H) / ((YN + YF) / 2))):.1f} deg down")
    L = lap_length()
    print(f"lap {L:.0f} world px, {L / 12:.0f} between 12 spots")
    ws = []
    for i in range(48):
        x, y = lap_point(i / 48)
        ws.append(93.2 * scale_at(y))
    print(f"plate width on screen {min(ws):.1f} to {max(ws):.1f} px")
    for name, (x, y, z) in {"near run centre": (0, YN, BELT_H), "near outer edge": (0, YN - BAND / 2, BELT_H),
                            "near outer edge, floor": (0, YN - BAND / 2, 0),
                            "near corner outer x": (-BELT_WH - BAND / 2, YN + BELT_R, BELT_H),
                            "far run centre": (0, YF, BELT_H), "far inner edge": (0, YF - BAND / 2, BELT_H),
                            "far outer edge": (0, YF + BAND / 2, BELT_H),
                            "counter front top": (0, COUNTER["y0"], COUNTER["h"]),
                            "counter back top": (0, COUNTER["y1"], COUNTER["h"]),
                            "tray hole 0": (TRAY["xs"][0], TRAY["y"], COUNTER["h"]),
                            "seat 0 card bottom": (SEATS["xs"][0], SEATS["y"], SEATS["z"]),
                            "wall foot": (0, WALL_Y, 0)}.items():
        sx, sy = project(x, y, z)
        print(f"  {name:24s} world ({x:7.1f} {y:7.1f} {z:5.1f})  screen ({sx:6.1f} {sy:6.1f})  scale {scale_at(y):.3f}")
    for st, v in STATIONS.items():
        y = chef_y(st)
        s = scale_at(y)
        hx, hy = project(0, y, v["floor"] + 155)
        wx, wy = project(0, y, v["floor"] + CHEF_WAIST)
        _, rim = project(0, ISLAND["y0"] + v["front"], v.get("cut", v["top"]))
        cut = CAM["cz"] - (rim - CAM["H0"]) * y / CAM["f"]
        _, far_in = project(0, YF - BAND / 2, BELT_H)
        print(f"  {st:7s} chef y {y:.0f} scale {s:.3f}: hat top sy {hy:.0f}, waist {wy:.0f}, front rim {rim:.0f} (cuts him {cut - v['floor']:.0f} px above his feet); "
              f"far run inner edge {far_in:.0f} (gap {hy - far_in:.0f})")


# ---- Blender ----------------------------------------------------------------------------------------------------

def blender_main():
    import bpy
    import bmesh
    from mathutils import Vector
    from bpy_extras.object_utils import world_to_camera_view
    sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
    import t17_board as tb

    argv = sys.argv[sys.argv.index("--") + 1:] if "--" in sys.argv else []
    opt = {"--station": "steel", "--px": "2", "--out": None, "--lane": "none", "--holes": "1"}
    for i in range(0, len(argv), 2):
        opt[argv[i]] = argv[i + 1]
    st = opt["--station"]
    S = STATIONS[st]
    px = float(opt["--px"])
    lane = opt["--lane"] if st == "steel" else "none"
    out_dir = os.path.join(ROOT, opt["--out"]) if opt["--out"] else os.path.join(WORK, st + ("" if lane == "none" else "_" + lane))
    os.makedirs(out_dir, exist_ok=True)

    bpy.ops.wm.read_factory_settings(use_empty=True)
    sc = bpy.context.scene
    tb.LOOK = "toon"
    U = 100.0
    layer_of = {}
    M = tb.material
    mats = {
        "band": M("band", (234, 221, 196), (246, 237, 218), "paper", 40.0),
        "rail": M("rail", (43, 58, 103)),
        "belt_side": M("belt_side", (40, 52, 88), (56, 68, 104), "paper", 20.0),
        "floor": M("floor", (104, 70, 46), (122, 84, 56), "grain", 0.45),
        "hinoki": M("hinoki", (226, 196, 150), (238, 212, 170), "grain", 0.9),
        "hinoki_v": M("hinoki_v", (204, 168, 120), (218, 184, 136), "vgrain", 1.4),
        "dark_wood": M("dark_wood", (92, 58, 38), (108, 70, 46), "vgrain", 1.2),
        "steel": M("steel", (196, 202, 206), (214, 220, 224), "paper", 6.0),
        "steel_dark": M("steel_dark", (150, 158, 166)),
        "well": M("well", (120, 86, 58)),
        "duckboard": M("duckboard", (170, 130, 86), (186, 146, 100), "grain", 3.0),
        "tray_hole": M("tray_hole", (142, 100, 62)),
        "rice_tub": M("rice_tub", (214, 176, 122), (226, 190, 138), "vgrain", 2.0),
        "copper": M("copper", (176, 104, 60)),
        "rice": M("rice", (246, 244, 236)),
        "plate_cream": M("plate_cream", (240, 232, 214)),
        "plate_indigo": M("plate_indigo", (52, 70, 120)),
        "board": M("board", (232, 214, 176), (240, 224, 190), "grain", 2.5),
        "salmon": M("salmon", (240, 128, 92)),
        "tuna": M("tuna", (196, 52, 60)),
        "white_fish": M("white_fish", (242, 236, 226)),
        "leaf": M("leaf", (92, 150, 76)),
        # SB-T17-Q24, Q25: light treads over dark risers (the pass merged same-coloured steps into a box); the sink's
        # basin in steel with a blue-grey bottom (a brown bottom was painted as wood).
        "tread": M("tread", (232, 204, 158), (242, 218, 176), "grain", 3.0),
        "riser": M("riser", (112, 74, 48)),
        "sink_rim": M("sink_rim", (214, 220, 226)),
        "sink_in": M("sink_in", (132, 142, 152)),
        "water": M("water", (78, 96, 116)),
    }
    rub = bpy.data.materials.new("rubber")
    rub.use_nodes = True
    rn = rub.node_tree
    for n in list(rn.nodes):
        if n.type != "OUTPUT_MATERIAL":
            rn.nodes.remove(n)
    rco, rck, rem = rn.nodes.new("ShaderNodeTexCoord"), rn.nodes.new("ShaderNodeTexChecker"), rn.nodes.new("ShaderNodeEmission")
    rck.inputs["Scale"].default_value = 1.0
    rck.inputs["Color1"].default_value = tb.srgb((52, 58, 56))
    rck.inputs["Color2"].default_value = tb.srgb((30, 34, 33))
    mp = rn.nodes.new("ShaderNodeMapping")
    mp.inputs["Scale"].default_value = (12.0, 12.0, 12.0)  # about 8 design px squares (1 unit = 100 px)
    rn.links.new(rco.outputs["Object"], mp.inputs["Vector"])
    rn.links.new(mp.outputs["Vector"], rck.inputs["Vector"])
    rn.links.new(rck.outputs["Color"], rem.inputs["Color"])
    rn.links.new(rem.outputs["Emission"], [n for n in rn.nodes if n.type == "OUTPUT_MATERIAL"][0].inputs["Surface"])
    mats["rubber"] = rub
    glass = bpy.data.materials.new("glass")
    glass.use_nodes = True
    nt = glass.node_tree
    for n in list(nt.nodes):
        if n.type != "OUTPUT_MATERIAL":
            nt.nodes.remove(n)
    em, tr, mix = nt.nodes.new("ShaderNodeEmission"), nt.nodes.new("ShaderNodeBsdfTransparent"), nt.nodes.new("ShaderNodeMixShader")
    em.inputs["Color"].default_value = tb.srgb((214, 236, 240))
    mix.inputs["Fac"].default_value = 0.28
    nt.links.new(tr.outputs["BSDF"], mix.inputs[1])
    nt.links.new(em.outputs["Emission"], mix.inputs[2])
    nt.links.new(mix.outputs["Shader"], [n for n in nt.nodes if n.type == "OUTPUT_MATERIAL"][0].inputs["Surface"])
    try:
        glass.surface_render_method = "BLENDED"
    except AttributeError:
        glass.blend_method = "BLEND"
    mats["glass"] = glass

    def V(x, y, z):
        return (x / U, y / U, z / U)

    def obj(name, build, mat, layer="base"):
        me = bpy.data.meshes.new(name)
        bm = bmesh.new()
        build(bm)
        bmesh.ops.remove_doubles(bm, verts=bm.verts, dist=1e-6)
        bm.normal_update()
        bm.to_mesh(me)
        bm.free()
        ob = bpy.data.objects.new(name, me)
        ob.data.materials.append(mats[mat] if isinstance(mat, str) else mat)
        sc.collection.objects.link(ob)
        layer_of[name] = layer
        return ob

    def quad(bm, pts, want):
        """A face from world points, wound so its normal points along `want` (a direction)."""
        vs = [bm.verts.new(V(*p)) for p in pts]
        f = bm.faces.new(vs)
        f.normal_update()
        if f.normal.dot(Vector(want)) < 0:
            f.normal_flip()
        return f

    def outline(left, right, near, far, r, steps=16):
        """A rounded rectangle in world (x, y), the same point count for the same steps."""
        return tb.rounded_rect(left, right, near, far, r, steps)

    def top_face(bm, pts, z):
        quad(bm, [(x, y, z) for x, y in pts], (0, 0, 1))

    def ring(bm, outer, inner, z):
        n = len(outer)
        for i in range(n):
            j = (i + 1) % n
            quad(bm, [(*outer[i], z), (*outer[j], z), (*inner[j], z), (*inner[i], z)], (0, 0, 1))

    def walls(bm, pts, z0, z1, outward=True):
        cx = sum(p[0] for p in pts) / len(pts)
        cy = sum(p[1] for p in pts) / len(pts)
        n = len(pts)
        for i in range(n):
            j = (i + 1) % n
            mx, my = (pts[i][0] + pts[j][0]) / 2 - cx, (pts[i][1] + pts[j][1]) / 2 - cy
            want = (mx, my, 0) if outward else (-mx, -my, 0)
            quad(bm, [(*pts[i], z1), (*pts[j], z1), (*pts[j], z0), (*pts[i], z0)], want)

    def box(bm, x0, x1, y0, y1, z0, z1, bottom=False):
        p = [(x0, y0), (x1, y0), (x1, y1), (x0, y1)]
        top_face(bm, p, z1)
        walls(bm, p, z0, z1)
        if bottom:
            quad(bm, [(x, y, z0) for x, y in p], (0, 0, -1))

    def cylinder(bm, cx, cy, r, z0, z1, n=28, top=True):
        pts = [(cx + r * math.cos(2 * math.pi * i / n), cy + r * math.sin(2 * math.pi * i / n)) for i in range(n)]
        walls(bm, pts, z0, z1)
        if top:
            top_face(bm, pts, z1)


    def step(name, x0, x1, y0, y1, z0, z1):
        """A step: a light tread on dark risers (SB-T17-Q25)."""
        obj(name + "_tread", lambda bm: top_face(bm, [(x0, y0), (x1, y0), (x1, y1), (x0, y1)], z1), "tread")
        obj(name + "_riser", lambda bm: walls(bm, [(x0, y0), (x1, y0), (x1, y1), (x0, y1)], z0, z1), "riser")

    # The floor, with a hole under the island (the belt and the station cover it), so a sunken lane shows its own floor.
    hx_, hy0_, hy1_ = BELT_WH - BAND / 2, YN + BAND / 2, YF - BAND / 2

    def floor(bm):
        right = [(hx_, 1400, hy0_, hy1_)]
        if lane == "ell":
            # A hole where the passage under the right run comes out on the kitchen side (SB-T17-Q21).
            right = [(hx_, 1400, hy0_, GAP["y0"]), (hx_, 1400, GAP["y1"], hy1_), (GAP["kx1"], 1400, GAP["y0"], GAP["y1"])]
        for x0, x1, y0, y1 in [(-1400, 1400, YN - 900, hy0_), (-1400, 1400, hy1_, WALL_Y), (-1400, -hx_, hy0_, hy1_)] + right:
            top_face(bm, [(x0, y0), (x1, y0), (x1, y1), (x0, y1)], 0)
    obj("floor", floor, "floor")

    # The belt: the band between two rails, its body down to the floor.
    hb = BAND / 2

    def belt_walls(bm, pts, z0, z1, outward):
        """walls() for the belt's body, with the right run's straight side split at the passage and the wall open
        below the band there (lane ell)."""
        n = len(pts)
        flat = []
        for i in range(n):
            a, b = pts[i], pts[(i + 1) % n]
            flat.append(a)
            if lane == "ell" and a[0] > 0 and abs(a[0] - b[0]) < 1e-6:
                cuts = sorted([y for y in (GAP["y0"], GAP["y1"]) if min(a[1], b[1]) < y < max(a[1], b[1])], reverse=b[1] < a[1])
                flat += [(a[0], y) for y in cuts]
        cx = sum(p[0] for p in pts) / n
        cy = sum(p[1] for p in pts) / n
        m = len(flat)
        for i in range(m):
            p, q = flat[i], flat[(i + 1) % m]
            ym = (p[1] + q[1]) / 2
            gap = lane == "ell" and p[0] > 0 and abs(p[0] - q[0]) < 1e-6 and GAP["y0"] <= ym <= GAP["y1"]
            mx, my = (p[0] + q[0]) / 2 - cx, ym - cy
            want = (mx, my, 0) if outward else (-mx, -my, 0)
            quad(bm, [(*p, z1), (*q, z1), (*q, GAP["under"] if gap else z0), (*p, GAP["under"] if gap else z0)], want)

    def belt_line(d, steps=16):
        return outline(-BELT_WH - d, BELT_WH + d, YN - d, YF + d, BELT_R + d, steps)

    obj("band", lambda bm: ring(bm, belt_line(hb - RAIL_W), belt_line(-hb + RAIL_W), BELT_H), "band")

    def rails(bm):
        for o, i in ((hb, hb - RAIL_W), (-hb + RAIL_W, -hb)):
            ring(bm, belt_line(o), belt_line(i), BELT_H + RAIL_H)
            walls(bm, belt_line(i), BELT_H, BELT_H + RAIL_H, outward=(o < 0))
            walls(bm, belt_line(o), BELT_H, BELT_H + RAIL_H, outward=(o > 0))
    obj("rails", rails, "rail")
    obj("belt_body", lambda bm: (belt_walls(bm, belt_line(hb), 0, BELT_H, True), belt_walls(bm, belt_line(-hb), 0, BELT_H, False)), "belt_side")

    # The customers' counter: a hinoki top, its front face to the floor, tray holes (placeholder discs, the kit
    # sheet paints them).
    C = COUNTER
    obj("counter", lambda bm: box(bm, -C["x"], C["x"], C["y0"], C["y1"], 0, C["h"]), "hinoki", "counter")
    # SB-T17-Q47: --holes 0 renders the counter without them (the game draws each hole as a sprite, centred, as many as
    # the level's slots).
    for i, x in enumerate(TRAY["xs"] if opt["--holes"] != "0" else []):
        obj(f"tray{i}", lambda bm, x=x: cylinder(bm, x, TRAY["y"], TRAY["r"], C["h"], C["h"] + 0.4, 40), "tray_hole", "counter")

    # The station.
    IX, IY0, IY1 = ISLAND["x"], ISLAND["y0"], ISLAND["y1"]
    top, front = S["top"], S["front"]
    cy = chef_y(st)
    wx = 50  # the well's half width (the chef is about 110 px wide)
    wy0, wy1 = IY0 + front, IY0 + front + 92
    if lane == "ell":
        # SB-T17-Q20, Q21: the lane runs back from the well, turns right and goes down steps into a passage under the
        # right run, out to the kitchen off screen right. The station's top is one polygon with the lane notched in.
        xr = BELT_WH - hb
        out_pts = belt_line(-hb, 16)
        notch = [(xr, GAP["y0"]), (wx, GAP["y0"]), (wx, wy0), (-wx, wy0), (-wx, GAP["y1"]), (xr, GAP["y1"])]
        top_pts = []
        for i in range(len(out_pts)):
            a, b = out_pts[i], out_pts[(i + 1) % len(out_pts)]
            top_pts.append(a)
            if a[0] > 0 and abs(a[0] - b[0]) < 1e-6 and a[1] < GAP["y0"] < b[1]:
                top_pts += notch
        obj("station_top", lambda bm: top_face(bm, top_pts, top), "steel")
        strip = [p for p in out_pts if p[1] < wy0] + [(xr, wy0), (-xr, wy0)]
        scx = sum(p[0] for p in strip) / len(strip)
        scy = sum(p[1] for p in strip) / len(strip)
        strip.sort(key=lambda p: math.atan2(p[1] - scy, p[0] - scx))
        proxy = obj("front_proxy", lambda bm: top_face(bm, strip, top + 0.1), "steel", "front")
        proxy["mask_only"] = True

        def station_walls(bm):
            # Outward walls from the rail's top to the work top, none across the lane's mouth.
            n = len(top_pts)
            for i in range(n):
                p, q = top_pts[i], top_pts[(i + 1) % n]
                if p in notch and q in notch:
                    continue
                mx, my = (p[0] + q[0]) / 2, (p[1] + q[1]) / 2 - (YN + YF) / 2
                quad(bm, [(*p, top), (*q, top), (*q, BELT_H + RAIL_H), (*p, BELT_H + RAIL_H)], (mx, my, 0))
        obj("station_walls", station_walls, "dark_wood", "front")
        zb = GAP["pit"] - 14  # the lane's walls and steps reach below the passage floor

        def lane_walls(bm):
            faces = [(notch[0], notch[1], (0, 1, 0)), (notch[1], notch[2], (-1, 0, 0)), (notch[2], notch[3], (0, 1, 0)),
                     (notch[3], notch[4], (1, 0, 0)), (notch[4], notch[5], (0, -1, 0))]
            for p, q, want in faces:
                quad(bm, [(*p, top), (*q, top), (*q, zb), (*p, zb)], want)
        obj("lane_walls", lane_walls, "steel")  # SB-T17-Q26: light, as the work top (steel_dark read as a grey wall)
        # The mat on the lane floor, then 6 steps down from x 53 to the rail's inner edge, the passage floor under the
        # belt, 5 steps up on the kitchen side to the floor.
        sx0 = wx + 3
        obj("mat", lambda bm: (top_face(bm, [(-wx, wy0), (wx, wy0), (wx, GAP["y1"]), (-wx, GAP["y1"])], S["floor"]),
                               top_face(bm, [(wx - 1, GAP["y0"]), (sx0, GAP["y0"]), (sx0, GAP["y1"]), (wx - 1, GAP["y1"])], S["floor"])),
            mats["rubber"])
        dz = (S["floor"] - GAP["pit"]) / 6
        dx = (xr - sx0) / 6
        for k in range(6):
            step(f"step_dn{k}", sx0 + k * dx, sx0 + (k + 1) * dx, GAP["y0"], GAP["y1"], zb, S["floor"] - (k + 1) * dz)
        obj("passage_floor", lambda bm: box(bm, xr, BELT_WH + hb, GAP["y0"], GAP["y1"], zb, GAP["pit"]), "duckboard")
        ux = (GAP["kx1"] - (BELT_WH + hb)) / 5
        for k in range(5):
            step(f"step_up{k}", BELT_WH + hb + k * ux, BELT_WH + hb + (k + 1) * ux, GAP["y0"], GAP["y1"], zb,
                 GAP["pit"] + (k + 1) * (-GAP["pit"]) / 6)

        def tunnel(bm):
            # The passage's sides under the belt (up to the band's underside) and on the kitchen side (up to the floor),
            # the band's underside over it.
            for y, want in ((GAP["y0"], (0, 1, 0)), (GAP["y1"], (0, -1, 0))):
                quad(bm, [(xr, y, GAP["under"]), (BELT_WH + hb, y, GAP["under"]), (BELT_WH + hb, y, zb), (xr, y, zb)], want)
                quad(bm, [(BELT_WH + hb, y, 0), (GAP["kx1"], y, 0), (GAP["kx1"], y, zb), (BELT_WH + hb, y, zb)], want)
            quad(bm, [(xr, GAP["y0"], GAP["under"]), (BELT_WH + hb, GAP["y0"], GAP["under"]), (BELT_WH + hb, GAP["y1"], GAP["under"]),
                      (xr, GAP["y1"], GAP["under"])], (0, 0, -1))
        obj("tunnel", tunnel, "belt_side")
        # Props: a sink left of the chef, a rice tub right, plate stacks at the back (the right one past the lane's turn),
        # a cutting board on the front strip.
        psx0, psx1, psy0, psy1 = -IX + 14, -wx - 10, wy0 + 6, wy0 + 70
        # SB-T17-Q24: a basin standing proud of the top: a wide steel rim, its inside walls darker, a blue-grey bottom,
        # and a tall goose-neck tap behind it (a pipe, an arm over the basin, a spout down, a lever).
        rim, sz = 6, 10
        outer = [(psx0, psy0), (psx1, psy0), (psx1, psy1), (psx0, psy1)]
        inner = [(psx0 + rim, psy0 + rim), (psx1 - rim, psy0 + rim), (psx1 - rim, psy1 - rim), (psx0 + rim, psy1 - rim)]
        obj("sink", lambda bm: (walls(bm, outer, top, top + sz), ring(bm, outer, inner, top + sz)), "sink_rim")
        obj("sink_in", lambda bm: walls(bm, inner, top + 1, top + sz, outward=False), "sink_in")
        obj("sink_water", lambda bm: top_face(bm, inner, top + 1), "water")
        tapx, tapy = (psx0 + psx1) / 2, psy1 + 8

        def tap(bm):
            cylinder(bm, tapx, tapy, 3.6, top, top + 46, 12)
            box(bm, tapx - 3, tapx + 3, tapy - 30, tapy + 2, top + 40, top + 46, bottom=True)
            box(bm, tapx - 3, tapx + 3, tapy - 30, tapy - 24, top + 30, top + 40, bottom=True)
            box(bm, tapx + 2, tapx + 14, tapy - 2, tapy + 2, top + 24, top + 28, bottom=True)
        obj("tap", tap, "sink_rim")
        tub_x = (IX + wx) / 2 + 2
        obj("rice_tub", lambda bm: cylinder(bm, tub_x, wy0 + 40, 26, top, top + 18), "rice_tub")
        obj("rice_tub_band", lambda bm: cylinder(bm, tub_x, wy0 + 40, 26.6, top + 12, top + 15, top=False), "copper")
        obj("rice", lambda bm: cylinder(bm, tub_x, wy0 + 40, 23, top + 18, top + 18.5), "rice")
        for kk, (x, y) in enumerate([(-IX + 30, IY1 - 70), (-IX + 30, IY1 - 120), (IX - 30, IY1 - 34)]):
            for j in range((6, 4, 7)[kk]):
                obj(f"plates{kk}_{j}", lambda bm, x=x, y=y, j=j: cylinder(bm, x, y, 19, top + j * 3.2, top + j * 3.2 + 2.6, 24),
                    "plate_indigo" if j % 3 == 2 else "plate_cream")
        obj("cutting_board", lambda bm: box(bm, -44, 44, IY0 + 22, IY0 + 64, top, top + 5), "board", "front")
    elif st in ("steel", "wood", "case"):
        surf = "steel" if st == "steel" else "hinoki"
        side = "dark_wood" if st in ("steel", "wood") else "hinoki_v"
        if st in ("steel", "wood"):
            # The counter meets the belt's inner rail (no floor between, the user on the stations sheet, SB-T17-Q14): its
            # outline is the rail's inner edge, its walls start at the rail's top (below it the belt body covers them).
            out_pts = belt_line(-hb, 16)
            wall_z0 = BELT_H + RAIL_H
        else:
            out_pts = outline(-IX, IX, IY0, IY1, 18)
            wall_z0 = 0
        # The well: the same point count as the outline, so the top is one ring bridged point to point.
        well_pts = outline(-wx, wx, wy0, wy1, 1.0, 16)

        def top_ring(bm):
            n = len(out_pts)
            for i in range(n):
                j = (i + 1) % n
                quad(bm, [(*p, top) for p in (out_pts[i], out_pts[j], well_pts[j], well_pts[i])], (0, 0, 1))
        # One object, so Freestyle draws no border where a front part would meet a back part (the diagonal lines on
        # the second render). The front layer's mask comes from a stand-in over the strip in front of the well, drawn
        # only in the mask render.
        obj("station_top", top_ring, surf)
        strip = [p for p in out_pts if p[1] < wy0] + [(BELT_WH - hb, wy0), (-BELT_WH + hb, wy0)]
        scx = sum(p[0] for p in strip) / len(strip)
        scy = sum(p[1] for p in strip) / len(strip)
        strip.sort(key=lambda p: math.atan2(p[1] - scy, p[0] - scx))
        proxy = obj("front_proxy", lambda bm: top_face(bm, strip, top + 0.1), surf, "front")
        proxy["mask_only"] = True
        obj("station_walls", lambda bm: walls(bm, out_pts, wall_z0, top), side, "front")
        if True:
            obj("well", lambda bm: (walls(bm, well_pts, S["floor"], top, outward=False), top_face(bm, well_pts, S["floor"])), "duckboard")
        if st in ("steel", "wood"):
            # A sink left of the chef (a raised steel basin, its hole darker, a tap), a rice tub right, plate stacks at the
            # back corners, a cutting board on the front strip.
            sx0, sx1, sy0, sy1 = -IX + 14, -wx - 10, wy0 + 6, wy0 + 70
            obj("sink", lambda bm: box(bm, sx0, sx1, sy0, sy1, top, top + 2.5), "steel_dark")
            obj("sink_hole", lambda bm: top_face(bm, [(sx0 + 4, sy0 + 4), (sx1 - 4, sy0 + 4), (sx1 - 4, sy1 - 4), (sx0 + 4, sy1 - 4)], top + 2.7), "well")
            tapx = (-IX - wx) / 2

            def tap(bm):
                cylinder(bm, tapx, wy0 + 80, 3.2, top, top + 30, 12)
                box(bm, tapx - 2.6, tapx + 2.6, wy0 + 52, wy0 + 82, top + 26, top + 31, bottom=True)
            obj("tap", tap, "steel_dark")
            obj("rice_tub", lambda bm: cylinder(bm, (IX + wx) / 2 + 2, wy0 + 40, 26, top, top + 18), "rice_tub")
            obj("rice_tub_band", lambda bm: cylinder(bm, (IX + wx) / 2 + 2, wy0 + 40, 26.6, top + 12, top + 15, top=False), "copper")
            obj("rice", lambda bm: cylinder(bm, (IX + wx) / 2 + 2, wy0 + 40, 23, top + 18, top + 18.5), "rice")
            for k, (x, y) in enumerate([(-IX + 30, IY1 - 70), (-IX + 30, IY1 - 120), (IX - 30, IY1 - 70)]):
                n = (6, 4, 7)[k]
                for j in range(n):
                    obj(f"plates{k}_{j}", lambda bm, x=x, y=y, j=j: cylinder(bm, x, y, 19, top + j * 3.2, top + j * 3.2 + 2.6, 24),
                        "plate_indigo" if j % 3 == 2 else "plate_cream")
            obj("cutting_board", lambda bm: box(bm, -44, 44, IY0 + 22, IY0 + 64, top, top + 5), "board", "front")
        else:
            # The glass case along the front strip: a wooden base and ends, a glass front leaning back, a wooden top shelf;
            # fish blocks inside on a bed of leaves.
            cx0, cx1, cy0, cy1, h = -IX + 8, IX - 8, IY0 + 10, IY0 + front - 6, 26

            def case_wood(bm):
                box(bm, cx0, cx1, cy0, cy1, top, top + 4)
                box(bm, cx0, cx0 + 5, cy0 + 6, cy1, top + 4, top + h)
                box(bm, cx1 - 5, cx1, cy0 + 6, cy1, top + 4, top + h)
                box(bm, cx0 - 4, cx1 + 4, cy0 + 4, cy1 + 10, top + h, top + h + 5, bottom=True)
            obj("case_wood", case_wood, "hinoki", "front")

            def case_glass(bm):
                quad(bm, [(cx0 + 5, cy0, top + 4), (cx1 - 5, cy0, top + 4), (cx1 - 5, cy0 + 10, top + h), (cx0 + 5, cy0 + 10, top + h)], (0, -1, 0.3))
                quad(bm, [(cx0 + 5, cy1, top + 4), (cx1 - 5, cy1, top + 4), (cx1 - 5, cy1, top + h), (cx0 + 5, cy1, top + h)], (0, 1, 0))
            obj("case_glass", case_glass, "glass", "front")
            obj("case_leaves", lambda bm: box(bm, cx0 + 8, cx1 - 8, cy0 + 8, cy1 - 6, top + 4, top + 6), "leaf", "front")
            for k, (x, matn) in enumerate([(-58, "salmon"), (-22, "tuna"), (14, "white_fish"), (50, "salmon")]):
                obj(f"fish{k}", lambda bm, x=x: box(bm, x - 14, x + 14, cy0 + 16, cy1 - 14, top + 6, top + 14), matn, "front")
            for k, (x, y) in enumerate([(-IX + 30, IY1 - 70), (IX - 30, IY1 - 70)]):
                for j in range((5, 7)[k]):
                    obj(f"plates{k}_{j}", lambda bm, x=x, y=y, j=j: cylinder(bm, x, y, 19, top + j * 3.2, top + j * 3.2 + 2.6, 24),
                        "plate_indigo" if j % 3 == 2 else "plate_cream")
            obj("rice_tub", lambda bm: cylinder(bm, IX - 34, wy0 + 50, 22, top, top + 16), "rice_tub")
            obj("rice_tub_band", lambda bm: cylinder(bm, IX - 34, wy0 + 50, 22.6, top + 10, top + 13, top=False), "copper")
    else:
        # raised: a hinoki box with rounded corners, the rim well above the belt, a well with a raised floor inside.
        rim_s, rim_b = 34, 44
        # The box covers the island's near part only, so its back wall stays clear of the far run; behind it a low
        # back counter at the belt's height with the plates and the rice tub.
        by1 = IY0 + RAISED_D
        out_pts = outline(-IX, IX, IY0, by1, 28)
        in_pts = outline(-IX + rim_s, IX - rim_s, IY0 + front, by1 - rim_b, 12)
        obj("back_counter", lambda bm: box(bm, -IX, IX, by1, IY1, 0, 48), "hinoki")
        obj("rim", lambda bm: ring(bm, out_pts, in_pts, top), "hinoki")
        obj("rim_front", lambda bm: top_face(bm, [(-IX + 10, IY0 + 2), (IX - 10, IY0 + 2), (IX - rim_s, IY0 + front), (-IX + rim_s, IY0 + front)], top + 0.2), "hinoki", "front")
        obj("station_walls", lambda bm: walls(bm, out_pts, 0, top), "hinoki_v", "front")
        obj("well", lambda bm: (walls(bm, in_pts, S["floor"], top, outward=False), top_face(bm, in_pts, S["floor"])), "well")
        obj("cutting_board", lambda bm: box(bm, -40, 40, IY0 + 6, IY0 + front - 4, top, top + 5), "board", "front")
        obj("rice_tub", lambda bm: cylinder(bm, -IX + 40, by1 + 50, 24, 48, 64), "rice_tub")
        obj("rice_tub_band", lambda bm: cylinder(bm, -IX + 40, by1 + 50, 24.6, 57, 60, top=False), "copper")
        for j in range(6):
            obj(f"plates_{j}", lambda bm, j=j: cylinder(bm, IX - 34, by1 + 50, 19, 48 + j * 3.2, 48 + j * 3.2 + 2.6, 24),
                "plate_indigo" if j % 3 == 2 else "plate_cream")

    # Light and world, as t17_board.
    sun = bpy.data.objects.new("key", bpy.data.lights.new("key", "SUN"))
    sun.data.energy = 3.0
    sun.rotation_euler = (math.radians(40), math.radians(-25), math.radians(-20))
    sc.collection.objects.link(sun)
    w = bpy.data.worlds.new("world")
    w.use_nodes = True
    w.node_tree.nodes["Background"].inputs["Color"].default_value = (0.09, 0.06, 0.045, 1)
    sc.world = w

    # The camera: level at (0, 0, cz), looking along +y; the picture is design x 0..540, y 80..960.
    cam = bpy.data.objects.new("cam", bpy.data.cameras.new("cam"))
    sc.collection.objects.link(cam)
    sc.camera = cam
    W, H = SCREEN_W, SCREEN_H - TOP_Y
    sc.render.resolution_x, sc.render.resolution_y = round(W * px), round(H * px)
    sc.render.resolution_percentage = 100
    sc.render.engine = "BLENDER_EEVEE"
    sc.view_settings.view_transform = "Standard"
    cam.data.type = "PERSP"
    cam.data.sensor_fit = "VERTICAL"
    cam.data.sensor_height = 36.0
    cam.data.lens = 36.0 * CAM["f"] / H
    cam.location = (0, 0, CAM["cz"] / U)
    cam.rotation_euler = (math.radians(90), 0, 0)
    # Shift is in units of the picture's longer side (here its height): the picture's centre (design y 520) lies
    # (520 - H0) px below the horizon.
    cam.data.shift_y = -((TOP_Y + H / 2) - CAM["H0"]) / H
    cam.data.clip_start, cam.data.clip_end = 1, 200
    bpy.context.view_layer.update()
    # Check the projection against project() on a few points.
    worst = 0.0
    for p in [(0, YN, BELT_H), (-BELT_WH, YF, BELT_H), (BELT_WH, (YN + YF) / 2, 0), (100, COUNTER["y1"], COUNTER["h"])]:
        c = world_to_camera_view(sc, cam, Vector(V(*p)))
        bx, by = c.x * W, TOP_Y + (1 - c.y) * H
        sx, sy = project(*p)
        worst = max(worst, abs(bx - sx), abs(by - sy))
    print("PROJECTION CHECK worst", round(worst, 3), "design px")

    tb.ink(sc, px)
    sc.render.image_settings.file_format = "PNG"
    for ob in sc.objects:
        if ob.get("mask_only"):
            ob.hide_render = True
    # Transparent where nothing is (above the floor's far edge): the backdrop goes there.
    sc.render.film_transparent = True
    sc.render.image_settings.color_mode = "RGBA"
    sc.render.filepath = os.path.join(out_dir, "board.png")
    bpy.ops.render.render(write_still=True)
    print("RENDERED", sc.render.filepath)
    # One mask per layer: its objects flat white, every other object held out, no ink. The layer is then cut out of the
    # full render (compose), so it keeps the full render's ink lines: Freestyle ignores held-out objects when it hides
    # lines, so a layer rendered alone showed hidden edges (the stray black lines on the first stations sheet).
    sc.render.use_freestyle = False
    white = bpy.data.materials.new("mask_white")
    white.use_nodes = True
    wn = white.node_tree
    for n in list(wn.nodes):
        if n.type != "OUTPUT_MATERIAL":
            wn.nodes.remove(n)
    wem = wn.nodes.new("ShaderNodeEmission")
    wem.inputs["Color"].default_value = (1, 1, 1, 1)
    wn.links.new(wem.outputs["Emission"], [n for n in wn.nodes if n.type == "OUTPUT_MATERIAL"][0].inputs["Surface"])
    for ob in sc.objects:
        ob.hide_render = False
        if ob.type == "MESH":
            ob.data.materials.clear()
            ob.data.materials.append(white)
    for layer in ("counter", "front"):
        for ob in sc.objects:
            if ob.type == "MESH":
                ob.is_holdout = layer_of.get(ob.name, "base") != layer
        sc.render.filepath = os.path.join(out_dir, f"{layer}_mask.png")
        bpy.ops.render.render(write_still=True)
        print("MASK", sc.render.filepath)


# ---- compose ----------------------------------------------------------------------------------------------------

def compose(st, board_dir=None):
    """The board with the game's sprites at 1 px per design px (540 x 960), as the game would draw it: the render,
    customers, the counter layer, plates (far run first), the chef, the front layer, the countdown, bubbles (flat
    placeholders), the top bar (placeholder)."""
    from PIL import Image, ImageDraw
    sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
    import t17_sheet as ts
    Sx = ts.S
    atlas = ts.Atlas()
    bd = board_dir or os.path.join(WORK, st)
    W, H = SCREEN_W, SCREEN_H
    cv = Image.new("RGBA", (W * Sx, H * Sx), (23, 15, 11, 255))
    d = ImageDraw.Draw(cv)

    def board_image():
        """board.png, or a style pass of it (SB_PASS=<file in <bd>/pass>, its padding cropped, board.png's alpha)."""
        full = Image.open(os.path.join(bd, "board.png")).convert("RGBA")
        if os.environ.get("SB_PASS"):
            ps = Image.open(os.path.join(bd, "pass", os.environ["SB_PASS"])).convert("RGB")
            pad = (ps.size[0] - full.size[0]) // 2
            ps = ps.crop((pad, 0, pad + full.size[0], full.size[1])).convert("RGBA")
            ps.putalpha(full.getchannel("A"))
            full = ps
        ctr_pass = os.environ.get("SB_CTR_PASS", CTR_PICK)
        if ctr_pass and ctr_pass != "none" and os.path.exists(os.path.join(bd, "pass", ctr_pass)):
            # SB-T17-Q13: the counter from its own stronger pass (a crop of pass_in at CTR_ROWS), through its mask.
            from PIL import ImageFilter
            cp = Image.open(os.path.join(bd, "pass", ctr_pass)).convert("RGBA")
            pad = (cp.size[0] - full.size[0]) // 2
            cp = cp.crop((pad, 0, pad + full.size[0], cp.size[1]))
            mask = Image.open(os.path.join(bd, "counter_mask.png")).convert("RGBA").getchannel("A")
            mask = mask.filter(ImageFilter.MaxFilter(5)).crop((0, CTR_ROWS[0], full.size[0], CTR_ROWS[1]))
            full.paste(cp, (0, CTR_ROWS[0]), mask)
        return full

    def paste(name):
        im = board_image() if name == "board.png" else None
        if name != "board.png":
            # A layer: the full render through the layer's mask, grown 2 image px so its outline's ink comes along.
            from PIL import ImageFilter
            mask = Image.open(os.path.join(bd, name.replace(".png", "_mask.png"))).convert("RGBA").getchannel("A")
            mask = mask.filter(ImageFilter.MaxFilter(5))
            full = board_image()
            im = Image.new("RGBA", full.size, (0, 0, 0, 0))
            im.paste(full, (0, 0), mask)
        im = im.resize((W * Sx, (H - TOP_Y) * Sx), Image.LANCZOS)
        cv.alpha_composite(im, (0, TOP_Y * Sx))

    # The back wall: the backdrop sprite on the wall plane, wide enough to fill the screen, its foot on the floor.
    s_wall = scale_at(WALL_Y)
    bw, bh = atlas.size("backdrop")
    _, foot = project(0, WALL_Y, 0)
    # The board render has no wall: the backdrop goes first (the screen's width, its foot on the floor's far edge) and
    # the render's background (near black) is keyed out over it.
    cv2 = Image.new("RGBA", cv.size, (23, 15, 11, 255))
    # Its plain left plank (a white gap, SB-T15-Q16; the user again in chat 5) covered by the plank next to it, as
    # t17_sheet.py does. The game's own frame still has it: to fix in tools/build_sprites.py with the rest (Done when 5).
    bdf, _ = atlas.frames["backdrop"]
    bdf = bdf.copy()
    bdf.paste(bdf.crop((32, 0, 58, bdf.size[1])), (6, 0))
    bdf.paste(bdf.crop((32, 0, 38, bdf.size[1])), (0, 0))
    atlas.frames["backdrop_fixed"] = (bdf, {"x": 0, "y": 0})
    atlas.place(cv2, "backdrop_fixed", 0, foot - bh * W / bw, W / bw)
    cv = cv2
    paste("board.png")
    d = ImageDraw.Draw(cv)
    # SB_DECOR: a layout of DECOR_LAYOUTS ("none" for no decor); SB_DECOR_SET: the shop option (0 or 1) of every slot;
    # SB_EMPTY: seat indexes left empty (comma separated), to show what the customers hide.
    lay = DECOR_LAYOUTS.get(os.environ.get("SB_DECOR", "C"), {})
    dset = int(os.environ.get("SB_DECOR_SET", "0"))
    empty = {int(v) for v in os.environ.get("SB_EMPTY", "").split(",") if v.strip()}
    decor_wall(cv, lay, dset)
    no_bubbles = os.environ.get("SB_BUBBLES") == "none"  # the kit sheet draws its own; their boxes in BUBBLES
    BUBBLES.clear()

    # Customers behind the counter; the door customer in the doorway. Drawn full body from the masters (the game's
    # frames are cut at the old counter line, tools/build_sprites.py): the counter layer hides what it covers.
    # SB_CUST_RAISE: design px the seated customers are drawn higher (the user, chat 5: more of them visible).
    # SB_DOOR: "cut" (today: the game's cut frame at 0.8) or "full:<scale>" (feet on the doorway's floor).
    # SB_NOREN: "none" or "short:<height>" (the indigo curtain squashed to a short one across the doorway's top).
    raise_ = float(os.environ.get("SB_CUST_RAISE", "45"))  # SB-T17-Q22
    door_mode = os.environ.get("SB_DOOR", "full:0.65")  # SB-T17-Q23
    noren = os.environ.get("SB_NOREN", "short:32")  # SB-T17-Q23

    def full_cust(animal, mood, x, feet, scale):
        suffix = {"waiting": "", "annoyed": "_annoyed", "happy": "_happy"}[mood]
        m = Image.open(os.path.join(ROOT, "art", "sprites", "t10", f"cust_{animal}{suffix}.png")).convert("RGBA")
        m = m.crop(m.getchannel("A").point(lambda a: 255 if a > 16 else 0).getbbox())
        h = CUST_H * scale * Sx
        m = m.resize((max(1, round(m.width * h / m.height)), round(h)), Image.LANCZOS)
        cv.alpha_composite(m, (round(x * Sx - m.width / 2), round(feet * Sx - m.height)))

    seat_tops = []
    for i_, (x, animal, mood) in enumerate(zip(SEATS["xs"], ("fox", "bear", "cat"), ("waiting", "annoyed", "happy"))):
        sx, sy = project(x, SEATS["y"], SEATS["z"])  # today's cut line: 64% down the figure
        feet = sy + CUST_H * CUST_HIDDEN * CUST_SCALE - raise_
        if i_ not in empty:
            full_cust(animal, mood, sx, feet, CUST_SCALE)
        seat_tops.append(feet - CUST_H * CUST_SCALE)
    door_sx = 453  # the doorway's centre in the backdrop as drawn across the screen
    if door_mode == "cut":
        atlas.place(cv, "cust:tanuki:waiting", door_sx, foot - 4, CUST_SCALE * 0.8)
        door_top = foot - 4 - 110 * CUST_SCALE * 0.8 * 0.95
    else:
        ds = float(door_mode.split(":")[1])
        full_cust("tanuki", "waiting", door_sx, DOOR_FLOOR, ds)
        door_top = DOOR_FLOOR - CUST_H * ds
    if noren.startswith("short"):
        nh = float(noren.split(":")[1])
        m = decor_master("curtain", dset)  # the shop's curtain replaces the plain one (Q12); squashed for now
        nw = (DOOR_FX1 - DOOR_FX0 + 6) * Sx  # across the door frame, so it shows either side of the bubble
        m = m.resize((round(nw), round(nh * Sx)), Image.LANCZOS)
        cv.alpha_composite(m, (round(door_sx * Sx - m.width / 2), round((DOOR_TOP - 10) * Sx)))
    paste("counter.png")
    decor_counter(cv, lay, dset)

    # Slats: thin ink lines across the band, 36 a lap, projected from the world.
    for i in range(36):
        f = i / 36 + 0.013
        ax, ay = lap_point(f)
        bx, by = lap_point(f + 0.002)
        a = math.atan2(by - ay, bx - ax) + math.pi / 2
        half = BAND * 0.42
        p0 = project(ax - math.cos(a) * half, ay - math.sin(a) * half, BELT_H)
        p1 = project(ax + math.cos(a) * half, ay + math.sin(a) * half, BELT_H)
        line = Image.new("RGBA", cv.size, (0, 0, 0, 0))
        ImageDraw.Draw(line).line([(p0[0] * Sx, p0[1] * Sx), (p1[0] * Sx, p1[1] * Sx)], fill=(*ts.INK, 90), width=round(1.2 * Sx))
        cv.alpha_composite(line)

    # Plates: 12 spots, 9 filled; far ones first.
    dishes = ["salmonNigiri", "california", "dragon", "philadelphia", "shrimpTempura", "salmonAvocado"]
    spots = []
    for i in range(12):
        if i in (3, 7, 10):
            continue
        x, y = lap_point(i / 12 + 0.03)
        spots.append((y, x, i))
    widths = []
    chef_drawn = False
    cyw = chef_y(st)
    STn = STATIONS[st]

    def draw_chef():
        sx, sy = project(0, cyw, STn["floor"])
        atlas.place(cv, "chef:calm", sx, sy - 155 * scale_at(cyw) * (1 - 0.48387), scale_at(cyw))
        paste("front.png")
        decor_station(cv, lay, dset)
        # The countdown: a small wooden placard standing on the front edge (steel, case) or hung on the wall (raised).
        if st == "raised":
            cx_, cy_ = project(0, ISLAND["y0"], STn["top"] * 0.55)
        elif st == "case":
            cx_, cy_ = project(IX_SIGN, ISLAND["y0"] + 30, STn["top"] + 45 + 16)
        else:
            cx_, cy_ = project(IX_SIGN, ISLAND["y0"] + 20, STn["top"] + 16)
        ts.rrect(d, (cx_ - 18, cy_ - 17, cx_ + 18, cy_ + 17), 5, fill=(110, 70, 42, 255))
        d.text((cx_ * Sx, cy_ * Sx), "6", font=ts.font(28 * Sx), fill=(246, 237, 218), anchor="mm")
        # The chef's bubble over his head (placeholder look).
        hx, hy = project(0, cyw, STn["floor"] + 155)
        bw_, bh_ = 92, 72
        by_ = hy - bh_ / 2 - 10
        if no_bubbles:
            BUBBLES.append({"x": hx, "y": by_, "w": bw_, "h": bh_, "n": 1, "k": 0.62 / (16 / 44), "chef": True})
            return
        d.polygon([((hx - 8) * Sx, (by_ + bh_ / 2 - 2) * Sx), ((hx + 8) * Sx, (by_ + bh_ / 2 - 2) * Sx), (hx * Sx, (by_ + bh_ / 2 + 12) * Sx)],
                  fill="white", outline=ts.INK)
        ts.rrect(d, (hx - bw_ / 2, by_ - bh_ / 2, hx + bw_ / 2, by_ + bh_ / 2), 14, fill="white")
        atlas.place(cv, "plate:california:plain", hx, by_, 0.62)

    for y, x, i in sorted(spots, reverse=True):
        if not chef_drawn and y < cyw:
            draw_chef()
            chef_drawn = True
        sx, sy = project(x, y, BELT_H)
        s = scale_at(y)
        widths.append(93.2 * s)
        atlas.place(cv, f"plate:{dishes[i % len(dishes)]}:plain", sx, sy, s)
    if not chef_drawn:
        draw_chef()

    # Order bubbles over the customers (placeholder look, full size, flat).
    orders = [int(v) for v in os.environ.get("SB_ORDERS", "3,2,1,1").split(",")]
    for i_, (x, n) in enumerate(zip(SEATS["xs"] + [None], orders)):
        if i_ in empty:
            continue
        if x is None:
            sx, top_y = door_sx, door_top
            kk = 0.8
        else:
            sx, _ = project(x, SEATS["y"], SEATS["z"])
            top_y = seat_tops[i_]
            kk = 1.0
        w, h = (n * 38 + 14) * kk, (2 * 16 + 18) * kk
        y = top_y - h / 2 - 8
        if no_bubbles:
            BUBBLES.append({"x": sx, "y": y, "w": w, "h": h, "n": n, "k": kk})
            continue
        d.polygon([((sx - 6) * Sx, (y + h / 2 - 2) * Sx), ((sx + 6) * Sx, (y + h / 2 - 2) * Sx), (sx * Sx, (y + h / 2 + 9) * Sx)],
                  fill="white", outline=ts.INK)
        ts.rrect(d, (sx - w / 2, y - h / 2, sx + w / 2, y + h / 2), 10 * kk, fill="white")
        for j in range(n):
            ix = sx + (j - (n - 1) / 2) * 38 * kk
            atlas.place(cv, "plate:salmonNigiri:plain", ix, y, 16 * kk / 44)
    if lay:
        door_badge(d)
    d.rectangle([0, 0, W * Sx, TOP_Y * Sx], fill=(43, 58, 103, 255))
    out = cv.resize((W, H), Image.LANCZOS)
    out.save(os.path.join(bd, os.environ.get("SB_COMPOSED", "composed.png")))
    print(st, "plates", round(min(widths), 1), "to", round(max(widths), 1), "px ->", os.path.join(bd, os.environ.get("SB_COMPOSED", "composed.png")))
    return out


IX_SIGN = 74
BUBBLES = []  # compose with SB_BUBBLES=none: each bubble's centre, size, dish count and scale, for the kit sheet

# ---- the decor on the new wall and counter (SB-T15-Q16, Q17; SB-T17-Q7, Q11, Q23) ----------------------------------
# Screen design px. The wall shows from y 102 (the top beam's underside) to 244; the seated customers stand in front of
# it (centres x 97, 228, 358, about 108 wide, heads from y 152), their bubbles at y 94 to 144. One purchase shows
# several copies (Q17): lanterns on a cord, a plant at each end of the counter.
DECOR_MASTERS = {
    "lantern": ("sbt03/lantern", "t10/decor_paper_lantern"),
    "wallArt": ("t10/decor_wave_print", "t10/decor_fuji_print"),
    "plant": ("t10/decor_bamboo_pot", "t10/decor_bonsai"),
    "sign": ("t10/decor_wooden_sign", "t10/decor_lit_sign"),
    "curtain": ("t10/decor_indigo_curtain", "t10/decor_wave_curtain"),
}
BEAM_UNDER = 102
DECOR_LAYOUTS = {
    # A: the hand-over's plan. Lanterns in the gaps between the customers, the picture at Q11's 140 wide between seats
    # 1 and 2 (behind the fox and the bear), a plant on each end of the counter, the sign small on the station's front
    # edge left of the cutting board.
    "A0": {"cord": (0, 400), "lanterns": {"xs": [20, 162, 293], "h": 52},
           "picture": {"x": 163, "top": 108, "w": 140},
           "plants": {"xs": [34, 506], "base": 318, "h": 70},
           "sign": {"where": "station", "x": 190, "w": 60}},
    "A": {"cord": (0, 400), "lanterns": {"xs": [20, 293, 390], "h": 58},
          "picture": {"x": 163, "top": 108, "w": 140},
          "plants": {"xs": [32, 508], "base": 320, "h": 90},
          "sign": {"where": "station", "x": 270, "w": 92}},
    "B": {"cord": (0, 400), "lanterns": {"xs": [20, 293, 390], "h": 58},
          "picture": {"x": 163, "top": 108, "w": 140},
          "plants": {"xs": [32, 516], "base": 320, "h": 90},
          "sign": {"where": "counter", "x": 452, "base": 322, "w": 84}},
}
DECOR_LAYOUTS["L4"] = dict(DECOR_LAYOUTS["A"], lanterns={"xs": [20, 162, 293, 390], "h": 58})
# Chat 6 picks: four lanterns (Q30, they may overlap the picture), the picture 100 wide (Q31), plants 90 (Q32), the
# sign slot a runner on the counter under the tray holes (Q29).
DECOR_LAYOUTS["C"] = dict(DECOR_LAYOUTS["L4"], picture={"x": 163, "top": 108, "w": 100}, sign=None,
                          cloth={"x": 182, "dy": 46, "grow": 1, "names": "decor_indigo_runner,decor_red_runner"})
DECOR_LAYOUTS["P100"] = dict(DECOR_LAYOUTS["A"], picture={"x": 163, "top": 108, "w": 100})


CLOTHS = [("R1  indigo, sashiko stitch", "indigo__3"), ("R2  red, white leaves", "asanoha__1"),
          ("R3  cream, indigo waves at the ends", "seigaiha__3"), ("R4  dark blue kasuri", "kasuri__1")]


def cloth_sheet():
    """docs/design/sb-t17-cloth.png: the sign slot as a runner under the tray holes (SB-T17-Q29), four painted designs on
    the counter at game size, and the whole board with chat 6's picks (Q30 to Q32)."""
    from PIL import Image, ImageDraw
    sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
    import t17_sheet as ts
    bd = os.path.join(WORK, "steel_ell")
    ims = []
    for label, name in CLOTHS:
        os.environ.update({"SB_DECOR": "C", "SB_DECOR_SET": "0", "SB_CLOTH": f"{name},{name}", "SB_EMPTY": "",
                           "SB_ORDERS": "3,2,1,1", "SB_COMPOSED": f"cloth_{name}.png"})
        ims.append((label, compose("steel", bd).convert("RGB")))
    os.environ.update({"SB_CLOTH": "decor_indigo_runner,decor_red_runner", "SB_DECOR_SET": "1", "SB_EMPTY": "1",
                       "SB_COMPOSED": "cloth_board1.png"})
    board1 = compose("steel", bd).convert("RGB")
    os.environ.update({"SB_DECOR_SET": "0", "SB_EMPTY": "", "SB_COMPOSED": "cloth_board0.png"})
    board0 = compose("steel", bd).convert("RGB")
    for v in ("SB_CLOTH", "SB_DECOR", "SB_DECOR_SET", "SB_EMPTY", "SB_ORDERS", "SB_COMPOSED"):
        os.environ.pop(v, None)
    crop = (0, 236, 540, 352)
    pad, head, k = 20, 30, 0.6
    tw, th = round(540 * k), round(960 * k)
    W = pad + 2 * (540 + pad) + 2 * (tw + pad)
    ch = crop[3] - crop[1]
    H = 60 + max(2 * (head + ch + pad), head + 26 + th) + pad
    sh = Image.new("RGB", (W, H), (246, 240, 228))
    d = ImageDraw.Draw(sh)
    d.text((pad, 16), "SB-T17 chat 6: the sign slot as a runner under the tray holes (counters at game size)",
           font=ts.font(24), fill=ts.INK)
    for i, (label, im) in enumerate(ims):
        x, y = pad + (i % 2) * (540 + pad), 60 + (i // 2) * (head + ch + pad)
        d.text((x, y + 4), label, font=ts.font(18), fill=ts.INK)
        sh.paste(im.crop(crop), (x, y + head))
    x0 = pad + 2 * (540 + pad)
    for j, (label, im) in enumerate((("Board, shop options 0", board0), ("Options 1, the bear's seat empty", board1))):
        x = x0 + j * (tw + pad)
        d.text((x, 64), label, font=ts.font(18), fill=ts.INK)
        d.text((x, 88), "4 lanterns, picture 100, plants 90, R1 / R2", font=ts.font(14), fill=(110, 90, 70))
        sh.paste(im.resize((tw, th), Image.LANCZOS), (x, 60 + head + 26))
    out = os.path.join(ROOT, "docs", "design", "sb-t17-cloth.png")
    sh.save(out, optimize=True)
    print(out, sh.size)


def board_sheet():
    """docs/design/sb-t17-board-final.png (Done when 3): the board with depth at game size, every decor slot filled,
    shop options 0 with every seat taken, options 1 with the bear's seat empty."""
    from PIL import Image, ImageDraw
    sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
    import t17_sheet as ts
    bd = os.path.join(WORK, "steel_ell")
    tiles = []
    for dset, empty, label in ((0, "", "Shop options 0, every seat taken"), (1, "1", "Shop options 1, the bear's seat empty")):
        os.environ.update({"SB_DECOR": "C", "SB_DECOR_SET": str(dset), "SB_EMPTY": empty,
                           "SB_COMPOSED": f"final_{dset}.png"})
        tiles.append((label, compose("steel", bd).convert("RGB")))
    for v in ("SB_DECOR", "SB_DECOR_SET", "SB_EMPTY", "SB_COMPOSED"):
        os.environ.pop(v, None)
    pad, head = 20, 40
    sh = Image.new("RGB", (pad + 2 * (540 + pad), 50 + head + 960 + pad), (246, 240, 228))
    d = ImageDraw.Draw(sh)
    d.text((pad, 14), "SB-T17: the board with depth, every decor slot filled (game size)", font=ts.font(22), fill=ts.INK)
    for i, (label, im) in enumerate(tiles):
        x = pad + i * (540 + pad)
        d.text((x, 54), label, font=ts.font(18), fill=ts.INK)
        sh.paste(im, (x, 50 + head))
    out = os.path.join(ROOT, "docs", "design", "sb-t17-board-final.png")
    sh.save(out, optimize=True)
    print(out, sh.size)


def decor_sheet():
    """docs/design/sb-t17-decor.png: the decor on the new wall and counter (SB-T15-Q16, Q17), every slot filled, both
    shop options; whole boards at 0.6 and the wall at game size."""
    from PIL import Image, ImageDraw
    sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
    import t17_sheet as ts
    bd = os.path.join(WORK, "steel_ell")

    def comp(lay, dset=0, empty="", orders="3,2,1,1"):
        os.environ.update({"SB_DECOR": lay, "SB_DECOR_SET": str(dset), "SB_EMPTY": empty, "SB_ORDERS": orders,
                           "SB_COMPOSED": f"decor_{lay}_{dset}_{empty or 'x'}.png"})
        return compose("steel", bd).convert("RGB")

    k = 0.6
    row1 = [("A  sign centred on the station", "option 0 (red lantern, wave, bamboo, wooden sign)", comp("A", 0)),
            ("A  the other shop options", "option 1; the bear's seat empty", comp("A", 1, "1")),
            ("B  sign on the counter's right end", "option 0", comp("B", 0)),
            ("B  the other shop options", "option 1; the bear's seat empty", comp("B", 1, "1"))]
    top = (0, 80, 540, 350)
    row2 = [("L3  three lanterns (A, B)", "in the gaps; none in front of the picture", comp("A", 0, "", "1,1,1,1")),
            ("L4  four lanterns", "one more, in front of the picture", comp("L4", 0, "", "1,1,1,1")),
            ("W140  the picture 140 wide (Q11)", "behind the fox and the bear; seat empty", comp("A", 1, "1")),
            ("W100  the picture 100 wide", "seat empty", comp("P100", 1, "1"))]
    pad, head = 20, 58
    tw, th = round(540 * k), round(960 * k)
    cw, chh = top[2] - top[0], top[3] - top[1]
    W = pad + 4 * (cw + pad)
    H = 60 + head + th + 30 + head + chh + pad
    sh = Image.new("RGB", (W, H), (246, 240, 228))
    d = ImageDraw.Draw(sh)
    d.text((pad, 16), "SB-T17 chat 6: decor on the new wall and counter (every slot filled; row 2 at game size)",
           font=ts.font(24), fill=ts.INK)
    y0 = 60
    for i, (t1, t2, im) in enumerate(row1):
        x = pad + i * (cw + pad)
        d.text((x, y0 + 4), t1, font=ts.font(20), fill=ts.INK)
        d.text((x, y0 + 30), t2, font=ts.font(15), fill=(110, 90, 70))
        sh.paste(im.resize((tw, th), Image.LANCZOS), (x, y0 + head))
        if i % 2 == 0:  # the station at game size beside the small board
            st = im.crop((167, 690, 167 + cw - tw - 10, 690 + 230))
            sh.paste(st, (x + tw + 10, y0 + head))
            d.text((x + tw + 10, y0 + head + 236), "station, game size", font=ts.font(14), fill=(110, 90, 70))
        else:
            ct = im.crop((540 - (cw - tw - 10), 230, 540, 230 + 120))
            sh.paste(ct, (x + tw + 10, y0 + head))
            d.text((x + tw + 10, y0 + head + 126), "counter end, game size", font=ts.font(14), fill=(110, 90, 70))
    y1 = y0 + head + th + 30
    for i, (t1, t2, im) in enumerate(row2):
        x = pad + i * (cw + pad)
        d.text((x, y1 + 4), t1, font=ts.font(20), fill=ts.INK)
        d.text((x, y1 + 30), t2, font=ts.font(15), fill=(110, 90, 70))
        sh.paste(im.crop(top), (x, y1 + head))
    out = os.path.join(ROOT, "docs", "design", "sb-t17-decor.png")
    sh.save(out, optimize=True)
    print(out, sh.size)


def decor_master(slot, opt):
    from PIL import Image
    m = Image.open(os.path.join(ROOT, "art", "sprites", DECOR_MASTERS[slot][opt] + ".png")).convert("RGBA")
    return m.crop(m.getchannel("A").point(lambda a: 255 if a > 16 else 0).getbbox())


def put(cv, im, x, y, w=None, h=None, anchor="mt"):
    """Draw a trimmed master at design (x, y) sized to w or h design px; anchor mt (middle top) or mb (middle bottom)."""
    from PIL import Image
    import t17_sheet as ts
    k = (w / im.width) if w else (h / im.height)
    im = im.resize((max(1, round(im.width * k * ts.S)), max(1, round(im.height * k * ts.S))), Image.LANCZOS)
    top = y * ts.S if anchor == "mt" else y * ts.S - im.height
    cv.alpha_composite(im, (round(x * ts.S - im.width / 2), round(top)))
    return im.width / ts.S, im.height / ts.S


def decor_wall(cv, lay, opt):
    """The cord and its lanterns, the wall picture: after the backdrop, behind the customers."""
    from PIL import ImageDraw
    import t17_sheet as ts
    d = ImageDraw.Draw(cv)
    if lay.get("picture"):
        p = lay["picture"]
        put(cv, decor_master("wallArt", opt), p["x"], p["top"], w=p["w"])
    if lay.get("lanterns"):
        x0, x1 = lay["cord"]
        cy = BEAM_UNDER + 3
        d.line([(x0 * ts.S, cy * ts.S), (x1 * ts.S, cy * ts.S)], fill=ts.INK, width=round(1.6 * ts.S))
        m = decor_master("lantern", opt)
        for x in lay["lanterns"]["xs"]:
            d.line([(x * ts.S, cy * ts.S), (x * ts.S, (cy + 5) * ts.S)], fill=ts.INK, width=round(1.4 * ts.S))
            put(cv, m, x, cy + 4, h=lay["lanterns"]["h"])


CLOTH_DIR = os.path.join(ROOT, "art", "work", "t17", "cloth")


def cloth_texture(name):
    """A painted runner (a master in art/sprites/t17/, or a candidate art/work/t17/cloth/cloth_<name>.png) cropped to its ink outline (the sticker margin cut off)."""
    from PIL import Image
    picked = os.path.join(ROOT, "art", "sprites", "t17", f"{name}.png")  # the masters (SB-T17-Q33)
    im = Image.open(picked if os.path.exists(picked) else os.path.join(CLOTH_DIR, f"cloth_{name}.png")).convert("RGB")
    dark = im.convert("L").point(lambda v: 255 if v < 80 else 0)
    x0, y0, x1, y1 = dark.getbbox()
    return im.crop((x0 + 3, y0 + 3, x1 - 3, y1 - 3)).convert("RGBA")  # inside the ink line's outer edge


def homography(src, dst):
    """PIL PERSPECTIVE coefficients mapping output points dst[i] to input points src[i]."""
    import numpy as np
    A, B = [], []
    for (u, v), (x, y) in zip(src, dst):
        A.append([x, y, 1, 0, 0, 0, -u * x, -u * y]); B.append(u)
        A.append([0, 0, 0, x, y, 1, -v * x, -v * y]); B.append(v)
    return list(np.linalg.solve(np.array(A, float), np.array(B, float)))


def decor_cloth(cv, lay, opt):
    """SB-T17-Q29: a runner lying on the customers' counter under the tray holes (the sign slot's place), warped onto
    the counter's top plane, the holes cut out so their rims stay on top."""
    from PIL import Image, ImageDraw
    import t17_sheet as ts
    c = lay.get("cloth")
    if not c:
        return
    names = os.environ.get("SB_CLOTH", c["names"]).split(",")
    tex = cloth_texture(names[opt])
    S_, h = ts.S, COUNTER["h"]
    y0, y1 = TRAY["y"] - c["dy"], TRAY["y"] + c["dy"]
    corners = [(-c["x"], y1), (c["x"], y1), (c["x"], y0), (-c["x"], y0)]  # far left, far right, near right, near left
    dst = [tuple(v * S_ for v in project(x, y, h)) for x, y in corners]
    src = [(0, 0), (tex.width, 0), (tex.width, tex.height), (0, tex.height)]
    layer = tex.transform(cv.size, Image.PERSPECTIVE, homography(src, dst), Image.BICUBIC)
    mask = Image.new("L", cv.size, 0)
    ImageDraw.Draw(mask).polygon(dst, fill=255)
    # The holes cut where they are painted (the counter's pass moves them up to about 1.2 design px from project()):
    # per hole, the pixels of the composed counter darker than halfway between the hole and the wood round it, inside
    # 1.35 times its projected ellipse, closed and grown 1 design px so the hole's ink edge stays on top.
    import numpy as np
    from PIL import ImageFilter
    L = np.asarray(cv.convert("L"), dtype=float)
    X, Y = np.meshgrid(np.arange(L.shape[1]), np.arange(L.shape[0]))
    holes = np.zeros(L.shape, bool)
    for hx in TRAY["xs"]:
        cx, cy = project(hx, TRAY["y"], h)
        rx = (project(hx + TRAY["r"], TRAY["y"], h)[0] - project(hx - TRAY["r"], TRAY["y"], h)[0]) / 2
        ry = (project(hx, TRAY["y"] - TRAY["r"], h)[1] - project(hx, TRAY["y"] + TRAY["r"], h)[1]) / 2
        e = ((X - cx * S_) / (rx * S_ * 1.35)) ** 2 + ((Y - cy * S_) / (ry * S_ * 1.35)) ** 2
        thr = (np.median(L[e < 0.3]) + np.median(L[(e > 0.75) & (e < 1.0)])) / 2
        holes |= (e < 1.0) & (L < thr)
    hm = Image.fromarray((holes * 255).astype("uint8"))
    hm = hm.filter(ImageFilter.MaxFilter(5)).filter(ImageFilter.MinFilter(3))
    if c["grow"] > 1:  # MaxFilter(1) crashes Pillow (divide by zero)
        hm = hm.filter(ImageFilter.MaxFilter(c["grow"]))
    mask = Image.fromarray(np.minimum(np.asarray(mask), 255 - np.asarray(hm)).astype("uint8"))
    layer.putalpha(mask)
    cv.alpha_composite(layer)


def decor_counter(cv, lay, opt):
    """The plants standing on the counter's ends (after the counter layer), and the sign if it stands there."""
    decor_cloth(cv, lay, opt)
    if lay.get("plants"):
        m = decor_master("plant", opt)
        for x in lay["plants"]["xs"]:
            put(cv, m, x, lay["plants"]["base"], h=lay["plants"]["h"], anchor="mb")
    s = lay.get("sign")
    if s and s["where"] == "counter":
        put(cv, decor_master("sign", opt), s["x"], s["base"], w=s["w"], anchor="mb")


def decor_station(cv, lay, opt):
    s = lay.get("sign")
    if s and s["where"] == "station":
        _, sy = project(0, ISLAND["y0"] + 8, STATIONS["steel"]["top"])
        put(cv, decor_master("sign", opt), s["x"], sy, w=s["w"], anchor="mb")


def door_badge(d, n=3):
    """The queue count right of the doorway, centred on it vertically (SB-T17-Q7); placeholder look."""
    import t17_sheet as ts
    x, y, r = 521, 171, 18
    d.ellipse([(x - r) * ts.S, (y - r) * ts.S, (x + r) * ts.S, (y + r) * ts.S], fill=(178, 52, 40), outline=ts.INK,
              width=round(1.6 * ts.S))
    d.text((x * ts.S, y * ts.S), f"+{n}", font=ts.font(18 * ts.S), fill=(246, 237, 218), anchor="mm")


CUST_H, CUST_HIDDEN = 165, 0.36  # tools/build_sprites.py: a customer's full height in design px, the share cut off
# The doorway in the backdrop as compose draws it (master 1536 x 512 across the screen, foot at sy 244): its light
# opening x 414 to 489, the lintel's underside at master row 90 (sy 103), the floor's light strip rows 455 to 500
# (sy 225 to 240); the door customer's feet a little inside it.
DOOR_X0, DOOR_X1, DOOR_TOP, DOOR_FLOOR = 414, 489, 103, 236
DOOR_FX0, DOOR_FX1 = 403, 503  # the door frame's outer edges


def raise_sheet():
    """docs/design/sb-t17-raise.png: the seated customers raised (the user, chat 5) and the door customer full body,
    composed on the 0.55 pass of steel_ell (seed 3); the top of the board at game size, the doorway also at 2x."""
    from PIL import Image, ImageDraw
    sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
    import t17_sheet as ts
    bd = os.path.join(WORK, "steel_ell")
    door_full = "full:0.65"

    def comp(raise_, door, noren, tag):
        os.environ.update({"SB_PASS": "steel_ell_d55_s3.png", "SB_CUST_RAISE": str(raise_), "SB_DOOR": door,
                           "SB_NOREN": noren, "SB_COMPOSED": f"raise_{tag}.png"})
        return compose("steel", bd)

    top = (0, 0, 540, 420)
    raises = [("Today", 0, "cut", "none", "busts cut at the counter line"),
              ("R1  +30 px", 30, door_full, "short:32", "to the chest"),
              ("R2  +45 px", 45, door_full, "short:32", "to the sash; bubble tops at y 94"),
              ("R3  +55 px", 55, door_full, "short:32", "to the hips; bubble tops at y 84, 4 px under the bar")]
    doors = [("D1  short curtain over the door", 45, door_full, "short:32",
              "full body at 0.65; curtain across the frame's top, bubble over it"),
             ("D2  no curtain in the doorway", 45, door_full, "none",
              "full body at 0.65; a bought curtain would need another place"),
             ("Today's door", 0, "cut", "none", "cut frame at 0.8")]
    pad, head = 24, 64
    cw = 540
    W = pad + len(raises) * (cw + pad)
    door_crop = (380, 70, 540, 290)
    dw, dh = (door_crop[2] - door_crop[0]) * 2, (door_crop[3] - door_crop[1]) * 2
    H = 70 + head + (top[3] - top[1]) + 40 + head + dh + pad
    sh = Image.new("RGB", (W, H), (246, 240, 228))
    d = ImageDraw.Draw(sh)
    d.text((pad, 18), "SB-T17 chat 5: customers raised, the door customer full body (game size; doorway 2x)",
           font=ts.font(26), fill=ts.INK)
    y0 = 70
    for i, (label, r, door, nor, note) in enumerate(raises):
        im = comp(r, door, nor, f"r{i}").crop(top)
        x = pad + i * (cw + pad)
        d.text((x, y0 + 6), label, font=ts.font(22), fill=ts.INK)
        d.text((x, y0 + 34), note, font=ts.font(16), fill=(110, 90, 70))
        sh.paste(im, (x, y0 + head))
    y1 = y0 + head + (top[3] - top[1]) + 40
    for i, (label, r, door, nor, note) in enumerate(doors):
        im = comp(r, door, nor, f"d{i}").crop(door_crop).resize((dw, dh), Image.LANCZOS)
        x = pad + i * (cw + pad)
        d.text((x, y1 + 6), label, font=ts.font(22), fill=ts.INK)
        d.text((x, y1 + 34), note, font=ts.font(16), fill=(110, 90, 70))
        sh.paste(im, (x, y1 + head))
    out = os.path.join(ROOT, "docs", "design", "sb-t17-raise.png")
    sh.save(out, optimize=True)
    print(out)
RAISED_D = 200  # the raised box's depth (the near part of the island)
CUST_SCALE = float(os.environ.get("SB_CUST_SCALE", "1.0"))  # the customers at their natural size (true perspective would be 0.84: too small, the user, Q8)  # the countdown placard's x on the station's front edge (right of the cutting board)


def sheet():
    from PIL import Image, ImageDraw
    sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
    import t17_sheet as ts
    refs = os.path.join(ROOT, "art", "references", "photos")
    tiles = [
        ("1  Steel work counter", "sink, rice tub, plate stacks; chef in a well", "steel",
         "chef_island--commons-5843970284.jpg"),
        ("2  Same, hinoki top",  "as 1, warm wood; steel only in the sink", "wood",
         "kaiten_belt--commons-conveyor-belt-in-seoul-korea-dsc00733.jpg"),
        ("3  Glass fish case", "wooden top, a neta case on the front edge", "case",
         "chef_island--commons-tokyo-kaiten-sushi-japan-2010.jpg"),
        ("4  Raised wooden island", "your sketch: tall rim, front wall, raised floor", "raised",
         "chef_island--commons-sushi-3558702821.jpg"),
    ]
    gap, head, ref_h = 20, 70, 300
    Wt = 540
    sh = Image.new("RGB", (len(tiles) * (Wt + gap) + gap, head + 960 + 16 + ref_h + 60), (243, 233, 216))
    d = ImageDraw.Draw(sh)
    f1, f2 = ts.font(24), ts.font(18)
    for i, (t1, t2, st, ref) in enumerate(tiles):
        x = gap + i * (Wt + gap)
        d.text((x, 10), t1, font=f1, fill=(40, 30, 25))
        d.text((x, 40), t2, font=f2, fill=(90, 70, 60))
        sh.paste(Image.open(os.path.join(WORK, st, "composed.png")).convert("RGB"), (x, head))
        r = Image.open(os.path.join(refs, ref)).convert("RGB")
        r.thumbnail((Wt, ref_h))
        sh.paste(r, (x, head + 960 + 16))
        d.text((x, head + 960 + 20 + r.size[1]), "reference: " + ref.split("--")[1][:-4], font=ts.font(14), fill=(90, 70, 60))
    out = os.path.join(ROOT, "docs", "design", "sb-t17-stations.png")
    sh.save(out, optimize=True)
    print(out, sh.size)


# ---- the style pass (SB-T17-Q10) and its measurement ---------------------------------------------------------------
PASS_W = 1088  # the render's 1080 px padded to a multiple of 16 for the pass (4 px of edge each side)
TRIGGER = "sbwb sticker"
LOOK = ("Flat woodblock-print illustration: thick dark brown ink outlines, flat muted colours with two-tone shading, "
        "soft bokashi gradient, washi paper texture. Full bleed edge to edge, no sticker border, no plates, no food, "
        "no people, no text.")
SCENE = {
    "steel": "a sushi conveyor belt loop with a cream band and dark indigo rails, seen from above at an angle, round a "
             "stainless steel kitchen counter with a sink, a wooden rice tub, stacks of plates and a cutting board, a "
             "long hinoki wood counter across the top, a dark wooden plank floor",
}


def pass_input(st):
    """board.png on the floor's dark brown where it is transparent, padded to PASS_W: <work>/<st>/pass_in.png."""
    from PIL import Image
    bd = os.path.join(WORK, st)
    im = Image.open(os.path.join(bd, "board.png")).convert("RGBA")
    flat = Image.new("RGBA", im.size, (60, 42, 30, 255))
    flat.alpha_composite(im)
    pad = (PASS_W - im.size[0]) // 2
    out = Image.new("RGB", (PASS_W, im.size[1]))
    out.paste(flat.convert("RGB"), (pad, 0))
    out.paste(flat.convert("RGB").crop((0, 0, 1, im.size[1])).resize((pad, im.size[1])), (0, 0))
    out.paste(flat.convert("RGB").crop((im.size[0] - 1, 0, im.size[0], im.size[1])).resize((pad, im.size[1])), (pad + im.size[0], 0))
    path = os.path.join(bd, "pass_in.png")
    out.save(path)
    return path


def pass_jobs(st, seeds=(1, 2, 3), denoise=0.55, steps=16):  # SB-T17-Q19: 0.55
    src = pass_input(st)
    jobs = [{"name": f"{st}_d{int(denoise * 100)}_s{seed}", "init": src, "denoise": denoise, "steps": steps, "seed": seed,
             "w": PASS_W, "h": 1760, "prompt": f"{TRIGGER}, {SCENE[st.split('_')[0]]}. {LOOK}"} for seed in seeds]
    path = os.path.join(WORK, st, "jobs.json")
    json.dump(jobs, open(path, "w", encoding="utf-8"), indent=1)
    print(len(jobs), "jobs ->", path)


# ---- the customers' counter on its own, a stronger pass (SB-T17-Q13) ----------------------------------------------
# The crop: the counter's rows of pass_in.png (design y 232 to 408 at 2 px), the full padded width.
CTR_ROWS = (304, 656)
CTR_PICK = "ctr_d65_s8.png"  # SB-T17-Q27 (the board itself is the plain render, SB-T17-Q28)
CTR_PROMPT = ("a long pale hinoki wood sushi counter seen from above at an angle: a thick light wooden slab with fine "
              "straight grain running along its length, a crisp front edge, the front face in vertical planks below it, "
              "four round shallow dark lacquer tray recesses set in the top, a wooden wall behind, a dark plank floor in "
              "front")


CTR_PROMPT_NOHOLES = CTR_PROMPT.replace("four round shallow dark lacquer tray recesses set in the top, ", "")  # SB-T17-Q47


def counter_jobs(st, seeds=(1, 2, 3), denoises=(0.70, 0.80), steps=16):
    from PIL import Image
    bd = os.path.join(WORK, st)
    import numpy as np
    src = pass_input(st)
    crop = Image.open(src).crop((0, CTR_ROWS[0], PASS_W, CTR_ROWS[1]))
    # Only the counter goes in: below its back edge, whatever is not counter (the belt's far run) becomes the colour of
    # the counter's front face, so the pass has no belt to repaint (it drew the belt's corners as straight lines that
    # showed through the counter's mask, chat 5).
    m = Image.open(os.path.join(bd, "counter_mask.png")).convert("RGBA").getchannel("A")
    pad = (PASS_W - m.size[0]) // 2
    mp = Image.new("L", (PASS_W, m.size[1]))
    mp.paste(m, (pad, 0))
    mk = np.asarray(mp.crop((0, CTR_ROWS[0], PASS_W, CTR_ROWS[1]))) > 127
    a = np.asarray(crop).copy()
    back = int(round((project(0, COUNTER["y1"], COUNTER["h"])[1] - TOP_Y) * 2)) - CTR_ROWS[0]
    fy0 = int(round((project(0, COUNTER["y0"], COUNTER["h"])[1] - TOP_Y) * 2)) - CTR_ROWS[0] + 6
    face = np.median(a[fy0:fy0 + 20][mk[fy0:fy0 + 20]], axis=0)
    fill = ~mk
    fill[:back] = False
    # The belt's ink outline lies on the mask's side of the edge: darker pixels within 4 px of the fill go too.
    from PIL import ImageFilter
    near = np.asarray(Image.fromarray(fill.astype(np.uint8) * 255).filter(ImageFilter.MaxFilter(9))) > 0
    fill |= near & (a.mean(axis=2) < face.mean() - 12)
    a[fill] = face
    crop = Image.fromarray(a)
    path = os.path.join(bd, "ctr_in.png")
    crop.save(path)
    jobs = [{"name": f"ctr_d{int(dn * 100)}_s{seed}", "init": path, "denoise": dn, "steps": steps, "seed": seed,
             "w": PASS_W, "h": CTR_ROWS[1] - CTR_ROWS[0], "prompt": f"{TRIGGER}, {CTR_PROMPT_NOHOLES if st.endswith('noholes') else CTR_PROMPT}. {LOOK}"}
            for dn in denoises for seed in seeds]
    out = os.path.join(bd, "ctr_jobs.json")
    json.dump(jobs, open(out, "w", encoding="utf-8"), indent=1)
    print(len(jobs), "jobs ->", out)


def tray_centres(im, px=2.0):
    """Each tray hole's centre in design px, from a crop of pass_in (CTR_ROWS): the centroid of the pixels darker than
    halfway between the hole's colour and the wood round it, inside an ellipse 1.35 times the hole's projected size;
    also the hole's width along its centre row."""
    import numpy as np
    L = np.asarray(im.convert("L"), dtype=float)
    pad = (PASS_W - SCREEN_W * px) / 2
    out = []
    for x in TRAY["xs"]:
        cx, cy = project(x, TRAY["y"], COUNTER["h"])
        rx = (project(x + TRAY["r"], TRAY["y"], COUNTER["h"])[0] - project(x - TRAY["r"], TRAY["y"], COUNTER["h"])[0]) / 2
        ry = (project(x, TRAY["y"] - TRAY["r"], COUNTER["h"])[1] - project(x, TRAY["y"] + TRAY["r"], COUNTER["h"])[1]) / 2
        ix, iy = cx * px + pad, (cy - TOP_Y) * px - CTR_ROWS[0]
        X, Y = np.meshgrid(np.arange(L.shape[1]), np.arange(L.shape[0]))
        e = ((X - ix) / (rx * px * 1.35)) ** 2 + ((Y - iy) / (ry * px * 1.35)) ** 2
        inner, ring = e < 0.3, (e > 0.75) & (e < 1.0)
        thr = (np.median(L[inner]) + np.median(L[ring])) / 2
        m = (e < 1.0) & (L < thr)
        gx, gy = X[m].mean(), Y[m].mean()
        row = m[int(round(gy))]
        out.append({"x": (gx - pad) / px, "y": (gy + CTR_ROWS[0]) / px + TOP_Y, "w": row.sum() / px,
                    "want": (cx, cy), "want_w": 2 * rx})
    return out


def counter_measure(st):
    from PIL import Image
    bd = os.path.join(WORK, st)
    ref = tray_centres(Image.open(os.path.join(bd, "ctr_in.png")))
    res = {"render": [{k: round(v, 2) if isinstance(v, float) else v for k, v in h.items() if k != "want"} for h in ref]}
    print("render", [(round(h["x"] - h["want"][0], 2), round(h["y"] - h["want"][1], 2)) for h in ref], "(against project())")
    for f in sorted(os.listdir(os.path.join(bd, "pass"))):
        if not (f.startswith("ctr_") and f.endswith(".png")):
            continue
        got = tray_centres(Image.open(os.path.join(bd, "pass", f)))
        drift = [max(abs(g["x"] - r["x"]), abs(g["y"] - r["y"])) for g, r in zip(got, ref)]
        wdiff = [g["w"] - r["w"] for g, r in zip(got, ref)]
        res[f] = {"worst": round(max(drift), 2), "drift": [round(v, 2) for v in drift], "width": [round(v, 1) for v in wdiff]}
        print(f, "worst", round(max(drift), 2), "px", "OK" if max(drift) <= 2 else "OVER", "widths", [round(v, 1) for v in wdiff])
    json.dump(res, open(os.path.join(bd, "pass", "ctr_measure.json"), "w"), indent=1)


def counter_sheet(st="steel_ell", board_pass="steel_ell_d55_s1.png",
                  picks=("ctr_d65_s2", "ctr_d65_s3", "ctr_d65_s5", "ctr_d65_s8", "ctr_d70_s5")):
    """docs/design/sb-t17-counter.png: the board's top at game size with the counter from its own pass (SB-T17-Q13),
    the seeds whose tray holes stay within 2 design px (ctr_measure.json), beside the counter from the board's pass."""
    from PIL import Image, ImageDraw
    sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
    import t17_sheet as ts
    bd = os.path.join(WORK, st)
    meas = json.load(open(os.path.join(bd, "pass", "ctr_measure.json")))
    tiles = [("Board pass only (0.55)", None, "the counter as chat 4 left it")]
    for p in picks:
        m = meas[p + ".png"]
        dn = int(p.split("_d")[1].split("_")[0])
        tiles.append((f"{chr(65 + len(tiles) - 1)}  {dn / 100:.2f}, seed {p.split('_s')[1]}", p,
                      f"holes off by {m['worst']} px at most; widths {min(m['width'])} to {max(m['width'])} px"))
    pad, head, crop = 24, 64, (0, 80, 540, 420)
    sh = Image.new("RGB", (pad + len(tiles) * (540 + pad), 60 + head + crop[3] - crop[1] + pad), (246, 240, 228))
    d = ImageDraw.Draw(sh)
    d.text((pad, 16), "SB-T17-Q13: the customers' counter, its own stronger pass (game size)", font=ts.font(26), fill=ts.INK)
    for i, (label, p, note) in enumerate(tiles):
        os.environ["SB_PASS"] = board_pass
        os.environ["SB_CTR_PASS"] = "none"
        if p:
            os.environ["SB_CTR_PASS"] = p + ".png"
        os.environ["SB_COMPOSED"] = f"ctr_{p or 'none'}.png"
        im = compose("steel", bd).crop(crop)
        x = pad + i * (540 + pad)
        d.text((x, 66), label, font=ts.font(22), fill=ts.INK)
        d.text((x, 94), note, font=ts.font(16), fill=(110, 90, 70))
        sh.paste(im, (x, 60 + head))
    os.environ.pop("SB_CTR_PASS", None)
    out = os.path.join(ROOT, "docs", "design", "sb-t17-counter.png")
    sh.save(out, optimize=True)
    print(out)


def fix_sheet(st="steel_ell"):
    """docs/design/sb-t17-fixes.png: the station after SB-T17-Q24 to Q26 (sink, kitchen steps, lane walls), the render
    beside its 0.55 pass at seeds 1 to 3 with their drift (pass/measure.json), design x 130 to 540, y 430 to 805, 1x."""
    from PIL import Image, ImageDraw
    sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
    import t17_sheet as ts
    bd = os.path.join(WORK, st)
    b = Image.open(os.path.join(bd, "board.png")).convert("RGBA")
    flat = Image.new("RGBA", b.size, (40, 30, 20, 255))
    flat.alpha_composite(b)
    box = (260, 700, 1080, 1450)
    meas = {m["name"]: m for m in json.load(open(os.path.join(bd, "pass", "measure.json")))}
    tiles = [("Render", "Blender, before the pass", flat.convert("RGB"))]
    for s in (1, 2, 3):
        p = Image.open(os.path.join(bd, "pass", f"{st}_d55_s{s}.png")).convert("RGB")
        pad = (p.size[0] - b.size[0]) // 2
        w = meas.get(f"{st}_d55_s{s}", {}).get("worst")
        tiles.append((f"Pass 0.55, seed {s}", f"belt drift {w} px at most", p.crop((pad, 0, pad + b.size[0], b.size[1]))))
    tw, th = (box[2] - box[0]) // 2, (box[3] - box[1]) // 2
    pad, head = 20, 60
    sh = Image.new("RGB", (pad + len(tiles) * (tw + pad), 56 + head + th + pad), (246, 240, 228))
    d = ImageDraw.Draw(sh)
    d.text((pad, 14), "SB-T17-Q24 to Q26: sink, kitchen steps, lane walls (game size)", font=ts.font(24), fill=ts.INK)
    for i, (t1, t2, im) in enumerate(tiles):
        x = pad + i * (tw + pad)
        d.text((x, 58), t1, font=ts.font(20), fill=ts.INK)
        d.text((x, 84), t2, font=ts.font(15), fill=(110, 90, 70))
        sh.paste(im.crop(box).resize((tw, th), Image.LANCZOS), (x, 56 + head))
    out = os.path.join(ROOT, "docs", "design", "sb-t17-fixes.png")
    sh.save(out, optimize=True)
    print(out)


def look_sheet(st="steel_ell", board_pass="steel_ell_d55_s1.png", ctr="ctr_d65_s8.png"):
    """docs/design/sb-t17-render-vs-pass.png: the whole board composed on the plain Blender render and on its 0.55
    pass, the counter from its own pass in both (SB-T17-Q27's question), game size, with a 2x crop of the station."""
    from PIL import Image, ImageDraw
    sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
    import t17_sheet as ts
    bd = os.path.join(WORK, st)
    tiles = []
    for label, p in (("Plain Blender render", None), ("0.55 style pass, seed 1", board_pass)):
        os.environ.pop("SB_PASS", None)
        if p:
            os.environ["SB_PASS"] = p
        os.environ["SB_CTR_PASS"] = ctr
        os.environ["SB_COMPOSED"] = f"look_{'pass' if p else 'render'}.png"
        tiles.append((label, compose("steel", bd)))
    os.environ.pop("SB_CTR_PASS", None)
    crop = (130, 430, 400, 700)
    pad, head = 24, 50
    zw = (crop[2] - crop[0]) * 2
    sh = Image.new("RGB", (pad + 2 * (540 + pad + zw + pad), 60 + head + 960 + pad), (246, 240, 228))
    d = ImageDraw.Draw(sh)
    d.text((pad, 16), "SB-T17: plain render or style pass (game size; station 2x)", font=ts.font(26), fill=ts.INK)
    for i, (label, im) in enumerate(tiles):
        x = pad + i * (540 + pad + zw + pad)
        d.text((x, 66), label, font=ts.font(22), fill=ts.INK)
        sh.paste(im.convert("RGB"), (x, 60 + head))
        sh.paste(im.crop(crop).resize((zw, zw), Image.LANCZOS).convert("RGB"), (x + 540 + pad, 60 + head))
    out = os.path.join(ROOT, "docs", "design", "sb-t17-render-vs-pass.png")
    sh.save(out, optimize=True)
    print(out)


def band_centres(L, run, px=2.0):
    """Across one straight run, per image line, the centre of the cream band's brightest span, in design px; with the
    projected centre line for the same lines. The near and far runs are level on screen (one value per column, design
    x 180 to 360); the side runs lean with the perspective (one value per row, along the run clear of the corners)."""
    import numpy as np
    sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
    from t17_pass import bright_span
    pad = (PASS_W - SCREEN_W * px) / 2 if L.shape[1] == PASS_W else 0
    got, want = [], []
    if run in ("near", "far"):
        y = YN if run == "near" else YF
        s = scale_at(y)
        _, cy = project(0, y, BELT_H)
        lo, hi = int((cy - 60 * s - TOP_Y) * px), int((cy + 60 * s - TOP_Y) * px)
        for sx in np.arange(180, 360, 1 / px):
            col = int(sx * px + pad)
            got.append(lo / px + bright_span(L[lo:hi, col]) / px + TOP_Y)
            want.append(cy)
    else:
        x = -BELT_WH if run == "left" else BELT_WH
        for y in np.arange(YN + BELT_R + 20, YF - BELT_R - 20, 4):
            sx, sy = project(x, y, BELT_H)
            s = scale_at(y)
            row = int((sy - TOP_Y) * px)
            lo, hi = int((sx - 60 * s) * px + pad), int((sx + 60 * s) * px + pad)
            got.append((lo - pad) / px + bright_span(L[row, lo:hi]) / px)
            want.append(sx)
    return np.array(got), np.array(want)


def pass_measure(st):
    import numpy as np
    sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
    from t17_pass import lum
    bd = os.path.join(WORK, st)
    runs = ("near", "far", "left", "right")
    Lr = lum(os.path.join(bd, "pass_in.png"))
    ref = {r: band_centres(Lr, r) for r in runs}
    rows = [{"name": "render", **{f"{r}_vs_line": round(float(np.median(ref[r][0] - ref[r][1])), 2) for r in runs}}]
    for f in sorted(os.listdir(os.path.join(bd, "pass"))):
        if not f.endswith(".png"):
            continue
        L = lum(os.path.join(bd, "pass", f))
        row = {"name": f[:-4]}
        for r in runs:
            row[f"{r}_max"] = round(float(np.max(np.abs(band_centres(L, r)[0] - ref[r][0]))), 2)
        row["worst"] = max(row[f"{r}_max"] for r in runs)
        row["pass"] = row["worst"] <= 2.0
        rows.append(row)
    json.dump(rows, open(os.path.join(bd, "pass", "measure.json"), "w"), indent=1)
    for r in rows:
        print(r)


def cust_sheet():
    """docs/design/sb-t17-customers.png: the customers' row at true perspective (0.84) and at natural size (1.0)."""
    from PIL import Image, ImageDraw
    sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
    import t17_sheet as ts
    a = Image.open(os.path.join(WORK, "wood", "composed_cust084.png")).convert("RGB").crop((0, 80, 540, 420))
    b = Image.open(os.path.join(WORK, "wood", "composed.png")).convert("RGB").crop((0, 80, 540, 420))
    sh = Image.new("RGB", (2 * 540 + 60, 340 + 60), (243, 233, 216))
    d = ImageDraw.Draw(sh)
    for i, (im, t) in enumerate(((a, "A  True perspective: 0.84 (faces about 90 px)"), (b, "B  Natural size: 1.0 (faces 108 px, as now)"))):
        x = 20 + i * 560
        d.text((x, 14), t, font=ts.font(20), fill=(40, 30, 25))
        sh.paste(im, (x, 48))
    out = os.path.join(ROOT, "docs", "design", "sb-t17-customers.png")
    sh.save(out, optimize=True)
    print(out)


try:
    import bpy  # noqa: F401
    blender_main()
except ImportError:
    if __name__ == "__main__":
        cmd = sys.argv[1]
        if cmd == "boardsheet":
            board_sheet()
            sys.exit(0)
        if cmd == "clothsheet":
            cloth_sheet()
            sys.exit(0)
        if cmd == "decorsheet":
            decor_sheet()
            sys.exit(0)
        if cmd == "fit":
            report()
        elif cmd == "compose":  # compose <station> [<render dir under art/work/t17/world>]
            compose(sys.argv[2], os.path.join(WORK, sys.argv[3]) if len(sys.argv) > 3 else None)
        elif cmd == "sheet":
            sheet()
        elif cmd == "customers":
            cust_sheet()
        elif cmd == "raise":
            raise_sheet()
        elif cmd == "passjobs":
            pass_jobs(sys.argv[2])
        elif cmd == "passmeasure":
            pass_measure(sys.argv[2])
        elif cmd == "ctrjobs":
            counter_jobs(sys.argv[2])
        elif cmd == "ctrmeasure":
            counter_measure(sys.argv[2])
        elif cmd == "ctrsheet":
            counter_sheet()
        elif cmd == "fixsheet":
            fix_sheet()
        elif cmd == "looksheet":
            look_sheet()
