"""SB-T12: every link and picture in a Markdown file that points into this repo exists.

    python tools/readme_links.py [file ...]        default: README.md page/page-text.md page/settings.md page/README.md

Reads `](target)`, `href="target"` and `src="target"`. A target with a scheme (https:, mailto:) is listed, not
fetched. A relative path must exist, seen from the file's folder; `#name` must be a heading of the file, in
GitHub's form (lower case, spaces to hyphens, punctuation dropped); a path must match in upper and lower case
too, as on GitHub; a link to this repo on github.com
(`.../Project-Sushi-Belt#name`) is checked against the root README's headings. Exit 1 on any miss.
"""
import os
import re
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
REPO = "github.com/iantutunaru/Project-Sushi-Belt"


def exists_exact(path: Path) -> bool:
    """True when the file is there under exactly this spelling. GitHub tells upper from lower case; Windows
    does not, so `Path.exists` alone passes a link that gives a 404 on GitHub."""
    if not path.exists():
        return False
    try:
        rel = path.relative_to(ROOT)
    except ValueError:
        return True
    here = ROOT
    for part in rel.parts:
        if part not in {p.name for p in here.iterdir()}:
            return False
        here = here / part
    return True


def slugs(md: str) -> set[str]:
    out = set()
    for line in md.splitlines():
        m = re.match(r"#{1,6}\s+(.*)", line)
        if m:
            out.add(re.sub(r"[^\w\- ]", "", m.group(1).strip().lower()).replace(" ", "-"))
    return out


def main() -> None:
    files = [Path(a) for a in sys.argv[1:]] or [ROOT / "README.md", ROOT / "page" / "page-text.md", ROOT / "page" / "settings.md", ROOT / "page" / "README.md"]
    root_slugs = slugs((ROOT / "README.md").read_text(encoding="utf-8")) if (ROOT / "README.md").exists() else set()
    missing, outside, inside = [], set(), 0
    for f in files:
        text = f.read_text(encoding="utf-8")
        own = slugs(text)
        targets = re.findall(r"\]\(([^)\s]+)\)", text) + re.findall(r'(?:href|src)="([^"]+)"', text)
        for t in targets:
            if REPO in t:
                frag = t.split("#", 1)[1] if "#" in t else ""
                if frag and frag not in root_slugs:
                    missing.append(f"{f.name}: no heading #{frag} in the root README ({t})")
                outside.add(t)
            elif re.match(r"[a-z]+:", t):
                outside.add(t)
            elif t.startswith("#"):
                inside += 1
                if t[1:] not in own:
                    missing.append(f"{f.name}: no heading {t}")
            else:
                inside += 1
                path = Path(os.path.normpath(f.absolute().parent / t.split("#", 1)[0]))
                if not exists_exact(path):
                    missing.append(f"{f.name}: no file {t}")
    for line in missing:
        print("MISSING " + line)
    print(f"{inside} links into the repo, {len(missing)} missing; {len(outside)} addresses outside, not fetched:")
    for t in sorted(outside):
        print("  " + t)
    sys.exit(1 if missing else 0)


if __name__ == "__main__":
    main()
