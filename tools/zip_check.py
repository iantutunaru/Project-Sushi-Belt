"""SB-T12 (Done when 1): the game's itch.io zip checked the way itch.io serves it.

itch.io unpacks an upload into a subfolder of its CDN (`.../html/<upload id>/index.html`,
docs/research/itchio-html5.md section 3), so a build that asks for a file by an absolute path loads nothing there.
This unpacks `dist-itch/sushi-parade.zip` into such a nested folder, serves the folder above it on this PC and runs
the headless play check (tools/play_check.mjs: every screen, the save across reloads, the event log) on it.

Checked before the play: itch.io's upload rules (index.html at the zip's root, at most 1,000 files, each path at
most 240 characters, 500 MB unpacked, 200 MB a file).

    python tools/zip_check.py            after `npm run build` and `python tools/itch_zip.py game`
    python tools/zip_check.py <zip>      another zip (the fail case: one whose index.html asks by absolute path)

`npm run zip:game` runs the build, the zip, the size report and this check in one command. Exit 0 when the rules
hold and the play check passes; 1 when not; 2 when it could not run (no zip, the time limit of 300 s).
"""

import functools
import http.server
import subprocess
import sys
import tempfile
import threading
import zipfile
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
ZIP = ROOT / "dist-itch" / "sushi-parade.zip"
NESTED = "html/1234567"  # the shape of itch.io's own path
LIMIT_S = 300
TYPES = {
    ".html": "text/html", ".js": "text/javascript", ".css": "text/css", ".json": "application/json",
    ".webp": "image/webp", ".png": "image/png", ".woff2": "font/woff2", ".mp3": "audio/mpeg",
    ".m4a": "audio/mp4", ".ogg": "audio/ogg", ".wav": "audio/wav", ".flac": "audio/flac",
}


class Handler(http.server.SimpleHTTPRequestHandler):
    extensions_map = {**http.server.SimpleHTTPRequestHandler.extensions_map, **TYPES}

    def end_headers(self) -> None:
        self.send_header("Cache-Control", "no-store")
        super().end_headers()

    def log_message(self, *args) -> None:  # quiet
        pass


def rules(z: zipfile.ZipFile) -> list[str]:
    """itch.io's upload rules this zip breaks (docs/research/itchio-html5.md section 4)."""
    infos = [i for i in z.infolist() if not i.is_dir()]
    broken = []
    if "index.html" not in z.namelist():
        broken.append("no index.html at the zip's root")
    if len(infos) > 1000:
        broken.append(f"{len(infos)} files, over 1,000")
    long = [i.filename for i in infos if len(i.filename) > 240]
    if long:
        broken.append(f"{len(long)} paths over 240 characters")
    if sum(i.file_size for i in infos) > 500_000_000:
        broken.append("over 500 MB unpacked")
    if any(i.file_size > 200_000_000 for i in infos):
        broken.append("a file over 200 MB")
    return broken


def main() -> int:
    path = Path(sys.argv[1]) if len(sys.argv) > 1 else ZIP
    if not path.exists():
        print(f"no zip at {path}: run npm run build, then python tools/itch_zip.py game")
        return 2
    with zipfile.ZipFile(path) as z, tempfile.TemporaryDirectory(prefix="sbzip-") as tmp:
        infos = [i for i in z.infolist() if not i.is_dir()]
        unpacked = sum(i.file_size for i in infos)
        print(f"{path.name}: {path.stat().st_size / 1e6:.3f} MB zipped, {unpacked / 1e6:.3f} MB unpacked, "
              f"{len(infos)} files")
        broken = rules(z)
        for b in broken:
            print(f"RULE BROKEN: {b}")
        if broken:
            return 1
        z.extractall(Path(tmp) / NESTED)
        server = http.server.ThreadingHTTPServer(("127.0.0.1", 0), functools.partial(Handler, directory=tmp))
        threading.Thread(target=server.serve_forever, daemon=True).start()
        url = f"http://127.0.0.1:{server.server_address[1]}/{NESTED}/index.html"
        print(f"playing {url} (the play check, up to {LIMIT_S} s)")
        try:
            run = subprocess.run(["node", str(ROOT / "tools" / "play_check.mjs"), url], capture_output=True,
                                 text=True, encoding="utf-8", timeout=LIMIT_S)
        except subprocess.TimeoutExpired:
            print(f"STOPPED at the time limit of {LIMIT_S} s: the play check did not finish")
            return 2
        except FileNotFoundError:
            print("could not run: `node` is not on the PATH")
            return 2
        finally:
            server.shutdown()
        out = run.stdout
        # The play check prints one JSON object; its head says how it went.
        head = [line for line in out.splitlines() if line.startswith(('  "ok"', '  "failedChecks"', '  "errors"'))]
        tail = out[out.find('"errors"'):][:600] if '"errors"' in out else out[-600:]
        print("\n".join(head) if head else out[-1200:])
        if run.returncode != 0:
            print(tail)
            print(run.stderr[-600:])
            print("FAILED from the nested folder")
            return 1
        print("PASSED: the zip plays from a nested folder, every check of the play check true")
        return 0


if __name__ == "__main__":
    sys.exit(main())
