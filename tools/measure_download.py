"""Measure the download size of a web game from a list of its file URLs.

Usage: python tools/measure_download.py <url-list.txt>

The URL list is what the browser fetched up to first play (one URL per line; read from
performance.getEntriesByType('resource') in the game's own frame). For each URL two requests are made
with curl: one offering "br, gzip" (the bytes on the wire, as a browser would get them) and one with
no Accept-Encoding (the uncompressed bytes). Prints a table and the totals in MB (10^6 bytes).
Lines starting with # are skipped; a line "portal: <url>" is measured but counted apart, for files
the portal adds (its SDK), not the game.
"""
import subprocess
import sys


def size(url, encoding):
    cmd = ["curl", "-s", "-L", "-o", "/dev/null" if sys.platform != "win32" else "NUL",
           "-A", "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/140 Safari/537.36",
           "-w", "%{http_code} %{size_download}"]
    if encoding:
        cmd += ["-H", f"Accept-Encoding: {encoding}"]
    out = subprocess.run(cmd + [url], capture_output=True, text=True).stdout.split()
    return int(out[0]), int(out[1])


def main(path):
    game = [0, 0]
    portal = [0, 0]
    print(f"{'wire':>10} {'raw':>10}  file")
    for line in open(path, encoding="utf-8"):
        line = line.strip()
        if not line or line.startswith("#"):
            continue
        bucket = game
        if line.startswith("portal:"):
            bucket, line = portal, line.split(":", 1)[1].strip()
        code_w, wire = size(line, "br, gzip")
        code_r, raw = size(line, None)
        bucket[0] += wire
        bucket[1] += raw
        flag = "" if code_w == code_r == 200 else f"  HTTP {code_w}/{code_r}"
        print(f"{wire:>10} {raw:>10}  {line.rsplit('/', 1)[-1][:60]}{' (portal)' if bucket is portal else ''}{flag}")
    print(f"GAME   wire {game[0] / 1e6:.2f} MB, uncompressed {game[1] / 1e6:.2f} MB")
    print(f"PORTAL wire {portal[0] / 1e6:.2f} MB, uncompressed {portal[1] / 1e6:.2f} MB")


if __name__ == "__main__":
    main(sys.argv[1])
