"""Write the SB-T04 spike's placeholder looping sound: spikes/assets/loop.wav.

A 2 s, 22050 Hz, mono, 16-bit chord with a 4 Hz pulse, so a muted or paused loop is easy to hear. Every
frequency is a whole number of hertz, so each completes whole cycles in 2 s and the loop has no click.
Placeholder only: the game's real audio is chosen in SB-T09.

Run: python tools/make_test_loop.py
"""

import math
import struct
import wave
from pathlib import Path

RATE = 22050
SECONDS = 2
FREQS = (220, 330, 440, 554)  # rough A major chord, whole hertz
OUT = Path(__file__).resolve().parent.parent / "spikes" / "assets" / "loop.wav"


def main() -> None:
    n = RATE * SECONDS
    frames = bytearray()
    for i in range(n):
        t = i / RATE
        pulse = 0.55 + 0.45 * math.cos(2 * math.pi * 4 * t)  # 4 Hz, whole cycles in 2 s
        s = sum(math.sin(2 * math.pi * f * t) for f in FREQS) / len(FREQS)
        frames += struct.pack("<h", int(max(-1.0, min(1.0, 0.35 * pulse * s)) * 32767))
    OUT.parent.mkdir(parents=True, exist_ok=True)
    with wave.open(str(OUT), "wb") as w:
        w.setnchannels(1)
        w.setsampwidth(2)
        w.setframerate(RATE)
        w.writeframes(bytes(frames))
    print(f"wrote {OUT} ({OUT.stat().st_size} bytes)")


if __name__ == "__main__":
    main()
