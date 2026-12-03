"""The itch.io profile's look (SB-T12 chat 6): banner options, and the option sheet made from the live profile
page itself.

    python tools/profile_kit.py sheet          the banners, a mock page per option, the sheet
    python tools/profile_kit.py check          the fail case of the sheet's own check (must exit 1)
    python tools/profile_kit.py pick <letter>  copies that option's banner to page/itch-profile-banner.png

What a profile's theme can change was read off itch.io's stylesheet for profiles (static.itch.io/user.css) and
seven public profiles on 2026-12-03 (the ticket's run log, chat 6): one background colour, the text and link
colours, the font, the corner radius, a banner picture (shown whole, scaled to the window's width, at most its
own size; with a banner the name's heading is hidden) and the layout, "column" (text left, games in one column)
or "grid" (text on top, games in rows). No profile had a background picture or a second column colour.

`sheet` downloads the public profile (30 s limit), swaps the theme's colours in its own style block, the layout
class, the banner and the text, and has headless Chrome draw each option in two frames, a phone's width and a
computer's (120 s limit). The mock pages and banners go to `art/work/profile/` (scratch), the sheet to
`docs/design/sb-t12-profile-looks.png`. The check: every option's page must hold its own background colour and
its text, and the sheet must not be one flat colour (the page that failed to draw).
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
    "A": ("Indigo", "#202d60", "#f3e8d0", "#f2b632", "maker", "grid"),
    "B": ("Paper", "#f3e8d0", "#1b1d2a", "#b3261e", "maker", "grid"),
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
    """A profile banner, 1920 x 440: itch.io shows it whole, scaled to the window's width."""
    b = tiled(wave_tile(r=80), BANNER).convert("RGBA")
    cx, cy = BANNER[0] // 2, BANNER[1] // 2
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


def themed(page: str, letter: str) -> str:
    _, bg, text, link, ban, layout = OPTIONS[letter]
    m = re.search(r"<style[^>]*>[^<]*\.user_page\{[^<]*</style>", page)
    if not m:
        raise SystemExit("the profile page has no theme style block: itch.io changed its page")
    style = m.group(0)
    for old, new in ((NOW["bg"], bg), (NOW["link"], link), (NOW["gray"], shade(bg, 11)), (NOW["line"], shade(bg, 38)),
                     (NOW["text"], text), ("rgba(34, 34, 34,", "rgba(%d, %d, %d," % rgb(text))):
        style = style.replace(old, new)
    page = page.replace(m.group(0), style)
    page = re.sub(r"<script.*?</script>", "", page, flags=re.S)
    page = page.replace("data-lazy_src=", "src=")
    page = page.replace("<head>", f'<head><base href="{URL}">', 1)
    page = page.replace("base_widget mode_column", f"base_widget mode_{layout}" + (" has_banner" if ban else ""), 1)
    if ban:
        page = page.replace('<img class="profile_banner"/>',
                            f'<img class="profile_banner" src="{(WORK / f"banner-{ban}.png").as_uri()}"/>', 1)
    page, n = re.subn(r'(<div class="user_profile formatted">).*?(</div>)', lambda k: k.group(1) + TEXT + k.group(2),
                      page, count=1, flags=re.S)
    if n != 1 or f"mode_{layout}" not in page or (ban and "banner-" not in page):
        raise SystemExit(f"option {letter}: the page's text, layout class or banner was not found to change")
    return page


def check(pages: dict[str, str], sheet: Path) -> None:
    for letter, page in pages.items():
        bg = OPTIONS[letter][1]
        if f"body{{background-color: {bg};}}" not in page or "Hi, I'm Ianis" not in page:
            raise SystemExit(f"check failed: option {letter}'s page lacks its background {bg} or its text")
    colours = Image.open(sheet).convert("RGB").resize((64, 64)).getcolors(64 * 64)
    if len(colours) < 40:
        raise SystemExit(f"check failed: the sheet holds {len(colours)} colours, so its pages were not drawn")
    print(f"check passed: {len(pages)} pages with their colours and text, the sheet {len(colours)} colours at 64 x 64")


def sheet(fail: bool = False) -> None:
    WORK.mkdir(parents=True, exist_ok=True)
    for kind in ("game", "maker"):
        banner(kind).save(WORK / f"banner-{kind}.png")
    live = fetch()
    pages = {}
    for letter in OPTIONS:
        pages[letter] = themed(live, letter)
        (WORK / f"option-{letter}.html").write_bytes(pages[letter].encode("utf-8"))
    if fail:
        # The fail case: an option whose page kept another option's colours must stop the run.
        pages["A"] = pages["C"]
    cols = []
    for letter, (name, bg, text, link, ban, layout) in OPTIONS.items():
        src = html.escape((WORK / f"option-{letter}.html").as_uri())
        fields = f"background {bg} · text {text} · link {link} · " + (f"banner \"{ban}\" in place of the name" if ban else "no banner, the name as text") + f" · layout {layout}"
        cols.append(f"""<div class="opt"><h2>{letter}  {html.escape(name)}</h2><p>{html.escape(fields)}</p>
  <div class="cap">on a computer (1280 wide, at half size)</div>
  <div class="pc"><iframe src="{src}" width="1280" height="760" scrolling="no"></iframe></div>
  <div class="cap">on a phone (390 wide)</div>
  <iframe src="{src}" width="390" height="900" scrolling="no"></iframe></div>""")
    ban_rows = "".join(f'<div><div class="cap">banner "{k}": {d}</div><img src="{html.escape((WORK / f"banner-{k}.png").as_uri())}" width="960"></div>'
                       for k, d in (("maker", "the name, a line, the newest game's logo (drawn on A and B above)"),
                                    ("game", "Sushi Parade's logo and cast; the name then shows only as the small first link")))
    host = f"""<!doctype html><meta charset="utf-8"><style>
body {{ margin: 0; padding: 20px; background: #fafafa; font: 15px "Segoe UI", sans-serif; color: #1b1d2a; }}
.row {{ display: flex; gap: 30px; }} .opt {{ width: 640px; }} h2 {{ margin: 0 0 2px; font-size: 22px; }}
p {{ margin: 0 0 6px; font-size: 13px; color: #444; height: 36px; }} .cap {{ font-size: 13px; color: #666; margin: 8px 0 3px; }}
iframe {{ border: 1px solid #bbb; display: block; }} .pc {{ width: 642px; height: 382px; overflow: hidden; }}
.pc iframe {{ transform: scale(0.5); transform-origin: 0 0; }} .bans {{ display: flex; gap: 30px; margin-top: 14px; }}
</style><div class="row">{''.join(cols)}</div><div class="bans">{ban_rows}</div>"""
    host_file = WORK / "sheet.html"
    host_file.write_bytes(host.encode("utf-8"))
    out = WORK / "sheet.png"
    out.unlink(missing_ok=True)
    try:
        subprocess.run([CHROME, "--headless=new", "--allow-file-access-from-files", "--hide-scrollbars",
                        "--virtual-time-budget=15000", f"--screenshot={out}", "--window-size=2040,1700",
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
        sheet(fail=True)
    elif what == "pick" and len(sys.argv) == 3:
        pick(sys.argv[2])
    else:
        raise SystemExit(__doc__)


if __name__ == "__main__":
    main()
