"""SB-T04: zip the spikes' production build for one draft (unpublished) itch.io HTML5 upload (SB-T04-Q2).

itch.io needs an index.html at the zip's root; this adds a small chooser there that links to the PixiJS and
Phaser scenes and the probe. The host page is left out (itch.io itself is the host). The user uploads the zip.

Run after `npm run build:spikes`: python tools/itch_zip.py  ->  dist-itch/sb-t04-spikes.zip

SB-T11: `python tools/itch_zip.py game`, after `npm run build`: the game's build as it is (its index.html at the root,
Vite's manifest left out)  ->  dist-itch/sushi-parade.zip, for the draft upload (SB-T11-Q4) and the page (SB-T12).
"""

import sys
import zipfile
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
DIST = ROOT / "dist"
OUT = ROOT / "dist-itch" / "sb-t04-spikes.zip"

CHOOSER = """<!doctype html>
<html lang="en"><head><meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>SB-T04 library check</title>
<style>body{font:17px/1.4 system-ui,sans-serif;margin:0;padding:16px;background:#f3efe6;color:#222}
a{display:block;margin:8px 0;padding:14px;border:1px solid #888;border-radius:8px;background:#fff;color:#222;
text-decoration:none}</style></head><body>
<h1>SB-T04 library check</h1>
<a href="spikes/pixi/index.html">PixiJS test scene</a>
<a href="spikes/phaser/index.html">Phaser test scene</a>
<a href="spikes/probe/index.html">Probe: audio unlock and events (no library)</a>
</body></html>
"""


def game() -> None:
    out = OUT.parent / "sushi-parade.zip"
    if not (DIST / "index.html").exists() or (DIST / "spikes").exists():
        raise SystemExit("dist/ is not the game's build: run npm run build first")
    out.parent.mkdir(parents=True, exist_ok=True)
    with zipfile.ZipFile(out, "w", zipfile.ZIP_DEFLATED, compresslevel=9) as z:
        for f in sorted(DIST.rglob("*")):
            rel = f.relative_to(DIST).as_posix()
            if f.is_dir() or rel.startswith(".vite/"):
                continue
            z.write(f, rel)
    names = zipfile.ZipFile(out).namelist()
    print(f"wrote {out} ({out.stat().st_size} bytes, {len(names)} files)")


def main() -> None:
    if len(sys.argv) > 1 and sys.argv[1] == "game":
        game()
        return
    if not (DIST / ".vite" / "manifest.json").exists():
        raise SystemExit("dist/ is missing: run npm run build:spikes first")
    OUT.parent.mkdir(parents=True, exist_ok=True)
    with zipfile.ZipFile(OUT, "w", zipfile.ZIP_DEFLATED, compresslevel=9) as z:
        z.writestr("index.html", CHOOSER)
        for f in sorted(DIST.rglob("*")):
            rel = f.relative_to(DIST).as_posix()
            if f.is_dir() or rel.startswith(".vite/") or rel.startswith("spikes/host/") or rel == "spikes/index.html":
                continue
            z.write(f, rel)
    names = zipfile.ZipFile(OUT).namelist()
    print(f"wrote {OUT} ({OUT.stat().st_size} bytes, {len(names)} files)")


if __name__ == "__main__":
    main()
