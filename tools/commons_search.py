"""Search Wikimedia Commons for reference photos with an allowed licence (SB-T03-Q6: CC0, public domain, CC BY) and
lay the candidates out on numbered grids, so a subject's reference can be picked by eye (SB-T10).

  python tools/commons_search.py <queries.json> <out dir> [--per 12]

<queries.json>: {"<subject>": ["search words", ...], ...}. For each subject, downloads up to --per thumbnails
(250 px wide, THUMB) of files whose licence passes, into <out dir>/<subject>/NN.jpg, writes <out dir>/<subject>/meta.json
(page, licence, author per file, in the photos.json form) and a grid <out dir>/<subject>_grid.jpg with the numbers.
The licence is re-read later by tools/commons_licence_check.py once a photo is recorded in art/references/photos.json.
"""
import argparse, io, json, os, re, sys, time, urllib.error, urllib.parse, urllib.request
from PIL import Image, ImageDraw, ImageFont

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from commons_licence_check import allowed  # noqa: E402

API = "https://commons.wikimedia.org/w/api.php"
UA = {"User-Agent": "sb-art-ref-search/1.0"}
# Commons' common thumbnail width: one it has cached answers at once; 480 px was refused with 429 for minutes per
# file on 2026-12-02 (SB-T19 chat 3: 2 files in 25 minutes at 480, 12 in 25 seconds at 250).
THUMB = 250


def http(url):
    req = urllib.request.Request(url, headers=UA)
    for attempt in range(6):  # Commons answers 429 when queried too often
        try:
            return urllib.request.urlopen(req, timeout=60).read()
        except urllib.error.HTTPError as e:
            if e.code != 429 or attempt == 5:
                raise
            time.sleep(20 * (attempt + 1))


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
    if sys.argv[1] == "--get":
        # commons_search.py --get <picks.json> <out dir>
        return get(sys.argv[2], sys.argv[3])
    ap = argparse.ArgumentParser()
    ap.add_argument("queries")
    ap.add_argument("out")
    ap.add_argument("--per", type=int, default=12)
    a = ap.parse_args()
    for subj, words_list in json.load(open(a.queries, encoding="utf-8")).items():
        d = os.path.join(a.out, subj)
        os.makedirs(d, exist_ok=True)
        seen, metas, paths = set(), [], []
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
                except Exception as e:  # noqa: BLE001
                    print(f"skip {hit['page']}: {e}")
                    continue
                n = len(metas)
                p = os.path.join(d, f"{n:02d}.jpg")
                open(p, "wb").write(data)
                metas.append({"subject": subj, "n": n, **hit})
                paths.append(p)
                time.sleep(0.3)
        json.dump(metas, open(os.path.join(d, "meta.json"), "w", encoding="utf-8"), indent=1, ensure_ascii=False)
        if paths:
            grid(paths, os.path.join(a.out, f"{subj}_grid.jpg"))
        print(f"{subj}: {len(metas)} candidates")


if __name__ == "__main__":
    main()
