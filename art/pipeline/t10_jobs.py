"""Writes SB-T10's sprite jobs for tools/comfy_gen.py (with the sb_woodblock_v1 LoRA and --cutout).

  python art/pipeline/t10_jobs.py round1 > art/work/t10/round1_jobs.json
  python art/pipeline/t10_jobs.py moods <base sprite.png> <customer|chef> <name> [seeds] [mood,mood] > jobs.json

round1 (SB-T10-Q3, the test sheet): the animal cast drawn from CC0 / CC BY Commons photos of the real animals
(SB-T10-Q1, Q4; references in art/references/photos/, listed in photos.json), the mouse chef in the sushi chef's
outfit (image 2), the five deluxe dishes (each from the plain dish's own sprite as image 1, so the arrangement stays,
SB-T03-Q12, plus a topping photo as image 2), the round plate.
moods (SB-T10-Q5): the picked base sprite goes back in as image 1 and only the face changes.

Cut-out sprites carry the cream ground under their transparent pixels; flat() pastes them on cream anyway, so the
model never sees black where alpha is 0.
"""
import json, os, sys
from PIL import Image

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from sprite_jobs import NOFACE, TAIL, TRIGGER  # noqa: E402

ROOT = os.path.normpath(os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", ".."))
PHOTOS = os.path.join(ROOT, "art", "references", "photos")
SPRITES = os.path.join(ROOT, "art", "sprites", "sbt03")
FLAT = os.path.join(ROOT, "art", "work", "t10", "flat")
CREAM = (239, 227, 204)


def photos(subject):
    return sorted(os.path.join(PHOTOS, f) for f in os.listdir(PHOTOS) if f.startswith(subject + "--"))


def flat(png):
    os.makedirs(FLAT, exist_ok=True)
    out = os.path.join(FLAT, os.path.basename(png))
    im = Image.open(png).convert("RGBA")
    bg = Image.new("RGBA", im.size, CREAM + (255,))
    bg.alpha_composite(im)
    bg.convert("RGB").save(out)
    return out


# Round 1 asked for head and shoulders (as the SB-T03 customer) and "standing upright like a person" (CHARACTER); the
# model drew full body every time, and SB-T10-Q12 keeps full body (the seat framing is SB-T15's question). The
# round 1 prompts stay as run, so the .workflow.json files match. Clothes kept away from the six plate
# hues (indigo, vermilion, ochre, pine, plum, sakura) so a customer never reads as an order colour (pillar 1).
CUSTOMERS = {
    "cat": "a cat, wearing a charcoal grey kimono with a small white pattern",
    "tanuki": "a tanuki (Japanese raccoon dog), wearing a light brown jinbei with a straw-coloured sash",
    "fox": "a red fox, wearing a cream yukata with thin dark brown stripes",
    "rabbit": "a white rabbit with long upright ears, wearing a soft blue-grey kimono",
    "bear": "an Asian black bear with the pale crescent on its chest, wearing a beige happi coat",
    "red_panda": "a red panda, wearing a dark grey happi coat",
}
CHARACTER = ("an anthropomorphic animal character, cute chunky proportions, big head, a simple friendly cartoon face "
             "with small dot eyes, standing upright like a person")


def round1(seeds=3):
    out, seed = [], 3000

    def job(name, refs, prompt):
        nonlocal seed
        seed += 1
        out.append({"name": name, "seed": seed, "refs": refs, "prompt": prompt})

    for key, who in CUSTOMERS.items():
        for k, ph in enumerate(photos(key)):
            for n in range(seeds):
                job(f"cust_{key}__p{k}_{n}", [ph],
                    f"{TRIGGER}, {CHARACTER}: {who}, the animal's face, fur colours and ears taken from the real "
                    f"animal in image 1, head and shoulders, front view, a game character portrait.{TAIL}")
    chef_outfits = photos("chef")
    for k, ph in enumerate(photos("mouse")):
        for j, outfit in enumerate(chef_outfits):
            for n in range(2):
                job(f"chef_mouse__p{k}o{j}_{n}", [ph, outfit],
                    f"{TRIGGER}, {CHARACTER}: a little grey mouse sushi chef with big round pink ears and a long thin "
                    "tail, the mouse's face and ears taken from the real mouse in image 1, wearing the white sushi "
                    "chef coat and white cap of the chef in image 2 (only the clothes, not the person), waist up, "
                    f"front view, a game character portrait.{TAIL}")
    deluxe = {
        "salmon_nigiri": [("aburi", "the salmon slice seared golden brown with torch marks, a thin line of mayo and "
                                    "a sprinkle of chopped green onion on top, like the seared salmon in image 2"),
                          ("ikura", "a small heap of glossy orange salmon roe pearls on top, like image 2")],
        "salmon_avocado_maki": [("ikura", "each piece topped with glossy orange salmon roe pearls, like image 2"),
                                ("mayo", "each piece topped with a dot of orange spicy mayo and a few crunchy tempura "
                                         "flakes, like the sauce in image 2")],
        "philadelphia": [("aburi", "thin salmon slices draped over the top of the pieces, seared golden with torch "
                                   "marks and a thin mayo line, like image 2"),
                         ("ikura", "each piece topped with glossy orange salmon roe pearls, like image 2")],
        "shrimp_tempura": [("mayo", "orange spicy mayo drizzled over the top and a heap of crunchy tempura flakes, "
                                    "like image 2"),
                           ("unagi", "a dark brown eel sauce zigzag and white sesame seeds over the top, with crunchy "
                                     "tempura flakes, like the roll in image 2")],
        "dragon": [("unagi", "a dark brown eel sauce zigzag and orange tobiko over the green avocado scales, like the "
                             "sauce in image 2"),
                   ("ikura", "a row of glossy orange salmon roe pearls along the top of the green avocado scales, "
                             "like image 2")],
    }
    topping_ref = {"aburi": photos("aburi")[0], "ikura": photos("ikura")[0], "mayo": photos("sauce_roll")[0],
                   "unagi": photos("sauce_roll")[0]}
    for dish, opts in deluxe.items():
        base = flat(os.path.join(SPRITES, f"{dish}.png"))
        for tag, what in opts:
            for n in range(seeds):
                job(f"deluxe_{dish}__{tag}_{n}", [base, topping_ref[tag]],
                    f"{TRIGGER}, redraw the exact same dish from image 1, the same pieces, arrangement, angle and "
                    f"drawing style, but the deluxe version: {what}. Only the topping from image 2, nothing else from "
                    f"it.{FOOD_ONLY}{NOFACE}{TAIL}")
    # only the belt-plate photo: plate--commons-mori-seseragi... is SB-T03's rectangular plate (SB-T06-Q11 replaced it)
    for k, ph in enumerate(p for p in photos("plate") if "kaitenzushi" in p):
        for n in range(4):
            job(f"plate_round__p{k}_{n}", [ph],
                f"{TRIGGER}, one empty round conveyor-belt sushi plate like the plates in image 1, alone, no food, no "
                "cover, no logo, no lettering, no pattern: a white centre and a wide raised rim band in plain light "
                "grey, seen from the front and above at a high three-quarter angle so the whole top surface shows as "
                f"a wide oval.{TAIL}")
    return out


FOOD_ONLY = " Only the food: no plate, no chopsticks, no sauce bowl, no table."

# SB-T10-Q19 (SB-T08-Q3, Q16): 5 slots x 2 options, SB-T08's names. Sizes follow the slot shapes on the 540x960
# design (lantern and plant tall, prints a little taller than wide, sign and curtain wide). Red lantern = SB-T03's
# lantern sprite, already made. Two refs are the user's photos (SB-T10-Q10: Commons had no lit sign and no wave
# noren): <user dir>/restaurant-kaiten-storefront-sign.jpg (the sign band cropped) and decor-noren-indigo-waves.jpg.
NO_TEXT = " No letters, no kanji, no writing anywhere."
DECOR = {
    "paper_lantern": ("paper_lantern", 768, 1024, "one white Japanese paper chochin lantern like image 1, hanging, "
                      "with one pink cherry blossom flower painted on it and dark wooden top and bottom rims, front "
                      "view"),  # round 2: a plain red circle read as the Japanese flag
    "wave_print": ("wave_print", 832, 1024, "a small framed Japanese woodblock print on a wall, the picture in the "
                   "frame a simplified great blue wave like image 1, a thin dark wooden frame, front view"),
    "fuji_print": ("fuji_print", 832, 1024, "a small framed Japanese woodblock print on a wall, the picture in the "
                   "frame a simplified red Mount Fuji under a blue sky with white clouds like image 1, a thin dark "
                   "wooden frame, front view"),
    "bamboo_pot": ("bamboo_pot", 768, 1024, "a potted lucky bamboo plant like the one in image 1: three bright green "
                   "segmented bamboo stalks with lush bright green leaves, in a round glazed indigo pot, only the "
                   "plant and pot, no animal, front view"),  # round 2: the first wording gave dry, pale stalks
    "bonsai": ("bonsai", 768, 1024, "a small bonsai tree in a shallow brown ceramic pot like image 1, front view"),
    "wooden_sign": ("wooden_sign", 1024, 512, "a wide horizontal carved wooden shop sign board like image 1, warm "
                    "brown wood grain, with a carved simple fish emblem in the middle instead of writing, front "
                    "view"),
    "lit_sign": ("USER:restaurant-kaiten-storefront-sign.jpg", 1024, 512, "a wide horizontal glowing lightbox shop "
                 "sign like the top sign in image 1, a cream glowing panel in a dark frame, with a simple sushi "
                 "nigiri icon in the middle instead of writing, front view"),
    "indigo_curtain": ("noren", 1024, 576, "a short wide indigo noren curtain like image 1, split into four panels "
                       "hanging from a wooden rod, a white round crest in the middle, front view"),
    "wave_curtain": ("USER:decor-noren-indigo-waves.jpg", 1024, 576, "a short wide indigo noren curtain like image "
                     "1, split into four panels hanging from a wooden rod, white wave pattern along the bottom, front "
                     "view"),
}


def decor(user_dir, seeds=4, only=None, seed0=5000):
    out, seed = [], seed0
    for name, (ref, w, h, what) in DECOR.items():
        if only and name not in only:
            continue
        ph = os.path.join(user_dir, ref[5:]) if ref.startswith("USER:") else photos(ref)[0]
        for n in range(seeds):
            seed += 1
            out.append({"name": f"decor_{name}__{n}", "seed": seed, "refs": [ph], "w": w, "h": h,
                        "prompt": f"{TRIGGER}, {what}, as a game decoration icon, simplified.{NO_TEXT}{TAIL}"})
    return out

MOODS = {
    "customer": {
        "waiting": "a calm patient expectant face, looking ahead, mouth closed in a small neutral smile",
        "happy": "a delighted happy face, eyes closed in joyful upturned arcs, mouth wide open in a big smile, rosy "
                 "cheeks",
        # SB-T10-Q21: no mark in the art; the anger mark is drawn in code beside the head (round 2 drew it onto
        # the face, where it read like a scratch). Earlier wordings: "a small anger vein mark beside the head"
        # (round 1), "a clear red anger vein mark beside the head" (round 2's moods2), kept in their graphs.
        "annoyed": "an annoyed impatient face, eyebrows sharply angled down in a deep frown, eyes narrowed, cheeks "
                   "puffed, mouth a tight downturned wavy line, no marks, no symbols, nothing drawn beside the head",
    },
    "chef": {
        "calm": "a calm friendly focused face, a small smile",
        "alarmed": "an alarmed panicked face, eyes wide open, eyebrows raised high, mouth open in a small O, a few "
                   "sweat drops beside the head",
        "happy": "a proud delighted face, eyes closed in joyful upturned arcs, mouth wide open in a big smile",
    },
}


def moods(base_png, kind, name, seeds=3, only=None):
    base, out, seed = flat(base_png), [], 4000
    for mood, face in MOODS[kind].items():
        if only and mood not in only:
            continue
        for n in range(seeds):
            seed += 1
            out.append({"name": f"{name}_{mood}_{n}", "seed": seed, "refs": [base],
                        "prompt": f"{TRIGGER}, the exact same character from image 1, the same body, clothes, colours, "
                                  f"pose, framing, size and drawing style, only the facial expression changed to "
                                  f"{face}.{TAIL}"})
    return out


def dish_on_plate(dish="california", colour=(0x32, 0x44, 0xa4)):
    """The picked round plate, rim tinted with the dish's plate colour, the dish on it, flattened on cream: image 2
    for the logo sprite and the app icon, so the chef holds the game's own plate."""
    sys.path.insert(0, os.path.join(ROOT, "tools"))
    from option_sheet import fit, tint_plate  # noqa: E402
    plate = tint_plate(Image.open(os.path.join(ROOT, "art", "sprites", "t10", "plate_round.png")).convert("RGBA"),
                       colour)
    plate = fit(plate, 900)
    food = fit(Image.open(os.path.join(SPRITES, f"{dish}.png")).convert("RGBA"), int(900 * 0.72))
    plate.alpha_composite(food, ((plate.width - food.width) // 2, max(0, plate.height // 2 - food.height + 4)))
    os.makedirs(FLAT, exist_ok=True)
    out = os.path.join(FLAT, f"{dish}_on_plate.png")
    bg = Image.new("RGBA", (1024, 1024), CREAM + (255,))
    bg.alpha_composite(plate, ((1024 - plate.width) // 2, (1024 - plate.height) // 2))
    bg.convert("RGB").save(out)
    return out


# Chat 2 (SB-T10-Q6, Q9, Q20): the cloche, the chef's paw, the coin, the backdrop, the app icon, the logo sprite.
# Two looks each for the cloche, the coin and the backdrop go on the option sheet. The coin has no reference photo:
# it is a game object, and a real coin's design is what it must not copy.
BACKDROP_TAIL = (" Flat woodblock-print illustration: thick dark brown ink outlines, flat muted colours with two-tone "
                 "shading, soft bokashi gradient, washi paper texture. A full-bleed background filling the whole "
                 "image edge to edge, calm and low contrast so characters standing in front of it stand out. No "
                 "sticker border, no people, no animals, no text, no shadow.")
BACKDROP_WALL = ("the back wall of a small Japanese conveyor-belt sushi restaurant seen straight on, flat front view, "
                 "a dark wooden beam along the top edge, the wall plain and empty, on the far right an open entrance "
                 "doorway with a dark wooden frame taking about one sixth of the width, nothing hanging in it, no "
                 "furniture, no lamps, no plants, no pictures, no decorations")


def chat2(seeds=4, seed0=6000):
    out, seed = [], seed0
    chef = flat(os.path.join(ROOT, "art", "sprites", "t10", "chef_mouse.png"))
    plate = dish_on_plate()

    def job(name, refs, prompt, n=seeds, **wh):
        nonlocal seed
        for k in range(n):
            seed += 1
            out.append({"name": f"{name}__{k}", "seed": seed, "refs": refs, "prompt": prompt, **wh})

    job("cloche_silver", [photos("cloche")[0]],
        f"{TRIGGER}, one closed restaurant cloche food cover like the domed cover in image 1 but plain: a smooth "
        "polished silver dome with a small round knob on top and a thin flat rim at the bottom, no engraving, no "
        "pattern, no handles on the sides, no dish under it, seen from the front and a little above at the same "
        f"high three-quarter angle as a plate of food, wide and low so it covers a round plate.{TAIL}")
    job("cloche_lacquer", [photos("lacquer_lid")[0]],
        f"{TRIGGER}, one closed Japanese lacquer dome lid like the lid of the bowl in image 1, glossy black lacquer "
        "with a thin gold line around the rim and a small round knob on top, no flowers, no bowl under it, seen "
        "from the front and a little above at the same high three-quarter angle as a plate of food, wide and low "
        f"so it covers a round plate.{TAIL}")
    job("coin_nigiri", [],
        f"{TRIGGER}, one shiny gold game coin, round with a thick raised rim, a simple raised sushi nigiri emblem in "
        f"the middle, front view, slightly tilted.{NO_TEXT} No numbers.{TAIL}")
    job("coin_hole", [],
        f"{TRIGGER}, one shiny gold game coin, round with a square hole in the middle and a thick raised rim, a "
        f"simple raised wave pattern around the hole, front view, slightly tilted.{NO_TEXT} No numbers.{TAIL}")
    job("paw", [chef],
        f"{TRIGGER}, the hand of the exact same mouse chef from image 1, the same grey fur, pink skin, white sleeve "
        "and drawing style: one mouse paw coming out of the end of the white chef coat sleeve, the index finger "
        "pointing straight up, the other fingers curled in, like a pointing hand cursor icon, only the paw and the "
        f"sleeve end, no body, no face.{TAIL}", n=6)
    job("logo_chef", [chef, plate],
        f"{TRIGGER}, the exact same mouse chef character from image 1, the same face, clothes, colours and drawing "
        "style, full body, proudly holding up the round sushi plate from image 2 with both paws, the same plate "
        f"with the same rolls on it, a delighted happy face with a big smile.{TAIL}", n=6)
    job("icon_chef", [chef, plate],
        f"{TRIGGER}, close up of the head of the exact same mouse chef from image 1, the same face, ears, white cap "
        "and drawing style, smiling, peeking over the round sushi plate from image 2 held at the bottom, the head "
        f"and the plate filling a square app icon.{TAIL}", n=6)
    job("backdrop_wood", [photos("interior")[0]],
        f"{TRIGGER}, {BACKDROP_WALL}; the wall made of warm vertical wooden slat panels like the wall in image 1."
        f"{BACKDROP_TAIL}", n=6, w=1536, h=512)
    job("backdrop_light", [photos("interior")[1]],
        f"{TRIGGER}, {BACKDROP_WALL}; the wall pale light wood and white plaster panels framed by thin wooden "
        f"strips like the walls in image 1.{BACKDROP_TAIL}", n=6, w=1536, h=512)
    return out


PAW4 = ("a cartoon mouse's front paw seen from the back, in the pose and colours of image 1: one long thin pink toe "
        "pointing straight up, the other three thin pink toes curled down, a tiny pink thumb nub at the side; every "
        "toe skinny and bony like a real mouse's, ending in a sharp little white claw; the back of the paw and the "
        "wrist covered in fluffy grey mouse fur, the same grey and pink as the mouse chef in image 2")


def paw2(seeds=4, seed0=6100, attempt=1):
    """SB-T10-Q26: the paw again, in the classic pointing-hand cursor pose (t10_hand_guide.py, image 1) with a real
    mouse's paw: thin pink fingers with small claws, grey fur on the back (the user's photo, put into words). The
    chef sprite as image 2 for the fur and skin colours. Two wrists: the chef's white cuff, or bare fur.
    attempt 1 = paw2_*, 2 = paw3_* (the colour guide), 3 = paw4_* (no "hand" or "cursor" in the words: the pick,
    paw4_cuff__2, SB-T10-Q32)."""
    if attempt == 3:
        guide = os.path.join(FLAT, "hand_guide_colour.png")
        chef = flat(os.path.join(ROOT, "art", "sprites", "t10", "chef_mouse.png"))
        out = []
        for tag, wrist in [("cuff", "the wrist ending in a short white chef coat sleeve cuff"),
                           ("fur", "a short furry grey wrist, no sleeve")]:
            for n in range(seeds):
                out.append({"name": f"paw4_{tag}__{n}", "seed": 6300 + len(out), "refs": [guide, chef],
                            "prompt": f"{TRIGGER}, {PAW4}, {wrist}. Only the paw, no body, no face, no fingernails, "
                                      f"not human.{TAIL}"})
        return out
    try2 = attempt == 2
    out, seed = [], seed0
    guide = os.path.join(FLAT, "hand_guide_colour.png" if try2 else "hand_guide.png")
    chef = flat(os.path.join(ROOT, "art", "sprites", "t10", "chef_mouse.png"))
    paw = ("a cartoon mouse's front paw in exactly the pose and shape of the pointing hand in image 1: the index "
           "finger pointing straight up, the other three fingers folded, the small thumb out to the side. A real "
           "mouse's paw: long thin pink fingers with small pale pointed claws at the tips, soft grey fur on the back "
           "of the paw, the same grey fur and pink skin colours as the mouse chef in image 2")
    if try2:  # try 1 drew human hands with fingernails, grey patches for fur: the colour guide and harder words
        seed0, paw = 6200, ("a cartoon mouse's front paw, not a human hand, in exactly the pose, shape and colours of "
                            "the pointing paw in image 1: the index finger pointing straight up, the other three "
                            "fingers folded, a tiny thumb out to the side. The fingers thin, bony and pink like a real "
                            "mouse's toes, each ending in a small pale curved claw, no fingernails; the whole back of "
                            "the paw and the wrist covered in soft fluffy grey fur, the same grey and pink as the mouse "
                            "chef in image 2")
        seed = seed0
    for tag, wrist in [("cuff", "the wrist ending in a short white chef coat sleeve cuff"),
                       ("fur", "a short furry grey wrist, no sleeve")]:
        for n in range(seeds):
            seed += 1
            out.append({"name": f"paw{3 if try2 else 2}_{tag}__{n}", "seed": seed, "refs": [guide, chef],
                        "prompt": f"{TRIGGER}, {paw}, {wrist}. Only the paw, no body, no face, a pointing hand "
                                  f"cursor icon.{TAIL}"})
    return out


if __name__ == "__main__":
    if sys.argv[1] == "chat2":
        print(json.dumps(chat2(), indent=1))
    elif sys.argv[1] in ("paw2", "paw3", "paw4"):
        print(json.dumps(paw2(attempt=int(sys.argv[1][3]) - 1), indent=1))
    elif sys.argv[1] == "round1":
        print(json.dumps(round1(), indent=1))
    elif sys.argv[1] == "decor":
        # decor <user photo dir> [name,name seed0]  (round 2 re-made two items from seed 5100)
        if len(sys.argv) > 3:
            print(json.dumps(decor(sys.argv[2], 4, sys.argv[3].split(","), int(sys.argv[4])), indent=1))
        else:
            print(json.dumps(decor(sys.argv[2]), indent=1))
    elif sys.argv[1] == "moods":
        # moods <base> <kind> <name> [seeds] [mood,mood]  (SB-T10-Q16: the waiting face is the base sprite)
        only = sys.argv[6].split(",") if len(sys.argv) > 6 else None
        print(json.dumps(moods(sys.argv[2], sys.argv[3], sys.argv[4], int(sys.argv[5]) if len(sys.argv) > 5 else 3,
                               only), indent=1))
