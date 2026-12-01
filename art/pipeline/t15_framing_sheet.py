"""SB-T15's question round: how the customers show at the seats (SB-T10-Q12), as an option sheet.

  python art/pipeline/t15_framing_sheet.py <out.png>

Each option is the design's strip from the top bar to the counter (540 px wide, src/view/layout.ts), drawn at 2x
(about the device pixels of an iPhone 13: 0.72 fit scale x ratio 3 = 2.2), with the backdrop, the A decor, three
seated customers (waiting, happy, annoyed with a stand-in anger mark) and the door customer, and the real order
bubbles (SEATS.bubbleY 112, icon 32 px). A mock-up for judging, not the game's code.
"""
import os, sys
from PIL import Image, ImageDraw

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from t10_sheet_c2 import (COUNTER, COUNTER_BOTTOM, COUNTER_EDGE, COUNTER_TOP, DECOR_A, DECOR_SPOTS, DOOR_X, HUD,  # noqa: E402
                          INK, SEAT_XS, STRIP_TOP, T10, plated, sprite, trim)
from option_sheet import font  # noqa: E402

S = 2  # render scale
W = 540
WALL = (243, 233, 216)
DISH = {"california": 0x3244A4, "salmon_nigiri": 0xCF2422, "salmon_avocado_maki": 0xE6C957}


def scaled(im, h):
    im = trim(im)
    return im.resize((max(1, round(im.width * h / im.height)), h), Image.LANCZOS)


def bubble(c, cx, cy, dishes, k=1.0):
    d = ImageDraw.Draw(c)
    gap, r = 38 * k, 16 * k
    w, h = len(dishes) * gap + 14 * k, 2 * r + 18 * k
    box = [S * (cx - w / 2), S * (cy - h / 2), S * (cx + w / 2), S * (cy + h / 2)]
    d.rounded_rectangle([b + 4 * S for b in box], 12 * k * S, fill=INK + (77,))
    d.rounded_rectangle(box, 12 * k * S, fill=(255, 255, 255), outline=INK, width=3 * S // 2)
    tip = cy + h / 2 + 12 * k
    d.polygon([(S * (cx - 8 * k), S * (cy + h / 2 - 2)), (S * (cx + 8 * k), S * (cy + h / 2 - 2)), (S * cx, S * tip)],
              fill=(255, 255, 255))
    d.line([(S * (cx - 8 * k), S * (cy + h / 2)), (S * cx, S * tip), (S * (cx + 8 * k), S * (cy + h / 2))], fill=INK,
           width=3 * S // 2)
    for i, dish in enumerate(dishes):
        x = cx - (len(dishes) - 1) * gap / 2 + i * gap
        p = plated(dish, DISH[dish], round(2 * r * S))
        c.alpha_composite(p, (round(S * x - p.width / 2), round(S * cy - p.height / 2)))


def anger(c, x, y, s):
    """A stand-in for the code-drawn anger mark (SB-T10-Q21): four red brackets around a centre."""
    d = ImageDraw.Draw(c)
    x, y, s = S * x, S * y, S * s
    for dx, dy in [(-1, -1), (1, -1), (-1, 1), (1, 1)]:
        cx, cy = x + dx * s * 0.6, y + dy * s * 0.6
        pts = [(cx - dx * s * 0.45, cy), (cx - dx * s * 0.1, cy - dy * s * 0.0), (cx, cy - dy * s * 0.1),
               (cx, cy - dy * s * 0.45)]
        d.line(pts, fill=INK, width=round(s * 0.34), joint="curve")
        d.line(pts, fill=(216, 52, 44), width=round(s * 0.2), joint="curve")


def strip(option):
    """The strip with one framing. option: (label, seat_h, seat_bottom_offset, kind)."""
    _, h, below, kind = option
    c = Image.new("RGBA", (W * S, COUNTER_BOTTOM * S), WALL + (255,))
    bd = Image.open(os.path.join(T10, "backdrop.png")).convert("RGBA")
    bh = round(bd.height * W * S / bd.width)
    bd = bd.resize((W * S, bh), Image.LANCZOS)
    sh = (COUNTER_TOP - STRIP_TOP) * S
    c.alpha_composite(bd.crop((0, (bh - sh) // 2, W * S, (bh - sh) // 2 + sh)), (0, STRIP_TOP * S))
    d = ImageDraw.Draw(c)
    d.rectangle((0, 0, W * S, STRIP_TOP * S), fill=HUD)
    for slot, (x, y, w, hh) in DECOR_SPOTS.items():
        im = trim(sprite(DECOR_A[slot]))
        k = min(w * S / im.width, hh * S / im.height)
        im = im.resize((max(1, round(im.width * k)), max(1, round(im.height * k))), Image.LANCZOS)
        c.alpha_composite(im, (round(S * x - im.width / 2), round(S * y - im.height / 2)))
    cast = [("cat", ""), ("fox", "_happy"), ("bear", "_annoyed")]
    heads = []
    for x, (who, mood) in zip(SEAT_XS, cast):
        im = sprite(f"cust_{who}{mood}")
        if kind == "badge":
            # Head and shoulders cut into a 76 px circle with an ink ring and a white cut edge.
            t = trim(im)
            crop = t.crop((0, 0, t.width, round(t.width * 0.95)))
            dia = 76 * S
            crop = crop.resize((dia, round(crop.height * dia / crop.width)), Image.LANCZOS).crop((0, 0, dia, dia))
            disc = Image.new("RGBA", (dia + 8 * S, dia + 8 * S), (0, 0, 0, 0))
            dd = ImageDraw.Draw(disc)
            dd.ellipse((5 * S, 5 * S, dia + 5 * S, dia + 5 * S), fill=INK + (90,))
            dd.ellipse((0, 0, dia, dia), fill=INK)
            dd.ellipse((3 * S, 3 * S, dia - 3 * S, dia - 3 * S), fill=(232, 214, 186))
            mask = Image.new("L", (dia, dia), 0)
            ImageDraw.Draw(mask).ellipse((3 * S, 3 * S, dia - 3 * S, dia - 3 * S), fill=255)
            inner = Image.new("RGBA", (dia, dia), (0, 0, 0, 0))
            inner.paste(crop, (0, 0), Image.composite(crop.getchannel("A"), Image.new("L", (dia, dia), 0), mask))
            disc.alpha_composite(inner)
            c.alpha_composite(disc, (round(S * x - dia / 2), round(S * 190 - dia / 2)))
            heads.append((x, 190 - 30))
        else:
            im = scaled(im, h * S)
            top = COUNTER_TOP + below - h
            c.alpha_composite(im, (round(S * x - im.width / 2), round(S * top)))
            heads.append((x, top + h * 0.12))
    door = scaled(sprite("cust_rabbit"), round(h * 0.8 * S)) if kind != "badge" else None
    if door:
        c.alpha_composite(door, (round(S * DOOR_X - door.width / 2), round(S * (COUNTER_TOP + below * 0.6) - door.height)))
    d = ImageDraw.Draw(c)
    d.rectangle((0, COUNTER_TOP * S, W * S, COUNTER_BOTTOM * S), fill=COUNTER)
    d.rectangle((0, COUNTER_TOP * S, W * S, (COUNTER_TOP + 6) * S), fill=COUNTER_EDGE)
    bx, by = heads[2]
    anger(c, bx + 34, by + 4, 12)
    bubble(c, SEAT_XS[0], 112, ["california"])
    bubble(c, SEAT_XS[2], 112, ["salmon_nigiri", "california"])
    bubble(c, DOOR_X, 196 + 8 - 92, ["salmon_avocado_maki"], 0.8)
    return c


OPTIONS = [
    ("A  Waist up behind the counter, 130 px tall (as on SB-T10's final sheet)", 130, 30, "body"),
    ("B  Waist up, larger: 165 px tall, the counter cuts at the belt", 165, 62, "body"),
    ("C  Head and shoulders in a round 76 px badge (today's placeholder frame)", 0, 0, "badge"),
]


def main(out):
    pad, lab = 24, 44
    ch = (COUNTER_BOTTOM - STRIP_TOP + 10) * S
    sheet = Image.new("RGB", (W * S + 2 * pad, 70 + len(OPTIONS) * (ch + lab)), WALL)
    d = ImageDraw.Draw(sheet)
    d.text((pad, 18), "SB-T15: customers at the seats, 2x design (phone pixels). Waiting, happy, annoyed; the door on the right.", fill=INK, font=font(22))
    for i, opt in enumerate(OPTIONS):
        y = 70 + i * (ch + lab)
        d.text((pad, y), opt[0], fill=INK, font=font(26))
        s = strip(opt).crop((0, (STRIP_TOP - 10) * S, W * S, COUNTER_BOTTOM * S))
        sheet.paste(s.convert("RGB"), (pad, y + lab - 8))
    sheet.save(out)
    print(out, sheet.size)


if __name__ == "__main__":
    main(sys.argv[1])
