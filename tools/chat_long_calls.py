"""Print every tool call of a chat that took longer than N seconds: the command, and the head and tail of its result.
Usage: chat_long_calls.py <seconds> <chat id prefix> [...]. Read-only.
"""
import json
import sys
from datetime import datetime
from pathlib import Path

ROOT = Path.home() / ".claude" / "projects" / "E--Documents-Claude-Games-for-CV-Project-Sushi-Belt"


def ts(s):
    return datetime.fromisoformat(s.replace("Z", "+00:00"))


def text(c):
    if isinstance(c, str):
        return c
    return "\n".join(b.get("text", "") for b in c or [] if isinstance(b, dict) and b.get("type") == "text")


limit = float(sys.argv[1])
for pref in sys.argv[2:]:
    for p in ROOT.glob(pref + "*.jsonl"):
        uses = {}
        print("=====", p.stem[:8])
        for line in open(p, encoding="utf-8"):
            try:
                r = json.loads(line)
            except Exception:
                continue
            if r.get("isSidechain") or "message" not in r or "timestamp" not in r:
                continue
            c = r["message"].get("content")
            if not isinstance(c, list):
                continue
            t = ts(r["timestamp"])
            for b in c:
                if not isinstance(b, dict):
                    continue
                if b.get("type") == "tool_use":
                    uses[b["id"]] = (t, b["name"], b.get("input") or {})
                elif b.get("type") == "tool_result" and b.get("tool_use_id") in uses:
                    tu, name, inp = uses.pop(b["tool_use_id"])
                    d = (t - tu).total_seconds()
                    if d >= limit:
                        cmd = inp.get("command") or json.dumps(inp)[:300]
                        res = text(b.get("content"))
                        print(f"\n--- {d:.0f} s  {name}  at {tu.strftime('%H:%M:%S')} UTC  bg={inp.get('run_in_background')} timeout={inp.get('timeout')}")
                        print("CMD:", cmd[:700].replace("\n", "\n     "))
                        print("RES:", res[:300].replace("\n", " | "), " ... ", res[-300:].replace("\n", " | "))
