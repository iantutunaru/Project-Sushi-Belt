"""SB-T17: the board modelled in Blender at the game's exact layout, rendered with a tilted camera and no perspective
(SB-T15-Q12, Q13). Run headless:

  "D:/Program Files/Blender Foundation/Blender 5.2/blender.exe" -b -P art/pipeline/t17_board.py -- \
      --region 0 752 560 960 --px 2 --out art/work/t17/shape/render.png [--save art/work/t17/shape/board.blend]

--region x0 y0 x1 y1: the part of the 540x960 design to render, in design px; --px: image pixels per design px (the
image size must come out a multiple of 16 for the style pass). The positions are read from src/view/layout.ts (BELT,
CHEF, COUNTER), so the model follows the layout and nothing is copied by hand.

How the view works: an orthographic camera looks down at ELEV degrees. A ground length along the view projects to
L * sin(ELEV), a height H to H * cos(ELEV). So the model's ground is the design's screen layout stretched in depth by
1 / sin(ELEV): every top face lands exactly where the game draws it, every plate is the same size everywhere, and
walls that face the viewer show as front faces (the design px of a wall = its height * cos(ELEV)). 1 world unit = 100
design px.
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
BELT = L["BELT"]
SIN, COS = math.sin(math.radians(ELEV)), math.cos(math.radians(ELEV))

# Heights in design px of the model (world height = px / U). The belt's top is the plates' plane, z 0.
RAIL_H = 4  # the side rails stand this far above the band
BAND_EDGE = 7  # rail width across the band, at each edge
BELT_H = 26  # the belt's body below its top, down to the floor


def world(x, y, z_px=0.0):
    """A design point (screen px, y down) on a surface z_px high -> world coordinates. The ground is stretched in
    depth so the top faces project onto the layout; a raised point keeps its ground position (it shows higher)."""
    return ((x - 270.0) / U, -(y - 480.0) / U / SIN, z_px / U)


def rounded_rect(left, right, top, bottom, r, steps=24):
    """Points of a rounded rectangle (design px), clockwise on screen from the top edge's left end. The same count
    and order for every offset, so rings can be bridged point to point."""
    pts = []
    corners = [  # centre, start angle (screen angles, y down)
        ((right - r, top + r), -90), ((right - r, bottom - r), 0), ((left + r, bottom - r), 90), ((left + r, top + r), 180)]
    for (cx, cy), a0 in corners:
        for i in range(steps + 1):
            a = math.radians(a0 + 90.0 * i / steps)
            pts.append((cx + r * math.cos(a), cy + r * math.sin(a)))
    return pts


def offset(d):
    """The belt's centre line moved outward by d design px (inward if negative)."""
    return rounded_rect(BELT["left"] - d, BELT["right"] + d, BELT["top"] - d, BELT["bottom"] + d, BELT["r"] + d)


def material(name, rgb, rough=0.6, metal=0.0):
    m = bpy.data.materials.new(name)
    m.use_nodes = True
    b = m.node_tree.nodes["Principled BSDF"]
    b.inputs["Base Color"].default_value = (*[(c / 255.0) ** 2.2 for c in rgb], 1.0)
    b.inputs["Roughness"].default_value = rough
    b.inputs["Metallic"].default_value = metal
    return m


def textured(name, rgb_a, rgb_b, kind, scale, rough=0.6, metal=0.0):
    """A material whose colour runs between two colours by a procedural pattern: "grain" (wood: bands along x with
    distortion, so planks run across the screen) or "paper" (fine noise, the washi band)."""
    m = material(name, rgb_a, rough, metal)
    nt = m.node_tree
    b = nt.nodes["Principled BSDF"]
    coord = nt.nodes.new("ShaderNodeTexCoord")
    if kind == "grain":
        tex = nt.nodes.new("ShaderNodeTexWave")
        tex.wave_type = "BANDS"
        tex.bands_direction = "Y"
        tex.inputs["Scale"].default_value = scale
        tex.inputs["Distortion"].default_value = 2.5
        tex.inputs["Detail"].default_value = 3.0
        nt.links.new(coord.outputs["Object"], tex.inputs["Vector"])
        fac = tex.outputs["Fac"]
    else:
        tex = nt.nodes.new("ShaderNodeTexNoise")
        tex.inputs["Scale"].default_value = scale
        tex.inputs["Detail"].default_value = 8.0
        nt.links.new(coord.outputs["Object"], tex.inputs["Vector"])
        fac = tex.outputs["Fac"]
    ramp = nt.nodes.new("ShaderNodeValToRGB")
    ramp.color_ramp.elements[0].color = (*[(c / 255.0) ** 2.2 for c in rgb_a], 1.0)
    ramp.color_ramp.elements[1].color = (*[(c / 255.0) ** 2.2 for c in rgb_b], 1.0)
    if kind == "paper":
        ramp.color_ramp.elements[0].position = 0.35
        ramp.color_ramp.elements[1].position = 0.65
    nt.links.new(fac, ramp.inputs["Fac"])
    nt.links.new(ramp.outputs["Color"], b.inputs["Base Color"])
    return m


def mesh_obj(name, build, mat):
    me = bpy.data.meshes.new(name)
    bm = bmesh.new()
    build(bm)
    bm.normal_update()
    bm.to_mesh(me)
    bm.free()
    ob = bpy.data.objects.new(name, me)
    ob.data.materials.append(mat)
    bpy.context.scene.collection.objects.link(ob)
    return ob


def ring(bm, outer, inner, z_out, z_in):
    vo = [bm.verts.new(world(x, y, z_out)) for x, y in outer]
    vi = [bm.verts.new(world(x, y, z_in)) for x, y in inner]
    n = len(outer)
    for i in range(n):
        j = (i + 1) % n
        bm.faces.new((vo[i], vo[j], vi[j], vi[i]))


def wall(bm, pts, z_top, z_bottom, flip=False):
    vt = [bm.verts.new(world(x, y, z_top)) for x, y in pts]
    vb = [bm.verts.new(world(x, y, z_bottom)) for x, y in pts]
    n = len(pts)
    for i in range(n):
        j = (i + 1) % n
        f = (vt[i], vt[j], vb[j], vb[i])
        bm.faces.new(f[::-1] if flip else f)


def build_scene():
    bpy.ops.wm.read_factory_settings(use_empty=True)
    sc = bpy.context.scene
    hb = BELT["band"] / 2
    band = textured("band", (234, 221, 196), (244, 234, 214), "paper", 40.0, rough=0.5)
    rail = material("rail", (43, 58, 103), rough=0.25, metal=0.2)
    side = textured("belt_side", (44, 56, 92), (60, 72, 108), "paper", 20.0, rough=0.4)
    floor = textured("floor", (178, 130, 80), (214, 170, 116), "grain", 0.7, rough=0.7)
    island = material("island", (214, 176, 122), rough=0.6)

    # The band between the rails, at the plates' plane.
    mesh_obj("band", lambda bm: ring(bm, offset(hb - BAND_EDGE), offset(-hb + BAND_EDGE), 0, 0), band)
    # The rails: a raised strip at each edge, its top and its two sides.
    def rails(bm):
        for o, i in ((hb, hb - BAND_EDGE), (-hb + BAND_EDGE, -hb)):
            ring(bm, offset(o), offset(i), RAIL_H, RAIL_H)
            wall(bm, offset(i), RAIL_H, 0, flip=(o > 0))
            wall(bm, offset(o), RAIL_H, 0, flip=(o < 0))
    mesh_obj("rails", rails, rail)
    # The belt's body: outer and inner side walls down to the floor.
    def body(bm):
        wall(bm, offset(hb), 0, -BELT_H)
        wall(bm, offset(-hb), 0, -BELT_H, flip=True)
    mesh_obj("belt_body", body, side)
    # The floor round the belt, and the island's floor inside it (a flat block for now; the island is the option
    # sheet's question).
    def plane(bm, x0, y0, x1, y1, z):
        v = [bm.verts.new(world(x, y, z)) for x, y in ((x0, y0), (x1, y0), (x1, y1), (x0, y1))]
        bm.faces.new(v[::-1])
    mesh_obj("floor", lambda bm: plane(bm, -200, 300, 740, 1200, -BELT_H), floor)
    mesh_obj("island_top", lambda bm: ring(bm, offset(-hb), offset(-hb - 1), -BELT_H + 0.5, -BELT_H + 0.5), island)

    # Light: a soft key from the upper left and in front, a weak fill, a warm world.
    sun = bpy.data.objects.new("key", bpy.data.lights.new("key", "SUN"))
    sun.data.energy = 3.0
    sun.data.angle = math.radians(12)
    sun.rotation_euler = (math.radians(40), math.radians(-25), math.radians(-20))
    sc.collection.objects.link(sun)
    fill = bpy.data.objects.new("fill", bpy.data.lights.new("fill", "SUN"))
    fill.data.energy = 0.8
    fill.rotation_euler = (math.radians(-30), math.radians(30), 0)
    sc.collection.objects.link(fill)
    world_ = bpy.data.worlds.new("world")
    world_.use_nodes = True
    world_.node_tree.nodes["Background"].inputs["Color"].default_value = (0.55, 0.5, 0.45, 1)
    world_.node_tree.nodes["Background"].inputs["Strength"].default_value = 0.6
    sc.world = world_
    return sc


def camera(sc, x0, y0, x1, y1, px):
    w, h = x1 - x0, y1 - y0
    cam = bpy.data.objects.new("cam", bpy.data.cameras.new("cam"))
    cam.data.type = "ORTHO"
    cam.data.ortho_scale = max(w, h) / U
    cam.data.sensor_fit = "AUTO"
    cx, cy = (x0 + x1) / 2, (y0 + y1) / 2
    gx, gy, gz = world(cx, cy, 0)
    dist = 30.0
    # Looking toward +Y and down at ELEV; rotation about X from straight down.
    cam.rotation_euler = (math.radians(90 - ELEV), 0, 0)
    cam.location = (gx, gy - dist * COS, gz + dist * SIN)
    cam.data.clip_end = 100
    sc.collection.objects.link(cam)
    sc.camera = cam
    sc.render.resolution_x = round(w * px)
    sc.render.resolution_y = round(h * px)
    sc.render.resolution_percentage = 100
    sc.render.engine = "BLENDER_EEVEE"
    sc.view_settings.view_transform = "Standard"
    sc.render.image_settings.file_format = "PNG"
    sc.render.image_settings.color_mode = "RGB"


def main():
    argv = sys.argv[sys.argv.index("--") + 1:] if "--" in sys.argv else []
    args = {"--region": [0, 752, 560, 960], "--px": [2], "--out": ["art/work/t17/shape/render.png"], "--save": [None]}
    k = None
    for a in argv:
        if a.startswith("--"):
            k = a
            args[k] = []
        else:
            args[k].append(a)
    x0, y0, x1, y1 = (float(v) for v in args["--region"])
    px = float(args["--px"][0])
    sc = build_scene()
    camera(sc, x0, y0, x1, y1, px)
    out = os.path.join(ROOT, args["--out"][0])
    os.makedirs(os.path.dirname(out), exist_ok=True)
    sc.render.filepath = out
    bpy.ops.render.render(write_still=True)
    if args["--save"][0]:
        bpy.ops.wm.save_as_mainfile(filepath=os.path.join(ROOT, args["--save"][0]))
    print("RENDERED", out, sc.render.resolution_x, sc.render.resolution_y)


main()
