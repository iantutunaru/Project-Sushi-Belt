"""A ticket's sections by size, and the hand-over held to its limit (SB-T20-Q10, ticket rule 5).

  python tools/handoff_size.py <ticket.md> [...]

Prints the characters of every "## " section of each file and exits with code 1 when a "## Handoff" section is
longer than LIMIT, or when a file has none. A section runs from its heading line to the next "## " heading; a
heading inside a ``` block does not count. Run before a chat's hand-over is committed.
"""
import sys

LIMIT = 6000


def sections(text):
    out, name, start, fenced, pos = [], "(before the first heading)", 0, False, 0
    for line in text.splitlines(keepends=True):
        if line.lstrip().startswith("```"):
            fenced = not fenced
        elif not fenced and line.startswith("## "):
            out.append((name, pos - start))
            name, start = line.strip(), pos
        pos += len(line)
    out.append((name, pos - start))
    return out


def main():
    if len(sys.argv) < 2:
        sys.exit(__doc__)
    bad = False
    for path in sys.argv[1:]:
        text = open(path, encoding="utf-8").read()
        secs = sections(text)
        print(f"{path}: {len(text)} characters")
        for name, n in secs:
            over = name == "## Handoff" and n > LIMIT
            bad |= over
            print(f"  {n:6}  {name}" + (f"   OVER the limit of {LIMIT} by {n - LIMIT}" if over else ""))
        if not any(name == "## Handoff" for name, _ in secs):
            bad = True
            print('  no "## Handoff" section')
    sys.exit(1 if bad else 0)


main()
