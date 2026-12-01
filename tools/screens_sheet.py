"""One sheet of every screen (SB-T15 Done when 5): the play check's screenshots side by side, each with its name.

  SB_SHOTS=art/work/t15/after node tools/play_check.mjs http://localhost:4173/
  python tools/screens_sheet.py art/work/t15/after docs/design/sb-t15-screens.png [columns] [width of one shot]
"""
import os, sys
from PIL import Image, ImageDraw, ImageFont


def font(px):
    for f in ["arial.ttf", "segoeui.ttf"]:
        try:
            return ImageFont.truetype(f, px)
        except OSError:
            pass
    return ImageFont.load_default()


def main():
    src, out = sys.argv[1], sys.argv[2]
    cols = int(sys.argv[3]) if len(sys.argv) > 3 else 6
    w = int(sys.argv[4]) if len(sys.argv) > 4 else 300
    names = sorted(n for n in os.listdir(src) if n.endswith(".png"))
    shots = [Image.open(os.path.join(src, n)).convert("RGB") for n in names]
    h = round(shots[0].height * w / shots[0].width)
    label, gap = 30, 12
    rows = (len(shots) + cols - 1) // cols
    sheet = Image.new("RGB", (cols * (w + gap) + gap, rows * (h + label + gap) + gap), (243, 233, 216))
    d = ImageDraw.Draw(sheet)
    f = font(18)
    for i, (n, im) in enumerate(zip(names, shots)):
        x = gap + (i % cols) * (w + gap)
        y = gap + (i // cols) * (h + label + gap)
        d.text((x, y + 4), os.path.splitext(n)[0], fill=(27, 29, 42), font=f)
        sheet.paste(im.resize((w, h), Image.LANCZOS), (x, y + label))
    os.makedirs(os.path.dirname(os.path.abspath(out)), exist_ok=True)
    sheet.save(out, optimize=True)
    print(f"{out}: {len(shots)} screens, {sheet.width}x{sheet.height}")


if __name__ == "__main__":
    main()
