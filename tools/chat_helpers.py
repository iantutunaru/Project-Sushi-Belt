"""Each round-checker and checker run of the last chats: tool calls by kind (count, seconds), the slowest commands,
the model's own seconds, and the start of its final report. Usage: helper_detail.py <last N chats>. Read-only.
"""
import json
import sys
from collections import defaultdict
from datetime import datetime
from pathlib import Path

ROOT = Path.home() / ".claude" / "projects" / "E--Documents-Claude-Games-for-CV-Project-Sushi-Belt"


def ts(s):
    return datetime.fromisoformat(s.replace("Z", "+00:00"))


n = int(sys.argv[1]) if len(sys.argv) > 1 else 10
for p in sorted(ROOT.glob("*.jsonl"), key=lambda p: p.stat().st_mtime)[-n:]:
    d = ROOT / p.stem / "subagents"
    if not d.exists():
        continue
    for a in sorted(d.glob("agent-*.jsonl"), key=lambda x: x.stat().st_mtime):
        meta = json.loads(a.with_name(a.stem + ".meta.json").read_text(encoding="utf-8"))
        if meta.get("agentType") not in ("checker", "round-checker"):
            continue
        uses, cnt, sec, slow = {}, defaultdict(int), defaultdict(float), []
        first = last = None
        final = ""
        read_chars = 0
        for line in open(a, encoding="utf-8"):
            try:
                r = json.loads(line)
            except Exception:
                continue
            if "timestamp" not in r or "message" not in r:
                continue
            t = ts(r["timestamp"])
            first = first or t
            last = t
            c = r["message"].get("content")
            if not isinstance(c, list):
                continue
            for b in c:
                if not isinstance(b, dict):
                    continue
                if b.get("type") == "text" and r["type"] == "assistant":
                    final = b.get("text", "")
                if b.get("type") == "tool_use":
                    uses[b["id"]] = (t, b["name"], b.get("input") or {})
                elif b.get("type") == "tool_result" and b.get("tool_use_id") in uses:
                    tu, name, inp = uses.pop(b["tool_use_id"])
                    s = (t - tu).total_seconds()
                    cnt[name] += 1
                    sec[name] += s
                    rc = b.get("content")
                    read_chars += len(rc) if isinstance(rc, str) else sum(len(x.get("text", "")) for x in rc or [] if isinstance(x, dict))
                    if s >= 20:
                        slow.append((s, (inp.get("command") or "")[:150].replace("\n", " ")))
        total = (last - first).total_seconds()
        tools = sum(sec.values())
        print(f"\n== {p.stem[:8]} {meta.get('agentType')}  {total / 60:.1f} min: tools {tools / 60:.1f}, model {(total - tools) / 60:.1f}; "
              f"results read {read_chars / 1000:.0f}k chars; " + ", ".join(f"{k} x{cnt[k]} {sec[k]:.0f}s" for k in sorted(cnt, key=lambda k: -cnt[k])))
        for s, cmd in sorted(slow, reverse=True)[:5]:
            print(f"     {s:5.0f} s  {cmd}")
        print("   REPORT:", final[:700].replace("\n", " | "))
