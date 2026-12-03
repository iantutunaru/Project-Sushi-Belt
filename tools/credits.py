"""Writes art/references/CREDITS.md: the credits the README and the itch.io page carry (SB-T10 Done when 5, for
SB-T12), from art/references/photos.json (every Commons reference with its licence and author) and the food-icon packs
of art/references/SOURCES.md.

  python tools/credits.py            # rewrites art/references/CREDITS.md

CC BY references need their author credited wherever the art made from them is shown; CC0 and public-domain ones
need nothing and are listed as thanks. Re-run after any change to photos.json.
"""
import json, os, urllib.parse

ROOT = os.path.normpath(os.path.join(os.path.dirname(os.path.abspath(__file__)), ".."))
REFS = os.path.join(ROOT, "art", "references")
PACKS = [("Free Food Icon Pack", "Filwarka", "https://filwarka.itch.io/free-food-icon-pack"),
         ("400+ Free Food Assets", "YEET", "https://2yeet.itch.io/foodassets")]


def title(page):
    return urllib.parse.unquote(page.split("/wiki/File:")[1]).replace("_", " ")


def main():
    refs = json.load(open(os.path.join(REFS, "photos.json"), encoding="utf-8"))
    by = [e for e in refs if "BY" in e["licence"]]
    free = [e for e in refs if "BY" not in e["licence"]]
    L = ["# Credits", "",
         "Written by `tools/credits.py` from `photos.json` and `SOURCES.md`; re-run it after a change there. The game's "
         "art is made locally with FLUX.2 Klein 4B (Apache 2.0), the project's own style LoRA and the BiRefNet cut-out "
         "model (MIT, docs/research/model-licences.md); "
         "each sprite was drawn from a reference photo of the real object, listed here.", "",
         "## Reference photos that need credit (CC BY)", ""]
    for e in sorted(by, key=lambda e: (e["subject"], e["file"])):
        L.append(f"- {e['subject'].replace('_', ' ')}: \"{title(e['page'])}\" by {e['author']}, {e['licence']}, "
                 f"Wikimedia Commons, {e['page']}")
    L += ["", "## Food-icon packs (look references; five icons of the first were reference images for the style "
              "LoRA's training set, SOURCES.md; with the authors' permission per the user; the files are not in "
              "this repo)", ""]
    L += [f"- {n} by {a}, {u}" for n, a, u in PACKS]
    L += ["", "## With thanks (CC0 or public domain, no credit required)", ""]
    for e in sorted(free, key=lambda e: (e["subject"], e["file"])):
        who = f" by {e['author']}" if e["author"] else ""
        L.append(f"- {e['subject'].replace('_', ' ')}: \"{title(e['page'])}\"{who}, {e['licence']}, {e['page']}")
    out = os.path.join(REFS, "CREDITS.md")
    open(out, "w", encoding="utf-8").write("\n".join(L) + "\n")
    print(out, len(by), "CC BY,", len(free), "free")


if __name__ == "__main__":
    main()
