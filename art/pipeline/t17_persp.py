"""SB-T17 chat 2: the board seen with perspective, a mock-up for the user's question (the user, after the first
board sheet: "we are still looking at the scene from high up, I imagined either one point or two point perspective").
It reopens SB-T15-Q13 (a tilted view, no perspective, every plate the same size), so the user picks from pictures.

  python art/pipeline/t17_persp.py frames            # the sprite frames as PNGs for Blender (art/work/t17/persp/frames)
  blender -b -P art/pipeline/t17_persp.py -- --camera ortho|one|two [--elev 50] [--yaw 25] [--out ...]
  python art/pipeline/t17_persp.py sheet             # docs/design/sb-t17-perspective.png

The scene is t17_board.py's island A board plus the game's sprites as cards standing in it: the backdrop as the back
wall, the customers behind the counter, the chef in the island's well, plates on the belt. Each card stands at the
point where its sprite's bottom edge touches the scene and faces the camera, so the ortho camera reproduces the game's
2D layout exactly (a check of the mock-up), and the perspective cameras show the same scene with depth. Every plate's
width on screen is written to <out>.json (the far plates' size against the near ones' is the play cost).
Cameras: `ortho` the game's view now (50 degrees, no perspective); `one` one-point perspective: verticals kept
upright (a level camera with lens shift) looking straight down the board; `two` two-point: the same turned by --yaw.
"""
import json, math, os, sys

ROOT = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
WORK = os.path.join(ROOT, "art", "work", "t17", "persp")
FRAMES = os.path.join(WORK, "frames")

# The sprites in the mock-up: (frame, design x, design y of the sprite's bottom edge, z of the ground there in
# design px, scale). Plates: on the belt's centre line; customers: on their floor behind the counter (z -40), the
# chef in the well.
PLATES = ["salmonNigiri", "california", "dragon", "philadelphia", "shrimpTempura", "salmonAvocado"]
CUSTOMERS = [("cust:fox:waiting", 95, 1.0), ("cust:bear:annoyed", 225, 1.0), ("cust:cat:happy", 355, 1.0),
             ("cust:tanuki:waiting", 470, 0.8)]


def frames():
    from PIL import Image
    os.makedirs(FRAMES, exist_ok=True)
    meta = {}
    for name in ("art1", "art2"):
        base = os.path.join(ROOT, "src", "assets", "sprites", name)
        sheet = Image.open(base + ".webp").convert("RGBA")
        data = json.load(open(base + ".json", encoding="utf-8"))
        for k, v in data["frames"].items():
            if not (k.startswith(("plate:", "cust:", "chef:", "decor:")) or k == "backdrop") or k.startswith("card"):
                continue
            f = v["frame"]
            im = sheet.crop((f["x"], f["y"], f["x"] + f["w"], f["y"] + f["h"]))
            fn = k.replace(":", "_") + ".png"
            im.save(os.path.join(FRAMES, fn))
            # The visible bottom edge (the lowest row with alpha) as a share of the height: the card stands on it.
            a = im.getchannel("A")
            bbox = a.point(lambda p: 255 if p > 40 else 0).getbbox()
            meta[k] = {"file": fn, "w": f["w"] / data["meta"]["density"], "h": f["h"] / data["meta"]["density"],
                       "pivot": v["pivot"], "bottom": bbox[3] / f["h"]}
    json.dump(meta, open(os.path.join(FRAMES, "meta.json"), "w"), indent=1)
    print(len(meta), "frames")


def blender_main():
    import bpy
    from bpy_extras.object_utils import world_to_camera_view
    from mathutils import Vector, Euler
    sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
    import t17_board as tb

    argv = sys.argv[sys.argv.index("--") + 1:] if "--" in sys.argv else []
    opt = {"--camera": "ortho", "--elev": "50", "--yaw": "25", "--out": None, "--fov": "0", "--dist": "28", "--ty": "600"}
    for i in range(0, len(argv), 2):
        opt[argv[i]] = argv[i + 1]
    cam_kind = opt["--camera"]
    meta = json.load(open(os.path.join(FRAMES, "meta.json")))

    tb.LOOK = "toon"
    tb.COUNTER_BACK = 0  # the counter starts at COUNTER.top, as in the game
    if cam_kind != "ortho":
        # A real height for the island in 3D (the flat view's walls are drawn taller than the world): its rim 60 design
        # px above the belt, about the chef's waist.
        tb.ISLAND_H = 60
    sc = tb.build_board("A")
    cards_coll = bpy.data.collections.new("cards")
    sc.collection.children.link(cards_coll)
    U, SIN, COS = tb.U, tb.SIN, tb.COS

    def card_material(key):
        m = bpy.data.materials.new(key)
        m.use_nodes = True
        nt = m.node_tree
        for n in list(nt.nodes):
            if n.type != "OUTPUT_MATERIAL":
                nt.nodes.remove(n)
        out = [n for n in nt.nodes if n.type == "OUTPUT_MATERIAL"][0]
        tex = nt.nodes.new("ShaderNodeTexImage")
        tex.image = bpy.data.images.load(os.path.join(FRAMES, meta[key]["file"]))
        tex.interpolation = "Cubic"
        em = nt.nodes.new("ShaderNodeEmission")
        tr = nt.nodes.new("ShaderNodeBsdfTransparent")
        mix = nt.nodes.new("ShaderNodeMixShader")
        nt.links.new(tex.outputs["Color"], em.inputs["Color"])
        nt.links.new(tex.outputs["Alpha"], mix.inputs["Fac"])
        nt.links.new(tr.outputs["BSDF"], mix.inputs[1])
        nt.links.new(em.outputs["Emission"], mix.inputs[2])
        nt.links.new(mix.outputs["Shader"], out.inputs["Surface"])
        try:
            m.surface_render_method = "BLENDED"
        except AttributeError:
            m.blend_method = "BLEND"
        return m

    cards = []
    sc.world.node_tree.nodes["Background"].inputs["Color"].default_value = (0.09, 0.06, 0.045, 1)  # above the wall

    def card(key, x, y_bottom, z_px, scale=1.0, name=None, upright=False):
        """A card for `key` whose sprite's bottom edge stands on design point (x, y_bottom) at ground height z_px.
        Facing the camera (its up = the camera's up), or upright (a vertical plane, for the back wall)."""
        fm = meta[key]
        w, h = fm["w"] * scale / U, fm["h"] * scale / U
        bot = fm["bottom"]
        me = bpy.data.meshes.new(name or key)
        # The plane's local frame: x across, y up the sprite; the sprite's bottom edge at local y 0.
        verts = [(-w * fm["pivot"]["x"], -h * (1 - bot), 0), (w * (1 - fm["pivot"]["x"]), -h * (1 - bot), 0),
                 (w * (1 - fm["pivot"]["x"]), h * bot, 0), (-w * fm["pivot"]["x"], h * bot, 0)]
        me.from_pydata(verts, [], [(0, 1, 2, 3)])
        uv = me.uv_layers.new()
        for i, c in enumerate([(0, 0), (1, 0), (1, 1), (0, 1)]):
            uv.data[i].uv = c
        ob = bpy.data.objects.new(name or key, me)
        ob.data.materials.append(card_material(key))
        cards_coll.objects.link(ob)
        ob.location = tb.land(x, y_bottom, z_px)
        ob["upright"] = upright
        cards.append((ob, key))
        return ob

    # The back wall: the backdrop on an upright plane whose bottom lands on y 252 far behind the counter (its floor at
    # z -200), so the customers stand in front of it; 172 design px on screen in the ortho view = 1.72 / COS world.
    bd = meta["backdrop"]
    wall = card("backdrop", 0, 252, -200, scale=1.0 / COS * 0 + 1.0, name="backwall", upright=True)
    wall.data.vertices[0].co = (0, 0, 0)
    for i, (vx, vy) in enumerate([(0, 0), (bd["w"] / U, 0), (bd["w"] / U, bd["h"] / U / COS), (0, bd["h"] / U / COS)]):
        wall.data.vertices[i].co = (vx, vy, 0)
    wall.rotation_euler = (math.radians(90), 0, 0)
    # The customers' counter starts at y 252 here (in t17_board it runs from 222 for the region's edge).
    for key, x, s in CUSTOMERS:
        card(key, x, tb.COUNTER["top"] + 2, -40, s)
    # The chef: the sprite's bottom at y 732 (CHEF.y + its lower share), standing in the well, behind the wall.
    ch = meta["chef:calm"]
    chef_bottom = tb.CHEF["y"] + ch["h"] * (ch["bottom"] - ch["pivot"]["y"])
    if cam_kind == "ortho":
        card("chef:calm", tb.CHEF["x"], chef_bottom, 0)
    else:
        # In the well, near its front, his waist (37% up the card) at the rim: the card leans back by the camera's
        # pitch, so its height in z is h * cos(pitch).
        chef_card = card("chef:calm", tb.CHEF["x"], 655, 0)
        chef_card["waist_rim"] = True
    plates = []
    import t17_board  # noqa: F401 (the belt maths below mirror beltPath.ts)
    B = tb.BELT

    def point_at(f):
        w, h, r = B["right"] - B["left"] - 2 * B["r"], B["bottom"] - B["top"] - 2 * B["r"], B["r"]
        arc = math.pi * r / 2
        d = (f % 1) * (2 * w + 2 * h + 2 * math.pi * r)
        cx = (B["left"] + B["right"]) / 2
        segs = [(w / 2, lambda d: (cx - d, B["bottom"])),
                (arc, lambda d: (B["left"] + r + r * math.cos(math.pi / 2 + d / r), B["bottom"] - r + r * math.sin(math.pi / 2 + d / r))),
                (h, lambda d: (B["left"], B["bottom"] - r - d)),
                (arc, lambda d: (B["left"] + r + r * math.cos(math.pi + d / r), B["top"] + r + r * math.sin(math.pi + d / r))),
                (w, lambda d: (B["left"] + r + d, B["top"])),
                (arc, lambda d: (B["right"] - r + r * math.cos(-math.pi / 2 + d / r), B["top"] + r + r * math.sin(-math.pi / 2 + d / r))),
                (h, lambda d: (B["right"], B["top"] + r + d)),
                (arc, lambda d: (B["right"] - r + r * math.cos(d / r), B["bottom"] - r + r * math.sin(d / r))),
                (w / 2, lambda d: (B["right"] - r - d, B["bottom"]))]
        for length, fn in segs:
            if d <= length:
                return fn(d)
            d -= length
        return segs[-1][1](segs[-1][0])

    for i in range(14):
        if i in (3, 7, 10, 12):
            continue
        x, y = point_at(i / 14 + 0.02)
        key = f"plate:{PLATES[i % len(PLATES)]}:plain"
        pm = meta[key]
        # The plate's sprite bottom below its centre: the card stands on the plate's front rim.
        plates.append(card(key, x, y + pm["h"] * (pm["bottom"] - pm["pivot"]["y"]), 0, name=f"plate{i}"))

    # Cameras. The design is 540 x 960; ortho frames it exactly (x 0 to 540, y 80 to 960 below the top bar).
    x0, y0, x1, y1 = 0, 80, 540, 960
    px = 2
    cam = bpy.data.objects.new("cam", bpy.data.cameras.new("cam"))
    sc.collection.objects.link(cam)
    sc.camera = cam
    sc.render.resolution_x, sc.render.resolution_y = (x1 - x0) * px, (y1 - y0) * px
    sc.render.engine = "BLENDER_EEVEE"
    sc.view_settings.view_transform = "Standard"
    elev = float(opt["--elev"])
    if cam_kind == "ortho":
        cam.data.type = "ORTHO"
        cam.data.ortho_scale = max(x1 - x0, y1 - y0) / U
        gx, gy, gz = tb.land((x0 + x1) / 2, (y0 + y1) / 2, 0)
        cam.rotation_euler = (math.radians(90 - tb.ELEV), 0, 0)
        cam.location = (gx, gy - 30 * COS, gz + 30 * SIN)
    else:
        # A level camera (verticals stay upright) above and in front of the board, looking along +Y (one-point) or
        # turned by yaw (two-point); lens shift moves the picture down onto the board, which then looks seen from
        # `elev` degrees at its centre.
        cam.data.type = "PERSP"
        cam.data.sensor_fit = "VERTICAL"
        tx, ty, tz = tb.land(270, float(opt.get("--ty", "600")), 0)  # the point the view centres on: the island's middle
        dist = float(opt.get("--dist", "28"))
        e = math.radians(elev)
        yaw = math.radians(float(opt["--yaw"])) if cam_kind == "two" else 0.0
        horiz = dist * math.cos(e)
        cam.location = (tx - horiz * math.sin(yaw), ty - horiz * math.cos(yaw), tz + dist * math.sin(e))  # looking along (sin yaw, cos yaw)
        cam.rotation_euler = (math.radians(90), 0, -yaw)
        fov = float(opt["--fov"]) or 40.0
        cam.data.angle = math.radians(fov)
        # Shift: the target sits tan(e) below the horizon in the view's units (sensor height = 1 shift unit for a
        # vertical sensor fit).
        cam.data.shift_y = -math.tan(e) / (2 * math.tan(cam.data.angle / 2)) * (sc.render.resolution_x / sc.render.resolution_y if False else 1)
        cam.data.clip_end = 200
    # Cards face the camera (upright ones stay as they are).
    bpy.context.view_layer.update()
    for ob, key in cards:
        if ob.get("upright"):
            continue
        if cam_kind == "ortho" or True:
            ob.rotation_euler = cam.rotation_euler.copy()
            if cam_kind != "ortho":
                # Face the camera's line of sight at this card: turned to the camera, leaning back by the elevation.
                v = Vector(cam.location) - Vector(ob.location)
                yaw_c = math.atan2(-v.x, -v.y) if False else math.atan2(v.x, -v.y)
                pitch = math.atan2(v.z, math.hypot(v.x, v.y))
                ob.rotation_euler = Euler((math.radians(90) - pitch, 0, yaw_c), "XYZ")
                if ob.get("waist_rim"):
                    # Just behind the well's front edge, sunk so the wall's top cuts him about at the waist.
                    hz = meta[key]["h"] * math.cos(pitch)
                    ob.location.y = tb.land(270, tb.WAIST_Y, tb.ISLAND_H)[1] + 0.12
                    ob.location.z = (tb.ISLAND_H - 0.55 * hz) / U
    tb.ink(sc, px)
    ls = sc.view_layers[0].freestyle_settings.linesets[0]
    ls.select_by_collection = True
    ls.collection = cards_coll
    ls.collection_negation = "EXCLUSIVE"  # no ink round the sprite cards (they have their own outlines)
    out = os.path.join(ROOT, opt["--out"]) if opt["--out"] else os.path.join(WORK, f"{cam_kind}.png")
    sc.render.filepath = out
    sc.render.image_settings.file_format = "PNG"
    bpy.context.view_layer.update()
    bpy.ops.render.render(write_still=True)

    # Every plate's width on screen in design px (the render is 2 px per design px), with its screen centre.
    rx, ry = sc.render.resolution_x, sc.render.resolution_y
    rows = []
    for ob in plates:
        mw = ob.matrix_world
        pts = [world_to_camera_view(sc, cam, mw @ v.co) for v in ob.data.vertices]
        xs = [p.x * rx / px for p in pts]
        ys = [(1 - p.y) * ry / px + y0 for p in pts]
        rows.append({"name": ob.name, "w": round(max(xs) - min(xs), 1), "cx": round(sum(xs) / 4, 1), "cy": round(sum(ys) / 4, 1)})
    json.dump(rows, open(out.replace(".png", ".json"), "w"), indent=1)
    print("RENDERED", out, json.dumps(rows))


def sheet():
    """docs/design/sb-t17-perspective.png: the five views at 1 px per design px, labelled with the plates' widths."""
    from PIL import Image, ImageDraw, ImageFont
    board = os.path.join(ROOT, "art", "work", "t17", "board")

    def widths(n):
        r = json.load(open(os.path.join(WORK, n + ".json")))
        ws = [x["w"] for x in r]
        return f"plates {min(ws):.0f} to {max(ws):.0f} px wide"

    def persp(n):
        im = Image.open(os.path.join(WORK, n + ".png")).convert("RGB").resize((540, 880), Image.LANCZOS)
        out = Image.new("RGB", (540, 960), (43, 58, 103))
        out.paste(im, (0, 80))
        return out

    tiles = [
        ("1  Now: tilted, no perspective", "plates all 93 px wide", Image.open(os.path.join(board, "A", "composed.png")).convert("RGB")),
        ("2  Depth in the drawing only", "plates all 93 px; walls splay", Image.open(os.path.join(board, "P6", "composed.png")).convert("RGB")),
        ("3  One-point, seen from 40 deg", widths("one_e40"), persp("one_e40")),
        ("4  One-point, seen from 32 deg", widths("one_e32"), persp("one_e32")),
        ("5  Two-point, turned 15 deg", widths("two_e38"), persp("two_e38")),
    ]
    gap, head = 20, 64
    sh = Image.new("RGB", (len(tiles) * (540 + gap) + gap, 960 + head + 50), (243, 233, 216))
    d = ImageDraw.Draw(sh)
    try:
        f1, f2 = ImageFont.truetype("arialbd.ttf", 24), ImageFont.truetype("arial.ttf", 20)
    except OSError:
        f1 = f2 = ImageFont.load_default()
    for i, (t1, t2, im) in enumerate(tiles):
        x = gap + i * (540 + gap)
        d.text((x, 8), t1, font=f1, fill=(40, 30, 25))
        d.text((x, 36), t2, font=f2, fill=(90, 70, 60))
        sh.paste(im, (x, head))
    d.text((gap, head + 968), "3 to 5: board and sprites only (no bubbles, no top bar), the layout not yet fitted to the screen. "
           "Now the plates are 93 px wide everywhere.", font=f2, fill=(90, 70, 60))
    out = os.path.join(ROOT, "docs", "design", "sb-t17-perspective.png")
    sh.save(out, optimize=True)
    print(out, sh.size)


try:
    import bpy  # noqa: F401
    blender_main()
except ImportError:
    if __name__ == "__main__":
        {"frames": frames, "sheet": sheet}[sys.argv[1]]()
