"""Search Wikimedia Commons for reference photos with an allowed licence (SB-T03-Q6: CC0, public domain, CC BY) and
lay the candidates out on numbered grids, so a subject's reference can be picked by eye (SB-T10).

  python tools/commons_search.py <queries.json> <out dir> [--per 12] [--limit 100]
  python tools/commons_search.py --get <picks.json> <out dir> [--limit 100]

<queries.json>: {"<subject>": ["search words", ...], ...}. For each subject, downloads up to --per thumbnails
(250 px wide, THUMB) of files whose licence passes, into <out dir>/<subject>/NN.jpg, writes <out dir>/<subject>/meta.json
(page, licence, author per file, in the photos.json form) and a grid <out dir>/<subject>_grid.jpg with the numbers.
The licence is re-read later by tools/commons_licence_check.py once a photo is recorded in art/references/photos.json.

--limit: seconds the whole run may take, 100 unless given (SB-T20-Q3). At the limit the run stops, keeps what it has
(the subject's meta.json and grid), prints a line starting with STOPPED and exits with code 2. A run that needs more
is started in the background with a larger --limit. Checked by tools/commons_search_check.py. The limit holds each
request, each wait and each read of an answer; a name lookup that hangs is outside it.
"""
import argparse, io, json, os, re, sys, time, urllib.error, urllib.parse, urllib.request
from PIL import Image, ImageDraw, ImageFont

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from commons_licence_check import allowed  # noqa: E402

# SB_COMMONS_API: another address for the search, set only by tools/commons_search_check.py (a local test server).
API = os.environ.get("SB_COMMONS_API", "https://commons.wikimedia.org/w/api.php")
UA = {"User-Agent": "sb-art-ref-search/1.0"}
# Commons' common thumbnail width: one it has cached answers at once; 480 px was refused with 429 for minutes per
# file on 2026-12-02 (SB-T19 chat 3: 2 files in 25 minutes at 480, 12 in 25 seconds at 250).
THUMB = 250
# The whole run's time limit in seconds, under the 2 minutes a foreground command may take. Before it, a file that
# Commons kept refusing cost the full ladder of waits below, 300 s, and the run had no end: in SB-T19 chat 3 the two
# files after the first eight came 301 s apart each (the times are in SB-T20's run log, chat 2), and the call was
# cut at 600 s with nothing printed, its output held back by "| tail".
LIMIT = 100
WAITS = [20, 40, 60, 80, 100]  # seconds before each new try after a 429
deadline = time.monotonic() + LIMIT
refused = 0  # 429 answers in this run


class TimeLimit(Exception):
    pass


def left():
    return deadline - time.monotonic()


def http(url):
    global refused
    req = urllib.request.Request(url, headers=UA)
    for attempt in range(len(WAITS) + 1):  # Commons answers 429 when queried too often
        if left() <= 0:
            raise TimeLimit(f"no time left before {url}")
        try:
            with urllib.request.urlopen(req, timeout=max(1, min(20, left()))) as r:
                parts = []
                while True:
                    part = r.read(1 << 16)
                    if not part:
                        return b"".join(parts)
                    parts.append(part)
                    if left() <= 0:
                        raise TimeLimit(f"the answer from {url} was still coming in")
        except urllib.error.HTTPError as e:
            if e.code != 429 or attempt == len(WAITS):
                raise
            refused += 1
            asked = e.headers.get("Retry-After", "") if e.headers else ""
            wait = int(asked) if asked.isdigit() else WAITS[attempt]
            if wait >= left():
                raise TimeLimit(f"Commons answered 429 (asked too often) for {url}; the next try is {wait} s away, "
                                f"{max(0, left()):.0f} s are left")
            print(f"429 from Commons, try {attempt + 2} in {wait} s ({left():.0f} s left): {url}", flush=True)
            time.sleep(wait)
        except OSError as e:  # no answer in the request's own time (URLError and TimeoutError are OSErrors)
            if left() <= 1:
                raise TimeLimit(f"no answer from {url} before the limit ({e})") from e
            raise


def take_limit(argv):
    """Removes --limit N from argv and starts the clock."""
    global deadline
    limit = LIMIT
    if "--limit" in argv:
        i = argv.index("--limit")
        limit = float(argv[i + 1])
        del argv[i:i + 2]
    deadline = time.monotonic() + limit
    return limit


def stop(limit, why, kept):
    print(f"STOPPED at the time limit of {limit:.0f} s after {refused} refusals (429): {why}. {kept} "
          f"For a longer run: in the background, with a larger --limit.", flush=True)
    sys.exit(2)


def search(words, limit=30):
    q = urllib.parse.urlencode({"action": "query", "format": "json", "generator": "search", "gsrnamespace": 6,
                                "gsrsearch": f"{words} filetype:bitmap", "gsrlimit": limit, "prop": "imageinfo",
                                "iiprop": "url|extmetadata", "iiurlwidth": THUMB})
    pages = json.loads(http(f"{API}?{q}")).get("query", {}).get("pages", {}).values()
    strip = lambda s: re.sub(r"<[^>]+>", "", s or "").strip()
    out = []
    for p in sorted(pages, key=lambda p: p.get("index", 0)):
        ii = p.get("imageinfo", [{}])[0]
        md = ii.get("extmetadata", {})
        lic = strip(md.get("LicenseShortName", {}).get("value"))
        if not allowed(lic) or "thumburl" not in ii:
            continue
        out.append({"page": ii.get("descriptionurl"), "licence": lic,
                    "author": strip(md.get("Artist", {}).get("value"))[:80], "thumb": ii["thumburl"]})
    return out


def grid(paths, out, cell=240, cols=6):
    rows = (len(paths) + cols - 1) // cols
    sheet = Image.new("RGB", (cols * cell, rows * cell), (255, 255, 255))
    d = ImageDraw.Draw(sheet)
    try:
        f = ImageFont.truetype("arial.ttf", 28)
    except OSError:
        f = ImageFont.load_default()
    for i, p in enumerate(paths):
        im = Image.open(p).convert("RGB")
        im.thumbnail((cell - 6, cell - 6))
        x, y = (i % cols) * cell, (i // cols) * cell
        sheet.paste(im, (x + 3, y + 3))
        d.rectangle([x + 3, y + 3, x + 44, y + 36], fill=(0, 0, 0))
        d.text((x + 8, y + 5), f"{i:02d}", fill=(255, 255, 0), font=f)
    sheet.save(out, quality=85)


def get(picks_path, out_dir, width=1024):
    """--get: fetch picked files at <width> px into <out_dir>/<subject>--commons-<slug>.jpg (the committed copies)
    and print photos.json entries for them."""
    entries = []
    for e in json.load(open(picks_path, encoding="utf-8")):
        title = urllib.parse.unquote(e["page"].split("/wiki/")[1])
        q = urllib.parse.urlencode({"action": "query", "format": "json", "titles": title, "prop": "imageinfo",
                                    "iiprop": "url", "iiurlwidth": width})
        page = next(iter(json.loads(http(f"{API}?{q}"))["query"]["pages"].values()))
        im = Image.open(io.BytesIO(http(page["imageinfo"][0]["thumburl"]))).convert("RGB")
        im.thumbnail((width, width))
        stem = re.sub(r"[^a-z0-9]+", "-", os.path.splitext(title.split(":", 1)[1])[0].lower()).strip("-")[:40]
        name = f"commons-{stem}.jpg"
        im.save(os.path.join(out_dir, f"{e['subject']}--{name}"), quality=88)
        entries.append({"subject": e["subject"], "file": name, "page": e["page"], "licence": e["licence"],
                        "author": e["author"]})
        time.sleep(0.5)
    print(json.dumps(entries, indent=1, ensure_ascii=False))


def main():
    limit = take_limit(sys.argv)
    if sys.argv[1] == "--get":
        # commons_search.py --get <picks.json> <out dir>
        try:
            return get(sys.argv[2], sys.argv[3])
        except TimeLimit as e:
            stop(limit, e, "The files fetched so far are kept; no photos.json entries were printed.")
    ap = argparse.ArgumentParser()
    ap.add_argument("queries")
    ap.add_argument("out")
    ap.add_argument("--per", type=int, default=12)
    a = ap.parse_args()
    subjects = json.load(open(a.queries, encoding="utf-8"))
    done, stopped = [], None
    for subj, words_list in subjects.items():
        d = os.path.join(a.out, subj)
        os.makedirs(d, exist_ok=True)
        seen, metas, paths = set(), [], []
        try:
            for words in words_list:
                for hit in search(words):
                    if len(metas) >= a.per:
                        break
                    if hit["page"] in seen:
                        continue
                    seen.add(hit["page"])
                    try:
                        data = http(hit["thumb"])
                        Image.open(io.BytesIO(data)).verify()
                    except TimeLimit:
                        raise
                    except Exception as e:  # noqa: BLE001
                        print(f"skip {hit['page']}: {e}", flush=True)
                        continue
                    n = len(metas)
                    p = os.path.join(d, f"{n:02d}.jpg")
                    open(p, "wb").write(data)
                    metas.append({"subject": subj, "n": n, **hit})
                    paths.append(p)
                    time.sleep(0.3)
        except TimeLimit as e:
            stopped = e
        json.dump(metas, open(os.path.join(d, "meta.json"), "w", encoding="utf-8"), indent=1, ensure_ascii=False)
        if paths:
            grid(paths, os.path.join(a.out, f"{subj}_grid.jpg"))
        print(f"{subj}: {len(metas)} candidates" + (" (cut short)" if stopped else ""), flush=True)
        if stopped:
            rest = [s for s in subjects if s not in done and s != subj]
            stop(limit, stopped, f"Cut short: {subj}. Not started: {', '.join(rest) or 'none'}.")
        done.append(subj)


if __name__ == "__main__":
    main()
