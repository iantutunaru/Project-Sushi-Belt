"""SB-T17 Done when 5: the painted board cut into the game's layers, saved as masters for tools/build_sprites.py.

  python art/pipeline/t17_layers.py     # art/sprites/t17/board/*.png and layers.json

From the Blender render without tray holes (SB-T17-Q47; `blender -b -P art/pipeline/t17_world.py -- --station steel
--lane ell --holes 0 --out art/work/t17/world/steel_ell_noholes`, gitignored) with the customers' counter from its own
pass N8 (Q48, `pass/ctr_d65_s8.png`) pasted through the counter's mask, as `t17_world.compose` does (Q28: the board is
the plain render). Every layer at the render's 2 px per design px:

  base     the whole board, from design y 80 (under the top bar) to 960; the wall is transparent (the backdrop shows)
  counter  the customers' counter, drawn over the customers (their lower bodies hide behind it)
  front    the chef station's front, drawn over the chef (he stands in his lane, waist up)
  runner0, runner1  the shop's runners (Q29, Q33, Q34) warped onto the counter's top, world x -215 to 215 (Q49), the
           tray row +-46; uncut, the hole sprites lie on top (Q47)

layers.json: each layer's top-left in design px and the density. Masks grown 2 image px so the outline's ink comes
along (as compose does).
"""
import json, os, sys
from PIL import Image, ImageDraw, ImageFilter

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import t17_world as w

SRC = os.path.join(w.WORK, "steel_ell_noholes")
CTR_PASS = "ctr_d65_s8.png"  # SB-T17-Q48: N8
OUT = os.path.join(w.ROOT, "art", "sprites", "t17", "board")
PX = 2
RUNNER = {"x": 215, "dy": 46, "names": ["decor_indigo_runner", "decor_red_runner"]}  # SB-T17-Q49, Q33


def base():
    full = Image.open(os.path.join(SRC, "board.png")).convert("RGBA")
    cp = Image.open(os.path.join(SRC, "pass", CTR_PASS)).convert("RGBA")
    pad = (cp.size[0] - full.size[0]) // 2
    cp = cp.crop((pad, 0, pad + full.size[0], cp.size[1]))
    mask = Image.open(os.path.join(SRC, "counter_mask.png")).convert("RGBA").getchannel("A")
    mask = mask.filter(ImageFilter.MaxFilter(5)).crop((0, w.CTR_ROWS[0], full.size[0], w.CTR_ROWS[1]))
    full.paste(cp, (0, w.CTR_ROWS[0]), mask)
    return full


def layer(full, name):
    mask = Image.open(os.path.join(SRC, f"{name}_mask.png")).convert("RGBA").getchannel("A").filter(ImageFilter.MaxFilter(5))
    im = Image.new("RGBA", full.size, (0, 0, 0, 0))
    im.paste(full, (0, 0), mask)
    box = im.getchannel("A").getbbox()
    return im.crop(box), box


def runner(name):
    tex = w.cloth_texture(name)
    h = w.COUNTER["h"]
    y0, y1 = w.TRAY["y"] - RUNNER["dy"], w.TRAY["y"] + RUNNER["dy"]
    corners = [(-RUNNER["x"], y1), (RUNNER["x"], y1), (RUNNER["x"], y0), (-RUNNER["x"], y0)]
    dst = [(w.project(x, y, h)[0] * PX, (w.project(x, y, h)[1] - w.TOP_Y) * PX) for x, y in corners]
    size = (1080, 1760)
    src = [(0, 0), (tex.width, 0), (tex.width, tex.height), (0, tex.height)]
    im = tex.transform(size, Image.PERSPECTIVE, w.homography(src, dst), Image.BICUBIC)
    mask = Image.new("L", (size[0] * 4, size[1] * 4), 0)  # drawn 4x and shrunk: an antialiased edge
    ImageDraw.Draw(mask).polygon([(x * 4, y * 4) for x, y in dst], fill=255)
    im.putalpha(mask.resize(size, Image.LANCZOS))
    box = im.getchannel("A").getbbox()
    return im.crop(box), box


def main():
    os.makedirs(OUT, exist_ok=True)
    full = base()
    out = {"density": PX, "layers": {}}

    def save(name, im, box):
        im.save(os.path.join(OUT, f"{name}.png"), optimize=True)
        out["layers"][name] = {"x": box[0] / PX, "y": w.TOP_Y + box[1] / PX, "w": im.width / PX, "h": im.height / PX}
        print(f"{name}: {im.width}x{im.height} px at design ({box[0] / PX}, {w.TOP_Y + box[1] / PX})")

    save("base", full, (0, 0, full.width, full.height))
    for name in ("counter", "front"):
        save(name, *layer(full, name))
    for i, name in enumerate(RUNNER["names"]):
        save(f"runner{i}", *runner(name))
    with open(os.path.join(OUT, "layers.json"), "w", encoding="utf-8", newline="\n") as fh:
        json.dump(out, fh, indent=1)
        fh.write("\n")


if __name__ == "__main__":
    main()
