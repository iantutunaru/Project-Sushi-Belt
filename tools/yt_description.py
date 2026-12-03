"""SB-T22: a YouTube video's description as a signed-out viewer gets it, and whether its links can be clicked.

    python tools/yt_description.py <video id or watch address> [...]      one summary per video
    python tools/yt_description.py --full <video id> [...]                the summary, then the whole text
                                                                          (--full anywhere among the arguments)
    python tools/yt_description.py --search "<words>" [...]               the first five videos YouTube's search gives

Reads the watch page without cookies of an account (only YouTube's own "consent seen" cookie, which holds nothing
of a person) and prints: the title, the channel, the views, the description's length in characters and lines, its
first line, every web address in it with "clickable" or "plain text", its hashtags and the timestamps that start
a line (the ones chapters are made of). A link is
clickable when the page's own data holds a tap command over it (`commandRuns` in `attributedDescription`); an
address YouTube prints as text has none. YouTube shows a long address cut, as its start and three dots ("shown cut"):
as plain text the viewer then cannot read the whole address. An address that is in the page's data in neither
form gets "redrawn by YouTube, not told apart".
Exit code: 0 when every video was read and every search found a video; 1 when one was not read (no such video, no
description data, a request failed), a search found nothing, an argument is no video, or the run stopped at its
limit; 2 for no arguments, --search without words or an SB_LIMIT_S that is no number.
Time limits: 20 s for each wait on a request's connection; 240 s in all, looked at before every request and after
every piece of an answer, and said when the run stops there.
Env: SB_LIMIT_S, the limit in seconds (0 stops the run before its first request).
"""
import json
import os
import re
import sys
import time
import urllib.parse
import urllib.request

T0 = time.time()
try:
    LIMIT = float(os.environ.get("SB_LIMIT_S", 240))
except ValueError:
    print("SB_LIMIT_S is not a number of seconds")
    sys.exit(2)
UA = ("Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) "
      "Chrome/131.0 Safari/537.36")


def get(url: str) -> str:
    req = urllib.request.Request(
        url, headers={"User-Agent": UA, "Accept-Language": "en", "Cookie": "SOCS=CAI; CONSENT=YES+1"})
    parts = []
    with urllib.request.urlopen(req, timeout=20) as r:
        while True:
            if time.time() - T0 >= LIMIT:  # an answer that comes in slow pieces cannot run past the limit
                raise TimeoutError(f"stopped at the {LIMIT} s limit while reading an answer")
            piece = r.read(1 << 16)
            if not piece:
                break
            parts.append(piece)
    return b"".join(parts).decode("utf-8", "replace")


def page_json(html: str, name: str) -> dict | None:
    """The object the page assigns to `name`, cut out by counting braces outside strings."""
    m = re.search(name + r"\s*=\s*\{", html)
    if not m:
        return None
    start = m.end() - 1
    depth = 0
    in_str = False
    esc = False
    for i in range(start, len(html)):
        c = html[i]
        if in_str:
            if esc:
                esc = False
            elif c == "\\":
                esc = True
            elif c == '"':
                in_str = False
        elif c == '"':
            in_str = True
        elif c == "{":
            depth += 1
        elif c == "}":
            depth -= 1
            if depth == 0:
                try:
                    return json.loads(html[start:i + 1])
                except ValueError:
                    return None
    return None


def find_key(node, key: str):
    """A value under `key`, anywhere in the tree (the one found first by a walk from the tree's end)."""
    stack = [node]
    while stack:
        n = stack.pop()
        if isinstance(n, dict):
            if key in n:
                return n[key]
            stack.extend(n.values())
        elif isinstance(n, list):
            stack.extend(n)
    return None


def video_id(arg: str) -> str | None:
    m = re.search(r"(?:v=|youtu\.be/|/shorts/|/embed/)([\w-]{11})", arg)
    if m:
        return m.group(1)
    return arg if re.fullmatch(r"[\w-]{11}", arg) else None


def utf16_index(text: str, char_index: int) -> int:
    """YouTube counts a run's start in UTF-16 units; an emoji is two of them."""
    return len(text[:char_index].encode("utf-16-le")) // 2


def summary(vid: str, full: bool) -> bool:
    try:
        html = get(f"https://www.youtube.com/watch?v={vid}&hl=en")
    except OSError as e:
        print(f"{vid}: request failed, {e}")
        return False
    player = page_json(html, "ytInitialPlayerResponse") or {}
    details = player.get("videoDetails")
    if not details:
        status = (player.get("playabilityStatus") or {}).get("reason", "no video data on the page")
        print(f"{vid}: not read, {status}")
        return False
    text = details.get("shortDescription", "")
    # a watch page holds one description object, under videoSecondaryInfoRenderer (qg6dI57UkxM, NXypG492LJE)
    secondary = find_key(page_json(html, "ytInitialData") or {}, "videoSecondaryInfoRenderer") or {}
    attributed = secondary.get("attributedDescription")
    if attributed is None and text:
        print(f"{vid}: not read, the page holds no description data to tell links from text")
        return False
    taps = []  # (start, end, kind) in UTF-16 units
    for run in (attributed or {}).get("commandRuns", []):
        cmd = (run.get("onTap") or {}).get("innertubeCommand") or {}
        kind = ("link" if "urlEndpoint" in cmd else "video" if "watchEndpoint" in cmd
                else "page" if "browseEndpoint" in cmd else "other")
        taps.append((run["startIndex"], run["startIndex"] + run["length"], kind))
    # The addresses are read off the plain text. An outside link keeps its text in `content`, a long one cut
    # to its start and three dots, and has a tap over it when it is clickable (read on
    # _4atTIHrmrU and KuToi0omqeE, 2026-12-03). A link that is in `content` in neither form is not judged.
    urls = [u.rstrip(").,;:!?'") for u in re.findall(r"https?://[^\s<>\"]+", text)]
    content = (attributed or {}).get("content", "")
    lines = text.split("\n")
    first = next((ln for ln in lines if ln.strip()), "")
    print(f"== {vid}  {details.get('title')}  |  {details.get('author')}  |  {details.get('viewCount')} views")
    print(f"   {len(text)} characters, {len(lines)} lines, {sum(1 for ln in lines if ln.strip())} with text")
    print(f"   first line ({len(first)}): {first}")
    pos = 0  # the addresses stand in `content` in the text's order: each is looked for after the one before
    for u in urls:
        whole = re.compile(re.escape(u) + r"(?![\w/-])").search(content, pos)
        # a long address is shown as its start and three dots (after 37 and after 42 characters seen)
        cut = None
        for m in re.compile(re.escape(u[:20]) + r"[^\s]*?\.\.\.").finditer(content, pos):
            if u.startswith(m.group(0)[:-3]):
                cut = m
                break
        found = whole if whole and (cut is None or whole.start() <= cut.start()) else cut
        if found is None:
            mark = "redrawn by YouTube, not told apart"
        else:
            at = utf16_index(content, found.start())
            mark = "clickable" if any(s <= at < e for s, e, _ in taps) else "plain text"
            if found is cut:
                mark += f", shown cut: {cut.group(0)}"
            pos = found.end()
        print(f"   link: {u}  [{mark}]")
    if not urls:
        print("   link: none")
    tags = re.findall(r"(?<![\w/&])#(?!\d+\b)\w+", text)  # not "#1", not the "#about" of an address
    print(f"   hashtags ({len(tags)}): {' '.join(tags)}")
    stamps = re.findall(r"(?m)^\s*\(?(\d{1,2}:\d{2}(?::\d{2})?)", text)
    print(f"   timestamps at a line's start ({len(stamps)}): {' '.join(stamps)}")
    if full:
        print("   ---- the text ----")
        for ln in lines:
            print("   | " + ln)
        print("   ---- end ----")
    return True


def search(words: str) -> bool:
    try:
        html = get("https://www.youtube.com/results?hl=en&search_query=" + urllib.parse.quote_plus(words))
    except OSError as e:
        print(f"search '{words}': request failed, {e}")
        return False
    data = page_json(html, "ytInitialData")
    if not data:
        print(f"search '{words}': no result data on the page")
        return False
    found = []
    stack = [data]
    while stack:
        n = stack.pop()
        if isinstance(n, dict):
            r = n.get("videoRenderer")
            if isinstance(r, dict) and r.get("videoId"):
                title = "".join(x.get("text", "") for x in (r.get("title") or {}).get("runs", []))
                owner = "".join(x.get("text", "") for x in (r.get("ownerText") or {}).get("runs", []))
                length = (r.get("lengthText") or {}).get("simpleText", "?")
                views = (r.get("viewCountText") or {}).get("simpleText", "?")
                found.append((r["videoId"], title, owner, length, views))
            stack.extend(n.values())
        elif isinstance(n, list):
            stack.extend(reversed(n))
    print(f"search '{words}': {len(found)} videos, the first five:")
    for vid, title, owner, length, views in found[:5]:
        print(f"   {vid}  {title}  |  {owner}  |  {length}  |  {views}")
    return bool(found)


def main() -> int:
    args = sys.argv[1:]
    if not args:
        print(__doc__)
        return 2
    full = "--full" in args
    ok = True
    i = 0
    while i < len(args):
        if time.time() - T0 >= LIMIT:
            print(f"stopped at the {LIMIT} s limit before '{args[i]}'")
            return 1
        a = args[i]
        if a == "--full":
            pass
        elif a == "--search":
            i += 1
            if i >= len(args):
                print("--search needs words")
                return 2
            ok = search(args[i]) and ok
        else:
            vid = video_id(a)
            if not vid:
                print(f"{a}: not a video id or a watch address")
                ok = False
            else:
                ok = summary(vid, full) and ok
        i += 1
    return 0 if ok else 1


if __name__ == "__main__":
    sys.exit(main())
