"""SB-T10 round 1 option sheet (SB-T10-Q3): the shortlisted candidates at game size on washi cream.

  python art/pipeline/t10_sheet_r1.py <round1 dir> <moods dir> <out.png>

Customers and the chef at about the seat size, the moods test, the deluxe dishes beside their plain dish on the
round plate tinted with the dish's plate colour (SB-T10-Q7, palette SB-T03-Q2, order SB-T03-Q8), the plate in the
six colours. Tags are the candidate letters the user picks by.
"""
import json, os, subprocess, sys

ROOT = os.path.normpath(os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", ".."))
PLAIN = os.path.join(ROOT, "art", "sprites", "sbt03")
COL = {"california": "#3244a4", "salmon_nigiri": "#cf2422", "salmon_avocado_maki": "#e6c957",
       "philadelphia": "#4e8364", "shrimp_tempura": "#5d324b", "dragon": "#e77ea3"}
CUSTOMERS = {"cat": ["p0_1", "p1_1"], "tanuki": ["p0_2", "p1_0"], "fox": ["p0_1", "p1_1"],
             "rabbit": ["p0_1", "p0_2"], "bear": ["p0_0", "p0_1"], "red_panda": ["p0_2", "p1_1"]}
CHEFS = ["p0o0_0", "p0o1_1", "p1o1_0", "p1o1_1"]
DELUXE = {"salmon_nigiri": [("aburi_1", "torched"), ("ikura_2", "roe")],
          "salmon_avocado_maki": [("ikura_1", "roe"), ("mayo_0", "spicy mayo")],
          "philadelphia": [("aburi_1", "torched"), ("ikura_1", "roe")],
          "shrimp_tempura": [("mayo_1", "spicy mayo"), ("unagi_1", "eel sauce")],
          "dragon": [("unagi_1", "eel sauce"), ("ikura_0", "roe")]}
PLATES = ["p0_1", "p0_2"]
LETTER = {"cat": "C", "tanuki": "T", "fox": "F", "rabbit": "R", "bear": "B", "red_panda": "P"}
HUE = ["indigo", "vermilion", "ochre", "pine", "plum", "sakura"]


def main(r1, moods, out):
    cut = lambda d, n: os.path.join(d, n + "_cut.png")
    rows = []
    for who, picks in CUSTOMERS.items():
        rows.append({"label": f"Customer: {who.replace('_', ' ')}", "size": 110,
                     "items": [{"file": cut(r1, f"cust_{who}__{p}"), "tag": f"{LETTER[who]}{i + 1}"}
                               for i, p in enumerate(picks)]})
    # two customers per line keeps the sheet narrow: merge pairs of rows
    merged = []
    for a, b in zip(rows[0::2], rows[1::2]):
        merged.append({"label": a["label"].split(": ")[1] + " / " + b["label"].split(": ")[1], "size": 110,
                       "items": a["items"] + b["items"]})
    rows = merged
    rows.append({"label": "Chef: mouse", "size": 110,
                 "items": [{"file": cut(r1, f"chef_mouse__{p}"), "tag": f"M{i + 1}"} for i, p in enumerate(CHEFS)]})
    rows.append({"label": "Moods: cat", "size": 110, "items": [
        {"file": cut(r1, "cust_cat__p0_1"), "tag": "waiting"},
        {"file": cut(moods, "mood_cat_happy_1"), "tag": "happy"},
        {"file": cut(moods, "mood_cat_annoyed_1"), "tag": "annoyed"},
        {"file": cut(moods, "mood_cat_annoyed_2"), "tag": "annoyed + mark"}]})
    rows.append({"label": "Moods: chef (M3)", "size": 110, "items": [
        {"file": cut(r1, "chef_mouse__p1o1_0"), "tag": "calm"},
        {"file": cut(moods, "mood_chef_alarmed_0"), "tag": "alarmed"},
        {"file": cut(moods, "mood_chef_happy_1"), "tag": "happy"}]})
    rows.append({"label": "Moods at 64 px", "size": 64, "items": [
        {"file": cut(r1, "cust_cat__p0_1"), "tag": "wait"},
        {"file": cut(moods, "mood_cat_happy_1"), "tag": "happy"},
        {"file": cut(moods, "mood_cat_annoyed_1"), "tag": "annoy"},
        {"file": cut(r1, "chef_mouse__p1o1_0"), "tag": "calm"},
        {"file": cut(moods, "mood_chef_alarmed_0"), "tag": "alarm"},
        {"file": cut(moods, "mood_chef_happy_1"), "tag": "happy"}]})
    plate = cut(r1, f"plate_round__{PLATES[0]}")
    for dish, opts in DELUXE.items():
        items = [{"file": os.path.join(PLAIN, f"{dish}.png"), "tag": "plain", "plate": COL[dish]}]
        items += [{"file": cut(r1, f"deluxe_{dish}__{o}"), "tag": f"{chr(65 + i)} {name}", "plate": COL[dish]}
                  for i, (o, name) in enumerate(opts)]
        rows.append({"label": dish.replace("_", " "), "size": 90, "items": items})
    for i, p in enumerate(PLATES):
        rows.append({"label": f"Plate P{i + 1}", "size": 90, "items": [
            {"file": os.path.join(PLAIN, "california.png"), "tag": HUE[k], "plate": c,
             "plate_file": cut(r1, f"plate_round__{p}")} for k, c in enumerate(COL.values())]})
    spec = {"title": "SB-T10 round 1: animal cast, moods, deluxe dishes, round plate (game size)",
            "plate_file": plate, "rows": rows}
    tmp = os.path.join(ROOT, "art", "work", "t10", "sheet_r1.json")
    json.dump(spec, open(tmp, "w", encoding="utf-8"), indent=1)
    subprocess.run([sys.executable, os.path.join(ROOT, "tools", "option_sheet.py"), tmp, out], check=True)


if __name__ == "__main__":
    main(*sys.argv[1:4])
