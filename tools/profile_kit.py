"""The itch.io profile's look (SB-T12 chat 6): banner options, and the option sheet made from the live profile
page itself.

    python tools/profile_kit.py sheet          the banners, a mock page per option, the sheet
    python tools/profile_kit.py check          a fail case of the sheet's check: option A's page holds C's colours (must exit 1)
    python tools/profile_kit.py check-blank    another: option B's frame shows no page (must exit 1)
    python tools/profile_kit.py pick <letter>  copies that option's banner to page/itch-profile-banner.png

What a profile's theme can change was read off itch.io's stylesheet for profiles (static.itch.io/user.css) and
seven public profiles on 2026-12-03 (the ticket's run log, chat 6): one background colour, the text and link
colours, the font, the corner radius, a banner picture (shown whole, scaled to the window's width, at most its
own size; with a banner the name's heading is hidden) and the layout, "column" (text left, games in one column)
or "grid" (text on top, games in rows). No profile had a background picture or a second column colour.

`sheet` downloads the public profile (30 s limit), swaps the theme's colours in its own style block, the layout
class, the banner and the text, and has headless Chrome draw each option in two frames, a phone's width and a
computer's (120 s limit). The mock pages and banners go to `art/work/profile/` (scratch), the sheet to
`docs/design/sb-t12-profile-looks.png`. The checks: every swap must find what it replaces on the live page (so a
change on itch.io's side stops the run); every option's page must hold its own background colour and the new
text; and on the sheet every option's column must show its background and its link colour (a frame that drew no
page has neither).

On a phone itch.io's own "Follow" button lies over a banner's top right (fixed there, 223 x 26 at 10 px from the
top of a 375 px window, measured on a live profile with a banner), so the banner "maker-tall" keeps a free band
on top; the sheet's last row shows each banner under that button.
"""
from __future__ import annotations

import html
import re
import shutil
import subprocess
import sys
import urllib.request
from pathlib import Path

from PIL import Image

sys.path.insert(0, str(Path(__file__).resolve().parent))
from channel_kit import LINE, NAME, cast, logo, put, text_block  # noqa: E402
from page_kit import PAPER, ROOT, fit, tiled, wave_tile  # noqa: E402

WORK = ROOT / "art" / "work" / "profile"
SHEET = ROOT / "docs" / "design" / "sb-t12-profile-looks.png"
PICKED = ROOT / "page" / "itch-profile-banner.png"
URL = "https://iantutunaru.itch.io/"
CHROME = "C:/Program Files/Google/Chrome/Application/chrome.exe"
BANNER = (1920, 440)
TALL = (1920, 620)
NEW_TEXT_MARK = "<strong>Newest:</strong>"

# The profile's text, as HTML for the mock. The words are the round's draft (SB-T12 chat 6).
TEXT = (
    "<p>Hi, I'm Ianis, a game developer in Cyprus. I design small games and build them fast: in Unity and C#, "
    "and now in the browser with AI, where a coding agent writes the code and AI models on my own PC make the "
    "art and the music.</p>"
    "<p><strong>Newest:</strong> <a href=\"https://iantutunaru.itch.io/sushi-parade\">Sushi Parade</a>, a one-tap "
    "sushi belt puzzle built in under a week. Its code and build notes are public on GitHub.</p>"
    "<p><strong>Tech:</strong> Unity, C#, Java, AI coding agents.<br><strong>Code:</strong> "
    "<a href=\"https://github.com/iantutunaru\">github.com/iantutunaru</a>. <strong>Trailers:</strong> "
    "<a href=\"https://www.youtube.com/@IanisTutunaru\">youtube.com/@IanisTutunaru</a>.</p>"
)

# letter: (name, background, text, link, banner or None, layout)
OPTIONS = {
    "A": ("Indigo", "#202d60", "#f3e8d0", "#f2b632", "maker-tall", "grid"),
    "B": ("Paper", "#f3e8d0", "#1b1d2a", "#b3261e", "maker-tall", "grid"),
    "C": ("As now: white, no banner", "#ffffff", "#222222", "#dd4a4a", None, "column"),
}
NOW = {"bg": "#ffffff", "text": "#222222", "link": "#dd4a4a", "gray": "#f2f2f2", "line": "#d8d8d8"}


def rgb(hex_: str) -> tuple[int, int, int]:
    return tuple(int(hex_[i:i + 2], 16) for i in (1, 3, 5))


def shade(hex_: str, by: int) -> str:
    """The colours itch.io derives from the background (the stripe behind an empty cover, the rules): a step
    darker on a light page, lighter on a dark one. The step sizes are read off the seven profiles; rough."""
    c = rgb(hex_)
    sign = -1 if sum(c) > 380 else 1
    return "#" + "".join(f"{max(0, min(255, v + sign * by)):02x}" for v in c)


def banner(kind: str) -> Image.Image:
    """A profile banner, 1920 x 440 (maker-tall: 1920 x 620, its top 180 px left free for the phone's Follow
    button): itch.io shows it whole, scaled to the window's width."""
    size = TALL if kind == "maker-tall" else BANNER
    b = tiled(wave_tile(r=80), size).convert("RGBA")
    cx, cy = size[0] // 2, size[1] - BANNER[1] // 2
    if kind == "game":
        put(b, fit(logo(), (620, 380)), cx, cy)
        names = ["cust_rabbit_happy", "cust_cat_happy", "cust_fox_happy", "cust_tanuki_happy", "chef_mouse_happy", "cust_bear"]
        for im, x in zip(cast(names, (250, 330)), (cx - 860, cx - 670, cx - 480, cx + 480, cx + 670, cx + 860)):
            put(b, im, x, cy + 12)
    else:
        words = fit(text_block([(NAME, 132, (255, 255, 255)), (LINE, 76, PAPER)]), (760, 300))
        put(b, words, cx - 330, cy)
        put(b, fit(logo(), (400, 300)), cx + 330, cy)
        for im, x in zip(cast(["cust_fox_happy", "chef_mouse_happy", "cust_tanuki_happy"], (270, 340)), (cx - 830, cx + 625, cx + 850)):
            put(b, im, x, cy + 12)
    return b.convert("RGB")


def fetch() -> str:
    req = urllib.request.Request(URL, headers={"User-Agent": "Mozilla/5.0"})
    try:
        with urllib.request.urlopen(req, timeout=30) as r:
            return r.read().decode("utf-8")
    except OSError as e:
        raise SystemExit(f"could not read {URL} within its 30 s limit: {e}")


def themed(page: str, letter: str, ban_as: str | None = None) -> str:
    """The live page with one option's theme. Every swap must find what it replaces, or the run stops."""
    _, bg, text, link, ban, layout = OPTIONS[letter]
    ban = ban_as or ban

    def swap(s: str, old: str, new: str, what: str, count: int | None = 1) -> str:
        n = s.count(old)
        if n == 0 or (count is not None and n != count):
            raise SystemExit(f"option {letter}: {what}: found {n} times on the live page, itch.io changed its page")
        return s.replace(old, new)

    m = re.search(r"<style[^>]*>[^<]*\.user_page\{[^<]*</style>", page)
    if not m:
        raise SystemExit("the profile page has no theme style block: itch.io changed its page")
    style = m.group(0)
    for old, new, what in ((NOW["bg"], bg, "background"), (NOW["link"], link, "link colour"),
                           (NOW["gray"], shade(bg, 11), "stripe colour"), (NOW["line"], shade(bg, 38), "rule colour"),
                           (NOW["text"], text, "text colour"),
                           ("rgba(34, 34, 34,", "rgba(%d, %d, %d," % rgb(text), "faded text colour")):
        style = swap(style, old, new, what, None)
    page = swap(page, m.group(0), style, "style block")
    page = re.sub(r"<script.*?</script>", "", page, flags=re.S)
    page = page.replace("data-lazy_src=", "src=")
    page = swap(page, "<head>", f'<head><base href="{URL}">', "head")
    page = swap(page, "base_widget mode_column", f"base_widget mode_{layout}" + (" has_banner" if ban else ""), "layout class")
    if ban:
        page = swap(page, '<img class="profile_banner"/>',
                    f'<img class="profile_banner" src="{(WORK / f"banner-{ban}.png").as_uri()}"/>', "banner picture")
    old = re.search(r'<div class="user_profile formatted">(.*?)</div>', page, flags=re.S)
    if not old or NEW_TEXT_MARK in page:
        raise SystemExit(f"option {letter}: the profile's text was not found, or already holds the new text")
    page = swap(page, old.group(0), '<div class="user_profile formatted">' + TEXT + "</div>", "profile text")
    if old.group(1).strip() and old.group(1) in page:
        raise SystemExit(f"option {letter}: the old text is still on the page")
    return page


def near(a: tuple, b: tuple, by: int) -> bool:
    return all(abs(x - y) <= by for x, y in zip(a, b))


def check(pages: dict[str, str], sheet: Path) -> None:
    for letter, page in pages.items():
        bg = OPTIONS[letter][1]
        if f"body{{background-color: {bg};}}" not in page or NEW_TEXT_MARK not in page:
            raise SystemExit(f"check failed: option {letter}'s page lacks its background {bg} or the new text")
    im = Image.open(sheet).convert("RGB")
    found = []
    for i, letter in enumerate(pages):
        # The option's column on the sheet: its two frames, above the banner row (the host page's own layout).
        col = im.crop((COL_X + i * COL_STEP, FRAMES_TOP, COL_X + i * COL_STEP + COL_W, FRAMES_BOTTOM)).resize((320, 660), Image.NEAREST)
        px = list(getattr(col, "get_flattened_data", col.getdata)())
        bg, link = rgb(OPTIONS[letter][1]), rgb(OPTIONS[letter][3])
        share = sum(near(c, bg, 2) for c in px) / len(px)
        links = sum(near(c, link, 14) for c in px)
        found.append(f"{letter} background {share:.0%}, {links} link pixels")
        if share < 0.2 or links < 40:
            raise SystemExit(f"check failed: option {letter}'s frames do not show its page ({found[-1]}; wanted 20% and 40)")
    print("check passed: " + "; ".join(found))


COL_X, COL_STEP, COL_W, FRAMES_TOP, FRAMES_BOTTOM = 20, 670, 640, 110, 1430
BANNERS = (("maker-tall", "the name, a line, the newest game's logo, a free band on top (drawn on A and B above)"),
           ("maker", "the same without the band: on a phone the Follow button lies over the logo"),
           ("game", "Sushi Parade's logo and cast; the name then shows only as the small first link"))


def sheet(fail: str = "") -> None:
    WORK.mkdir(parents=True, exist_ok=True)
    for kind, _ in BANNERS:
        banner(kind).save(WORK / f"banner-{kind}.png")
    live = fetch()
    pages = {}
    for letter in OPTIONS:
        pages[letter] = themed(live, letter)
        (WORK / f"option-{letter}.html").write_bytes(pages[letter].encode("utf-8"))
    for kind, _ in BANNERS:
        (WORK / f"banner-view-{kind}.html").write_bytes(themed(live, "A", kind).encode("utf-8"))
    if fail == "colours":
        # A fail case: an option whose page kept another option's colours must stop the run.
        pages["A"] = pages["C"]
    cols = []
    for letter, (name, bg, text, link, ban, layout) in OPTIONS.items():
        # The other fail case: option B's frames point at a page that is not there.
        src = html.escape((WORK / ("no-such-page.html" if fail == "blank" and letter == "B" else f"option-{letter}.html")).as_uri())
        fields = f"background {bg} · text {text} · link {link} · " + (f"banner \"{ban}\" in place of the name" if ban else "no banner, the name as text") + f" · layout {layout}"
        cols.append(f"""<div class="opt"><h2>{letter}  {html.escape(name)}</h2><p>{html.escape(fields)}</p>
  <div class="cap">on a computer (1280 wide, at half size)</div>
  <div class="pc"><iframe src="{src}" width="1280" height="760" scrolling="no"></iframe></div>
  <div class="cap">on a phone (390 wide)</div>
  <iframe src="{src}" width="390" height="900" scrolling="no"></iframe></div>""")
    ban_rows = "".join(f'<div><div class="cap">banner "{k}": {html.escape(d)}</div><img src="{html.escape((WORK / f"banner-{k}.png").as_uri())}" width="640">'
                       f'<div class="cap">the top of a phone\'s page with it</div><iframe src="{html.escape((WORK / f"banner-view-{k}.html").as_uri())}" width="390" height="170" scrolling="no"></iframe></div>'
                       for k, d in BANNERS)
    host = f"""<!doctype html><meta charset="utf-8"><style>
body {{ margin: 0; padding: 20px; background: #fafafa; font: 15px "Segoe UI", sans-serif; color: #1b1d2a; }}
.row {{ display: flex; gap: 30px; }} .opt {{ width: 640px; }} h2 {{ margin: 0 0 2px; font-size: 22px; }}
p {{ margin: 0 0 6px; font-size: 13px; color: #444; height: 36px; }} .cap {{ font-size: 13px; color: #666; margin: 8px 0 3px; }}
iframe {{ border: 1px solid #bbb; display: block; }} .pc {{ width: 642px; height: 382px; overflow: hidden; }}
.pc iframe {{ transform: scale(0.5); transform-origin: 0 0; }} .bans {{ display: flex; gap: 30px; margin-top: 14px; }} .bans > div {{ width: 640px; }}
</style><div class="row">{''.join(cols)}</div><div class="bans">{ban_rows}</div>"""
    host_file = WORK / "sheet.html"
    host_file.write_bytes(host.encode("utf-8"))
    out = WORK / "sheet.png"
    out.unlink(missing_ok=True)
    try:
        subprocess.run([CHROME, "--headless=new", "--allow-file-access-from-files", "--hide-scrollbars",
                        "--virtual-time-budget=15000", f"--screenshot={out}", "--window-size=2040,1900",
                        host_file.as_uri()], check=True, timeout=120, capture_output=True)
    except subprocess.TimeoutExpired:
        raise SystemExit("headless Chrome stopped at its 120 s limit")
    if not out.exists():
        raise SystemExit("headless Chrome wrote no picture")
    check(pages, out)
    if fail:
        print("the fail case passed: the check is broken")
        return
    shutil.copyfile(out, SHEET)
    print(f"wrote {SHEET} ({Image.open(SHEET).size})")


def pick(letter: str) -> None:
    ban = OPTIONS[letter.upper()][4]
    if not ban:
        raise SystemExit(f"option {letter.upper()} has no banner")
    src = WORK / f"banner-{ban}.png"
    if not src.exists():
        raise SystemExit(f"no {src}: run sheet first")
    shutil.copyfile(src, PICKED)
    print(f"copied banner \"{ban}\" to {PICKED}")


def main() -> None:
    what = sys.argv[1] if len(sys.argv) > 1 else ""
    if what == "sheet":
        sheet()
    elif what == "check":
        sheet(fail="colours")
    elif what == "check-blank":
        sheet(fail="blank")
    elif what == "pick" and len(sys.argv) == 3:
        pick(sys.argv[2])
    else:
        raise SystemExit(__doc__)


if __name__ == "__main__":
    main()
