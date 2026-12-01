"""SB-T10 picks: copies each picked candidate's cut-out and its exact ComfyUI graph from art/work/t10/ to
art/sprites/t10/<name>.png and <name>.workflow.json, and builds the round 2 sheet.

  python art/pipeline/t10_picks.py copy           # the picks below into art/sprites/t10/
  python art/pipeline/t10_picks.py sheet <out>    # round 2 sheet: the cast in its moods, the decor (A/B)

PICKS: decided in round 1 (SB-T10-Q14 to Q18) and the mood and decor candidates chosen by eye and by
tools/sprite_check.py body (lowest body difference among the faces that read); round 2's answers may swap them.
"""
import json, os, shutil, subprocess, sys

ROOT = os.path.normpath(os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", ".."))
W = os.path.join(ROOT, "art", "work", "t10")
OUT = os.path.join(ROOT, "art", "sprites", "t10")
PICKS = {
    # the cast (SB-T10-Q14, Q15); waiting / calm = the base sprite (SB-T10-Q16); annoyed without the mark, which is
    # drawn in code (SB-T10-Q21: moods3)
    "cust_cat": "round1/cust_cat__p0_1", "cust_cat_happy": "moods/mood_cat_happy_1",
    "cust_cat_annoyed": "moods3/mood_cat_annoyed_1",
    "cust_tanuki": "round1/cust_tanuki__p0_2", "cust_tanuki_happy": "moods2/mood_tanuki_happy_1",
    "cust_tanuki_annoyed": "moods3/mood_tanuki_annoyed_1",
    "cust_fox": "round1/cust_fox__p0_1", "cust_fox_happy": "moods2/mood_fox_happy_0",
    "cust_fox_annoyed": "moods3/mood_fox_annoyed_0",
    "cust_rabbit": "round1/cust_rabbit__p0_1", "cust_rabbit_happy": "moods2/mood_rabbit_happy_2",
    "cust_rabbit_annoyed": "moods3/mood_rabbit_annoyed_1",
    "cust_bear": "round1/cust_bear__p0_0", "cust_bear_happy": "moods2/mood_bear_happy_1",
    "cust_bear_annoyed": "moods3/mood_bear_annoyed_3",
    "chef_mouse": "round1/chef_mouse__p1o1_0", "chef_mouse_alarmed": "moods/mood_chef_alarmed_0",
    "chef_mouse_happy": "moods/mood_chef_happy_1",
    # deluxe dishes (SB-T10-Q17) and the plate (SB-T10-Q18)
    "deluxe_salmon_nigiri": "round1/deluxe_salmon_nigiri__aburi_1",
    "deluxe_salmon_avocado_maki": "round1/deluxe_salmon_avocado_maki__ikura_1",
    "deluxe_philadelphia": "round1/deluxe_philadelphia__aburi_1",
    "deluxe_shrimp_tempura": "round1/deluxe_shrimp_tempura__unagi_1",
    "deluxe_dragon": "round1/deluxe_dragon__ikura_0",
    "plate_round": "round1/plate_round__p0_2",
    # decor (SB-T10-Q19, SB-T08-Q16 names); Red lantern = art/sprites/sbt03/lantern.png
    "decor_paper_lantern": "decor2/decor_paper_lantern__3", "decor_wave_print": "decor/decor_wave_print__2",
    "decor_fuji_print": "decor/decor_fuji_print__1", "decor_bamboo_pot": "decor2/decor_bamboo_pot__2",
    "decor_bonsai": "decor/decor_bonsai__3", "decor_wooden_sign": "decor/decor_wooden_sign__1",
    "decor_lit_sign": "decor/decor_lit_sign__1", "decor_indigo_curtain": "decor/decor_indigo_curtain__1",
    "decor_wave_curtain": "decor/decor_wave_curtain__1",
    # chat 2 round 1 (SB-T10-Q24, Q25, Q27 to Q29); the backdrop is full bleed, so its uncut image is the master
    "cloche": "c2/gen/cloche_silver__1", "coin": "c2/gen/coin_hole__2", "logo_chef": "c2/gen/logo_chef__3",
    "app_icon": "c2/gen/icon_chef__2", "backdrop": "c2/gen/backdrop_wood__5",
    # chat 2 round 2: the hint's paw, third try (SB-T10-Q26, Q32)
    "paw": "c2/gen/paw4_cuff__2",
}
# SB-T10-Q31: the coin master is the pick with its gold shifted toward the stars (art/pipeline/t10_coin_gold.py)
GOLD = {"coin"}
UNCUT = {"backdrop"}
# second candidates shown on the round 2 sheet as B
ALT = {"decor_paper_lantern": "decor2/decor_paper_lantern__0", "decor_wave_print": "decor/decor_wave_print__3",
       "decor_fuji_print": "decor/decor_fuji_print__3", "decor_bamboo_pot": "decor2/decor_bamboo_pot__0",
       "decor_bonsai": "decor/decor_bonsai__2", "decor_wooden_sign": "decor/decor_wooden_sign__0",
       "decor_lit_sign": "decor/decor_lit_sign__2", "decor_indigo_curtain": "decor/decor_indigo_curtain__2",
       "decor_wave_curtain": "decor/decor_wave_curtain__2"}
NAMES = {"decor_paper_lantern": "Paper lantern", "decor_wave_print": "Wave print", "decor_fuji_print": "Mount Fuji print",
         "decor_bamboo_pot": "Bamboo pot", "decor_bonsai": "Bonsai", "decor_wooden_sign": "Wooden sign",
         "decor_lit_sign": "Lit sign", "decor_indigo_curtain": "Indigo curtain", "decor_wave_curtain": "Wave curtain"}


def src(rel, cut=True):
    d, n = rel.rsplit("/", 1)
    return os.path.join(W, d, n + ("_cut.png" if cut else ".png")), os.path.join(W, d, n + ".workflow.json")


def copy():
    os.makedirs(OUT, exist_ok=True)
    for name, rel in PICKS.items():
        png, wf = src(rel, name not in UNCUT)
        shutil.copyfile(png, os.path.join(OUT, name + ".png"))
        shutil.copyfile(wf, os.path.join(OUT, name + ".workflow.json"))
        if name in GOLD:
            sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
            from t10_coin_gold import shift  # noqa: E402
            shift(os.path.join(OUT, name + ".png"), os.path.join(OUT, name + ".png"))
    print(len(PICKS), "sprites in", OUT)


def sheet(out):
    s = lambda n: os.path.join(OUT, n + ".png")
    rows = []
    for who in ["cat", "tanuki", "fox", "rabbit", "bear"]:
        rows.append({"label": f"Customer: {who}", "size": 110, "items": [
            {"file": s(f"cust_{who}"), "tag": "waiting"}, {"file": s(f"cust_{who}_happy"), "tag": "happy"},
            {"file": s(f"cust_{who}_annoyed"), "tag": "annoyed"}]})
    rows.append({"label": "Chef: mouse", "size": 110, "items": [
        {"file": s("chef_mouse"), "tag": "calm"}, {"file": s("chef_mouse_alarmed"), "tag": "alarmed"},
        {"file": s("chef_mouse_happy"), "tag": "happy"}]})
    rows.append({"label": "All annoyed, 64 px", "size": 64, "items": [
        {"file": s(f"cust_{w}_annoyed"), "tag": w} for w in ["cat", "tanuki", "fox", "rabbit", "bear"]]})
    rows.append({"label": "Red lantern (SB-T03)", "size": 100,
                 "items": [{"file": os.path.join(ROOT, "art", "sprites", "sbt03", "lantern.png"), "tag": "as made"}]})
    keys = list(NAMES)
    for a, b in zip(keys[0::2], keys[1::2] + [None]):
        items = []
        for k in [a, b] if b else [a]:
            items += [{"file": s(k), "tag": f"{NAMES[k]} A"},
                      {"file": src(ALT[k])[0], "tag": f"{NAMES[k]} B"}]
        rows.append({"label": " / ".join(NAMES[k] for k in ([a, b] if b else [a])), "size": 100, "items": items})
    spec = {"title": "SB-T10 round 2: the cast in its moods, the decor (game size)", "rows": rows}
    tmp = os.path.join(W, "sheet_r2.json")
    json.dump(spec, open(tmp, "w", encoding="utf-8"), indent=1)
    subprocess.run([sys.executable, os.path.join(ROOT, "tools", "option_sheet.py"), tmp, out], check=True)


if __name__ == "__main__":
    copy() if sys.argv[1] == "copy" else sheet(sys.argv[2])
