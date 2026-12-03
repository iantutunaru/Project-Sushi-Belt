"""SB-T12 (Done when 3; SB-T12-Q12, Q18): the page's video, cut from the clips of tools/page_video.mjs.

    python tools/page_cut.py <clips-folder> <out-folder> [--cut <name | file.json>] [--name <file name>] [--gif]
      e.g. SB_NOMUSIC=1 node tools/page_video.mjs http://localhost:4173/ art/work/page/video-nomusic
           python tools/page_cut.py art/work/page/video-nomusic page --cut take-wide --name trailer-a

A cut (one of CUTS below, or a JSON file of the same shape) is a list of parts, each a scene's clip from one
second to another, joined by a short dissolve, in a frame:
  - "wide": 1920 x 1080, the shape of itch.io's trailer box (docs/research/trailer.md): the game's tall picture in
    the middle, the logo on the left, the words on the right, so no word covers the board;
  - "tall": 1080 x 1920, the game's own shape; a part's words stand in a band over the top bar.
Over every part the game's own paw (the hint's hand, art/sprites/t10/paw.png) travels from tap to tap and presses,
with a ring at each tap (the clip's <scene>.taps.json): the store videos of the genre keep a hand on screen all the
time. A part may carry a caption; a cut without captions shows the tagline. Then an end card (the logo and "Play
free in your browser"), and one unbroken level loop under all of it at the game's own music volume
(src/audio/sounds.ts, AUDIO.musicVolume), which is why the clips are recorded without music.

Writes <out>/<name>.mp4 (60 frames a second, H.264 and AAC; gitignored, the user uploads it to YouTube,
SB-T12-Q10); --gif also writes <out>/gameplay.gif (the README's, GIF below).
Exit 1 unless each part's sound is as long as its picture (SB_NOFILL=1 leaves the silent gaps of a clip's sound
unfilled: every cut must then fail), the video is 20 to 30 s long, of its frame's size, at 60 frames a second and
has sound, and the GIF is under 5 MB. Needs ffmpeg and ffprobe on the PATH and Pillow. Each ffmpeg call has a 600 s limit.
"""
from __future__ import annotations

import argparse
import json
import os
import re
import subprocess
import sys
from pathlib import Path

from PIL import Image, ImageDraw, ImageFont

sys.path.insert(0, str(Path(__file__).resolve().parent))
from page_kit import FONT, INK, T10, T17, fit, place, shadowed, sprite, tiled, wave_tile  # noqa: E402

ROOT = Path(__file__).resolve().parent.parent
MUSIC = ROOT / "src" / "assets" / "audio" / "music" / "music_level.m4a"
SOUNDS_TS = ROOT / "src" / "audio" / "sounds.ts"
CAST = ROOT / "page" / "cast-strip.png"
W, H, FPS = 1080, 1920, 60                    # a clip, and the tall frame
WIDE = (1920, 1080)
GAME_W = 608                                  # the game's picture in the wide frame: 608 x 1080, in the middle
GAME_X = (WIDE[0] - GAME_W) // 2
TAGLINE = "Serve every order before the sushi belt overflows."
CARD_LINE = "Play free in your browser"
JOIN_S = 0.4                                  # a dissolve between two parts, and into the end card
# The cuts shown to the user (SB-T12-Q18). A part: the scene, from and to in seconds of its clip, its words.
CUTS = {
    # One unbroken take of level 5 from its first tap to the Win panel, as four of six store videos are made.
    "take-wide": {"frame": "wide", "card": 2.6, "parts": [{"scene": "take5", "from": 0.0, "to": 18.2}]},
    "take-tall": {"frame": "tall", "card": 2.6, "parts": [{"scene": "take5", "from": 0.0, "to": 18.2}]},
    # Three beats with a line each: the tap, the pressure, the reward.
    "beats-wide": {"frame": "wide", "card": 2.6, "parts": [
        {"scene": "take5", "from": 0.3, "to": 9.2, "caption": "Tap a plate to serve the customer who ordered it"},
        {"scene": "nearFail", "from": 9.4, "to": 17.0, "caption": "Clear the belt before it overflows"},
        {"scene": "purchase", "from": 0.4, "to": 6.9, "caption": "Win coins and decorate your restaurant"},
    ]},
}
# The README's GIF: [scene, from, to], its width and frames a second.
GIF = {"cut": ["take5", 0.6, 6.6], "width": 300, "fps": 15}
MARK_S = (0.11, 0.30)   # a tap's ring: a disc until the first, a wider ring until the second (seconds after the tap)
PAW_H = 300             # the paw's height in a clip's pixels
PRESS_S = (0.04, 0.13)  # the paw is drawn pressed from this long before a tap to this long after
LIMIT = 600
NO_FILL = bool(os.environ.get("SB_NOFILL"))   # the fail case of the sound's length check: the gaps left unfilled


def run(args: list[str]) -> subprocess.CompletedProcess:
    try:
        r = subprocess.run(args, capture_output=True, text=True, encoding="utf-8", errors="replace", timeout=LIMIT)
    except subprocess.TimeoutExpired:
        sys.exit(f"{args[0]} stopped at its {LIMIT} s limit")
    if r.returncode != 0:
        sys.exit(f"{args[0]} failed:\n{r.stderr[-1500:]}")
    return r


def music_volume() -> float:
    m = re.search(r"musicVolume:\s*([\d.]+)", SOUNDS_TS.read_text(encoding="utf-8"))
    if not m:
        sys.exit("AUDIO.musicVolume not found in src/audio/sounds.ts")
    return float(m.group(1))


def font(size: int) -> ImageFont.FreeTypeFont:
    return ImageFont.truetype(str(FONT), size)


def wrapped(d: ImageDraw.ImageDraw, text: str, f: ImageFont.FreeTypeFont, width: int) -> list[str]:
    lines: list[str] = []
    for word in text.split():
        trial = f"{lines[-1]} {word}" if lines else word
        if lines and d.textlength(trial, font=f) <= width:
            lines[-1] = trial
        else:
            lines.append(word)
    return lines


def words(im: Image.Image, text: str, cx: int, cy: int, size: int, width: int) -> None:
    """Lines of the game's font, white on a dark edge, centred on (cx, cy)."""
    d = ImageDraw.Draw(im)
    f = font(size)
    lines = wrapped(d, text, f, width)
    step = round(size * 1.18)
    y = cy - step * len(lines) // 2
    for line in lines:
        w = d.textlength(line, font=f)
        d.text((cx - w / 2, y), line, font=f, fill=(255, 255, 255), stroke_width=max(4, size // 10), stroke_fill=INK)
        y += step


def mark_images(folder: Path) -> tuple[Path, Path]:
    """The tap's ring in two pictures: a soft white disc with a ring, then a wider, fainter ring."""
    out = []
    for name, r, disc, ring_w, alpha in (("mark-a", 56, 150, 10, 255), ("mark-b", 88, 0, 8, 220)):
        s = 4
        size = (r + 10) * 2 * s
        im = Image.new("RGBA", (size, size), (0, 0, 0, 0))
        d = ImageDraw.Draw(im)
        c = size // 2
        rr = r * s
        d.ellipse((c - rr - 4 * s, c - rr - 4 * s, c + rr + 4 * s, c + rr + 4 * s), outline=(27, 29, 42, alpha * 3 // 4), width=(ring_w + 8) * s)
        if disc:
            d.ellipse((c - rr, c - rr, c + rr, c + rr), fill=(255, 255, 255, disc))
        d.ellipse((c - rr, c - rr, c + rr, c + rr), outline=(255, 255, 255, alpha), width=ring_w * s)
        p = folder / f"{name}.png"
        im.resize((size // s, size // s), Image.LANCZOS).save(p)
        out.append(p)
    return out[0], out[1]


def paw_images(folder: Path) -> list[tuple[Path, float, float]]:
    """The game's paw, up and pressed (a little smaller): each picture with its fingertip's place in it."""
    raw = Image.open(T10 / "paw.png").convert("RGBA")
    raw = raw.crop(raw.getbbox())
    alpha = raw.getchannel("A")
    top = [x for x in range(raw.width) if alpha.getpixel((x, 2)) > 128]   # the fingertip: the top row's middle
    tip = (top[0] + top[-1]) / 2 / raw.width
    out = []
    for name, h in (("paw", PAW_H), ("paw-pressed", round(PAW_H * 0.9))):
        im = fit(raw, (PAW_H * 2, h))
        blur = 8
        shaded = shadowed(im, blur, 130, 8)
        p = folder / f"{name}.png"
        shaded.save(p)
        out.append((p, blur * 3 + tip * im.width, blur * 3 + 4.0))
    return out


def hand_path(taps: list[tuple[float, float, float]]) -> list[tuple[float, float, float]]:
    """Where the fingertip is, as (second, x, y) points it glides between: it comes in from below, is on each
    plate a tenth of a second before the tap, rests there, sets off for the next in time to take half a second
    over the way, and leaves downward after the last."""
    if not taps:
        return []
    t0, x0, y0 = taps[0]
    keys = [(t0 - 0.70, min(W - 60.0, x0 + 170), y0 + 430), (t0 - 0.10, x0, y0)]
    for (ta, xa, ya), (tb, xb, yb) in zip(taps, taps[1:]):
        arrive = tb - 0.10
        leave = max(ta + 0.18, arrive - 0.50)
        if leave > arrive - 0.12:
            leave = ta + (arrive - ta) * 0.3
        keys += [(leave, xa, ya), (arrive, xb, yb)]
    tl, xl, yl = taps[-1]
    keys += [(tl + 0.45, xl, yl), (tl + 1.0, min(W - 60.0, xl + 170), H + 140.0)]
    return keys


def glide(keys: list[tuple[float, float, float]], axis: int, off: float, dur: float) -> str:
    """The path as one ffmpeg expression of t for one axis, eased between the points; `off` is the picture's
    fingertip, so the expression is the picture's corner."""
    first, last = keys[0], keys[-1]
    terms = [f"lt(t,{first[0]:.3f})*({first[axis] - off:.1f})"]
    for a, b in zip(keys, keys[1:]):
        if b[0] <= a[0] or b[0] < -0.2 or a[0] > dur + 0.2:
            continue
        va, vb = a[axis] - off, b[axis] - off
        inside = f"gte(t,{a[0]:.3f})*lt(t,{b[0]:.3f})"
        if abs(vb - va) < 0.5:
            terms.append(f"{inside}*({va:.1f})")
        else:
            u = f"((t-({a[0]:.3f}))/{b[0] - a[0]:.3f})"
            terms.append(f"{inside}*(({va:.1f})+({vb - va:.1f})*{u}*{u}*(3-2*{u}))")
    terms.append(f"gte(t,{last[0]:.3f})*({last[axis] - off:.1f})")
    return "+".join(terms)


def during(taps: list[tuple[float, float, float]], before: float, after: float, value=None) -> str:
    """Sum over the taps of (inside the tap's window) times a value, 1 where none is given."""
    parts = []
    for k, (t, _, _) in enumerate(taps):
        inside = f"between(t,{t - before:.3f},{t + after:.3f})"
        parts.append(inside if value is None else f"{inside}*({value(k):.1f})")
    return "+".join(parts) or "0"


def segment(clips: Path, tmp: Path, i: int, scene: str, a: float, b: float, marks: tuple[Path, Path],
            paws: list[tuple[Path, float, float]]) -> tuple[Path, list[float]]:
    """One part of a scene's clip with the paw and the rings drawn in, as a near-lossless file of the clip's own
    size; returns it and the times of the taps inside it."""
    src = clips / f"{scene}.mp4"
    # A part asked for past its clip's end would freeze on the last frame under padded silence, and both
    # length checks below would pass it (the fresh read's finding 2, SB-T12 chat 5).
    clip_s = float(run(["ffprobe", "-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0",
                        str(src)]).stdout.strip().strip(","))
    if b > clip_s + 0.05:
        sys.exit(f"{scene}: the part ends at {b:.2f} s, the clip lasts {clip_s:.2f} s")
    taps_all = json.loads((clips / f"{scene}.taps.json").read_text(encoding="utf-8"))["taps"]
    dur = b - a
    inside = [(t["t"] - a, float(t["x"]), float(t["y"])) for t in taps_all]        # in the part's own seconds
    inside = [t for t in inside if -0.02 <= t[0] <= dur - 0.05]
    args = ["ffmpeg", "-y", "-v", "error", "-i", str(src)]
    f = [f"[0:v]trim={a}:{b},setpts=PTS-STARTPTS,fps={FPS},scale={W}:{H}[v0]"]
    last = "v0"
    if inside:
        pictures = [marks[0], marks[1], paws[0][0], paws[1][0]]
        for p in pictures:
            args += ["-loop", "1", "-framerate", str(FPS), "-t", f"{dur + 1:.3f}", "-i", str(p)]
        ma, mb = Image.open(marks[0]).width / 2, Image.open(marks[1]).width / 2
        ring = [(0.0, MARK_S[0], ma), (-MARK_S[0], MARK_S[1], mb)]   # the window after a tap, the picture's middle
        for n, (before, after, mid) in enumerate(ring):
            x = during(inside, before, after, lambda k: inside[k][1] - mid)
            y = during(inside, before, after, lambda k: inside[k][2] - mid)
            f.append(f"[{last}][{n + 1}:v]overlay=x='{x}':y='{y}':eval=frame:enable='{during(inside, before, after)}'[m{n}]")
            last = f"m{n}"
        keys = hand_path(inside)   # the part's own taps: the paw comes in for the first and leaves after the last
        pressed = during(inside, *PRESS_S)
        for n, (_, px, py) in enumerate(paws):
            on = f"lt({pressed},0.5)" if n == 0 else f"gt({pressed},0.5)"
            f.append(f"[{last}][{n + 3}:v]overlay=x='{glide(keys, 1, px, dur)}':y='{glide(keys, 2, py, dur)}':eval=frame:enable='{on}'[p{n}]")
            last = f"p{n}"
    f.append(f"[{last}]trim=0:{dur:.3f},setpts=PTS-STARTPTS[v]")
    # A clip's sound track has no samples while the game is silent. Unfilled, the trim closes those gaps up and
    # every sound after one plays early (found by the round check: 7.1 s of sound under 8.9 s of picture).
    fill = "" if NO_FILL else "aresample=async=1:first_pts=0,apad,"   # and silence after the track's end
    f.append(f"[0:a]{fill}atrim={a}:{b},asetpts=PTS-STARTPTS,afade=t=in:d=0.03,afade=t=out:st={dur - 0.03:.3f}:d=0.03[a]")
    out = tmp / f"seg{i}-{scene}.mkv"
    args += ["-filter_complex", ";".join(f), "-map", "[v]", "-map", "[a]", "-c:v", "libx264", "-preset", "fast", "-crf", "10",
             "-pix_fmt", "yuv420p", "-c:a", "pcm_s16le", "-ar", "48000", "-ac", "2", str(out)]
    run(args)
    sizes = run(["ffprobe", "-v", "error", "-select_streams", "a:0", "-show_entries", "packet=size",
                 "-of", "csv=p=0", str(out)]).stdout.split()
    sound = sum(int(x.strip(",")) for x in sizes) / (48000 * 2 * 2)   # the samples written: 16 bit, two channels
    if abs(sound - dur) > 0.1:
        sys.exit(f"{scene}: the part's sound lasts {sound:.2f} s under {dur:.2f} s of picture")
    return out, [t[0] for t in inside]


def ground(size: tuple[int, int]) -> Image.Image:
    return tiled(wave_tile(r=60), size).convert("RGBA")


def wide_ground(path: Path) -> None:
    """The wide frame behind the game: the page's wave ground, the logo and the cast on the left, a paper edge
    round the game's place. The right side is left to the words."""
    im = ground(WIDE)
    d = ImageDraw.Draw(im)
    d.rectangle((GAME_X - 10, 0, GAME_X + GAME_W + 10, WIDE[1]), fill=(243, 232, 208, 255))
    d.rectangle((GAME_X, 0, GAME_X + GAME_W, WIDE[1]), fill=(27, 29, 42, 255))
    logo = Image.open(T17 / "logo.png").convert("RGBA")
    place(im, shadowed(fit(logo.crop(logo.getbbox()), (560, 380)), 12, 130, 10), GAME_X // 2, 360)
    cast = Image.open(CAST).convert("RGBA")
    place(im, fit(cast, (580, 200)), GAME_X // 2, 800)
    im.convert("RGB").save(path)


def caption_image(path: Path, text: str, frame: str) -> None:
    """A part's words on a clear picture of the frame's size: on the right side in the wide frame, in a band over
    the game's top bar in the tall one."""
    if frame == "wide":
        im = Image.new("RGBA", WIDE, (0, 0, 0, 0))
        words(im, text, GAME_X + GAME_W + GAME_X // 2, WIDE[1] // 2, 76, 560)
    else:
        im = Image.new("RGBA", (W, H), (0, 0, 0, 0))
        ImageDraw.Draw(im).rectangle((0, 0, W, 250), fill=(32, 45, 96, 245))
        words(im, text, W // 2, 125, 68, 980)
    im.save(path)


def end_card(path: Path, frame: str) -> None:
    """The end card: the wave ground of the page, the logo, the happy chef, one line in the game's font."""
    logo = Image.open(T17 / "logo.png").convert("RGBA")
    logo = logo.crop(logo.getbbox())
    if frame == "wide":
        card = ground(WIDE)
        place(card, shadowed(fit(logo, (1000, 440)), 12, 130, 10), 960, 330)
        place(card, shadowed(sprite(T10 / "chef_mouse_happy.png", (300, 330)), 10, 120, 8), 960, 700)
        words(card, CARD_LINE, 960, 950, 84, 1700)
    else:
        card = ground((W, H))
        place(card, shadowed(fit(logo, (900, 520)), 12, 130, 10), W // 2, 640)
        place(card, shadowed(sprite(T10 / "chef_mouse_happy.png", (420, 460)), 10, 120, 8), W // 2, 1160)
        words(card, CARD_LINE, W // 2, 1550, 84, 1000)
    card.convert("RGB").save(path)


def probe(path: Path) -> dict:
    r = run(["ffprobe", "-v", "error", "-count_frames", "-select_streams", "v:0", "-show_entries",
             "stream=width,height,nb_read_frames:format=duration", "-of", "json", str(path)])
    j = json.loads(r.stdout)
    st = j["streams"][0]
    loud = subprocess.run(["ffmpeg", "-v", "info", "-i", str(path), "-vn", "-af", "volumedetect", "-f", "null", "-"],
                          capture_output=True, text=True, encoding="utf-8", errors="replace", timeout=LIMIT)
    peak = re.search(r"max_volume: (-?[\d.]+|-inf) dB", loud.stderr)
    mean = re.search(r"mean_volume: (-?[\d.]+|-inf) dB", loud.stderr)
    return {"w": st["width"], "h": st["height"], "frames": int(st["nb_read_frames"]), "seconds": float(j["format"]["duration"]),
            "peak": peak.group(1) if peak else None, "mean": mean.group(1) if mean else None}


def main() -> None:
    ap = argparse.ArgumentParser()
    ap.add_argument("clips", type=Path)
    ap.add_argument("out", type=Path)
    ap.add_argument("--cut", default="beats-wide")
    ap.add_argument("--name", default="sushi-parade-trailer")
    ap.add_argument("--gif", action="store_true")
    o = ap.parse_args()
    if o.cut in CUTS:
        cut = CUTS[o.cut]
    elif Path(o.cut).is_file():
        cut = json.loads(Path(o.cut).read_text(encoding="utf-8"))
    else:
        sys.exit(f"no such cut: {o.cut} (there are: {', '.join(CUTS)}, or a JSON file)")
    frame = cut.get("frame", "wide")
    size = WIDE if frame == "wide" else (W, H)
    card_s = float(cut.get("card", 2.6))
    o.out.mkdir(parents=True, exist_ok=True)
    tmp = ROOT / "art" / "work" / "page" / "cut-tmp"
    tmp.mkdir(parents=True, exist_ok=True)
    marks = mark_images(tmp)
    paws = paw_images(tmp)
    card = tmp / f"end-card-{frame}.png"
    end_card(card, frame)

    parts = []
    for i, part in enumerate(cut["parts"]):
        a, b = float(part["from"]), float(part["to"])
        path, taps = segment(o.clips, tmp, i, part["scene"], a, b, marks, paws)
        parts.append({"path": path, "dur": b - a, "caption": part.get("caption")})
        print(f"  {part['scene']}: {a} to {b} s ({b - a:.1f} s), {len(taps)} taps" + (f', "{part["caption"]}"' if part.get("caption") else ""))
    n = len(parts)
    starts = [sum(p["dur"] for p in parts[:k]) - k * JOIN_S for k in range(n)]   # where each part begins in the whole
    play = starts[-1] + parts[-1]["dur"]                                         # the parts' length, joined
    total = play - JOIN_S + card_s

    # The whole: the parts dissolved into each other, the frame, the words, the end card, the loop under all.
    args = ["ffmpeg", "-y", "-v", "error"]
    for p in parts:
        args += ["-i", str(p["path"])]
    f = []
    v, a_ = "0:v", "0:a"
    for k in range(1, n):
        f.append(f"[{v}][{k}:v]xfade=transition=fade:duration={JOIN_S}:offset={starts[k]:.3f}[x{k}]")
        f.append(f"[{a_}][{k}:a]acrossfade=d={JOIN_S}[y{k}]")
        v, a_ = f"x{k}", f"y{k}"
    nxt = n
    if frame == "wide":
        bg = tmp / "wide-ground.png"
        wide_ground(bg)
        args += ["-loop", "1", "-framerate", str(FPS), "-t", f"{play:.3f}", "-i", str(bg)]
        f.append(f"[{v}]scale={GAME_W}:{WIDE[1]}:flags=lanczos[game]")
        f.append(f"[{nxt}:v][game]overlay={GAME_X}:0:shortest=1[framed]")
        v, nxt = "framed", nxt + 1
    lines = [(starts[k], starts[k] + p["dur"], p["caption"]) for k, p in enumerate(parts) if p["caption"]]
    if not lines and frame == "wide":
        lines = [(0.0, play, TAGLINE)]
    for k, (s, e, text) in enumerate(lines):
        png = tmp / f"words-{frame}-{k}.png"
        caption_image(png, text, frame)
        args += ["-loop", "1", "-framerate", str(FPS), "-t", f"{play:.3f}", "-i", str(png)]
        on, off = s + JOIN_S, e - JOIN_S - 0.1
        f.append(f"[{nxt}:v]format=rgba,fade=t=in:st={on:.3f}:d=0.3:alpha=1,fade=t=out:st={off:.3f}:d=0.3:alpha=1[w{k}]")
        f.append(f"[{v}][w{k}]overlay=0:0:enable='between(t,{on:.3f},{off + 0.3:.3f})'[c{k}]")
        v, nxt = f"c{k}", nxt + 1
    args += ["-loop", "1", "-framerate", str(FPS), "-t", f"{card_s}", "-i", str(card), "-stream_loop", "-1", "-i", str(MUSIC)]
    vol = music_volume()
    f.append(f"[{v}]fps={FPS},format=yuv420p,setsar=1[main]")
    f.append(f"[{nxt}:v]scale={size[0]}:{size[1]},fps={FPS},format=yuv420p,setsar=1[card]")
    f.append(f"[main][card]xfade=transition=fade:duration={JOIN_S}:offset={play - JOIN_S:.3f}[v]")
    f.append(f"[{a_}]afade=t=out:st={play - JOIN_S:.3f}:d={JOIN_S},apad=whole_dur={total:.3f}[fx]")
    f.append(f"[{nxt + 1}:a]atrim=0:{total:.3f},aresample=48000,volume={vol},afade=t=out:st={total - 1.0:.3f}:d=1.0[mu]")
    f.append("[fx][mu]amix=inputs=2:normalize=0:duration=first[a]")
    video = o.out / f"{o.name}.mp4"
    args += ["-filter_complex", ";".join(f), "-map", "[v]", "-map", "[a]", "-r", str(FPS), "-c:v", "libx264", "-preset", "slow",
             "-crf", "18", "-pix_fmt", "yuv420p", "-c:a", "aac", "-b:a", "192k", "-movflags", "+faststart", "-t", f"{total:.3f}", str(video)]
    run(args)

    problems = []
    gif_note = ""
    if o.gif:   # the README's GIF, from a part of its scene with the paw in it
        g_scene, g_a, g_b = GIF["cut"]
        g_path, _ = segment(o.clips, tmp, 99, g_scene, g_a, g_b, marks, paws)
        gif = o.out / "gameplay.gif"
        run(["ffmpeg", "-y", "-v", "error", "-i", str(g_path), "-filter_complex",
             f"fps={GIF['fps']},scale={GIF['width']}:-2:flags=lanczos,split[x][y];[x]palettegen=max_colors=128:stats_mode=diff[p];[y][p]paletteuse=dither=bayer:bayer_scale=4",
             str(gif)])
        gif_mb = gif.stat().st_size / 1e6
        gif_note = f"; {gif.name}: {gif_mb:.2f} MB"
        if gif_mb > 5:
            problems.append(f"the GIF is {gif_mb:.1f} MB, over 5")

    p = probe(video)
    if not 20.0 <= p["seconds"] <= 30.0:
        problems.append(f"the video is {p['seconds']:.1f} s, not 20 to 30")
    if (p["w"], p["h"]) != size:
        problems.append(f"the video is {p['w']} x {p['h']}, not {size[0]} x {size[1]}")
    if abs(p["frames"] - p["seconds"] * FPS) > FPS:
        problems.append(f"{p['frames']} frames in {p['seconds']:.1f} s is not {FPS} a second")
    if p["peak"] in (None, "-inf") or float(p["peak"]) < -60:
        problems.append("the video has no sound")
    print(f"{'FAIL' if problems else 'ok  '} {video.name}: {p['seconds']:.1f} s, {p['w']} x {p['h']}, {p['frames']} frames, "
          f"sound mean {p['mean']} dB peak {p['peak']} dB, {video.stat().st_size / 1e6:.1f} MB{gif_note}")
    for line in problems:
        print("  " + line, file=sys.stderr)
    sys.exit(1 if problems else 0)


if __name__ == "__main__":
    main()
