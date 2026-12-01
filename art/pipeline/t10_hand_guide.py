"""Draws the pose guide for the hint's paw (SB-T10 chat 2, Q3 redo): a plain pointing-hand cursor silhouette, the
index finger straight up, three fingers folded to the right, the thumb out to the left, a short wrist. Drawn here
from simple shapes so the model gets the classic cursor pose without any outside icon (the user's example icons
have no known source and stay off the model and out of git).

  python art/pipeline/t10_hand_guide.py <out.png> [--colour]
"""
import sys
from PIL import Image, ImageDraw, ImageFilter

CREAM, INK, WHITE = (239, 227, 204), (60, 40, 30), (255, 255, 255)


FUR, SKIN = (150, 150, 158), (240, 178, 180)


def guide(out, S=1024, colour=False):
    """colour=True: fingers and thumb pink skin, the back of the paw and the wrist grey fur (SB-T10-Q26 try 2)."""
    k = 4  # draw big, then shrink for smooth edges
    W = S * k
    m = Image.new("L", (W, W), 0)
    d = ImageDraw.Draw(m)
    s = lambda *v: [x * k for x in v]
    d.rounded_rectangle(s(400, 150, 520, 600), radius=60 * k, fill=255)        # index finger, up
    for i, x in enumerate([520, 610, 700]):                                       # folded fingers, knuckles
        d.rounded_rectangle(s(x - 10, 430 + i * 12, x + 100, 640), radius=50 * k, fill=255)
    d.rounded_rectangle(s(390, 450, 800, 820), radius=110 * k, fill=255)        # palm
    d.polygon(s(400, 560, 250, 500, 210, 560, 330, 720, 420, 760), fill=255)       # thumb, out to the left
    d.ellipse(s(200, 490, 300, 590), fill=255)
    d.rounded_rectangle(s(450, 780, 760, 930), radius=30 * k, fill=255)         # wrist
    edge = m.filter(ImageFilter.MaxFilter(41))  # an ink outline about 5 px wide at 1024
    lines = Image.new("L", (W, W), 0)
    ld = ImageDraw.Draw(lines)
    for x in [610, 700]:  # creases between the folded fingers
        ld.line(s(x, 450, x, 560), fill=255, width=14 * k)
    img = Image.new("RGB", (W, W), CREAM)
    img.paste(INK, (0, 0), edge)
    img.paste(WHITE, (0, 0), m)
    if colour:
        fur = Image.new("L", (W, W), 0)
        ImageDraw.Draw(fur).rounded_rectangle(s(390, 600, 800, 930), radius=60 * k, fill=255)
        img.paste(SKIN, (0, 0), m)
        img.paste(FUR, (0, 0), Image.composite(fur, Image.new("L", (W, W), 0), m))
    img.paste(INK, (0, 0), lines)
    img.resize((S, S), Image.LANCZOS).save(out)
    print(out)


if __name__ == "__main__":
    guide(sys.argv[1], colour="--colour" in sys.argv)
