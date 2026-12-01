"""SB-T17: the board modelled in Blender at the game's exact layout, rendered with a tilted camera and no perspective
(SB-T15-Q12, Q13). Run headless:

  "D:/Program Files/Blender Foundation/Blender 5.2/blender.exe" -b -P art/pipeline/t17_board.py -- \
      --region -10 240 550 960 --px 2 --island A --look toon --out art/work/t17/board/A/render.png [--masks]

--region x0 y0 x1 y1: the part of the 540x960 design to render, in design px; --px: image pixels per design px (the
image size must come out a multiple of 16 for the style pass). --island A | B | C (SB-T17-Q5: A a raised island with
a tall front wall and a rim, the chef in a well inside it, the user's sketch; B a low work counter in front of the
chef on the island's floor; C the island's top flush with the belt, the chef in a sunken well). --look textured |
toon (SB-T17-Q4: toon = two-tone flat shading, ink outlines by Freestyle, carved grain). --masks also writes one
alpha mask per layer next to the render (<layer>_mask.png): `counter` (drawn over the customers), `front` (the
island's front, over the chef); the rest is `base` (under the plates). The positions are read from src/view/layout.ts
(BELT, CHEF, COUNTER), so the model follows the layout and nothing is copied by hand.

How the view works: an orthographic camera looks down at ELEV degrees. A ground length along the view projects to
L * sin(ELEV), a height H to H * cos(ELEV). Every top face is placed so that it lands exactly where the design has it
(`land`), and its walls drop straight down from it, showing `height * cos(ELEV)` design px below its front edge. So
every plate is the same size everywhere and the plates' plane (the belt's top, z 0) matches the layout. 1 world unit
= 100 design px. The shape test (Done when 2) ran on the first version of this file (git 6f37daa), whose rails' tops
showed 2.6 px higher.
"""
import math, os, re, sys

import bpy
import bmesh

ROOT = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
ELEV = 50.0  # degrees above the ground; the plate sprites read as seen from about this high
U = 100.0  # design px per world unit


def layout():
    src = open(os.path.join(ROOT, "src", "view", "layout.ts"), encoding="utf-8").read()

    def obj(name):
        body = re.search(r"export const " + name + r" = \{([^}]*)\}", src).group(1)
        return {k: float(v) for k, v in re.findall(r"(\w+):\s*(-?[\d.]+)", body)}

    return {"BELT": obj("BELT"), "CHEF": obj("CHEF"), "COUNTER": obj("COUNTER")}


L = layout()
BELT, CHEF, COUNTER = L["BELT"], L["CHEF"], L["COUNTER"]
SIN, COS = math.sin(math.radians(ELEV)), math.cos(math.radians(ELEV))
HB = BELT["band"] / 2

# Heights in design px (world height = px / U). The belt's top is the plates' plane, z 0.
RAIL_H = 4  # the side rails stand this far above the band
BAND_EDGE = 7  # rail width across the band, at each edge
FLOOR_Z = -26  # the floor the belt and the islands stand on
COUNTER_BACK = 30  # the counter top reaches this far above COUNTER.top (to the render region's edge)
COUNTER_FRONT = 22  # design px of the customers' counter's front face (below COUNTER.bottom - this)
# The chef's waist: where the island's front edge cuts him (SB-T15-Q14); about 63% of him shows above it.
WAIST_Y = 672
ISLAND_H = None  # island A's rim height in design px; None = from the layout (the flat view); set for true perspective


RAY = None  # set by persp_camera(): land() then casts a ray through the perspective camera instead


def land(x, y, z_px=0.0):
    """World point at height z_px (design px) that projects onto design point (x, y): its top faces land on the layout.
    With a perspective camera (RAY set, chat 2's "depth drawn, play unchanged" option) the point is where the camera's
    ray through (x, y) meets the plane at that height, so top faces still land on the layout while walls, dropping
    straight down, splay with the perspective."""
    z = z_px / U
    if RAY is not None:
        origin, corners, (x0, y0, x1, y1) = RAY
        tl, tr, bl = corners
        u, v = (x - x0) / (x1 - x0), (y - y0) / (y1 - y0)
        d = tl + (tr - tl) * u + (bl - tl) * v
        t = (z - origin.z) / d.z
        p = origin + d * t
        return (p.x, p.y, z)
    return ((x - 270.0) / U, (-(y - 480.0) / U - z * COS) / SIN, z)


def persp_camera(sc, x0, y0, x1, y1, px, elev, dist):
    """A perspective camera pitched down `elev` degrees, `dist` units from the ground's origin, framing the region; sets
    RAY so land() maps the layout through it. The vertical field of view makes 1 world unit about 100 design px at
    the centre, so heights show about as in the flat view there."""
    global RAY
    from mathutils import Vector
    w, h = x1 - x0, y1 - y0
    cam = bpy.data.objects.new("cam", bpy.data.cameras.new("cam"))
    cam.data.type = "PERSP"
    cam.data.sensor_fit = "VERTICAL"
    cam.data.angle = 2 * math.atan((h / U) / 2 / dist)
    e = math.radians(elev)
    cam.rotation_euler = (math.radians(90) - e, 0, 0)
    cam.location = (0, -dist * math.cos(e), dist * math.sin(e))
    cam.data.clip_end = 200
    sc.collection.objects.link(cam)
    sc.camera = cam
    sc.render.resolution_x, sc.render.resolution_y = round(w * px), round(h * px)
    sc.render.resolution_percentage = 100
    sc.render.engine = "BLENDER_EEVEE"
    sc.view_settings.view_transform = "Standard"
    sc.render.image_settings.file_format = "PNG"
    bpy.context.view_layer.update()
    mw = cam.matrix_world
    fr = cam.data.view_frame(scene=sc)  # camera space: top-right, bottom-right, bottom-left, top-left
    rot = mw.to_3x3()
    tr, br, bl, tl = (rot @ Vector(c) for c in fr)
    RAY = (Vector(mw.translation), (tl, tr, bl), (x0, y0, x1, y1))
    return cam


def rounded_rect(left, right, top, bottom, r, steps=24):
    """Points of a rounded rectangle (design px), clockwise on screen from the top edge's right end. The same count and
    order for every call with the same steps, so rings can be bridged point to point."""
    r = max(0.0, min(r, (right - left) / 2, (bottom - top) / 2))
    pts = []
    for (cx, cy), a0 in (((right - r, top + r), -90), ((right - r, bottom - r), 0), ((left + r, bottom - r), 90),
                         ((left + r, top + r), 180)):
        for i in range(steps + 1):
            a = math.radians(a0 + 90.0 * i / steps)
            pts.append((cx + r * math.cos(a), cy + r * math.sin(a)))
    return pts


def belt_line(d):
    """The belt's centre line moved outward by d design px (inward if negative)."""
    return rounded_rect(BELT["left"] - d, BELT["right"] + d, BELT["top"] - d, BELT["bottom"] + d, BELT["r"] + d)


# ---- materials -------------------------------------------------------------------------------------------------

LOOK = "toon"
INK = (58, 38, 28)
INK_W = 1.6  # ink line width in design px; the sprites' outlines are about 1.5


def srgb(rgb):
    return (*[(c / 255.0) ** 2.2 for c in rgb], 1.0)


def material(name, rgb_a, rgb_b=None, pattern=None, scale=1.0, rough=0.6, metal=0.0):
    """A surface: one colour, or two colours by a procedural pattern ("grain": wood bands along x, planks across the
    screen; "vgrain": bands along y, upright planks; "paper": fine noise). Toon look: the light is cut into two tones
    (lit, shade) and the pattern into hard bands (carved grain); textured look: Principled BSDF."""
    m = bpy.data.materials.new(name)
    m.use_nodes = True
    nt = m.node_tree
    nodes, links = nt.nodes, nt.links
    bsdf = nodes["Principled BSDF"]
    out = nodes["Material Output"]
    colour = None
    if pattern:
        coord = nodes.new("ShaderNodeTexCoord")
        if pattern in ("grain", "vgrain"):
            tex = nodes.new("ShaderNodeTexWave")
            tex.wave_type = "BANDS"
            tex.bands_direction = "Y" if pattern == "grain" else "X"
            tex.inputs["Scale"].default_value = scale
            tex.inputs["Distortion"].default_value = 2.5
            tex.inputs["Detail"].default_value = 3.0
        else:
            tex = nodes.new("ShaderNodeTexNoise")
            tex.inputs["Scale"].default_value = scale
            tex.inputs["Detail"].default_value = 8.0
        links.new(coord.outputs["Object"], tex.inputs["Vector"])
        ramp = nodes.new("ShaderNodeValToRGB")
        ramp.color_ramp.elements[0].color = srgb(rgb_a)
        ramp.color_ramp.elements[1].color = srgb(rgb_b)
        if pattern == "paper":
            ramp.color_ramp.elements[0].position, ramp.color_ramp.elements[1].position = 0.35, 0.65
        elif LOOK == "toon":
            ramp.color_ramp.interpolation = "CONSTANT"
            ramp.color_ramp.elements[1].position = 0.62
        links.new(tex.outputs["Fac"], ramp.inputs["Fac"])
        colour = ramp.outputs["Color"]
    if LOOK == "toon":
        # Lit or shaded, nothing in between: diffuse light -> two tones -> times the colour -> emission.
        diff = nodes.new("ShaderNodeBsdfDiffuse")
        s2r = nodes.new("ShaderNodeShaderToRGB")
        links.new(diff.outputs["BSDF"], s2r.inputs["Shader"])
        tone = nodes.new("ShaderNodeValToRGB")
        tone.color_ramp.interpolation = "CONSTANT"
        tone.color_ramp.elements[0].color = (0.62, 0.6, 0.66, 1)  # the shade, a little cool
        tone.color_ramp.elements[1].color = (1, 1, 1, 1)
        tone.color_ramp.elements[1].position = 0.28
        links.new(s2r.outputs["Color"], tone.inputs["Fac"])
        mul = nodes.new("ShaderNodeMix")
        mul.data_type = "RGBA"
        mul.blend_type = "MULTIPLY"
        mul.inputs["Factor"].default_value = 1.0
        if colour is not None:
            links.new(colour, mul.inputs["A"])
        else:
            mul.inputs["A"].default_value = srgb(rgb_a)
        links.new(tone.outputs["Color"], mul.inputs["B"])
        em = nodes.new("ShaderNodeEmission")
        links.new(mul.outputs["Result"], em.inputs["Color"])
        links.new(em.outputs["Emission"], out.inputs["Surface"])
    else:
        if colour is not None:
            links.new(colour, bsdf.inputs["Base Color"])
        else:
            bsdf.inputs["Base Color"].default_value = srgb(rgb_a)
        bsdf.inputs["Roughness"].default_value = rough
        bsdf.inputs["Metallic"].default_value = metal
    return m


# ---- geometry --------------------------------------------------------------------------------------------------

LAYER = {}  # object name -> layer ("counter", "front"; anything else is base)


def mesh_obj(name, build, mat, layer="base"):
    me = bpy.data.meshes.new(name)
    bm = bmesh.new()
    build(bm)
    bmesh.ops.remove_doubles(bm, verts=bm.verts, dist=1e-5)
    bm.normal_update()
    bm.to_mesh(me)
    bm.free()
    ob = bpy.data.objects.new(name, me)
    ob.data.materials.append(mat)
    bpy.context.scene.collection.objects.link(ob)
    LAYER[name] = layer
    return ob


def face(bm, pts, z):
    """A flat top face over a design outline at height z (landing on the layout)."""
    v = [bm.verts.new(land(x, y, z)) for x, y in pts]
    bm.faces.new(v[::-1])


def ring(bm, outer, inner, z):
    vo = [bm.verts.new(land(x, y, z)) for x, y in outer]
    vi = [bm.verts.new(land(x, y, z)) for x, y in inner]
    n = len(outer)
    for i in range(n):
        j = (i + 1) % n
        bm.faces.new((vo[i], vo[j], vi[j], vi[i]))


def drop(bm, pts, z_top, z_bottom, inward=False, closed=True):
    """Walls straight down from an outline at z_top (landing on the layout) to z_bottom."""
    vt = [bm.verts.new(land(x, y, z_top)) for x, y in pts]
    vb = [bm.verts.new((v.co.x, v.co.y, z_bottom / U)) for v in vt]
    n = len(pts)
    for i in range(n if closed else n - 1):
        j = (i + 1) % n
        f = (vt[i], vt[j], vb[j], vb[i])
        bm.faces.new(f[::-1] if inward else f)


def rect(x0, y0, x1, y1):
    return [(x1, y0), (x1, y1), (x0, y1), (x0, y0)]


def build_board(island, reset=True):
    if reset:
        bpy.ops.wm.read_factory_settings(use_empty=True)
    sc = bpy.context.scene
    band = material("band", (234, 221, 196), (246, 237, 218), "paper", 40.0, rough=0.5)
    rail = material("rail", (43, 58, 103), rough=0.25, metal=0.2)
    side = material("belt_side", (40, 52, 88), (56, 68, 104), "paper", 20.0, rough=0.4)
    floor = material("floor", (120, 82, 54), (140, 98, 64), "grain", 0.7)
    hinoki = material("hinoki", (226, 196, 150), (238, 212, 170), "grain", 0.9)
    hinoki_v = material("hinoki_front", (204, 168, 120), (218, 184, 136), "vgrain", 1.4)
    well = material("well", (128, 92, 62))
    tatami = material("tatami", (196, 186, 132), (210, 200, 146), "grain", 3.0)

    # The customers' counter (SB-T15-Q1): a hinoki top from the wall to its front edge, a front face below it.
    cb = COUNTER["bottom"]
    mesh_obj("counter_top", lambda bm: face(bm, rect(-60, COUNTER["top"] - COUNTER_BACK, 600, cb - COUNTER_FRONT), 0), hinoki, "counter")
    mesh_obj("counter_front", lambda bm: drop(bm, [(600, cb - COUNTER_FRONT), (-60, cb - COUNTER_FRONT)], 0,
                                              -COUNTER_FRONT / COS, closed=False), hinoki_v, "counter")

    # The floor everything stands on (it lands on the layout at its own height, so it lies under the belt).
    mesh_obj("floor", lambda bm: face(bm, rect(-200, cb - 40, 740, 1300), FLOOR_Z), floor)

    # The belt: the band at the plates' plane, a raised rail at each edge, its body down to the floor.
    mesh_obj("band", lambda bm: ring(bm, belt_line(HB - BAND_EDGE), belt_line(-HB + BAND_EDGE), 0), band)

    def rails(bm):
        for o, i in ((HB, HB - BAND_EDGE), (-HB + BAND_EDGE, -HB)):
            ring(bm, belt_line(o), belt_line(i), RAIL_H)
            drop(bm, belt_line(i), RAIL_H, 0, inward=(o > 0))
            drop(bm, belt_line(o), RAIL_H, 0, inward=(o < 0))
    mesh_obj("rails", rails, rail)
    mesh_obj("belt_body", lambda bm: (drop(bm, belt_line(HB), 0, FLOOR_Z),
                                      drop(bm, belt_line(-HB), 0, FLOOR_Z, inward=True)), side)

    # The island inside the belt's inner edge (x 127 to 413, y 467 to 823 at the band's inner rail).
    ix0, ix1 = BELT["left"] + HB + 12, BELT["right"] - HB - 12
    iy0, iy1 = BELT["top"] + HB + 12, BELT["bottom"] - HB - 12
    if island == "A":
        # A raised block: its top face (a hinoki rim round a well) between the inner edge and the chef's waist, its
        # front wall from the waist line down to the floor near the belt (the user's sketch).
        # The rim is a work surface round a well just big enough for the chef (x 215 to 325): wide at the sides and
        # the back, so the well does not read as a dark box (chat 2, the first composed board).
        rim, rim_side, rim_back = 18, 40, 50
        wall_px = iy1 - (WAIST_Y + rim)  # the front wall's height on screen
        h = wall_px / COS + FLOOR_Z if ISLAND_H is None else ISLAND_H  # the rim's height
        outer = rounded_rect(ix0, ix1, iy0, WAIST_Y + rim, 26)
        inner = rounded_rect(ix0 + rim_side, ix1 - rim_side, iy0 + rim_back, WAIST_Y, 12)
        # The well's back half (behind the chef) is base; the rim's front strip and the wall are the front layer.
        mesh_obj("island_rim", lambda bm: ring(bm, outer, inner, h), hinoki)
        mesh_obj("island_well", lambda bm: (face(bm, inner, h - 140), drop(bm, inner, h, h - 140, inward=True)), well)
        mesh_obj("island_wall", lambda bm: drop(bm, outer, h, FLOOR_Z), hinoki_v, "front")
        front = [p for p in outer if p[1] > WAIST_Y - 1]
        mesh_obj("island_rim_front", lambda bm: face(bm, rect(ix0, WAIST_Y, ix1, WAIST_Y + rim), h + 0.3), hinoki, "front")
    elif island == "B":
        # The island's floor (tatami) and a low work counter just in front of the chef.
        mesh_obj("island_floor", lambda bm: face(bm, rounded_rect(ix0, ix1, iy0, iy1, 26), FLOOR_Z + 0.5), tatami)
        top, depth, x0, x1 = WAIST_Y - 26, 26, 190, 350
        wall_px = 60
        h = wall_px / COS + FLOOR_Z
        mesh_obj("work_top", lambda bm: face(bm, rect(x0, top, x1, top + depth), h), hinoki, "front")
        mesh_obj("work_front", lambda bm: drop(bm, rect(x0, top, x1, top + depth), h, FLOOR_Z), hinoki_v, "front")
    else:
        # The island's top flush with the belt, a well where the chef stands; the strip in front of the well is front.
        wx0, wx1, wy0 = 196, 344, 560
        mesh_obj("island_top_back", lambda bm: (face(bm, rect(ix0, iy0, ix1, wy0), 0), face(bm, rect(ix0, wy0, wx0, WAIST_Y), 0),
                                                face(bm, rect(wx1, wy0, ix1, WAIST_Y), 0)), hinoki)
        mesh_obj("island_top_front", lambda bm: face(bm, rect(ix0, WAIST_Y, ix1, iy1), 0), hinoki, "front")
        mesh_obj("island_sides", lambda bm: drop(bm, rect(ix0, iy0, ix1, iy1), 0, FLOOR_Z), hinoki_v, "front")
        mesh_obj("well", lambda bm: (drop(bm, rect(wx0, wy0, wx1, WAIST_Y), 0, -150, inward=True),
                                     face(bm, rect(wx0, wy0, wx1, WAIST_Y), -150)), well)

    # Light: a key from the upper left and in front, a weak fill; a warm world.
    sun = bpy.data.objects.new("key", bpy.data.lights.new("key", "SUN"))
    sun.data.energy = 3.0
    sun.data.angle = math.radians(12)
    sun.rotation_euler = (math.radians(40), math.radians(-25), math.radians(-20))
    sc.collection.objects.link(sun)
    fill = bpy.data.objects.new("fill", bpy.data.lights.new("fill", "SUN"))
    fill.data.energy = 0.8
    fill.rotation_euler = (math.radians(-30), math.radians(30), 0)
    sc.collection.objects.link(fill)
    w = bpy.data.worlds.new("world")
    w.use_nodes = True
    w.node_tree.nodes["Background"].inputs["Color"].default_value = (0.55, 0.5, 0.45, 1)
    w.node_tree.nodes["Background"].inputs["Strength"].default_value = 0.6
    sc.world = w
    return sc


def camera(sc, x0, y0, x1, y1, px):
    w, h = x1 - x0, y1 - y0
    cam = bpy.data.objects.new("cam", bpy.data.cameras.new("cam"))
    cam.data.type = "ORTHO"
    cam.data.ortho_scale = max(w, h) / U
    gx, gy, gz = land((x0 + x1) / 2, (y0 + y1) / 2, 0)
    dist = 30.0
    cam.rotation_euler = (math.radians(90 - ELEV), 0, 0)  # looking toward +Y and down at ELEV
    cam.location = (gx, gy - dist * COS, gz + dist * SIN)
    cam.data.clip_end = 100
    sc.collection.objects.link(cam)
    sc.camera = cam
    sc.render.resolution_x, sc.render.resolution_y = round(w * px), round(h * px)
    sc.render.resolution_percentage = 100
    sc.render.engine = "BLENDER_EEVEE"
    sc.view_settings.view_transform = "Standard"
    sc.render.image_settings.file_format = "PNG"


def ink(sc, px):
    """Freestyle ink outlines: silhouettes, borders, creases and contours in dark brown, INK_W design px."""
    sc.render.use_freestyle = True
    sc.render.line_thickness_mode = "ABSOLUTE"
    vl = sc.view_layers[0]
    vl.use_freestyle = True
    fs = vl.freestyle_settings
    ls = fs.linesets[0] if fs.linesets else fs.linesets.new("ink")
    ls.select_by_visibility = True
    ls.select_silhouette = ls.select_border = ls.select_crease = True
    ls.select_contour = ls.select_external_contour = True
    style = ls.linestyle or bpy.data.linestyles.new("ink")
    ls.linestyle = style
    # Freestyle's colour is linear: without the conversion the brown renders as a light grey (seen in chat 2).
    style.color = srgb(INK)[:3]
    style.thickness = INK_W * px


def main():
    global LOOK
    argv = sys.argv[sys.argv.index("--") + 1:] if "--" in sys.argv else []
    args = {"--region": ["-10", "240", "550", "960"], "--px": ["2"], "--island": ["A"], "--look": ["toon"],
            "--out": ["art/work/t17/board/A/render.png"], "--save": [None], "--masks": [], "--persp": []}
    k = None
    for a in argv:
        if a.startswith("--"):
            k = a
            args.setdefault(k, [])
            args[k] = [] if k != "--masks" else ["1"]
        else:
            args[k].append(a)
    LOOK = args["--look"][0]
    x0, y0, x1, y1 = (float(v) for v in args["--region"])
    px = float(args["--px"][0])
    if args["--persp"]:
        # --persp ELEV DIST: the perspective camera first, so land() maps the layout through it.
        bpy.ops.wm.read_factory_settings(use_empty=True)
        persp_camera(bpy.context.scene, x0, y0, x1, y1, px, float(args["--persp"][0]), float(args["--persp"][1]))
        sc = build_board(args["--island"][0], reset=False)
    else:
        sc = build_board(args["--island"][0])
        camera(sc, x0, y0, x1, y1, px)
    if LOOK == "toon":
        ink(sc, px)
    out = os.path.join(ROOT, args["--out"][0])
    os.makedirs(os.path.dirname(out), exist_ok=True)
    sc.render.filepath = out
    sc.render.image_settings.color_mode = "RGB"
    bpy.ops.render.render(write_still=True)
    print("RENDERED", out, sc.render.resolution_x, sc.render.resolution_y)
    if args["--masks"]:
        # One alpha mask per layer: that layer's objects white, everything else held out; no lines, flat white.
        sc.render.use_freestyle = False
        sc.render.film_transparent = True
        sc.render.image_settings.color_mode = "RGBA"
        for layer in ("counter", "front"):
            for ob in sc.objects:
                if ob.type == "MESH":
                    ob.is_holdout = LAYER.get(ob.name, "base") != layer
            sc.render.filepath = out.replace("render.png", f"{layer}_mask.png")
            bpy.ops.render.render(write_still=True)
            print("MASK", sc.render.filepath)
    if args["--save"][0]:
        bpy.ops.wm.save_as_mainfile(filepath=os.path.join(ROOT, args["--save"][0]))


if __name__ == "__main__":
    main()
