"""The YouTube channel's pictures (SB-T12 chat 5): banner options and the trailer's thumbnail options, with a
sheet of each for the user's pick.

    python tools/channel_kit.py banners     three banners at 2560 x 1440 and their sheet
    python tools/channel_kit.py thumbs      three frames of the trailer at 1280 x 720 and their sheet
    python tools/channel_kit.py check       the fail case of the safe-area check (must exit 1)

YouTube shows one banner picture in three shapes: the whole 2560 x 1440 on a TV, a 2560 x 423 band on a
computer, and the middle 1546 x 423 on a phone. Everything that must be seen (the logo, the name) therefore
stays inside that middle box, the safe area; `safe_check` fails a banner whose marked parts leave it.

The pictures go to `art/work/channel/` (scratch); the sheets to `docs/design/`; the picked ones are copied to
`page/youtube/` by `pick`:

    python tools/channel_kit.py pick <banner letter> <thumb number>
"""
from __future__ import annotations

import shutil
import subprocess
import sys
from pathlib import Path

from PIL import Image, ImageDraw, ImageFont

sys.path.insert(0, str(Path(__file__).resolve().parent))
from page_kit import INK, PAPER, ROOT, T10, T17, fit, label_font, place, shadowed, sprite, tiled, wave_tile  # noqa: E402

WORK = ROOT / "art" / "work" / "channel"
DESIGN = ROOT / "docs" / "design"
TRAILER = ROOT / "page" / "sushi-parade-trailer.mp4"
BANNER = (2560, 1440)
SAFE = (1546, 423)
SAFE_BOX = ((BANNER[0] - SAFE[0]) // 2, (BANNER[1] - SAFE[1]) // 2,
            (BANNER[0] + SAFE[0]) // 2, (BANNER[1] + SAFE[1]) // 2)
THUMB = (1280, 720)
# The trailer's three parts and its end card (SB-T12-Q19); a frame from the middle of each candidate.
THUMB_TIMES = {"1-serving": 4.0, "2-countdown": 12.5, "3-end-card": 23.6}
NAME = "Ianis Tutunaru"
LINE = "Games built with AI"


def title_font(size: int) -> ImageFont.FreeTypeFont:
    """A heavy rounded face close to the game's Lilita One (its file is WOFF2, which Pillow may not read)."""
    for name in (str(ROOT / "src" / "assets" / "fonts" / "lilita-one-latin.woff2"), "seguibl.ttf", "arialbd.ttf"):
        try:
            return ImageFont.truetype(name, size)
        except OSError:
            continue
    raise SystemExit("no title font found")


def ground() -> Image.Image:
    return tiled(wave_tile(r=80), BANNER).convert("RGBA")


def logo() -> Image.Image:
    im = Image.open(T17 / "logo.png").convert("RGBA")
    return im.crop(im.getbbox())


def cast(names: list[str], box: tuple[int, int]) -> list[Image.Image]:
    return [sprite(T10 / f"{n}.png", box) for n in names]


def put(base: Image.Image, im: Image.Image, cx: int, cy: int, marks: list | None = None) -> None:
    """Places a part on its drop shadow; with `marks`, records the part's own box (the shadow is not content)
    as one that must stay inside the safe area."""
    place(base, shadowed(im, 8, 115), cx, cy)
    if marks is not None:
        marks.append((cx - im.width // 2, cy - im.height // 2, cx - im.width // 2 + im.width, cy - im.height // 2 + im.height))


def safe_check(name: str, marks: list) -> None:
    for m in marks:
        if m[0] < SAFE_BOX[0] or m[1] < SAFE_BOX[1] or m[2] > SAFE_BOX[2] or m[3] > SAFE_BOX[3]:
            raise SystemExit(f"{name}: a part at {m} leaves the safe area {SAFE_BOX}")


def text_block(lines: list[tuple[str, int, tuple]], gap: int = 14) -> Image.Image:
    """Lines of (text, size, colour), left aligned, each with an ink outline, on a clear canvas."""
    fonts = [title_font(size) for _, size, _ in lines]
    boxes = [f.getbbox(t) for (t, _, _), f in zip(lines, fonts)]
    pad = 16
    w = max(b[2] for b in boxes) + 2 * pad
    h = sum(b[3] for b in boxes) + gap * (len(lines) - 1) + 2 * pad
    im = Image.new("RGBA", (w, h), (0, 0, 0, 0))
    d = ImageDraw.Draw(im)
    y = pad
    for (t, size, colour), f, b in zip(lines, fonts, boxes):
        d.text((pad, y), t, font=f, fill=colour + (255,), stroke_width=max(4, size // 14), stroke_fill=INK + (255,))
        y += b[3] + gap
    return im.crop(im.getbbox())


def banner_a() -> tuple[Image.Image, list]:
    """A, the game: the logo in the middle, a customer on each side, the rest of the cast on a computer's width."""
    b, marks = ground(), []
    cx, cy = BANNER[0] // 2, BANNER[1] // 2
    put(b, fit(logo(), (620, 380)), cx, cy, marks)
    inner = cast(["cust_fox_happy", "cust_tanuki_happy"], (300, 360))
    put(b, inner[0], cx - 560, cy + 12, marks)
    put(b, inner[1], cx + 560, cy + 12, marks)
    outer = cast(["cust_rabbit_happy", "cust_cat_happy", "chef_mouse_happy", "cust_bear"], (300, 360))
    for im, x in zip(outer, (cx - 1150, cx - 925, cx + 925, cx + 1150)):
        put(b, im, x, cy + 12)
    return b, marks


def banner_b() -> tuple[Image.Image, list]:
    """B, the maker: the name and a line on the left, the game's logo and chef on the right."""
    b, marks = ground(), []
    cx, cy = BANNER[0] // 2, BANNER[1] // 2
    words = text_block([(NAME, 132, (255, 255, 255)), (LINE, 76, PAPER)])
    words = fit(words, (750, 300))
    put(b, words, SAFE_BOX[0] + 40 + words.width // 2, cy, marks)
    put(b, fit(logo(), (400, 300)), cx + 262, cy, marks)
    put(b, cast(["chef_mouse_happy"], (250, 330))[0], cx + 625, cy + 14, marks)
    outer = cast(["cust_rabbit_happy", "cust_fox_happy", "cust_tanuki_happy", "cust_cat_happy"], (300, 360))
    for im, x in zip(outer, (cx - 1150, cx - 925, cx + 925, cx + 1150)):
        put(b, im, x, cy + 12)
    return b, marks


def banner_c() -> tuple[Image.Image, list]:
    """C, the cast alone: the chef among the five customers, no words; YouTube prints the name under it."""
    b, marks = ground(), []
    cx, cy = BANNER[0] // 2, BANNER[1] // 2
    names = ["cust_rabbit_happy", "cust_bear", "cust_cat_happy", "chef_mouse_happy", "cust_fox", "cust_tanuki_happy"]
    step = 250
    for i, im in enumerate(cast(names, (250, 360))):
        put(b, im, cx + round((i - 2.5) * step), cy + 8, marks)
    return b, marks


BANNERS = {"A": ("the game: logo and cast", banner_a), "B": ("the maker: name, line, logo", banner_b),
           "C": ("the cast alone, no words", banner_c)}


def banners() -> None:
    WORK.mkdir(parents=True, exist_ok=True)
    made = {}
    for letter, (_, draw) in BANNERS.items():
        im, marks = draw()
        safe_check(f"banner {letter}", marks)
        out = WORK / f"banner-{letter}.png"
        im.convert("RGB").save(out)
        made[letter] = im.convert("RGB")
        print(f"wrote {out} ({im.width} x {im.height}, {len(marks)} parts inside the safe area)")
    # The sheet: each banner as a computer shows it (the 2560 x 423 band), as a phone does (the middle
    # 1546 x 423) and as a TV does (all of it), small.
    pad, cap = 24, 40
    desk_w = 1280
    desk_h = round(desk_w * SAFE[1] / BANNER[0])
    phone_w = 620
    phone_h = round(phone_w * SAFE[1] / SAFE[0])
    tv_w = 320
    tv_h = round(tv_w * BANNER[1] / BANNER[0])
    row_h = cap + desk_h + 12 + 26 + max(phone_h, tv_h) + pad
    sheet = Image.new("RGB", (desk_w + 2 * pad, pad + len(made) * row_h), (250, 250, 250))
    d = ImageDraw.Draw(sheet)
    big, small = label_font(26), label_font(18)
    for i, (letter, im) in enumerate(made.items()):
        y = pad + i * row_h
        d.text((pad, y), f"{letter}  {BANNERS[letter][0]}", fill=INK, font=big)
        d.text((pad + 520, y + 8), "on a computer (the band YouTube shows, at half size)", fill=(90, 90, 90), font=small)
        band = im.crop((0, SAFE_BOX[1], BANNER[0], SAFE_BOX[3])).resize((desk_w, desk_h), Image.LANCZOS)
        sheet.paste(band, (pad, y + cap))
        y2 = y + cap + desk_h + 12
        d.text((pad, y2), "on a phone", fill=(90, 90, 90), font=small)
        d.text((pad + phone_w + 40, y2), "on a TV (the whole picture)", fill=(90, 90, 90), font=small)
        sheet.paste(im.crop(SAFE_BOX).resize((phone_w, phone_h), Image.LANCZOS), (pad, y2 + 26))
        sheet.paste(im.resize((tv_w, tv_h), Image.LANCZOS), (pad + phone_w + 40, y2 + 26))
    out = DESIGN / "sb-t12-channel-banners.png"
    sheet.save(out)
    print(f"wrote {out} ({sheet.width} x {sheet.height})")


def thumbs() -> None:
    WORK.mkdir(parents=True, exist_ok=True)
    made = []
    for name, t in THUMB_TIMES.items():
        out = WORK / f"thumb-{name}.png"
        try:
            subprocess.run(["ffmpeg", "-v", "error", "-y", "-ss", f"{t}", "-i", str(TRAILER), "-frames:v", "1",
                            "-vf", f"scale={THUMB[0]}:{THUMB[1]}", str(out)], check=True, timeout=120)
        except subprocess.TimeoutExpired:
            raise SystemExit("ffmpeg stopped at its 120 s limit")
        im = Image.open(out).convert("RGB")
        if im.size != THUMB:
            raise SystemExit(f"{out}: {im.size}, wanted {THUMB}")
        made.append((name, t, im))
        print(f"wrote {out} (the trailer at {t} s)")
    pad, cap, w = 24, 40, 480
    h = round(w * THUMB[1] / THUMB[0])
    sheet = Image.new("RGB", (pad + len(made) * (w + pad), pad + cap + h + pad + 150), (250, 250, 250))
    d = ImageDraw.Draw(sheet)
    font, small = label_font(26), label_font(18)
    for i, (name, t, im) in enumerate(made):
        x = pad + i * (w + pad)
        d.text((x, pad), f"{name}  ({t} s)", fill=INK, font=font)
        sheet.paste(im.resize((w, h), Image.LANCZOS), (x, pad + cap))
        # The size of a suggested video beside another one playing: about 168 px wide.
        d.text((x, pad + cap + h + 12), "in a list of videos:", fill=(90, 90, 90), font=small)
        sheet.paste(im.resize((168, 94), Image.LANCZOS), (x, pad + cap + h + 40))
    out = DESIGN / "sb-t12-video-thumbs.png"
    sheet.save(out)
    print(f"wrote {out} ({sheet.width} x {sheet.height})")


def pick(letter: str, number: str) -> None:
    dest = ROOT / "page" / "youtube"
    dest.mkdir(parents=True, exist_ok=True)
    banner = WORK / f"banner-{letter.upper()}.png"
    thumb = [p for p in WORK.glob("thumb-*.png") if p.name.startswith(f"thumb-{number}-")]
    if not banner.exists() or len(thumb) != 1:
        raise SystemExit(f"no banner {letter} or thumbnail {number} in {WORK}: run banners and thumbs first")
    shutil.copyfile(banner, dest / "channel-banner.png")
    Image.open(thumb[0]).convert("RGB").save(dest / "trailer-thumbnail.jpg", quality=92)
    print(f"copied banner {letter.upper()} and thumbnail {thumb[0].stem} to {dest}")


def main() -> None:
    what = sys.argv[1] if len(sys.argv) > 1 else ""
    if what == "banners":
        banners()
    elif what == "thumbs":
        thumbs()
    elif what == "check":
        # The fail case: a part put outside the safe area must stop the run.
        b, marks = ground(), []
        put(b, fit(logo(), (640, 395)), SAFE_BOX[0], BANNER[1] // 2, marks)
        safe_check("the fail case", marks)
        print("the fail case passed: the check is broken")
    elif what == "pick" and len(sys.argv) == 4:
        pick(sys.argv[2], sys.argv[3])
    else:
        raise SystemExit(__doc__)


if __name__ == "__main__":
    main()
