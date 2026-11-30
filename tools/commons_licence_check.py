"""Re-read the licence of Wikimedia Commons files from the Commons API and check it against the allowed list
(SB-T03-Q6: CC0, public domain, CC BY; never CC BY-SA, GFDL or non-free).

  python tools/commons_licence_check.py <meta.json>

<meta.json>: a list of {"page": "https://commons.wikimedia.org/wiki/File:...", "licence": "...", ...}. Prints one line
per file: OK or BAD, the licence Commons states now, the author, and whether it matches the recorded licence.
"""
import json, re, sys, time, urllib.error, urllib.parse, urllib.request

API = "https://commons.wikimedia.org/w/api.php"


def allowed(lic):
    l = lic.lower()
    if "sa" in re.split(r"[^a-z]+", l) or "gfdl" in l or "nc" in re.split(r"[^a-z]+", l) or "nd" in re.split(r"[^a-z]+", l):
        return False
    return l.startswith("cc0") or l.startswith("public domain") or l.startswith("pd") or l.startswith("cc by")


def fetch(titles):
    q = urllib.parse.urlencode({"action": "query", "format": "json", "prop": "imageinfo", "iiprop": "extmetadata",
                                "titles": "|".join(titles)})
    req = urllib.request.Request(f"{API}?{q}", headers={"User-Agent": "sb-art-ref-check/1.0"})
    for attempt in range(6):  # Commons answers 429 when queried too often; wait and retry
        try:
            body = urllib.request.urlopen(req).read()
            break
        except urllib.error.HTTPError as e:
            if e.code != 429 or attempt == 5:
                raise
            time.sleep(30 * (attempt + 1))
    pages = json.loads(body)["query"]["pages"].values()
    out = {}
    for p in pages:
        md = p.get("imageinfo", [{}])[0].get("extmetadata", {})
        strip = lambda s: re.sub(r"<[^>]+>", "", s or "").strip()
        out[p["title"]] = (strip(md.get("LicenseShortName", {}).get("value")), strip(md.get("Artist", {}).get("value")))
    return out


def main():
    items = json.load(open(sys.argv[1], encoding="utf-8"))
    titles = [urllib.parse.unquote(i["page"].split("/wiki/")[1]).replace("_", " ") for i in items]
    got = {}
    for k in range(0, len(titles), 40):
        got.update(fetch(titles[k:k + 40]))
    bad = 0
    for item, t in zip(items, titles):
        lic, artist = got.get(t, ("NOT FOUND", ""))
        ok = allowed(lic)
        bad += not ok
        same = "matches record" if lic == item.get("licence") else f"record says {item.get('licence')}"
        print(f"{'OK ' if ok else 'BAD'} {lic:14} {artist[:40]:40} {same}  {t}")
    sys.exit(1 if bad else 0)


if __name__ == "__main__":
    main()
