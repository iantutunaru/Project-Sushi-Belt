"""Where each chat's time goes, read from the Claude Code transcripts of this project.

Per chat (main transcript only): the first request's context, the context at the first Edit/Write, tool time by
kind of command, model time, and the slowest tool calls. Read-only.
"""
import json
import re
import sys
from collections import defaultdict
from datetime import datetime
from pathlib import Path

ROOT = Path.home() / ".claude" / "projects" / "E--Documents-Claude-Games-for-CV-Project-Sushi-Belt"


def ts(s):
    return datetime.fromisoformat(s.replace("Z", "+00:00"))


def kind(name, inp):
    if name in ("Bash", "PowerShell"):
        c = inp.get("command", "")
        c2 = re.sub(r'^\s*cd\s+"[^"]*"\s*&&\s*', "", c)
        c2 = re.sub(r"^\s*cd\s+\S+\s*&&\s*", "", c2)
        pats = [
            ("npm test", r"npm (run )?test|vitest"),
            ("typecheck", r"typecheck|tsc "),
            ("npm run build", r"npm run build|vite build"),
            ("play_check", r"play_check"),
            ("npm run levels/probe", r"npm run (levels|probe)|\.probe\.ts"),
            ("build_sprites", r"build_sprites"),
            ("git commit", r"git commit"),
            ("git other", r"^git |&& git "),
            ("comfy/art pipeline", r"comfy|art/pipeline|t1\d_|t19_"),
            ("node tools/*", r"node tools/|node \S*scratchpad|npx tsx"),
            ("python", r"python"),
            ("usage", r"npm run usage"),
        ]
        for k, p in pats:
            if re.search(p, c2):
                return k
        return name + " other"
    if name == "Agent":
        return "Agent:" + str(inp.get("subagent_type", "?"))
    return name


def read(path):
    rows = []
    with open(path, encoding="utf-8") as f:
        for line in f:
            try:
                rows.append(json.loads(line))
            except Exception:
                pass
    return rows


def analyse(path):
    rows = read(path)
    uses = {}  # id -> (ts, name, input)
    tool_time = defaultdict(float)
    tool_n = defaultdict(int)
    slow = []
    first_ctx = None
    ctx_first_edit = None
    calls_before_edit = 0
    seen_msg = set()
    out_tok = 0
    model_time = 0.0
    last_in = None  # time the model got its input (user prompt or tool result)
    bg = 0
    title = ""
    t0 = t1 = None
    for r in rows:
        if r.get("type") == "summary" or r.get("isSidechain"):
            continue
        if r.get("type") == "custom-title" or r.get("customTitle"):
            title = r.get("customTitle", title)
        if "timestamp" not in r or "message" not in r:
            continue
        t = ts(r["timestamp"])
        t0 = t0 or t
        t1 = t
        m = r["message"]
        content = m.get("content")
        if r["type"] == "assistant":
            mid = m.get("id")
            u = m.get("usage") or {}
            if mid not in seen_msg:
                seen_msg.add(mid)
                ctx = u.get("input_tokens", 0) + u.get("cache_read_input_tokens", 0) + u.get("cache_creation_input_tokens", 0)
                if first_ctx is None and ctx:
                    first_ctx = ctx
                if ctx_first_edit is None:
                    calls_before_edit += 1
                if last_in is not None:
                    pass
            out_tok = max(out_tok, 0)
            if last_in is not None:
                model_time += (t - last_in).total_seconds()
                last_in = t  # further blocks of the same turn count from here
            if isinstance(content, list):
                for b in content:
                    if b.get("type") == "tool_use":
                        uses[b["id"]] = (t, b["name"], b.get("input") or {})
                        if b["name"] in ("Edit", "Write") and ctx_first_edit is None:
                            fp = (b.get("input") or {}).get("file_path", "")
                            if "scratchpad" not in fp and "Temp" not in fp:
                                u2 = m.get("usage") or {}
                                ctx_first_edit = u2.get("input_tokens", 0) + u2.get("cache_read_input_tokens", 0) + u2.get("cache_creation_input_tokens", 0)
                        if (b.get("input") or {}).get("run_in_background"):
                            bg += 1
        elif r["type"] == "user":
            last_in = t
            if isinstance(content, list):
                for b in content:
                    if b.get("type") == "tool_result" and b.get("tool_use_id") in uses:
                        t_use, name, inp = uses.pop(b["tool_use_id"])
                        d = (t - t_use).total_seconds()
                        k = kind(name, inp)
                        tool_time[k] += d
                        tool_n[k] += 1
                        label = inp.get("command") or inp.get("description") or inp.get("file_path") or inp.get("skill") or ""
                        slow.append((d, k, str(label)[:110].replace("\n", " ")))
    return dict(first_ctx=first_ctx, ctx_first_edit=ctx_first_edit, calls_before_edit=calls_before_edit,
                tool_time=tool_time, tool_n=tool_n, slow=sorted(slow, reverse=True)[:8], model_time=model_time,
                t0=t0, t1=t1, bg=bg, n=len(seen_msg))


def main():
    files = sorted(ROOT.glob("*.jsonl"), key=lambda p: p.stat().st_mtime)
    res = []
    for p in files:
        a = analyse(p)
        if a["t0"] is None:
            continue
        a["id"] = p.stem[:8]
        res.append(a)
    res.sort(key=lambda a: a["t0"])
    kinds = ["npm test", "typecheck", "npm run build", "play_check", "npm run levels/probe", "build_sprites",
             "git commit", "git other", "comfy/art pipeline", "node tools/*", "python"]
    print("chat      start        req  ctx0k  ctx@edit k  reqs<edit  tools min | " + " | ".join(k[:10] for k in kinds) + " | agents | Read/Grep/Glob | other")
    for a in res:
        tt = a["tool_time"]
        total = sum(tt.values()) / 60
        agents = sum(v for k, v in tt.items() if k.startswith("Agent")) / 60
        reads = sum(tt.get(k, 0) for k in ("Read", "Grep", "Glob")) / 60
        known = sum(tt.get(k, 0) for k in kinds) / 60 + agents + reads
        cols = " | ".join(f"{tt.get(k, 0) / 60:5.1f}/{a['tool_n'].get(k, 0):<3}" for k in kinds)
        print(f"{a['id']}  {a['t0'].strftime('%m-%d %H:%M')}  {a['n']:4}  {(a['first_ctx'] or 0) / 1000:5.0f}  "
              f"{(a['ctx_first_edit'] or 0) / 1000:9.0f}  {a['calls_before_edit']:8}  {total:8.1f} | {cols} | {agents:5.1f} | {reads:5.1f} | {total - known:5.1f}")
    if "--slow" in sys.argv:
        for a in res[-int(sys.argv[sys.argv.index("--slow") + 1]):]:
            print(f"\n== {a['id']} slowest tool calls")
            for d, k, label in a["slow"]:
                print(f"  {d:7.0f} s  {k:22} {label}")


main()
