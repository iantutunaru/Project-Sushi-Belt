"""Checks the time limit of tools/commons_search.py (SB-T20-Q3) against a local server, never against Commons.

  python tools/commons_search_check.py [<another copy of the script>]

Four runs of the search, each with --limit 8 and the server's address in SB_COMMONS_API:
- pass: the server answers every request. Code 0, "stars: 2 candidates", two files, two entries in meta.json.
- refused: the first thumbnail answered, then 429 for every other one. The run must stop by itself inside its limit
  (code 2, a line starting with STOPPED) and keep the one file it had, with its entry in meta.json. Covers the test
  "the next try is further away than the time left".
- retry-after: the same with "Retry-After: 3" on each 429. The run must wait 3 s at least once, then stop as above.
  Covers the header's branch.
- slow: the search request itself is answered after the limit. The run must stop as above with an empty meta.json,
  not end in a traceback. Covers the request's own time limit and its turning into a stop.
Prints one line per case and exits with code 1 when any is not as expected. Shown to fail (SB-T20 chat 2): a copy
with both "left()" tests of the 429 branch and the loop switched off fails "refused" (cut at 38 s); the script
before the request's time limit turned into a stop fails "slow" (a traceback, code 1). Not isolated by any case:
the test at the top of the loop alone, which the 429 branch's test doubles.
"""
import io, json, os, subprocess, sys, tempfile, threading, time
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer
from PIL import Image

HERE = os.path.dirname(os.path.abspath(__file__))
SCRIPT = sys.argv[1] if len(sys.argv) > 1 else os.path.join(HERE, "commons_search.py")
LIMIT = 8
# How the server behaves in the running case: thumbnails answered before it refuses (None: never refuses), the
# Retry-After it sends with a 429 (None: no header), seconds it sleeps before answering the search.
mode = {"refuse_after": None, "retry_after": None, "api_delay": 0}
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
        headers = {}
        if self.path.startswith("/api"):
            time.sleep(mode["api_delay"])
            pages = {str(i): {"index": i, "imageinfo": [{
                "descriptionurl": f"{base}/wiki/File:Star{i}.jpg", "thumburl": f"{base}/thumb/{i}.jpg",
                "extmetadata": {"LicenseShortName": {"value": "CC0"}, "Artist": {"value": "test"}}}]} for i in (1, 2)}
            body, code = json.dumps({"query": {"pages": pages}}).encode(), 200
        else:
            thumbs += 1
            refused = mode["refuse_after"] is not None and thumbs > mode["refuse_after"]
            body, code = (b"", 429) if refused else (jpeg(), 200)
            if refused and mode["retry_after"] is not None:
                headers["Retry-After"] = str(mode["retry_after"])
        try:
            self.send_response(code)
            for k, v in headers.items():
                self.send_header(k, v)
            self.send_header("Content-Length", str(len(body)))
            self.end_headers()
            self.wfile.write(body)
        except OSError:
            pass  # the script gave up on this request


def run(port, **how):
    global thumbs
    mode.update({"refuse_after": None, "retry_after": None, "api_delay": 0})
    mode.update(how)
    thumbs = 0
    with tempfile.TemporaryDirectory() as tmp:
        q = os.path.join(tmp, "q.json")
        json.dump({"stars": ["star"]}, open(q, "w"))
        env = dict(os.environ, SB_COMMONS_API=f"http://127.0.0.1:{port}/api", PYTHONPATH=HERE)
        t = time.monotonic()
        try:
            r = subprocess.run([sys.executable, SCRIPT, q, os.path.join(tmp, "out"), "--limit", str(LIMIT)],
                               env=env, capture_output=True, text=True, timeout=LIMIT + 30)
            code, out = r.returncode, r.stdout + r.stderr
        except subprocess.TimeoutExpired as e:
            code, out = "none (still running, cut here)", str(e.stdout or "")
        took = time.monotonic() - t
        d = os.path.join(tmp, "out", "stars")
        kept = sorted(f for f in os.listdir(d) if f.endswith(".jpg")) if os.path.isdir(d) else []
        meta = os.path.join(d, "meta.json")
        entries = len(json.load(open(meta, encoding="utf-8"))) if os.path.exists(meta) else None
    return code, out, took, kept, entries


def main():
    srv = ThreadingHTTPServer(("127.0.0.1", 0), Handler)
    threading.Thread(target=srv.serve_forever, daemon=True).start()
    port = srv.server_port
    ok = True

    def report(name, good, code, out, took, kept, entries):
        nonlocal ok
        ok &= good
        print(f"{'ok  ' if good else 'FAIL'} {name}: code {code}, {took:.1f} s of a {LIMIT} s limit, "
              f"{len(kept)} files kept, meta.json entries {entries}", flush=True)
        if not good:
            print(out)

    def stopped(code, out, took):
        return code == 2 and "\nSTOPPED at the time limit" in "\n" + out and took <= LIMIT + 3

    code, out, took, kept, entries = run(port)
    report("pass", code == 0 and "stars: 2 candidates" in out and "STOPPED" not in out and len(kept) == 2
           and entries == 2, code, out, took, kept, entries)

    code, out, took, kept, entries = run(port, refuse_after=1)
    report("refused", stopped(code, out, took) and kept == ["00.jpg"] and entries == 1, code, out, took, kept, entries)

    code, out, took, kept, entries = run(port, refuse_after=1, retry_after=3)
    report("retry-after", stopped(code, out, took) and "in 3 s" in out and took >= 3 and kept == ["00.jpg"]
           and entries == 1, code, out, took, kept, entries)

    code, out, took, kept, entries = run(port, api_delay=LIMIT + 4)
    report("slow", stopped(code, out, took) and "Traceback" not in out and entries == 0, code, out, took, kept, entries)

    srv.shutdown()
    sys.exit(0 if ok else 1)


main()
