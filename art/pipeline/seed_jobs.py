"""Writes the SB-T03 seed-set jobs for tools/comfy_gen.py (base FLUX.2 Klein 4B, no LoRA).

Three sources (SB-T01-Q35, Q36): text only; a CC0 Met print as reference image (m_*); a food-icon pack image as
reference image (p_*; the pack files and the images made from them stay out of git). Two seeds per subject; the best
of each pair is kept by eye.

  python art/pipeline/seed_jobs.py > art/work/seed_jobs.json
"""
import json, os

FOOD = r"E:\GameDev Assets\2D\Sprites\Items\Food\20Free_icons"
MET = r"E:\GameDev Assets\2D\References\Japanese Art\museum"

STYLE = ("Style: Japanese woodblock print sticker for a mobile game. Chunky simplified cartoon shapes like a food icon "
         "pack. Thick even dark brown sumi ink outline around the object and its parts. Flat colour fills with simple "
         "two-tone shading and a soft bokashi gradient, washi paper fibre texture inside the colours, slightly muted "
         "traditional ukiyo-e colours. A thick clean white die-cut sticker border around the whole object. Plain flat "
         "warm cream background. No text, no shadow, no scene.")
NOFACE = " No face on the object."

TEXT = {
    "teapot": "one cast iron Japanese teapot, side view",
    "onigiri": "one onigiri rice ball with a nori wrap, front view",
    "tamago": "one tamago egg nigiri sushi with a nori band, top-down view",
    "sake": "one white sake bottle and a small sake cup, front view",
    "misobowl": "one red lacquer bowl of miso soup with tofu cubes, top-down view",
    "fan": "one round paper uchiwa fan with a wave pattern, front view",
    "chopsticks": "a pair of wooden chopsticks resting on a small chopstick rest, top-down view",
    "chef": "the head and shoulders of a smiling sushi chef wearing a white headband, front view, simple friendly face",
    "girl": "the head and shoulders of a smiling young woman with black hair in a bun and a blue kimono, front view, simple friendly face",
}
MET_REFS = {
    "salmonhead": ("met-54453-head-of-a-salmon.jpg", "the salmon head from image 1, simplified, the rope removed"),
    "seabream": ("met-54916-tai-fish-and-top-shells.jpg", "the red sea bream fish from image 1, simplified, alone"),
    "sushiplate": ("met-54455-new-year-s-sake-and-sushi.jpg", "the plate of sushi rolls from image 1, simplified, top-down view, alone"),
    "lobster": ("met-54167-tai-fish-and-lobster-specialities-of-yan.jpg", "the red lobster from image 1, simplified, alone"),
    "lacquerbowl": ("met-54786-lacquer-bowl-with-festive-new-year-food.jpg", "the lacquer bowl of food from image 1, simplified, alone"),
    "mochi": ("met-54106-toasted-mochi-a-kind-of-rice-food-used-d.jpg", "the toasted mochi rice cakes from image 1, simplified, alone"),
    "porcelain": ("met-54961-sea-bream-tai-on-nabeshima-porcelain-dis.jpg", "the fish on the porcelain dish from image 1, simplified, top-down view, alone"),
}
PACK_REFS = {
    "fish": ("Fish_Icon.png", "the fish"),
    "mushroom": ("Mushroom_Icon copy.png", "the mushroom"),
    "carrot": ("Carrot_Icon.png", "the carrot"),
    "tomato": ("Tomato_Icon.png", "the tomato"),
    "steak": ("RawSteak_Icon.png", "the raw steak"),
}


def jobs():
    out, seed = [], 100
    for k, subj in TEXT.items():
        tail = STYLE if k in ("chef", "girl") else STYLE + NOFACE
        for v in "ab":
            seed += 1
            out.append({"name": f"t_{k}_{v}", "seed": seed, "prompt": f"A game icon of {subj}, centered. " + tail})
    for k, (f, subj) in MET_REFS.items():
        for v in "ab":
            seed += 1
            out.append({"name": f"m_{k}_{v}", "seed": seed, "refs": [os.path.join(MET, f)],
                        "prompt": f"Make a game icon of {subj}, centered. " + STYLE + NOFACE})
    for k, (f, subj) in PACK_REFS.items():
        for v in "ab":
            seed += 1
            out.append({"name": f"p_{k}_{v}", "seed": seed, "refs": [os.path.join(FOOD, f)],
                        "prompt": f"Redraw {subj} from image 1 as a new game icon, same chunky shape, centered. " + STYLE + NOFACE})
    return out


if __name__ == "__main__":
    print(json.dumps(jobs(), indent=1))
