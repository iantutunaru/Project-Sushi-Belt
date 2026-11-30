"""Builds the SB-T03 LoRA seed set from the picked base-Klein images in art/work/seeds.

- Training copies (full 1024 px PNG + caption .txt) go to E:\\AI\\train\\sbt03\\dataset (outside git).
- Downscaled copies (384 px) + captions of the text-only (t_) and CC0-print (m_) seeds go to art/references/seed/.
  Pack-derived seeds (p_) are not committed (SB-T01-Q35: pack files stay out of git; an AI redraw of a pack icon is
  kept out too, to be safe).

Captions: trigger "sbwb sticker" + the subject only, so the style binds to the trigger.
"""
import os, shutil
from PIL import Image

ROOT = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
SRC = os.path.join(ROOT, "art", "work", "seeds")
TRAIN = r"E:\AI\train\sbt03\dataset"
SEED = os.path.join(ROOT, "art", "references", "seed")
TRIGGER = "sbwb sticker"

PICKS = {
    "m_lacquerbowl_b": "a red and black lacquer bowl of rice with greens",
    "m_lobster_a": "a red lobster",
    "m_mochi_a": "toasted mochi rice cakes",
    "m_porcelain_b": "a grilled fish on a round blue and white porcelain plate, top-down view",
    "m_salmonhead_b": "a salmon head",
    "m_seabream_b": "a red sea bream fish, side view",
    "m_sushiplate_a": "a dark plate of sushi rolls, top-down view",
    "t_chef_b": "head and shoulders of a smiling sushi chef in a white headband, front view",
    "t_girl_a": "head and shoulders of a smiling young woman with a black hair bun and a blue kimono, front view",
    "t_fan_a": "a round paper fan with a wave and sunset pattern",
    "t_misobowl_a": "a red bowl of miso soup with tofu cubes, top-down view",
    "t_onigiri_b": "an onigiri rice ball with a nori wrap",
    "t_sake_b": "a white sake bottle and a small sake cup",
    "t_teapot_b": "a brown Japanese teapot, side view",
    "t_chopsticks_a": "a pair of wooden chopsticks on a chopstick rest",
    "p_carrot_b": "a carrot",
    "p_fish_a": "a striped blue and yellow fish",
    "p_mushroom_a": "a brown mushroom",
    "p_steak_a": "a raw steak",
    "p_tomato_b": "a red tomato",
}


def main():
    os.makedirs(TRAIN, exist_ok=True)
    os.makedirs(SEED, exist_ok=True)
    for name, subj in PICKS.items():
        caption = f"{TRIGGER}, {subj}"
        src = os.path.join(SRC, name + ".png")
        shutil.copyfile(src, os.path.join(TRAIN, name + ".png"))
        open(os.path.join(TRAIN, name + ".txt"), "w", encoding="utf-8").write(caption)
        if name.startswith("p_"):
            continue
        im = Image.open(src).convert("RGB")
        im.thumbnail((384, 384), Image.LANCZOS)
        im.save(os.path.join(SEED, name + ".jpg"), quality=88)
        open(os.path.join(SEED, name + ".txt"), "w", encoding="utf-8").write(caption)
    print(len(PICKS), "training images;", sum(not n.startswith("p_") for n in PICKS), "committed")


if __name__ == "__main__":
    main()
