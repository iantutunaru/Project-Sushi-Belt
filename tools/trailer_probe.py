"""SB-T12 (Q18, the trailer research): what a video is made of, measured: its length, its hard cuts, its sound,
and a sheet of two frames a second to read the rest from (words on screen, a hand, what the first seconds show).

    python tools/trailer_probe.py <file-or-stream-url> <out-folder> <name> [--scene 0.08]
      e.g. python tools/trailer_probe.py page/sushi-parade-trailer.mp4 art/work/page/probe ours

Reads the video once with ffmpeg: a file, or a stream address such as an App Store preview's .m3u8 (of a stream's
sizes it takes the first at least 500 px wide, and the stream's sound track beside it); nothing of the video is
kept but the small frames of the sheet. A hard cut is a single frame whose picture differs from the one before
(ffmpeg's scene score, 0 to 1, read for every frame) by --scene or more and by three times as much as all but one
of the three frames either side: a cut between two boards of the same game scores only 0.09 to 0.18, and a panel
that slides in over several frames scores 0.3 without being a cut. A dissolve or a fade is not found this way, and
a game's own instant screen change (a result panel popping up) is counted: both are read off the sheet.
Writes <out>/<name>.png (the sheet: ten frames a row, five seconds a row, each frame's second in its corner) and
<out>/<name>.json, and prints one line: length, size, cuts, the average shot, sound.
Needs ffmpeg and ffprobe on the PATH and Pillow. Time limits: 30 s for a stream's list, 240 s an ffmpeg call, said
when one stops there. Exit 1 when the video cannot be read.
"""
from __future__ import annotations

import argparse
import json
import re
import shutil
import subprocess
import sys
import urllib.request
from pathlib import Path
from urllib.parse import urljoin

from PIL import Image, ImageDraw

LIMIT = 240
NET_LIMIT = 30
SHEET_FPS = 2
TILE_W = 162
PER_ROW = 10
NEAR = 3
RATIO = 3.0


def run(args: list[str]) -> subprocess.CompletedProcess:
    try:
        return subprocess.run(args, capture_output=True, text=True, encoding="utf-8", errors="replace", timeout=LIMIT)
    except subprocess.TimeoutExpired:
        sys.exit(f"{args[0]} stopped at its {LIMIT} s limit")


def resolve(src: str) -> tuple[str, str | None]:
    """A stream's list of sizes names one address a size and one for the sound: pick a size, return both."""
    if not (src.startswith("http") and src.split("?")[0].endswith(".m3u8")):
        return src, None
    try:
        with urllib.request.urlopen(src, timeout=NET_LIMIT) as r:
            text = r.read().decode("utf-8", "replace")
    except OSError as e:
        sys.exit(f"cannot read {src} (limit {NET_LIMIT} s): {e}")
    lines = text.splitlines()
    sizes = []
    for k, line in enumerate(lines):
        m = re.search(r"RESOLUTION=(\d+)x(\d+)", line)
        if line.startswith("#EXT-X-STREAM-INF") and m and k + 1 < len(lines):
            sizes.append((int(m.group(1)), lines[k + 1].strip()))
    if not sizes:
        return src, None
    video = next((u for w, u in sizes if w >= 500), sizes[-1][1])
    audio = None
    for line in lines:
        m = re.search(r'URI="([^"]+)"', line)
        if line.startswith("#EXT-X-MEDIA:TYPE=AUDIO") and m:
            audio = m.group(1)
    return whole_file(urljoin(src, video)), whole_file(urljoin(src, audio)) if audio else None


def whole_file(playlist: str) -> str:
    """A size's list cuts one MP4 file into byte ranges, which ffmpeg's stream reader loses after the first part
    (the read stopped at 4 s of 30): return the file itself where the list names one, else the list."""
    try:
        with urllib.request.urlopen(playlist, timeout=NET_LIMIT) as r:
            text = r.read().decode("utf-8", "replace")
    except OSError as e:
        sys.exit(f"cannot read {playlist} (limit {NET_LIMIT} s): {e}")
    m = re.search(r'#EXT-X-MAP:URI="([^"]+)"', text)
    return urljoin(playlist, m.group(1)) if m and "#EXT-X-BYTERANGE" in text else playlist


def main() -> None:
    ap = argparse.ArgumentParser()
    ap.add_argument("src")
    ap.add_argument("out", type=Path)
    ap.add_argument("name")
    ap.add_argument("--scene", type=float, default=0.08)
    o = ap.parse_args()
    o.out.mkdir(parents=True, exist_ok=True)
    frames = o.out / f"{o.name}-frames"
    if frames.exists():
        shutil.rmtree(frames)
    frames.mkdir()
    src, audio_src = resolve(o.src)

    pr = run(["ffprobe", "-v", "error", "-show_entries", "stream=codec_type,width,height:format=duration,start_time", "-of", "json", src])
    if pr.returncode != 0:
        shutil.rmtree(frames)
        sys.exit(f"cannot read {o.src}:\n{pr.stderr[-600:]}")
    info = json.loads(pr.stdout)
    video = next((s for s in info["streams"] if s.get("codec_type") == "video"), None)
    if video is None:
        sys.exit(f"no picture in {o.src}")
    has_audio = audio_src is not None or any(s.get("codec_type") == "audio" for s in info["streams"])
    # A stream's file starts its clock late (an App Store preview at 10 s) and gives its end as its length.
    start = float(info["format"].get("start_time") or 0)
    seconds = float(info["format"]["duration"]) - (start if start > 1 else 0)

    # One read: every frame's scene score (printed by the metadata filter), the sheet's frames, the loudness.
    fc = (f"[0:v:0]split=2[a][b];[a]select='gte(scene,0)',metadata=print:file=-[s];"
          f"[b]fps={SHEET_FPS},scale={TILE_W}:-2[f]")
    args = ["ffmpeg", "-y", "-v", "info", "-i", src]
    if audio_src:
        args += ["-i", audio_src]
    args += ["-filter_complex", fc, "-map", "[s]", "-f", "null", "-", "-map", "[f]", str(frames / "%04d.png")]
    if has_audio:
        args += ["-map", "1:a:0" if audio_src else "0:a:0", "-af", "volumedetect", "-f", "null", "-"]
    r = run(args)
    if r.returncode != 0:
        sys.exit(f"ffmpeg failed on {o.src}:\n{r.stderr[-800:]}")
    scores = [(float(t), float(v)) for t, v in
              re.findall(r"pts_time:([\d.]+)\s+lavfi\.scene_score=([\d.]+)", r.stdout)]
    if not scores:
        sys.exit(f"no scene scores read from {o.src}")
    if scores[-1][0] < seconds - 1.5:
        sys.exit(f"{o.src}: the read stopped at {scores[-1][0]:.1f} s of {seconds:.1f} s")
    # A hard cut is a frame that stands alone: its score is --scene or more and at least RATIO times the second
    # highest score of the NEAR frames on either side (one neighbour may be high: a tap's flash beside the cut, or
    # a cut spread over two frames). A change that takes several frames (a panel sliding in, a dissolve) has two
    # high neighbours and is not counted. Two finds closer than 0.15 s are one cut.
    cuts: list[float] = []
    for k, (t, v) in enumerate(scores):
        around = sorted(w for _, w in scores[max(0, k - NEAR):k] + scores[k + 1:k + 1 + NEAR])
        second = around[-2] if len(around) > 1 else 0.0
        if t >= 0.2 and v >= o.scene and v >= RATIO * second and (not cuts or t - cuts[-1] >= 0.15):
            cuts.append(round(t, 2))
    peak = re.search(r"max_volume: (-?[\d.]+|-inf) dB", r.stderr)
    mean = re.search(r"mean_volume: (-?[\d.]+|-inf) dB", r.stderr)

    tiles = sorted(frames.glob("*.png"))
    if not tiles:
        sys.exit(f"no frames read from {o.src}")
    with Image.open(tiles[0]) as first:
        tw, th = first.size
    rows = -(-len(tiles) // PER_ROW)
    sheet = Image.new("RGB", (PER_ROW * tw, rows * th), (20, 20, 24))
    d = ImageDraw.Draw(sheet)
    for k, p in enumerate(tiles):
        x, y = (k % PER_ROW) * tw, (k // PER_ROW) * th
        with Image.open(p) as im:
            sheet.paste(im.convert("RGB"), (x, y))
        label = f"{k / SHEET_FPS:g}"
        d.rectangle((x, y, x + 8 + 7 * len(label), y + 14), fill=(0, 0, 0))
        d.text((x + 3, y + 1), label, fill=(255, 255, 0))
    sheet.save(o.out / f"{o.name}.png")
    shutil.rmtree(frames)

    shots = len(cuts) + 1
    out = {"src": o.src, "seconds": round(seconds, 2), "width": video.get("width"), "height": video.get("height"),
           "scene": o.scene, "cuts": cuts, "shots": shots, "seconds_a_shot": round(seconds / shots, 2),
           "sound": has_audio, "mean_db": mean.group(1) if mean else None, "peak_db": peak.group(1) if peak else None}
    (o.out / f"{o.name}.json").write_text(json.dumps(out, indent=1), encoding="utf-8")
    sound = f"mean {out['mean_db']} dB peak {out['peak_db']} dB" if has_audio else "none"
    print(f"{o.name}: {seconds:.1f} s, {out['width']} x {out['height']}, {len(cuts)} hard cuts at {cuts}, "
          f"{out['seconds_a_shot']} s a shot, sound {sound}")


if __name__ == "__main__":
    main()
