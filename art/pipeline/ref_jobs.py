"""Writes reference-photo sprite jobs for tools/comfy_gen.py: each subject's photo goes in as image 1 and the LoRA
model redraws it as a Woodblock Sticker (SB-T03-Q4: references first, so the model does not invent the dish).

  python art/pipeline/ref_jobs.py <ref dir> <seeds per photo> > jobs.json

<ref dir> holds <subject>/<any>.jpg|png (one folder per subject, names as in SUBJECTS); every photo in a subject's
folder gets <seeds> jobs, named <subject>__<photo stem>_<n>.
"""
import glob, json, os, sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from sprite_jobs import NOFACE, TAIL, TRIGGER  # noqa: E402

SUBJECTS = {
    "california": "two pieces of the California roll from image 1, standing side by side",
    "salmon_nigiri": "one salmon nigiri",
    "salmon_avocado_maki": "three of the salmon avocado maki pieces",
    "philadelphia": "the Philadelphia roll pieces",
    "shrimp_tempura": "the shrimp tempura roll pieces, with one shrimp tail",
    # plain "the dragon roll" came out brown (eel on top) with the scales lost; this wording fixed it (round 2)
    "dragon": "the dragon roll as a short row of four pieces, the top fully covered by thin bright green avocado "
              "slices overlapping like dragon scales, rice and filling visible on the sides,",
    "crispy_california": "the crispy fried California roll pieces",
    "lantern": "the red paper lantern, without the lettering",
    # the only subject drawn from the user's photo (no free Commons photo, SB-T03-Q11); a generic face, not a likeness
    "customer": "a young man wearing the green patterned kimono from image 1, head and shoulders, front view, a "
                "simple generic friendly cartoon face, not a likeness of the photo",
    # seen from high so the plate's top surface, which carries the plate colour, shows (contact sheet round 2)
    # first wording gave diagonal, near-square plates; this one gave a long plate with raised ends (round 2)
    "plate": "the empty long rectangular plate from image 1 alone, without the small dish or any food, plain white, "
             "its long side horizontal and about twice as wide as it is deep, the two short ends curving gently up, "
             "seen from the front and above at a high three-quarter angle so its flat top surface shows",
}
FOOD_ONLY = " Only the food: no plate, no chopsticks, no sauce bowl, no table."


def jobs(ref_dir, seeds):
    out, seed = [], 900
    for subj, what in SUBJECTS.items():
        for photo in sorted(glob.glob(os.path.join(ref_dir, subj, "*.*"))):
            stem = os.path.splitext(os.path.basename(photo))[0]
            extra = "" if subj in ("lantern", "customer", "plate") else FOOD_ONLY + NOFACE
            for n in range(seeds):
                seed += 1
                out.append({"name": f"{subj}__{stem}_{n}", "seed": seed, "refs": [photo],
                            "prompt": f"{TRIGGER}, redraw {what} from image 1 as a game icon: the same shape, pieces "
                                      f"and fillings, simplified, three-quarter view.{extra}{TAIL}"})
    return out


# Customer variety (the user's question after round 2): kimono, hair, age and gender vary; the kimono photo is the
# reference for the garment's cut only. Adults only.
CUSTOMER_VARIANTS = {
    "navy_topknot": "a young man in a navy kimono with a thin grey stripe, black hair in a small topknot",
    "indigo_wave_short": "a young man in an indigo yukata with a white wave pattern, short spiky brown hair",
    "brown_grey_glasses": "an old man in a brown kimono, short grey hair and round glasses, a kind smile",
    "green_headband": "a man in his thirties in a green kimono with a white hachimaki headband, short black hair",
    "red_bun_woman": "a young woman in a red kimono with a white floral pattern, black hair in a bun with a hairpin",
    "pink_bob_woman": "a young woman in a pale pink yukata with a cherry blossom pattern, a short black bob haircut",
    "purple_grey_woman": "an old woman in a plum purple kimono, grey hair in a neat bun, a warm smile",
    "ochre_long_woman": "a woman in her thirties in an ochre yellow yukata with a dark stripe, long brown hair in a "
                        "low ponytail",
}


def customer_jobs(photo, seeds=1):
    out, seed = [], 1500
    for key, who in CUSTOMER_VARIANTS.items():
        for n in range(seeds):
            seed += 1
            out.append({"name": f"customer__{key}_{n}", "seed": seed, "refs": [photo],
                        "prompt": f"{TRIGGER}, {who}, wearing a kimono cut like the one in image 1, head and "
                                  "shoulders, front view, a simple generic friendly cartoon face, not a likeness of "
                                  f"the photo.{TAIL}"})
    return out


def crispy_jobs(california_photo, coating_photos, seeds):
    """SB-T03-Q12: the deluxe keeps the plain California's arrangement (image 1) and takes the fried coating from a
    hot-roll photo (image 2)."""
    out, seed = [], 1300
    for coat in coating_photos:
        stem = os.path.splitext(os.path.basename(coat))[0]
        for n in range(seeds):
            seed += 1
            out.append({"name": f"crispy_california__{stem}_{n}", "seed": seed, "refs": [california_photo, coat],
                        "prompt": f"{TRIGGER}, redraw two pieces of the California roll from image 1, standing side by "
                                  "side, but with the golden deep-fried panko coating from image 2, topped with a "
                                  "zigzag of spicy mayo and orange tobiko, as a game icon: simplified, three-quarter "
                                  f"view.{FOOD_ONLY}{NOFACE}{TAIL}"})
    return out


if __name__ == "__main__":
    if sys.argv[1] == "--customers":
        # ref_jobs.py --customers <kimono photo> <seeds>
        print(json.dumps(customer_jobs(sys.argv[2], int(sys.argv[3])), indent=1))
    elif sys.argv[1] == "--crispy":
        # ref_jobs.py --crispy <california photo> <seeds> <coating photo> ...
        print(json.dumps(crispy_jobs(sys.argv[2], sys.argv[4:], int(sys.argv[3])), indent=1))
    else:
        print(json.dumps(jobs(sys.argv[1], int(sys.argv[2])), indent=1))
