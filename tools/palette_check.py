"""Minimum pairwise CIEDE2000 distance between plate colours, normal vision and
simulated full protanopia / deuteranopia / tritanopia (Machado et al. 2009, severity 1.0)."""
import math, itertools

PALETTES = {
    "A Candy Gloss": ["#ff3b5c", "#ffb400", "#2ed573", "#1e90ff", "#a55eea"],
    "B Candy Soft": ["#ff8fa3", "#ffd166", "#95e1a4", "#8ecdf5", "#c9a7f5"],
    "C Paper Cut-out": ["#e63946", "#f4a261", "#2a9d8f", "#457b9d", "#8e5fa8"],
    "D Kraft and Ink": ["#d1495b", "#edae49", "#66a182", "#00798c", "#7b5ea7"],
    # SB-T01 fusion sheet placeholders, in dish order (docs/design/style-options-fusion.html)
    "F Woodblock placeholder": ["#2e4b8f", "#d9333f", "#e0a526", "#4f7a3a", "#7d3c78", "#e98aa6"],
    # SB-T03-Q2: the game's plate palette (docs/design/rules.md section 2)
    "P1 Muted woodblock": ["#3244a4", "#cf2422", "#e6c957", "#4e8364", "#5d324b", "#e77ea3"],
}
MACHADO = {
    "protan": [[0.152286, 1.052583, -0.204868], [0.114503, 0.786281, 0.099216], [-0.003882, -0.048116, 1.051998]],
    "deutan": [[0.367322, 0.860646, -0.227968], [0.280085, 0.672501, 0.047413], [-0.011820, 0.042940, 0.968881]],
    "tritan": [[1.255528, -0.076749, -0.178779], [-0.078411, 0.930809, 0.147602], [0.004733, 0.691367, 0.303900]],
}

def hex2rgb(h): return [int(h[i:i+2], 16) / 255 for i in (1, 3, 5)]
def lin(c): return c / 12.92 if c <= 0.04045 else ((c + 0.055) / 1.055) ** 2.4
def clamp(x): return max(0.0, min(1.0, x))

def to_lab(rl):
    r, g, b = rl
    X = (0.4124 * r + 0.3576 * g + 0.1805 * b) / 0.95047
    Y = (0.2126 * r + 0.7152 * g + 0.0722 * b)
    Z = (0.0193 * r + 0.1192 * g + 0.9505 * b) / 1.08883
    f = lambda t: t ** (1 / 3) if t > 0.008856 else 7.787 * t + 16 / 116
    fx, fy, fz = f(X), f(Y), f(Z)
    return (116 * fy - 16, 500 * (fx - fy), 200 * (fy - fz))

def de2000(l1, l2):
    L1, a1, b1 = l1; L2, a2, b2 = l2
    C1, C2 = math.hypot(a1, b1), math.hypot(a2, b2); Cb = (C1 + C2) / 2
    G = 0.5 * (1 - math.sqrt(Cb ** 7 / (Cb ** 7 + 25 ** 7)))
    a1p, a2p = (1 + G) * a1, (1 + G) * a2
    C1p, C2p = math.hypot(a1p, b1), math.hypot(a2p, b2)
    h1p = math.degrees(math.atan2(b1, a1p)) % 360; h2p = math.degrees(math.atan2(b2, a2p)) % 360
    dL, dC = L2 - L1, C2p - C1p
    dh = 0 if C1p * C2p == 0 else (h2p - h1p if abs(h2p - h1p) <= 180 else h2p - h1p - 360 if h2p > h1p else h2p - h1p + 360)
    dH = 2 * math.sqrt(C1p * C2p) * math.sin(math.radians(dh / 2))
    Lb, Cbp = (L1 + L2) / 2, (C1p + C2p) / 2
    if C1p * C2p == 0: hb = h1p + h2p
    elif abs(h1p - h2p) <= 180: hb = (h1p + h2p) / 2
    else: hb = (h1p + h2p + 360) / 2 if h1p + h2p < 360 else (h1p + h2p - 360) / 2
    T = 1 - 0.17 * math.cos(math.radians(hb - 30)) + 0.24 * math.cos(math.radians(2 * hb)) + 0.32 * math.cos(math.radians(3 * hb + 6)) - 0.20 * math.cos(math.radians(4 * hb - 63))
    SL = 1 + 0.015 * (Lb - 50) ** 2 / math.sqrt(20 + (Lb - 50) ** 2); SC = 1 + 0.045 * Cbp; SH = 1 + 0.015 * Cbp * T
    RT = -2 * math.sqrt(Cbp ** 7 / (Cbp ** 7 + 25 ** 7)) * math.sin(math.radians(60 * math.exp(-((hb - 275) / 25) ** 2)))
    return math.sqrt((dL / SL) ** 2 + (dC / SC) ** 2 + (dH / SH) ** 2 + RT * (dC / SC) * (dH / SH))

def sim(rl, m): return [clamp(sum(m[i][j] * rl[j] for j in range(3))) for i in range(3)]

MODES = ["normal", "protan", "deutan", "tritan"]


def closest_pairs(cols):
    """Per view, the (distance, colour, colour) of the closest pair."""
    rls = [[lin(c) for c in hex2rgb(h)] for h in cols]
    row = []
    for mode in MODES:
        labs = [to_lab(r if mode == "normal" else sim(r, MACHADO[mode])) for r in rls]
        row.append(min((de2000(labs[i], labs[j]), cols[i], cols[j])
                       for i, j in itertools.combinations(range(len(cols)), 2)))
    return row


def against(cols, bg):
    """Per view, the smallest distance between any palette colour and a background colour (e.g. the belt)."""
    out = []
    for mode in MODES:
        f = (lambda h: to_lab([lin(c) for c in hex2rgb(h)])) if mode == "normal" else \
            (lambda h: to_lab(sim([lin(c) for c in hex2rgb(h)], MACHADO[mode])))
        out.append(min((de2000(f(c), f(bg)), c) for c in cols))
    return out


def report(palettes):
    print(f"{'palette':22} {'normal':>7} {'protan':>7} {'deutan':>7} {'tritan':>7}   closest pair overall")
    for name, cols in palettes.items():
        row = closest_pairs(cols)
        worst = min(row)
        print(f"{name:22} " + " ".join(f"{r[0]:7.1f}" for r in row) + f"   {worst[1]} / {worst[2]}"
              f" ({MODES[row.index(worst)]})")


if __name__ == "__main__":
    import sys
    # palette_check.py                 -> the stored palettes
    # palette_check.py "#aabbcc" ...   -> one palette given on the command line (any number of colours)
    report({"given": sys.argv[1:]} if len(sys.argv) > 1 else PALETTES)
