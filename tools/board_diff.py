"""Compare two screenshots of the same board (tools/board_shot.mjs) pixel by pixel.

    python tools/board_diff.py <before.png> <after.png> [<side-by-side.png>] [--box x0,y0,x1,y1]

Prints how many pixels differ by more than 8 and by more than 48 of 255 on any channel, the largest difference, and
the box that holds every difference over 48. With a third path it saves the two shots side by side with the
differences in red on a third panel (the `--box` area only, enlarged twice when the box is small).
"""
import sys

from PIL import Image, ImageChops


def main():
    args = [a for a in sys.argv[1:] if not a.startswith("--")]
    box = None
    for i, a in enumerate(sys.argv):
        if a == "--box":
            box = tuple(int(v) for v in sys.argv[i + 1].split(","))
            args.remove(sys.argv[i + 1])
    a = Image.open(args[0]).convert("RGB")
    b = Image.open(args[1]).convert("RGB")
    if a.size != b.size:
        sys.exit(f"sizes differ: {a.size} and {b.size}")
    if box:
        a, b = a.crop(box), b.crop(box)
    diff = ImageChops.difference(a, b)
    r, g, bl = diff.split()
    worst = ImageChops.lighter(ImageChops.lighter(r, g), bl)
    hist = worst.histogram()
    total = a.size[0] * a.size[1]
    over8 = sum(hist[9:])
    over48 = sum(hist[49:])
    biggest = max(i for i, n in enumerate(hist) if n)
    strong = worst.point(lambda v: 255 if v > 48 else 0)
    print(f"{args[0]} against {args[1]}: {a.size[0]}x{a.size[1]} px")
    print(f"  differ by more than 8: {over8} px ({100 * over8 / total:.2f}%); by more than 48: {over48} px ({100 * over48 / total:.3f}%); largest {biggest}")
    print(f"  box of the differences over 48: {strong.getbbox()}")
    if len(args) > 2:
        mark = Image.merge("RGB", (worst.point(lambda v: 255 if v > 8 else 0), Image.new("L", a.size), Image.new("L", a.size)))
        sheet = Image.new("RGB", (a.size[0] * 3 + 20, a.size[1]), "white")
        for i, im in enumerate((a, b, mark)):
            sheet.paste(im, (i * (a.size[0] + 10), 0))
        if sheet.size[1] < 700:
            sheet = sheet.resize((sheet.size[0] * 2, sheet.size[1] * 2), Image.LANCZOS)
        sheet.save(args[2])
        print(f"  saved {args[2]} (before, after, differences over 8 in red)")


if __name__ == "__main__":
    main()
