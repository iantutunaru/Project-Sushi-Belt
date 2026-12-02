"""Second pass: per chat, the quick tools' own latency (Read, Edit, Grep: these should take well under a second),
the model's seconds per request, minutes and tokens until the first project edit, and what was read before it.
Read-only.
"""
import json
import statistics
import sys
from collections import defaultdict
from datetime import datetime
from pathlib import Path

ROOT = Path.home() / ".claude" / "projects" / "E--Documents-Claude-Games-for-CV-Project-Sushi-Belt"


def ts(s):
    return datetime.fromisoformat(s.replace("Z", "+00:00"))


def size(content):
    if isinstance(content, str):
        return len(content)
    n = 0
    for b in content or []:
        if isinstance(b, dict):
            if b.get("type") == "text":
                n += len(b.get("text", ""))
            elif b.get("type") == "image":
                n += 6000  # rough: an image is ~1.5k tokens
    return n


def analyse(path, detail):
    uses = {}
    quick = defaultdict(list)  # tool -> durations, only when the tool ran alone in its message
    per_msg_tools = defaultdict(int)
    gaps = []  # model seconds per request: last input -> first block of a new message id
    seen = set()
    last_in = None
    t0 = None
    t_edit = None
    ctx_edit = None
    read_before = []  # (chars, label)
    first_ctx = None
    rows = []
    with open(path, encoding="utf-8") as f:
        for line in f:
            try:
                rows.append(json.loads(line))
            except Exception:
                pass
    # count tool_use blocks per assistant message id
    for r in rows:
        if r.get("type") == "assistant" and not r.get("isSidechain"):
            c = r["message"].get("content")
            if isinstance(c, list):
                per_msg_tools[r["message"].get("id")] += sum(1 for b in c if b.get("type") == "tool_use")
    for r in rows:
        if r.get("isSidechain") or "timestamp" not in r or "message" not in r:
            continue
        t = ts(r["timestamp"])
        m = r["message"]
        c = m.get("content")
        if r["type"] == "assistant":
            mid = m.get("id")
            u = m.get("usage") or {}
            ctx = u.get("input_tokens", 0) + u.get("cache_read_input_tokens", 0) + u.get("cache_creation_input_tokens", 0)
            if mid not in seen:
                seen.add(mid)
                first_ctx = first_ctx or ctx
                if last_in is not None:
                    gaps.append((t - last_in).total_seconds())
            if isinstance(c, list):
                for b in c:
                    if b.get("type") == "tool_use":
                        inp = b.get("input") or {}
                        uses[b["id"]] = (t, b["name"], inp, mid)
                        fp = inp.get("file_path", "")
                        if b["name"] in ("Edit", "Write") and t_edit is None and "Temp" not in fp and "scratchpad" not in fp:
                            t_edit, ctx_edit = t, ctx
        elif r["type"] == "user":
            if t0 is None and isinstance(c, (str, list)) and not (isinstance(c, list) and any(b.get("type") == "tool_result" for b in c if isinstance(b, dict))):
                t0 = t
            last_in = t
            if isinstance(c, list):
                for b in c:
                    if isinstance(b, dict) and b.get("type") == "tool_result" and b.get("tool_use_id") in uses:
                        tu, name, inp, mid = uses.pop(b["tool_use_id"])
                        d = (t - tu).total_seconds()
                        if per_msg_tools[mid] == 1:
                            quick[name].append(d)
                        if t_edit is None:
                            label = inp.get("file_path") or inp.get("skill") or inp.get("subagent_type") or (inp.get("command") or inp.get("pattern") or "")[:90]
                            read_before.append((size(b.get("content")), name, str(label).replace("\n", " ")))
    if t0 is None:
        return None

    def med(name):
        v = quick.get(name)
        return f"{statistics.median(v):5.1f}/{len(v):<3}" if v else "    -    "

    line = (f"{path.stem[:8]}  {t0.strftime('%m-%d %H:%M')}  ctx0 {first_ctx / 1000:4.0f}k  "
            f"to 1st edit: {((t_edit - t0).total_seconds() / 60) if t_edit else float('nan'):5.1f} min, {(ctx_edit or 0) / 1000:4.0f}k  "
            f"model s/req med {statistics.median(gaps):5.1f} mean {statistics.mean(gaps):5.1f} n {len(gaps):3}  "
            f"Read {med('Read')} Edit {med('Edit')} Grep {med('Grep')} Write {med('Write')}")
    out = [line]
    if detail:
        tot = sum(s for s, _, _ in read_before)
        out.append(f"    read before the first edit: {tot / 1000:.0f}k chars in {len(read_before)} results; the largest:")
        for s, name, label in sorted(read_before, reverse=True)[:12]:
            out.append(f"      {s / 1000:6.1f}k  {name:6} {label[-100:]}")
    return t0, "\n".join(out)


def main():
    n_detail = int(sys.argv[1]) if len(sys.argv) > 1 else 0
    res = []
    for p in ROOT.glob("*.jsonl"):
        res.append((p.stat().st_mtime, p))
    res.sort()
    outs = []
    for i, (_, p) in enumerate(res):
        a = analyse(p, i >= len(res) - n_detail)
        if a:
            outs.append(a)
    outs.sort()
    for _, s in outs:
        print(s)


main()
