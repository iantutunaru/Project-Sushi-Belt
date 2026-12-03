"""SB-T12 (Q18, the trailer research): which shape itch.io gives its trailer box, and whether the trailers there
are wide or tall.

    python tools/itch_trailer_boxes.py <itch.io browse page> [...]
      e.g. python tools/itch_trailer_boxes.py https://itch.io/games/platform-android https://itch.io/games/platform-ios

Reads every game page the browse pages link to and prints, for the pages with a trailer, the box's height as a
share of its width (padding-bottom; 56.25 is 16:9) and, for a YouTube trailer, whether the video is wide or tall.
YouTube's oEmbed answer gives the shape only when asked by the video's /shorts/ address: by its watch address a tall
video also comes back as 200 x 113 (checked on two tall videos and two wide ones, 2026-12-03).
Time limits: 20 s for each wait on a request's connection (a slow answer in pieces can take longer); 240 s in
all, looked at before every browse page and every game page and said when it stops there, so a run passes it by
the requests of one page.
Env: SB_LIMIT_S, the limit in seconds (0 stops the run before its first request).
"""
import json
import os
import re
import sys
import time
import urllib.request

T0 = time.time()
LIMIT = float(os.environ.get("SB_LIMIT_S", 240))  # SB_LIMIT_S=0: the limit's own fail case, it stops before any request


def get(url: str) -> str:
    req = urllib.request.Request(url, headers={"User-Agent": "Mozilla/5.0"})
    with urllib.request.urlopen(req, timeout=20) as r:
        return r.read().decode("utf-8", "replace")


games: list[str] = []
for listing in sys.argv[1:]:
    if time.time() - T0 >= LIMIT:
        print(f"stopped at the {LIMIT} s limit while reading the browse pages")
        break
    try:
        html = get(listing)
    except OSError as e:
        print("list failed", listing, e)
        continue
    for u in re.findall(r'href="(https://[a-z0-9-]+\.itch\.io/[a-z0-9-]+)"', html):
        if u not in games:
            games.append(u)
print(len(games), "game pages listed")
seen = 0
shapes: dict[str, int] = {}
kinds = {"tall": 0, "wide": 0, "unread": 0}
for u in games:
    if time.time() - T0 >= LIMIT:
        print(f"stopped at the {LIMIT} s limit after {seen} pages")
        break
    try:
        html = get(u)
    except OSError:
        continue
    seen += 1
    m = re.search(r'class="video_embed"><div style="padding-bottom: ([\d.]+)%[^>]*>\s*<iframe[^>]*src="([^"]+)"', html)
    if m:
        shapes[m.group(1)] = shapes.get(m.group(1), 0) + 1
        if m.group(1) != "56.25":
            print(m.group(1), m.group(2), u)
        y = re.search(r"youtube\.com/embed/([A-Za-z0-9_-]+)", m.group(2))
        if y:
            try:
                j = json.loads(get("https://www.youtube.com/oembed?format=json&url=https://www.youtube.com/shorts/" + y.group(1)))
                kinds["tall" if j["height"] > j["width"] else "wide"] += 1
                if j["height"] > j["width"]:
                    print("tall video", j["width"], "x", j["height"], "in a box of", m.group(1), y.group(1), u)
            except (OSError, ValueError, KeyError):
                kinds["unread"] += 1
print(seen, "pages read; boxes by padding-bottom:", shapes, "; YouTube videos:", kinds)
