"""The end of each chat: its helper agents (type, when, how long, how many requests and tokens) and what the chat
did from the first checker or round-checker to its last message. Usage: chat_close.py <last N chats>. Read-only.
"""
import json
import re
import sys
from datetime import datetime
from pathlib import Path

ROOT = Path.home() / ".claude" / "projects" / "E--Documents-Claude-Games-for-CV-Project-Sushi-Belt"


def ts(s):
    return datetime.fromisoformat(s.replace("Z", "+00:00"))


def rows(path):
    out = []
    with open(path, encoding="utf-8") as f:
        for line in f:
            try:
                r = json.loads(line)
            except Exception:
                continue
            if "timestamp" in r and "message" in r:
                out.append(r)
    return out


def agent_info(p):
    meta = {}
    mp = p.with_name(p.stem + ".meta.json")
    if mp.exists():
        meta = json.loads(mp.read_text(encoding="utf-8"))
    rs = rows(p)
    if not rs:
        return None
    seen, out_tok, ctx_max, tool_s = set(), 0, 0, 0.0
    uses = {}
    kinds = {}
    for r in rs:
        m = r["message"]
        c = m.get("content")
        t = ts(r["timestamp"])
        if r["type"] == "assistant":
            u = m.get("usage") or {}
            if m.get("id") not in seen:
                seen.add(m.get("id"))
                out_tok += u.get("output_tokens", 0)
                ctx_max = max(ctx_max, u.get("input_tokens", 0) + u.get("cache_read_input_tokens", 0) + u.get("cache_creation_input_tokens", 0))
            if isinstance(c, list):
                for b in c:
                    if b.get("type") == "tool_use":
                        uses[b["id"]] = (t, b["name"], (b.get("input") or {}).get("command", ""))
        elif isinstance(c, list):
            for b in c:
                if isinstance(b, dict) and b.get("type") == "tool_result" and b.get("tool_use_id") in uses:
                    tu, name, cmd = uses.pop(b["tool_use_id"])
                    d = (t - tu).total_seconds()
                    tool_s += d
                    k = name
                    for kk, pat in (("play_check", "play_check"), ("npm test", r"npm (run )?test|vitest"), ("build", "npm run build"), ("typecheck", "typecheck|tsc")):
                        if re.search(pat, cmd):
                            k = kk
                            break
                    kinds[k] = kinds.get(k, 0) + d
    t0, t1 = ts(rs[0]["timestamp"]), ts(rs[-1]["timestamp"])
    top = ", ".join(f"{k} {v / 60:.1f}" for k, v in sorted(kinds.items(), key=lambda kv: -kv[1])[:4] if v >= 20)
    return dict(type=meta.get("agentType", "?"), model=meta.get("model", "?").replace("claude-", ""), t0=t0, t1=t1,
                n=len(seen), out=out_tok, ctx=ctx_max, tool_min=tool_s / 60, top=top, desc=meta.get("description", ""))


def typed(r):
    c = r["message"].get("content")
    if r["type"] != "user" or r.get("isSidechain") or r.get("isMeta"):
        return False
    if isinstance(c, str):
        return not c.startswith("<") and "tool_result" not in c
    return isinstance(c, list) and not any(isinstance(b, dict) and b.get("type") == "tool_result" for b in c) and any(
        isinstance(b, dict) and b.get("type") == "text" and not b.get("text", "").startswith("<") for b in c)


def main():
    n = int(sys.argv[1]) if len(sys.argv) > 1 else 10
    files = sorted(ROOT.glob("*.jsonl"), key=lambda p: p.stat().st_mtime)[-n:]
    for p in files:
        rs = [r for r in rows(p) if not r.get("isSidechain")]
        if not rs:
            continue
        t0, t1 = ts(rs[0]["timestamp"]), ts(rs[-1]["timestamp"])
        prompts = [ts(r["timestamp"]) for r in rs if typed(r)]
        commits = []
        for r in rs:
            c = r["message"].get("content")
            if r["type"] == "assistant" and isinstance(c, list):
                for b in c:
                    if b.get("type") == "tool_use" and "git commit" in str((b.get("input") or {}).get("command", "")):
                        commits.append(ts(r["timestamp"]))
        agents = []
        d = ROOT / p.stem / "subagents"
        if d.exists():
            for a in d.glob("agent-*.jsonl"):
                info = agent_info(a)
                if info:
                    agents.append(info)
        agents.sort(key=lambda a: a["t0"])
        wall = (t1 - t0).total_seconds() / 60
        print(f"\n== {p.stem[:8]}  start {t0.strftime('%m-%d %H:%M')} UTC  wall {wall:.0f} min  typed prompts at min: "
              + ", ".join(f"{(x - t0).total_seconds() / 60:.0f}" for x in prompts)
              + "  commits at min: " + ", ".join(f"{(x - t0).total_seconds() / 60:.0f}" for x in commits))
        for a in agents:
            print(f"   {a['type']:14} {a['model']:10} from min {(a['t0'] - t0).total_seconds() / 60:5.1f}  ran {(a['t1'] - a['t0']).total_seconds() / 60:5.1f} min "
                  f"(tools {a['tool_min']:4.1f}: {a['top']})  {a['n']:3} req  out {a['out'] / 1000:4.1f}k  ctx max {a['ctx'] / 1000:3.0f}k  {a['desc'][:60]}")
        chk = [a for a in agents if a["type"] in ("checker", "round-checker")]
        if chk:
            first = chk[0]["t0"]
            print(f"   from the first checker to the end: {(t1 - first).total_seconds() / 60:.1f} min of {wall:.0f}; "
                  f"helpers ran {sum((a['t1'] - a['t0']).total_seconds() for a in chk) / 60:.1f} min in all")


main()
