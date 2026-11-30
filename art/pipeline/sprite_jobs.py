"""Writes the SB-T03 sprite jobs (the 10 sprites of SB-T01-Q27) for tools/comfy_gen.py with the style LoRA.

Subjects follow the silhouettes in docs/design/rules.md section 8. Dishes are drawn without a plate: the game sets
each dish on the plain plate, tinted with its plate colour (tools/contact_sheet.py shows how). SEEDS seeds each; the
best of each is kept by eye.

  python art/pipeline/sprite_jobs.py > art/work/sprite_jobs.json
"""
import json

TRIGGER = "sbwb sticker"
TAIL = (" Centered, alone on a plain flat warm cream background. Thick dark brown ink outline, flat colours with "
        "two-tone shading, soft bokashi gradient, washi paper texture, white die-cut sticker border. No text, no shadow.")
NOFACE = " No face on the food."
SEEDS = 4
SUBJECTS = {
    "california": "a California roll: a tight cluster of five white inside-out sushi roll slices, rice outside with "
                  "orange tobiko flecks, top-down view, no plate",
    "salmon_nigiri": "one salmon nigiri: an oval rice pillow under an orange salmon slice with white fat stripes, "
                     "top-down view, no plate",
    "salmon_avocado_maki": "a straight row of four small maki slices with black nori rings, salmon and green avocado "
                           "centres, top-down view, no plate",
    "philadelphia": "a Philadelphia roll: a row of roll slices under one draped orange salmon dome, white cream cheese "
                    "showing, top-down view, no plate",
    "shrimp_tempura": "a shrimp tempura roll: a row of roll slices with a golden fried shrimp tail sticking out of "
                      "one end, top-down view, no plate",
    "dragon": "a dragon roll: one long bar of sushi roll under overlapping green avocado slices like dragon scales, "
              "top-down view, no plate",
    "plate": "an empty round plain white ceramic plate with a raised rim, top-down view",
    "customer": "head and shoulders of a smiling customer, a young man with short black hair in a green kimono, front "
                "view, simple friendly face",
    "lantern": "a red Japanese paper lantern with black top and bottom caps, front view",
    "crispy_california": "a deluxe crispy California roll: the same tight cluster of five white inside-out roll "
                         "slices with orange tobiko flecks, topped with golden crispy tempura flakes and a zigzag of "
                         "spicy mayo, top-down view, no plate",
}


# Round 2 (--reroll): round 1 drew California as one slice (rules: a cluster), the maki as a 2x2 grid (rules: a row)
# and a photographic plate with a thin outline. Six more seeds each, Crispy California kept matching California.
REROLL = {
    "california": "a California roll: three white inside-out sushi roll slices in a tight triangle cluster, rice "
                  "outside with orange tobiko flecks, top-down view, no plate",
    "crispy_california": "a deluxe crispy California roll: three white inside-out roll slices in a tight triangle "
                         "cluster with orange tobiko flecks, topped with golden crispy tempura flakes and a zigzag of "
                         "spicy mayo, top-down view, no plate",
    "salmon_avocado_maki": "a straight horizontal row of three small maki slices with thick black nori rings, salmon "
                           "and green avocado centres, top-down view, no plate",
    "plate": "an empty round plain ceramic plate with a raised rim, cream glaze, top-down view, drawn with the same "
             "thick dark brown ink outline and washi texture",
}


def jobs(subjects=SUBJECTS, seed=500, first=0, count=SEEDS):
    out = []
    for k, subj in subjects.items():
        tail = TAIL if k in ("customer", "plate", "lantern") else TAIL + NOFACE
        for v in range(first, first + count):
            seed += 1
            out.append({"name": f"{k}_{v}", "seed": seed, "prompt": f"{TRIGGER}, {subj}.{tail}"})
    return out


if __name__ == "__main__":
    import sys
    if "--reroll" in sys.argv:
        print(json.dumps(jobs(REROLL, seed=700, first=4, count=6), indent=1))
    else:
        print(json.dumps(jobs(), indent=1))
