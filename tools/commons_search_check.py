"""Checks the time limit of tools/commons_search.py (SB-T20-Q3) against a local server, never against Commons.

  python tools/commons_search_check.py [<another copy of the script>]

Two runs of the search, each with --limit 8 and the server's address in SB_COMMONS_API:
- pass case: the server answers every request. The run must end with code 0 and "stars: 2 candidates".
- fail case: the server answers the first thumbnail, then 429 for every other one. The run must stop by itself
  inside its limit (code 2, a line starting with STOPPED) and keep the one file it had.
Prints one line per case and exits with code 1 when either is not as expected. A copy of the script whose two
"left()" tests are switched off must fail the fail case (it waits out its 20 s and 40 s, and is cut at 38 s).
"""
import io, json, os, subprocess, sys, tempfile, threading, time
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer
from PIL import Image

HERE = os.path.dirname(os.path.abspath(__file__))
SCRIPT = sys.argv[1] if len(sys.argv) > 1 else os.path.join(HERE, "commons_search.py")
LIMIT = 8
refuse_after = None  # thumbnails answered before the server starts to refuse; None: never refuses
thumbs = 0


def jpeg():
    b = io.BytesIO()
    Image.new("RGB", (40, 40), (200, 160, 40)).save(b, "JPEG")
    return b.getvalue()


class Handler(BaseHTTPRequestHandler):
    def log_message(self, *a):
        pass

    def do_GET(self):
        global thumbs
        base = f"http://127.0.0.1:{self.server.server_port}"
        if self.path.startswith("/api"):
            pages = {str(i): {"index": i, "imageinfo": [{
                "descriptionurl": f"{base}/wiki/File:Star{i}.jpg", "thumburl": f"{base}/thumb/{i}.jpg",
                "extmetadata": {"LicenseShortName": {"value": "CC0"}, "Artist": {"value": "test"}}}]} for i in (1, 2)}
            body, code = json.dumps({"query": {"pages": pages}}).encode(), 200
        else:
            thumbs += 1
            refused = refuse_after is not None and thumbs > refuse_after
            body, code = (b"", 429) if refused else (jpeg(), 200)
        self.send_response(code)
        self.send_header("Content-Length", str(len(body)))
        self.end_headers()
        self.wfile.write(body)


def run(port, refuse):
    global refuse_after, thumbs
    refuse_after, thumbs = refuse, 0
    with tempfile.TemporaryDirectory() as tmp:
        q = os.path.join(tmp, "q.json")
        json.dump({"stars": ["star"]}, open(q, "w"))
        env = dict(os.environ, SB_COMMONS_API=f"http://127.0.0.1:{port}/api", PYTHONPATH=HERE)
        t = time.monotonic()
        try:
            r = subprocess.run([sys.executable, SCRIPT, q, os.path.join(tmp, "out"), "--limit", str(LIMIT)],
                               env=env, capture_output=True, text=True, timeout=LIMIT + 30)
            code, out = r.returncode, r.stdout
        except subprocess.TimeoutExpired as e:
            code, out = "none (still running, cut here)", str(e.stdout or "")
        took = time.monotonic() - t
        kept = sorted(f for f in os.listdir(os.path.join(tmp, "out", "stars")) if f.endswith(".jpg"))
    return code, out, took, kept


def main():
    srv = ThreadingHTTPServer(("127.0.0.1", 0), Handler)
    threading.Thread(target=srv.serve_forever, daemon=True).start()
    port = srv.server_port
    ok = True

    code, out, took, kept = run(port, None)
    good = code == 0 and "stars: 2 candidates" in out and "STOPPED" not in out and len(kept) == 2
    ok &= good
    print(f"{'ok  ' if good else 'FAIL'} pass case: code {code}, {took:.1f} s, {len(kept)} files kept")

    code, out, took, kept = run(port, 1)
    good = code == 2 and "\nSTOPPED at the time limit" in out and took <= LIMIT + 3 and kept == ["00.jpg"]
    ok &= good
    print(f"{'ok  ' if good else 'FAIL'} fail case: code {code}, {took:.1f} s of a {LIMIT} s limit, {len(kept)} file kept")
    if not good:
        print(out)
    srv.shutdown()
    sys.exit(0 if ok else 1)


main()
