"""A ticket's sections by size, and the hand-over held to its limit (SB-T20-Q10, ticket rule 5).

  python tools/handoff_size.py <ticket.md> [...]

Prints the characters of every "## " section of each file and exits with code 1 when a file's hand-over is longer
than LIMIT, when it has more than one hand-over section (rule 5: a hand-over replaces the one before it), or when
it has none. A hand-over section is one whose heading starts with "## Handoff" or "## Hand-over" ("## Handoff,
chat 2" counts); their sizes are added. A section runs from its heading line to the next "## " heading; a heading
inside a ``` block does not count. Run before a chat's hand-over is committed.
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


def is_handoff(name):
    return name.lower().startswith(("## handoff", "## hand-over"))


def main():
    if len(sys.argv) < 2:
        sys.exit(__doc__)
    bad = False
    for path in sys.argv[1:]:
        text = open(path, encoding="utf-8").read()
        secs = sections(text)
        print(f"{path}: {len(text)} characters")
        for name, n in secs:
            print(f"  {n:6}  {name}")
        sizes = [n for name, n in secs if is_handoff(name)]
        if not sizes:
            bad = True
            print("  no hand-over section")
        if len(sizes) > 1:
            bad = True
            print(f"  {len(sizes)} hand-over sections, {sum(sizes)} characters in all: rule 5 keeps one")
        if sum(sizes) > LIMIT:
            bad = True
            print(f"  the hand-over is OVER the limit of {LIMIT} by {sum(sizes) - LIMIT}")
    sys.exit(1 if bad else 0)


main()
