"""Search plate palettes: each colour stays inside its woodblock family (an HSL box), and the search maximises the
worst pairwise CIEDE2000 distance over normal, protan, deutan and tritan views (same maths as palette_check.py).

  python tools/palette_search.py [variant ...]      variants: six_hues, sumi_gofun, sumi

Random restarts plus hill climbing; seeded, so a run is repeatable.
"""
import colorsys, random, sys
from palette_check import closest_pairs

# family: (hue range in degrees, saturation range, lightness range); hue ranges may wrap past 360
FAMILIES = {
    "indigo": ((205, 240), (0.35, 0.80), (0.22, 0.45)),
    "vermilion": ((352, 372), (0.55, 0.85), (0.40, 0.58)),
    "ochre": ((36, 50), (0.55, 0.85), (0.45, 0.65)),
    "pine": ((90, 150), (0.25, 0.60), (0.25, 0.50)),
    "plum": ((285, 330), (0.25, 0.60), (0.25, 0.50)),
    "sakura": ((335, 355), (0.45, 0.85), (0.70, 0.85)),
    "sumi": ((20, 40), (0.05, 0.25), (0.08, 0.18)),
    "gofun": ((35, 50), (0.20, 0.60), (0.86, 0.94)),
}
# muted woodblock: lower saturation, mid lightness, closer to real print pigments
FAMILIES.update({
    "indigo_m": ((210, 232), (0.30, 0.55), (0.28, 0.42)),
    "vermilion_m": ((356, 370), (0.55, 0.72), (0.42, 0.55)),
    "ochre_m": ((38, 48), (0.55, 0.75), (0.50, 0.62)),
    "pine_m": ((100, 145), (0.25, 0.45), (0.30, 0.45)),
    "plum_m": ((290, 325), (0.22, 0.45), (0.28, 0.45)),
    "sakura_m": ((338, 352), (0.45, 0.70), (0.68, 0.80)),
})
VARIANTS = {
    "muted": ["indigo_m", "vermilion_m", "ochre_m", "pine_m", "plum_m", "sakura_m"],
    "six_hues": ["indigo", "vermilion", "ochre", "pine", "plum", "sakura"],
    "sumi_gofun": ["indigo", "vermilion", "ochre", "pine", "sumi", "gofun"],
    "sumi": ["indigo", "vermilion", "ochre", "pine", "sakura", "sumi"],
}


def to_hex(h, s, l):
    r, g, b = colorsys.hls_to_rgb((h % 360) / 360, l, s)
    return "#%02x%02x%02x" % (round(r * 255), round(g * 255), round(b * 255))


def rand_in(fam, rng):
    (h0, h1), (s0, s1), (l0, l1) = FAMILIES[fam]
    return [rng.uniform(h0, h1), rng.uniform(s0, s1), rng.uniform(l0, l1)]


def clip(fam, v):
    lims = FAMILIES[fam]
    return [min(max(x, lo), hi) for x, (lo, hi) in zip(v, lims)]


def score(vals):
    cols = [to_hex(*v) for v in vals]
    return min(closest_pairs(cols))[0], cols


def search(fams, restarts=40, iters=600, seed=7):
    rng = random.Random(seed)
    best = (-1, None)
    for _ in range(restarts):
        vals = [rand_in(f, rng) for f in fams]
        cur, _ = score(vals)
        step = 1.0
        for it in range(iters):
            i = rng.randrange(len(fams))
            trial = [v[:] for v in vals]
            trial[i] = clip(fams[i], [trial[i][0] + rng.gauss(0, 8 * step),
                                      trial[i][1] + rng.gauss(0, 0.08 * step),
                                      trial[i][2] + rng.gauss(0, 0.06 * step)])
            sc, _ = score(trial)
            if sc >= cur:
                vals, cur = trial, sc
            step = max(0.2, 1.0 - it / iters)
        if cur > best[0]:
            best = (cur, [to_hex(*v) for v in vals])
    return best


if __name__ == "__main__":
    for name in sys.argv[1:] or VARIANTS:
        fams = VARIANTS[name]
        sc, cols = search(fams)
        row = closest_pairs(cols)
        print(f"{name:11} min {sc:5.1f}  " + " ".join(f"{f}={c}" for f, c in zip(fams, cols)))
        print(" " * 12 + "  ".join(f"{m} {r[0]:.1f}" for m, r in zip(["normal", "protan", "deutan", "tritan"], row)))
