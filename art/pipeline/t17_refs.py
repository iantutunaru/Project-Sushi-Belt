"""SB-T17's reference photos: the picks from tools/commons_search.py's grids (art/work/t17/refs), fetched and laid out.

  python art/pipeline/t17_refs.py picks   # writes art/work/t17/refs/picks.json from PICKS and the grids' meta.json
  python tools/commons_search.py --get art/work/t17/refs/picks.json art/references/photos   # fetch at 1024 px
  python art/pipeline/t17_refs.py sheet   # docs/design/sb-t17-refs.png from the fetched copies

PICKS: subject -> [(grid folder, number on its grid, what it shows)]. The grids are scratch (gitignored); the fetched
copies and their photos.json rows are what is kept.
"""
import json, os, re, sys
from PIL import Image, ImageDraw, ImageFont

ROOT = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
REFS = os.path.join(ROOT, "art", "work", "t17", "refs")
PHOTOS = os.path.join(ROOT, "art", "references", "photos")

PICKS = {
    "kaiten_belt": [
        ("kaiten_belt", 3, "chefs inside, plates on the raised belt"),
        ("kaiten_belt", 7, "the belt's side: steel edge, plates riding"),
        ("kaiten_belt", 15, "a straight run seen from a seat"),
    ],
    "chef_island": [
        ("chef_island", 7, "chefs inside the island, belt round them"),
        ("kaiten_belt", 6, "the island's wooden front wall"),
        ("chef_island", 15, "the belt curving round the chef"),
    ],
    "wood_counter": [
        ("wood_counter", 6, "light wood counter: top and thickness"),
        ("wood_counter", 15, "the counter's front face, panels"),
        ("wood_counter", 17, "a chef behind a light wood counter"),
        ("wood_counter", 7, "a hinoki board's edge up close"),
    ],
    "kit_lacquer": [
        ("kit_wood", 5, "black lacquer tray (panel)"),
        ("kit_wood", 6, "red lacquer stand (button)"),
        ("kit_wood", 1, "red lacquer tray, raised rim"),
    ],
    "lantern_row": [
        ("lantern_row", 17, "lanterns in a row from the eaves"),
        ("lantern_row", 5, "a row of lanterns from a beam"),
    ],
    "noren_door": [
        ("noren_door", 0, "indigo noren over a doorway"),
        ("noren_door", 4, "a noren hung in a door frame"),
        ("noren_door", 6, "noren across a shop front"),
    ],
}


def meta(folder, n):
    for m in json.load(open(os.path.join(REFS, folder, "meta.json"), encoding="utf-8")):
        if m["n"] == n:
            return m
    raise KeyError((folder, n))


def picks():
    out = []
    for subj, items in PICKS.items():
        for folder, n, note in items:
            m = meta(folder, n)
            out.append({"subject": subj, "page": m["page"], "licence": m["licence"], "author": m["author"], "note": note})
    json.dump(out, open(os.path.join(REFS, "picks.json"), "w", encoding="utf-8"), indent=1, ensure_ascii=False)
    print(f"{len(out)} picks -> {os.path.join(REFS, 'picks.json')}")


def local_name(page):
    import urllib.parse
    title = urllib.parse.unquote(page.split("/wiki/")[1])
    stem = re.sub(r"[^a-z0-9]+", "-", os.path.splitext(title.split(":", 1)[1])[0].lower()).strip("-")[:40]
    return f"commons-{stem}.jpg"


def sheet():
    items = json.load(open(os.path.join(REFS, "picks.json"), encoding="utf-8"))
    cell_w, cell_h, cols, pad = 360, 300, 4, 10
    try:
        f = ImageFont.truetype("arial.ttf", 15)
        fb = ImageFont.truetype("arialbd.ttf", 22)
    except OSError:
        f = fb = ImageFont.load_default()
    rows = []  # one block per subject
    for subj in PICKS:
        rows.append((subj, [e for e in items if e["subject"] == subj]))
    nrows = sum((len(es) + cols - 1) // cols for _, es in rows)
    W = cols * cell_w + pad
    H = nrows * cell_h + len(rows) * 34 + pad
    im = Image.new("RGB", (W, H), (245, 240, 230))
    d = ImageDraw.Draw(im)
    y = pad
    k = 0
    for subj, es in rows:
        d.text((pad, y), subj.replace("_", " "), fill=(30, 30, 40), font=fb)
        y += 34
        for i, e in enumerate(es):
            x = pad + (i % cols) * cell_w
            if i and i % cols == 0:
                y += cell_h
            k += 1
            p = os.path.join(PHOTOS, f"{subj}--{local_name(e['page'])}")
            ph = Image.open(p).convert("RGB")
            ph.thumbnail((cell_w - pad, cell_h - 60))
            im.paste(ph, (x, y))
            d.rectangle([x, y, x + 34, y + 26], fill=(0, 0, 0))
            d.text((x + 5, y + 3), f"{k:02d}", fill=(255, 220, 0), font=fb)
            ty = y + ph.height + 4
            d.text((x, ty), e["note"], fill=(30, 30, 40), font=f)
            d.text((x, ty + 18), f"{e['licence']}, {e['author'][:38]}", fill=(90, 90, 100), font=f)
        y += cell_h
    out = os.path.join(ROOT, "docs", "design", "sb-t17-refs.png")
    im.save(out, optimize=True)
    print(out, im.size)


def record():
    """Add the fetched picks to art/references/photos.json (one row each, skipped if already there) and print the
    SOURCES.md table rows."""
    import urllib.parse
    items = json.load(open(os.path.join(REFS, "picks.json"), encoding="utf-8"))
    pj = os.path.join(ROOT, "art", "references", "photos.json")
    rows = json.load(open(pj, encoding="utf-8"))
    have = {r["page"] for r in rows}
    for e in items:
        if e["page"] not in have:
            rows.append({"subject": e["subject"], "file": local_name(e["page"]), "page": e["page"],
                         "licence": e["licence"], "author": e["author"]})
    with open(pj, "w", encoding="utf-8") as f:
        f.write("[\n" + ",\n".join(" " + json.dumps(r, ensure_ascii=False) for r in rows) + "\n]\n")
    print(f"photos.json: {len(rows)} rows")
    for e in items:
        title = urllib.parse.unquote(e["page"].split("/wiki/")[1]).split(":", 1)[1]
        print(f"| {e['subject']} | {e['note']} | [{title}]({e['page']}) | {e['author'] or 'not stated'} | "
              f"{e['licence']} | `photos/{e['subject']}--{local_name(e['page'])}` |")


if __name__ == "__main__":
    {"picks": picks, "sheet": sheet, "record": record}[sys.argv[1]]()
