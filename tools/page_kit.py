"""SB-T12: the itch.io page kit's pictures and their option sheets.

    python tools/page_kit.py shots-sheet <shots-folder> <out.png>   the candidate screenshots on one labelled sheet
    python tools/page_kit.py covers <shots-folder> <out-folder>     the cover options at itch.io's size (630 x 500)
    python tools/page_kit.py icons <out-folder>                     the app icon options, 512 x 512, rounded
    python tools/page_kit.py page-art <out-folder>                  the page's own pictures: the banner that stands
                                                                    in for the title (960 x 300), the wave tile
                                                                    behind the page, the cast strip inside the text
    python tools/page_kit.py covers-sheet <covers-folder> <out.png> the covers at full size and at the size a listing
                                                                    shows (315 x 250), and the icons in that folder
                                                                    at 128 and 64 px, labelled
    python tools/page_kit.py readme <page-folder>                   the README's small copies of the page's five
                                                                    screenshots (<page>/readme/shot-N.jpg, 432 px
                                                                    wide) and of the icon (icon-160.png)

The screenshots come from `node tools/page_shots.mjs`; the art from the masters in `art/sprites/`.
"""

import sys
from pathlib import Path

from PIL import Image, ImageDraw, ImageFilter, ImageFont

ROOT = Path(__file__).resolve().parent.parent
T10 = ROOT / "art" / "sprites" / "t10"
T17 = ROOT / "art" / "sprites" / "t17"
FONT = ROOT / "src" / "assets" / "fonts" / "lilita-one-latin.woff2"
INK = (27, 29, 42)
PAPER = (243, 232, 208)
INDIGO = (32, 45, 96)
COVER = (630, 500)


def label_font(size: int) -> ImageFont.FreeTypeFont:
    for name in ("segoeui.ttf", "arial.ttf"):
        try:
            return ImageFont.truetype(name, size)
        except OSError:
            continue
    return ImageFont.load_default()


def shots_sheet(folder: Path, out: Path, cols: int = 6, width: int = 300) -> None:
    files = sorted(folder.glob("*.png"), key=lambda f: f.stat().st_mtime)
    if not files:
        raise SystemExit(f"no screenshots in {folder}")
    first = Image.open(files[0])
    height = round(width * first.height / first.width)
    pad, cap = 16, 34
    rows = -(-len(files) // cols)
    sheet = Image.new("RGB", (pad + cols * (width + pad), pad + rows * (height + cap + pad)), (250, 250, 250))
    draw = ImageDraw.Draw(sheet)
    font = label_font(20)
    for i, f in enumerate(files):
        x = pad + (i % cols) * (width + pad)
        y = pad + (i // cols) * (height + cap + pad)
        sheet.paste(Image.open(f).convert("RGB").resize((width, height), Image.LANCZOS), (x, y + cap))
        draw.text((x, y + 4), f"{i + 1}  {f.stem}", fill=INK, font=font)
    out.parent.mkdir(parents=True, exist_ok=True)
    sheet.save(out)
    print(f"wrote {out} ({sheet.width} x {sheet.height}, {len(files)} screenshots at {width} x {height})")


def fit(im: Image.Image, box: tuple[int, int]) -> Image.Image:
    """The picture scaled to fit inside the box, its shape kept."""
    k = min(box[0] / im.width, box[1] / im.height)
    return im.resize((max(1, round(im.width * k)), max(1, round(im.height * k))), Image.LANCZOS)


def cover_fill(im: Image.Image, box: tuple[int, int], focus_y: float = 0.5) -> Image.Image:
    """The picture scaled to cover the box and cropped to it; `focus_y` is where the crop sits, 0 top to 1 bottom."""
    k = max(box[0] / im.width, box[1] / im.height)
    big = im.resize((round(im.width * k), round(im.height * k)), Image.LANCZOS)
    x = (big.width - box[0]) // 2
    y = round((big.height - box[1]) * focus_y)
    return big.crop((x, y, x + box[0], y + box[1]))


def shadowed(im: Image.Image, blur: int = 10, alpha: int = 120, dy: int = 6) -> Image.Image:
    """The cut-out on a soft drop shadow, on a canvas large enough for both."""
    m = blur * 3
    canvas = Image.new("RGBA", (im.width + 2 * m, im.height + 2 * m), (0, 0, 0, 0))
    shade = Image.new("RGBA", im.size, (20, 14, 10, alpha))
    canvas.paste(shade, (m, m + dy), im.getchannel("A"))
    canvas = canvas.filter(ImageFilter.GaussianBlur(blur))
    canvas.alpha_composite(im, (m, m))
    return canvas


def place(base: Image.Image, im: Image.Image, cx: int, cy: int) -> None:
    base.alpha_composite(im, (cx - im.width // 2, cy - im.height // 2))


def sprite(path: Path, box: tuple[int, int]) -> Image.Image:
    im = Image.open(path).convert("RGBA")
    return fit(im.crop(im.getbbox()), box)


def covers(shots: Path, out: Path) -> None:
    out.mkdir(parents=True, exist_ok=True)
    logo = Image.open(T17 / "logo.png").convert("RGBA")
    logo = logo.crop(logo.getbbox())
    w, h = COVER

    # A: the logo beside the game: a play screenshot as a phone-shaped card, tilted a little, on the paper colour.
    a = Image.new("RGBA", COVER, PAPER + (255,))
    a.alpha_composite(Image.new("RGBA", (w, 120), INDIGO + (255,)), (0, h - 120))
    shot = Image.open(shots / "play-level-8.png").convert("RGBA")
    card = fit(shot, (250, 444))
    mask = Image.new("L", card.size, 0)
    ImageDraw.Draw(mask).rounded_rectangle((0, 0, card.width - 1, card.height - 1), 22, fill=255)
    card.putalpha(mask)
    frame = Image.new("RGBA", (card.width + 12, card.height + 12), (0, 0, 0, 0))
    ImageDraw.Draw(frame).rounded_rectangle((0, 0, frame.width - 1, frame.height - 1), 27, fill=INK + (255,))
    frame.alpha_composite(card, (6, 6))
    frame = frame.rotate(-5, resample=Image.BICUBIC, expand=True)
    place(a, shadowed(frame, 10, 110), w - 165, h // 2 + 4)
    place(a, shadowed(fit(logo, (330, 215)), 8, 90), 178, 150)
    place(a, shadowed(sprite(T10 / "chef_mouse_happy.png", (170, 200)), 6, 90), 178, 372)
    a.convert("RGB").save(out / "cover-A-game.png")

    # B: the cast on the restaurant's paper: the logo above, the chef between two customers.
    b = Image.new("RGBA", COVER, PAPER + (255,))
    b.alpha_composite(Image.new("RGBA", (w, 130), INDIGO + (255,)), (0, h - 130))
    place(b, shadowed(fit(logo, (380, 215)), 8, 90), w // 2, 112)
    place(b, shadowed(sprite(T10 / "cust_fox_happy.png", (170, 200)), 6, 90), 118, 372)
    place(b, shadowed(sprite(T10 / "cust_rabbit_happy.png", (170, 200)), 6, 90), w - 118, 372)
    place(b, shadowed(sprite(T10 / "chef_mouse_happy.png", (200, 225)), 6, 90), w // 2, 366)
    b.convert("RGB").save(out / "cover-B-cast.png")

    # C: the app icon's chef, large, beside the logo on indigo.
    c = Image.new("RGBA", COVER, INDIGO + (255,))
    place(c, shadowed(sprite(T10 / "app_icon.png", (270, 340)), 8, 110), 150, h // 2 + 30)
    place(c, shadowed(fit(logo, (320, 200)), 8, 110), w - 178, h // 2 - 60)
    c.convert("RGB").save(out / "cover-C-icon.png")
    print(f"wrote 3 covers to {out}")


def icons(out: Path) -> None:
    """The app icon (SB-T10's chef with a plate) on a rounded square, in two grounds."""
    out.mkdir(parents=True, exist_ok=True)
    chef = Image.open(T10 / "app_icon.png").convert("RGBA")
    chef = chef.crop(chef.getbbox())
    for name, ground in (("icon-A-paper", PAPER), ("icon-B-indigo", INDIGO)):
        size = 512
        im = Image.new("RGBA", (size, size), ground + (255,))
        place(im, shadowed(fit(chef, (430, 430)), 8, 80), size // 2, size // 2 + 6)
        mask = Image.new("L", (size, size), 0)
        ImageDraw.Draw(mask).rounded_rectangle((0, 0, size - 1, size - 1), 112, fill=255)
        im.putalpha(mask)
        im.save(out / f"{name}.png")
    print(f"wrote 2 icons to {out}")


def wave_tile(r: int = 40, ground=INDIGO, line=(62, 80, 150)) -> Image.Image:
    """One tile of the seigaiha wave pattern (the logo ribbon's): rows of fans of rings, each row shifted by half."""
    scale = 4  # drawn large and scaled down, for smooth rings
    w, h = 2 * r * scale, r * scale
    canvas = Image.new("RGB", (w * 2, h * 4), ground)
    d = ImageDraw.Draw(canvas)
    rr = r * scale
    # Later rows cover earlier ones, so each fan shows only its upper part.
    for row in range(-1, 6):
        cy = row * (h // 2) + h
        for col in range(-1, 4):
            cx = col * w + (w // 2 if row % 2 else 0)
            for k, frac in enumerate((1.0, 0.72, 0.44)):
                q = round(rr * frac)
                d.ellipse((cx - q, cy - q, cx + q, cy + q), fill=ground, outline=line, width=3 * scale)
    tile = canvas.crop((w // 2, h, w // 2 + w, h + h))
    return tile.resize((2 * r, r), Image.LANCZOS)


def tiled(tile: Image.Image, size: tuple[int, int]) -> Image.Image:
    out = Image.new("RGB", size)
    for y in range(0, size[1], tile.height):
        for x in range(0, size[0], tile.width):
            out.paste(tile, (x, y))
    return out


def page_art(out: Path) -> None:
    out.mkdir(parents=True, exist_ok=True)
    logo = Image.open(T17 / "logo.png").convert("RGBA")
    logo = logo.crop(logo.getbbox())
    tile = wave_tile()
    tile.save(out / "background-tile.png")
    # The banner: the logo between two customers on the wave ground.
    bw, bh = 960, 300
    banner = tiled(tile, (bw, bh)).convert("RGBA")
    place(banner, shadowed(sprite(T10 / "cust_fox_happy.png", (210, 250)), 6, 110), 150, bh // 2 + 22)
    place(banner, shadowed(sprite(T10 / "cust_tanuki_happy.png", (210, 250)), 6, 110), bw - 150, bh // 2 + 22)
    place(banner, shadowed(fit(logo, (470, 270)), 8, 120), bw // 2, bh // 2)
    banner.convert("RGB").save(out / "banner.png")
    # The cast strip: the chef among the five customers, cut out, for a line inside the page's text.
    names = ["cust_rabbit_happy", "cust_bear", "cust_cat_happy", "chef_mouse_happy", "cust_fox", "cust_tanuki_happy"]
    cell = 150
    strip = Image.new("RGBA", (cell * len(names), 180), (0, 0, 0, 0))
    for i, n in enumerate(names):
        place(strip, sprite(T10 / f"{n}.png", (140, 170)), i * cell + cell // 2, 90)
    strip.save(out / "cast-strip.png")
    print(f"wrote banner.png, background-tile.png and cast-strip.png to {out}")


def covers_sheet(folder: Path, out: Path) -> None:
    files = sorted(folder.glob("cover-*.png"))
    pad, cap = 24, 40
    w, h = COVER
    icon_files = sorted(folder.glob("icon-*.png"))
    sheet = Image.new("RGB", (pad + len(files) * (w + pad), pad + cap + h + pad + cap + h // 2 + pad), (250, 250, 250))
    draw = ImageDraw.Draw(sheet)
    font = label_font(24)
    small = label_font(18)
    for i, f in enumerate(files):
        x = pad + i * (w + pad)
        im = Image.open(f).convert("RGB")
        draw.text((x, pad), f.stem.replace("cover-", "").replace("-", ": ", 1), fill=INK, font=font)
        sheet.paste(im, (x, pad + cap))
        y2 = pad + cap + h + pad
        draw.text((x, y2), "as a listing shows it (315 x 250)", fill=INK, font=small)
        sheet.paste(im.resize((w // 2, h // 2), Image.LANCZOS), (x, y2 + cap))
    # The icons beside the last small cover: each at 128 and 64 px.
    for i, f in enumerate(icon_files):
        x = pad + (len(files) - 1) * (w + pad) + w // 2 + 40 + i * 150
        y2 = pad + cap + h + pad
        im = Image.open(f).convert("RGBA")
        draw.text((x, y2), f.stem.replace("icon-", "icon ").replace("-", ": ", 1), fill=INK, font=small)
        sheet.paste(im.resize((128, 128), Image.LANCZOS), (x, y2 + cap), im.resize((128, 128), Image.LANCZOS))
        sheet.paste(im.resize((64, 64), Image.LANCZOS), (x, y2 + cap + 140), im.resize((64, 64), Image.LANCZOS))
    out.parent.mkdir(parents=True, exist_ok=True)
    sheet.save(out)
    print(f"wrote {out} ({sheet.width} x {sheet.height})")


def readme_pictures(page: Path) -> None:
    """Small copies for the README: GitHub serves a picture whole, so the 1080 x 1920 PNGs would cost 8 MB."""
    out = page / "readme"
    out.mkdir(parents=True, exist_ok=True)
    # Only the picked five, which were copied in by hand as `1-...png` to `5-...png` (SB-T12-Q2): a run of
    # page_shots.mjs into this folder adds its twelve unnumbered candidates, which are not the page's.
    shots = sorted((page / "screenshots").glob("[1-9]-*.png"))
    for i, f in enumerate(shots, 1):
        im = Image.open(f).convert("RGB")
        im.resize((432, round(im.height * 432 / im.width)), Image.LANCZOS).save(out / f"shot-{i}.jpg", quality=86, optimize=True)
    Image.open(page / "icon.png").convert("RGBA").resize((160, 160), Image.LANCZOS).save(out / "icon-160.png")
    print(f"wrote {len(shots)} screenshots and icon-160.png to {out}")


def main() -> None:
    cmd, *args = sys.argv[1:] or [""]
    if cmd == "shots-sheet" and len(args) == 2:
        shots_sheet(Path(args[0]), Path(args[1]))
    elif cmd == "covers" and len(args) == 2:
        covers(Path(args[0]), Path(args[1]))
    elif cmd == "icons" and len(args) == 1:
        icons(Path(args[0]))
    elif cmd == "page-art" and len(args) == 1:
        page_art(Path(args[0]))
    elif cmd == "covers-sheet" and len(args) == 2:
        covers_sheet(Path(args[0]), Path(args[1]))
    elif cmd == "readme" and len(args) == 1:
        readme_pictures(Path(args[0]))
    else:
        raise SystemExit(__doc__)


if __name__ == "__main__":
    main()
