"""Shared by the chat_*.py scripts (SB-T20): where this checkout's Claude Code transcripts are, and their time
stamps. Not run by itself.
"""
import re
import sys
from datetime import datetime
from pathlib import Path

PROJECT = Path(__file__).resolve().parent.parent
# The transcripts of a project are in a folder named after its path. For this checkout, turning every character
# that is not a letter or a digit into "-" gives its name (E--Documents-Claude-Games-for-CV-Project-Sushi-Belt);
# a checkout whose folder is not found gets an error here, not an empty table.
ROOT = Path.home() / ".claude" / "projects" / re.sub(r"[^A-Za-z0-9]", "-", str(PROJECT))
if not ROOT.is_dir():
    sys.exit(f"no transcripts folder for this checkout: {ROOT}")


def ts(s):
    return datetime.fromisoformat(s.replace("Z", "+00:00"))
