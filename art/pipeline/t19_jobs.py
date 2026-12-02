"""Writes SB-T19's sprite jobs for tools/comfy_gen.py (with the sb_woodblock_v1 LoRA): the anger mark, the linked
pair's board and the frost (SB-T19-Q3's directions; references SB-T19-Q1, art/references/photos/).

  python art/pipeline/t19_jobs.py round1 > art/work/t19/round1_jobs.json
  python tools/comfy_gen.py art/work/t19/round1_jobs.json --out art/work/t19/round1 --tag t19 \
      --lora "sbt03\\sb_woodblock_v1_000001000.safetensors" --cutout
  python art/pipeline/t19_jobs.py cracked <frost A.png> <frost B.png> <frost C.png> > art/work/t19/cracked_jobs.json
      (with the mark's steam option again, steam())
  python art/pipeline/t19_jobs.py stars > art/work/t19/stars/jobs.json   (SB-T19-Q8, chat 3)

round1: the mark (A ink edge, B white sticker edge, C a puff of steam), the board seen from straight above (A light
hinoki, B red-brown, C black lacquer), the frost whole (A a ring over the rim, B a glaze over the whole plate, C chunky
ice at the rim), each frost on cream and on black (the black ones are for the see-through cut, frost_alpha in
t19_cut.py).
cracked: the picked whole frost of each option goes back in as image 1 and only cracks are added (SB-T10's mood
method, SB-T19-Q3), with the "cracked ice" pattern photo as image 2.
"""
import json, os, sys
from PIL import Image

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from sprite_jobs import TAIL, TRIGGER  # noqa: E402

ROOT = os.path.normpath(os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", ".."))
PHOTOS = os.path.join(ROOT, "art", "references", "photos")
FLAT = os.path.join(ROOT, "art", "work", "t19", "flat")
CREAM = (239, 227, 204)

# The sticker look without the white die-cut border (the mark's option A).
TAIL_NO_BORDER = (" Centered, alone on a plain flat warm cream background. Thick dark brown ink outline, flat colours "
                  "with two-tone shading, washi paper texture. No sticker border, no white outline, no text, no "
                  "shadow.")
# The frost on black: pale ice reads as light on dark, so its opacity can be taken from its brightness.
TAIL_BLACK = (" Centered, alone on a plain flat pure black background. Woodblock-print style: crisp shapes, flat "
              "colours with two-tone shading, washi texture. No sticker border, no text, no shadow, nothing else.")


def photo(stem):
    return os.path.join(PHOTOS, stem)


def flat(png, bg=CREAM):
    os.makedirs(FLAT, exist_ok=True)
    out = os.path.join(FLAT, os.path.basename(png))
    im = Image.open(png).convert("RGBA")
    base = Image.new("RGBA", im.size, bg + (255,))
    base.alpha_composite(im)
    base.convert("RGB").save(out)
    return out


EMOJI = photo("anger_mark--commons-twemoji-1f4a2.jpg")
HINOKI = photo("pair_board--commons-osaka-20221209185809-52654124991.jpg")
REDWOOD = photo("pair_board--commons-firefly-squid-gunkan-sushi.jpg")
FROST_GLASS = photo("frost--commons-ice-crystals-on-glass.jpg")
FROST_ICE = photo("frost--commons-cracked-ice-438553803.jpg")
CRACKED_PATTERN = photo("frost_cracked--commons-chinese-vase-with-prunus-on-a-cracked-ic.jpg")

MARK = ("one red manga anger symbol like image 1: four short thick curved red strokes arranged in a cross around an "
        "empty centre, each stroke bowing inwards, bold and simple, front view")
BOARD = ("seen from directly above, a flat top-down view: one empty rectangular Japanese sushi serving board (geta), "
         "about twice as long as it is wide, slightly rounded corners, nothing on it")
FROST = {
    "ring": ("a flat ring of white frost seen from directly above, like the frost crystals in image 1: a round band "
             "of pale icy blue-white frost with small feathery ice crystals, the middle of the ring completely "
             "empty, as if frost had crept over the rim of a round plate"),
    "glaze": ("a flat round disc of thin clear ice seen from directly above, like the ice in image 1: a pale "
              "blue-white frosted glaze, slightly see-through, a few white frost highlights and streaks, a thicker "
              "frosty edge around the rim, as if a round plate had frozen over"),
    "chunks": ("a flat ring of chunky ice seen from directly above, like the ice in image 1: big pale blue-white ice "
               "pieces packed in a round band, white highlights on their edges, the middle of the ring empty, as if "
               "ice had built up around the rim of a round plate"),
}


def round1(seeds=4, seed0=19000):
    out, seed = [], seed0

    def job(name, refs, prompt, **wh):
        nonlocal seed
        for k in range(seeds):
            seed += 1
            out.append({"name": f"{name}__{k}", "seed": seed, "refs": refs, "prompt": prompt, **wh})

    job("mark_ink", [EMOJI], f"{TRIGGER}, {MARK}.{TAIL_NO_BORDER}")
    job("mark_sticker", [EMOJI], f"{TRIGGER}, {MARK}.{TAIL}")
    job("mark_steam", [], f"{TRIGGER}, one small angry puff of steam as drawn in manga beside an angry head: two "
        f"little round white-grey cloud puffs with curling ends, bold and simple, front view.{TAIL}")
    job("board_hinoki", [HINOKI], f"{TRIGGER}, {BOARD}, made of pale blond hinoki wood like the board in image 1, "
        f"fine straight grain along its length.{TAIL}", w=1024, h=576)
    job("board_red", [REDWOOD], f"{TRIGGER}, {BOARD}, made of warm red-brown polished wood like the board in "
        f"image 1, its grain along its length.{TAIL}", w=1024, h=576)
    job("board_lacquer", [], f"{TRIGGER}, {BOARD}, a glossy black lacquer tray with a thin red rim along its edge "
        f"and a soft shine.{TAIL}", w=1024, h=576)
    for opt, ref in (("ring", FROST_GLASS), ("glaze", FROST_ICE), ("chunks", FROST_ICE)):
        job(f"frost_{opt}", [ref], f"{TRIGGER}, {FROST[opt]}.{TAIL_NO_BORDER}")
        job(f"frost_{opt}_black", [ref], f"{TRIGGER}, {FROST[opt]}.{TAIL_BLACK}")
    return out


def cracked(pngs, seeds=4, seed0=19500):
    out, seed = [], seed0
    for opt, png in zip(FROST, pngs):
        black = "_black" in os.path.basename(png)
        base = flat(png, (0, 0, 0) if black else CREAM)
        for k in range(seeds):
            seed += 1
            out.append({"name": f"frost_{opt}_cracked__{k}", "seed": seed, "refs": [base, CRACKED_PATTERN],
                        "prompt": f"{TRIGGER}, the exact same frost from image 1, the same shape, size, colours, "
                                  "framing and drawing style, but now cracked: bold dark cracks running across it in "
                                  "the angular 'cracked ice' pattern of image 2, a few small pieces broken away, "
                                  f"thinner and partly melted.{TAIL_BLACK if black else TAIL_NO_BORDER}"})
    return out


def steam(seeds=4, seed0=19600):
    """The mark's option C again: round 1's steam puffs came out as little clouds with angry faces."""
    return [{"name": f"mark_steam2__{k}", "seed": seed0 + k, "refs": [],
             "prompt": f"{TRIGGER}, one small angry huff of steam as drawn in manga beside an angry head: two little "
                       "white-grey curls of steam puffing upwards, each a soft round puff with a curling tail, bold "
                       f"and simple, front view. The steam has no face, no eyes, no mouth.{TAIL}"} for k in range(seeds)]


COIN = os.path.join(ROOT, "art", "sprites", "t10", "coin.png")
NOFACE = " No face."
STARS = {
    # A: the classic gold star, in the coin's gold (the top bar shows them side by side).
    "star_gold": ([COIN], "one bold five-pointed star, front view, symmetrical, sharp straight points, the same warm "
                  "gold colour, shading and drawing style as the coin in image 1: golden yellow with a pale highlight "
                  "on the upper facets and a deeper amber shade below, like a gold medal star"),
    # B: a chubby star with rounded points, the casual-game look.
    "star_puffy": ([COIN], "one chubby five-pointed star with soft rounded points, front view, symmetrical, plump "
                   "and cute, the same warm gold colour and drawing style as the coin in image 1, a glossy pale "
                   "highlight near the top left"),
    # C: a star cut from tamago (the sweet rolled omelette of sushi), the restaurant's own star.
    "star_tamago": ([], "one five-pointed star cut out of Japanese tamagoyaki rolled omelette, front view, "
                    "symmetrical, bold and simple, golden yellow egg with thin rolled layers showing as curved lines "
                    "across it, slightly browned edges"),
}


def stars(seeds=4, seed0=19700):
    out, seed = [], seed0
    for name, (refs, prompt) in STARS.items():
        for k in range(seeds):
            seed += 1
            out.append({"name": f"{name}__{k}", "seed": seed, "refs": refs,
                        "prompt": f"{TRIGGER}, {prompt}.{TAIL}{NOFACE}"})
    return out


if __name__ == "__main__":
    if sys.argv[1] == "round1":
        jobs = round1()
    elif sys.argv[1] == "cracked":
        jobs = cracked(sys.argv[2:5]) + steam()
    elif sys.argv[1] == "stars":
        jobs = stars()
    else:
        sys.exit(__doc__)
    print(json.dumps(jobs, indent=1))
