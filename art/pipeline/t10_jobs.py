"""Writes SB-T10's sprite jobs for tools/comfy_gen.py (with the sb_woodblock_v1 LoRA and --cutout).

  python art/pipeline/t10_jobs.py round1 > art/work/t10/round1_jobs.json
  python art/pipeline/t10_jobs.py moods <base sprite.png> <customer|chef> <name> [seeds] > jobs.json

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

MOODS = {
    "customer": {
        "waiting": "a calm patient expectant face, looking ahead, mouth closed in a small neutral smile",
        "happy": "a delighted happy face, eyes closed in joyful upturned arcs, mouth wide open in a big smile, rosy "
                 "cheeks",
        "annoyed": "an annoyed impatient face, eyebrows angled down in a frown, eyes narrowed, mouth a tight wavy "
                   "line, a small anger vein mark beside the head",
    },
    "chef": {
        "calm": "a calm friendly focused face, a small smile",
        "alarmed": "an alarmed panicked face, eyes wide open, eyebrows raised high, mouth open in a small O, a few "
                   "sweat drops beside the head",
        "happy": "a proud delighted face, eyes closed in joyful upturned arcs, mouth wide open in a big smile",
    },
}


def moods(base_png, kind, name, seeds=3):
    base, out, seed = flat(base_png), [], 4000
    for mood, face in MOODS[kind].items():
        for n in range(seeds):
            seed += 1
            out.append({"name": f"{name}_{mood}_{n}", "seed": seed, "refs": [base],
                        "prompt": f"{TRIGGER}, the exact same character from image 1, the same body, clothes, colours, "
                                  f"pose, framing, size and drawing style, only the facial expression changed to "
                                  f"{face}.{TAIL}"})
    return out


if __name__ == "__main__":
    if sys.argv[1] == "round1":
        print(json.dumps(round1(), indent=1))
    elif sys.argv[1] == "moods":
        print(json.dumps(moods(sys.argv[2], sys.argv[3], sys.argv[4], int(sys.argv[5]) if len(sys.argv) > 5 else 3),
                         indent=1))
