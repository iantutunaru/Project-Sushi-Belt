"""SB-T12 (Done when 3, SB-T12-Q12, Q14): the page's video, cut from the clips of tools/page_video.mjs.

    python tools/page_cut.py <clips-folder> <out-folder> [--cut <file.json>] [--marks-sheet]
      e.g. SB_NOMUSIC=1 node tools/page_video.mjs http://localhost:4173/ art/work/page/video-nomusic
           python tools/page_cut.py art/work/page/video-nomusic page

The cut (CUT below, or --cut: a JSON list of [scene, from, to] in seconds of the scene's clip): the six scenes of
the shot list in order with hard cuts, a tap mark drawn at every tap (the clip's <scene>.taps.json), a 2 s end
card (the logo and "Play free in your browser"), and one unbroken level loop under all of it at the game's own
music volume (src/audio/sounds.ts, AUDIO.musicVolume), which is why the clips are recorded without music.

Writes <out>/sushi-parade-trailer.mp4 (1080 x 1920, 60 frames a second, H.264 and AAC; gitignored, the user
uploads it to YouTube, SB-T12-Q10) and <out>/gameplay.gif (the README's, GIF below). --marks-sheet also writes
art/work/page/cut-tmp/trailer-marks.png: the frame 0.1 s after one tap of each scene, to see that the marks sit on the
tapped spot.
Exit 1 unless the video is 20 to 30 s long, 1080 x 1920, at 60 frames a second and has sound, and the GIF is
under 5 MB. Needs ffmpeg and ffprobe on the PATH and Pillow. Each ffmpeg call has a 300 s limit.
"""
from __future__ import annotations

import argparse
import json
import re
import subprocess
import sys
from pathlib import Path

from PIL import Image, ImageDraw, ImageFont

sys.path.insert(0, str(Path(__file__).resolve().parent))
from page_kit import FONT, T10, T17, fit, place, shadowed, sprite, tiled, wave_tile  # noqa: E402

ROOT = Path(__file__).resolve().parent.parent
MUSIC = ROOT / "src" / "assets" / "audio" / "music" / "music_level.m4a"
SOUNDS_TS = ROOT / "src" / "audio" / "sounds.ts"
W, H, FPS = 1080, 1920, 60
CARD_S = 2.0
# [scene, from, to]: seconds in the scene's clip. Picked on a strip of one frame a second of each clip (chat 2).
CUT = [
    ["first", 1.2, 5.4],      # the logo over level 1, the hint's hand, the first tap, a served dish
    ["order", 0.3, 4.3],      # four plates in a row, an order finished
    ["blocker", 10.6, 14.8],  # the frozen plate goes round and cracks
    ["nearFail", 9.6, 14.4],  # the belt full, the countdown, cleared in time
    ["win", 9.8, 14.8],       # the last plates, the confetti, the Win panel
    ["purchase", 2.0, 6.9],   # the Collection's Decor tab, a curtain bought, it drops into its slot
]
# The README's GIF: [scene, from, to], its width and frames a second.
GIF = {"cut": ["order", 0.3, 6.3], "width": 300, "fps": 15}
MARK_S = (0.11, 0.30)  # a tap mark: a disc until the first, a wider ring until the second (seconds after the tap)
LIMIT = 300


def run(args: list[str]) -> subprocess.CompletedProcess:
    r = subprocess.run(args, capture_output=True, text=True, encoding="utf-8", errors="replace", timeout=LIMIT)
    if r.returncode != 0:
        sys.exit(f"{args[0]} failed:\n{r.stderr[-1500:]}")
    return r


def music_volume() -> float:
    m = re.search(r"musicVolume:\s*([\d.]+)", SOUNDS_TS.read_text(encoding="utf-8"))
    if not m:
        sys.exit("AUDIO.musicVolume not found in src/audio/sounds.ts")
    return float(m.group(1))


def mark_images(folder: Path) -> tuple[Path, Path]:
    """The tap mark's two pictures: a soft white disc with a ring, then a wider, fainter ring."""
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


def end_card(path: Path) -> None:
    """The end card: the wave ground of the page, the logo, the happy chef, one line in the game's font."""
    card = tiled(wave_tile(r=60), (W, H)).convert("RGBA")
    logo = Image.open(T17 / "logo.png").convert("RGBA")
    logo = logo.crop(logo.getbbox())
    place(card, shadowed(fit(logo, (900, 520)), 12, 130, 10), W // 2, 640)
    place(card, shadowed(sprite(T10 / "chef_mouse_happy.png", (420, 460)), 10, 120, 8), W // 2, 1160)
    d = ImageDraw.Draw(card)
    font = ImageFont.truetype(str(FONT), 84)
    text = "Play free in your browser"
    box = d.textbbox((0, 0), text, font=font, stroke_width=8)
    d.text(((W - (box[2] - box[0])) // 2 - box[0], 1500), text, font=font, fill=(255, 255, 255), stroke_width=8, stroke_fill=(27, 29, 42))
    card.convert("RGB").save(path)


def segment(clips: Path, tmp: Path, i: int, scene: str, a: float, b: float, marks: tuple[Path, Path]) -> tuple[Path, list[float]]:
    """One scene's part with its tap marks, as a near-lossless file; returns it and the taps' times inside it."""
    src = clips / f"{scene}.mp4"
    taps = json.loads((clips / f"{scene}.taps.json").read_text(encoding="utf-8"))["taps"]
    inside = [t for t in taps if a - 0.02 <= t["t"] <= b - 0.05]
    dur = b - a
    args = ["ffmpeg", "-y", "-v", "error", "-i", str(src)]
    for m in marks:
        args += ["-loop", "1", "-framerate", str(FPS), "-t", f"{dur + 1:.3f}", "-i", str(m)]
    f = [f"[0:v]trim={a}:{b},setpts=PTS-STARTPTS,fps={FPS},scale={W}:{H}[v0]"]
    n = max(1, len(inside))
    f.append(f"[1:v]split={n}" + "".join(f"[a{k}]" for k in range(n)))
    f.append(f"[2:v]split={n}" + "".join(f"[b{k}]" for k in range(n)))
    last = "v0"
    ma, mb = Image.open(marks[0]).width // 2, Image.open(marks[1]).width // 2
    for k in range(n):
        if k < len(inside):
            t = max(0.0, inside[k]["t"] - a)
            x, y = inside[k]["x"], inside[k]["y"]
            f.append(f"[{last}][a{k}]overlay={x - ma}:{y - ma}:enable='between(t,{t:.3f},{t + MARK_S[0]:.3f})'[va{k}]")
            f.append(f"[va{k}][b{k}]overlay={x - mb}:{y - mb}:enable='between(t,{t + MARK_S[0]:.3f},{t + MARK_S[1]:.3f})'[vb{k}]")
        else:  # a part without taps still uses both pictures, never shown
            f.append(f"[{last}][a{k}]overlay=0:0:enable=0[va{k}]")
            f.append(f"[va{k}][b{k}]overlay=0:0:enable=0[vb{k}]")
        last = f"vb{k}"
    f.append(f"[{last}]trim=0:{dur:.3f},setpts=PTS-STARTPTS[v]")
    f.append(f"[0:a]atrim={a}:{b},asetpts=PTS-STARTPTS,afade=t=in:d=0.03,afade=t=out:st={dur - 0.03:.3f}:d=0.03[a]")
    out = tmp / f"seg{i}-{scene}.mkv"
    args += ["-filter_complex", ";".join(f), "-map", "[v]", "-map", "[a]", "-c:v", "libx264", "-preset", "fast", "-crf", "10",
             "-pix_fmt", "yuv420p", "-c:a", "pcm_s16le", "-ar", "48000", "-ac", "2", str(out)]
    run(args)
    return out, [max(0.0, t["t"] - a) for t in inside]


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
    ap.add_argument("--cut", type=Path)
    ap.add_argument("--marks-sheet", action="store_true")
    o = ap.parse_args()
    cut = json.loads(o.cut.read_text(encoding="utf-8")) if o.cut else CUT
    o.out.mkdir(parents=True, exist_ok=True)
    tmp = ROOT / "art" / "work" / "page" / "cut-tmp"
    tmp.mkdir(parents=True, exist_ok=True)
    marks = mark_images(tmp)
    card = tmp / "end-card.png"
    end_card(card)

    segs = []
    for i, (scene, a, b) in enumerate(cut):
        path, taps = segment(o.clips, tmp, i, scene, a, b, marks)
        segs.append((scene, path, b - a, taps))
        print(f"  {scene}: {a} to {b} s ({b - a:.1f} s), {len(taps)} tap marks")
    total = sum(s[2] for s in segs) + CARD_S

    # The whole: the parts, the end card (fading in), the loop under all of it, fading out with the card.
    args = ["ffmpeg", "-y", "-v", "error"]
    for _, path, _, _ in segs:
        args += ["-i", str(path)]
    n = len(segs)
    args += ["-loop", "1", "-framerate", str(FPS), "-t", f"{CARD_S}", "-i", str(card),
             "-f", "lavfi", "-t", f"{CARD_S}", "-i", "anullsrc=r=48000:cl=stereo",
             "-stream_loop", "-1", "-i", str(MUSIC)]
    vol = music_volume()
    f = [f"[{n}:v]scale={W}:{H},format=yuv420p,fade=t=in:d=0.2[card]",
         "".join(f"[{k}:v][{k}:a]" for k in range(n)) + f"[card][{n + 1}:a]concat=n={n + 1}:v=1:a=1[v][fx]",
         f"[{n + 2}:a]atrim=0:{total:.3f},aresample=48000,volume={vol},afade=t=out:st={total - 1.0:.3f}:d=1.0[mu]",
         "[fx][mu]amix=inputs=2:normalize=0:duration=first[a]"]
    video = o.out / "sushi-parade-trailer.mp4"
    args += ["-filter_complex", ";".join(f), "-map", "[v]", "-map", "[a]", "-r", str(FPS), "-c:v", "libx264", "-preset", "slow",
             "-crf", "18", "-pix_fmt", "yuv420p", "-c:a", "aac", "-b:a", "192k", "-movflags", "+faststart", "-t", f"{total:.3f}", str(video)]
    run(args)

    # The README's GIF, from the marked part of its scene.
    g_scene, g_a, g_b = GIF["cut"]
    g_path, _ = segment(o.clips, tmp, 99, g_scene, g_a, g_b, marks)
    gif = o.out / "gameplay.gif"
    run(["ffmpeg", "-y", "-v", "error", "-i", str(g_path), "-filter_complex",
         f"fps={GIF['fps']},scale={GIF['width']}:-2:flags=lanczos,split[x][y];[x]palettegen=max_colors=128:stats_mode=diff[p];[y][p]paletteuse=dither=bayer:bayer_scale=4",
         str(gif)])

    if o.marks_sheet:
        tiles = []
        for scene, path, _, taps in segs:
            if not taps:
                continue
            shot = tmp / f"mark-{scene}.png"
            run(["ffmpeg", "-y", "-v", "error", "-ss", f"{taps[0] + 0.1:.3f}", "-i", str(path), "-frames:v", "1", "-vf", "scale=360:-2", str(shot)])
            tiles.append(Image.open(shot).convert("RGB"))
        sheet = Image.new("RGB", (360 * len(tiles), 640), (0, 0, 0))
        for k, im in enumerate(tiles):
            sheet.paste(im, (k * 360, 0))
        sheet.save(tmp / "trailer-marks.png")

    p = probe(video)
    gif_mb = gif.stat().st_size / 1e6
    problems = []
    if not 20.0 <= p["seconds"] <= 30.0:
        problems.append(f"the video is {p['seconds']:.1f} s, not 20 to 30")
    if (p["w"], p["h"]) != (W, H):
        problems.append(f"the video is {p['w']} x {p['h']}")
    if abs(p["frames"] - p["seconds"] * FPS) > FPS:
        problems.append(f"{p['frames']} frames in {p['seconds']:.1f} s is not {FPS} a second")
    if p["peak"] in (None, "-inf") or float(p["peak"]) < -60:
        problems.append("the video has no sound")
    if gif_mb > 5:
        problems.append(f"the GIF is {gif_mb:.1f} MB, over 5")
    print(f"{'FAIL' if problems else 'ok  '} {video.name}: {p['seconds']:.1f} s, {p['w']} x {p['h']}, {p['frames']} frames, "
          f"sound mean {p['mean']} dB peak {p['peak']} dB, {video.stat().st_size / 1e6:.1f} MB; {gif.name}: {gif_mb:.2f} MB")
    for line in problems:
        print("  " + line, file=sys.stderr)
    sys.exit(1 if problems else 0)


if __name__ == "__main__":
    main()
