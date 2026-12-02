"""SB-T09: cut a music track into a loop that restarts without a jump. Finds the start t0 and length L whose
following second of music sounds most alike (log spectrum, 32 bands), on whole bars when the tempo is known, aligns the
seam to the sample by cross-correlation, then crossfades the music just after the loop's end into its first 0.5 s, so
the last sample runs straight on into the first. Decodes and encodes with ffmpeg (SB-T09-Q1).

  from t09_loops import make_loop; make_loop(src, out_wav, bpm=None, lmin=40, lmax=72)
"""
import subprocess, wave
import numpy as np
from t09_audio_info import FFMPEG, decode

SR = 44100
HOP = 512
XF = 0.5


def bands(mono):
    n = 2048
    frames = 1 + (len(mono) - n) // HOP
    idx = np.arange(n)[None, :] + HOP * np.arange(frames)[:, None]
    spec = np.abs(np.fft.rfft(mono[idx] * np.hanning(n), axis=1))
    edges = np.geomspace(60, 12000, 33)
    f = np.fft.rfftfreq(n, 1 / SR)
    b = np.stack([spec[:, (f >= lo) & (f < hi)].sum(axis=1) for lo, hi in zip(edges[:-1], edges[1:])], axis=1)
    b = np.log1p(b)
    return b - b.mean(axis=1, keepdims=True)


def find_loop(x, bpm=None, lmin=40.0, lmax=72.0, t0max=20.0, win=1.5):
    mono = x.mean(axis=1)
    B = bands(mono)
    fps = SR / HOP
    w = int(win * fps)
    nfr = len(B)
    V = np.stack([B[i:i + w].ravel() for i in range(nfr - w)])
    V /= np.linalg.norm(V, axis=1, keepdims=True) + 1e-9
    starts = np.arange(int(1.0 * fps), min(int(t0max * fps), nfr - w))
    if bpm:
        bar = 240.0 / bpm
        lens = [k * bar for k in range(int(np.ceil(lmin / bar)), int(lmax / bar) + 1)]
    else:
        lens = list(np.arange(lmin, lmax, 1 / fps))
    best = (-2, 0, 0)
    end_limit = len(x) / SR - XF - 0.1
    for L in lens:
        off = int(round(L * fps))
        ok = starts[(starts + off < len(V)) & ((starts / fps + L) < end_limit)]
        if not len(ok):
            continue
        sims = np.einsum("ij,ij->i", V[ok], V[ok + off])
        i = int(np.argmax(sims))
        if sims[i] > best[0]:
            best = (float(sims[i]), int(ok[i]) * HOP, L)
    score, t0, L = best
    # The seam to the sample: shift the end within 10 ms to best match the start's waveform.
    n = int(round(L * SR))
    seg = 2048
    a = mono[t0:t0 + seg]
    r = int(0.01 * SR)
    shifts = range(-r, r + 1)
    cc = [float(np.dot(a, mono[t0 + n + s:t0 + n + s + seg])) for s in shifts]
    n += list(shifts)[int(np.argmax(cc))]
    return t0, n, score


def make_loop(src, out_wav, bpm=None, lmin=40.0, lmax=72.0, whole=False):
    """Writes the loop as 16-bit stereo WAV; returns (start s, length s, similarity)."""
    x = decode(src, mono=False)
    if whole:
        # A track its author says loops as it is: the whole file, its first XF crossfaded with a tail-to-head blend.
        t0, score = 0, 1.0
        xf = int(XF * SR)
        tail = x[-xf:]
        y = x[:-xf].copy()
        ramp = np.linspace(0, 1, xf)[:, None]
        y[:xf] = y[:xf] * np.sqrt(ramp) + tail * np.sqrt(1 - ramp)
    else:
        t0, n, score = find_loop(x, bpm, lmin, lmax)
        xf = int(XF * SR)
        y = x[t0:t0 + n].copy()
        after = x[t0 + n:t0 + n + xf]
        ramp = np.linspace(0, 1, xf)[:, None]
        y[:xf] = y[:xf] * np.sqrt(ramp) + after * np.sqrt(1 - ramp)
    peak = np.max(np.abs(y))
    y = y / peak * 0.89  # -1 dBFS
    with wave.open(out_wav, "wb") as w:
        w.setnchannels(2)
        w.setsampwidth(2)
        w.setframerate(SR)
        w.writeframes((y * 32767).astype(np.int16).tobytes())
    return t0 / SR, len(y) / SR, score


def seam_jump(y):
    """How far the loop's last sample jumps to its first, in units of the track's 99.9th percentile step between
    neighbouring samples: about 1 or under runs straight on; a cut with no care is usually far above."""
    m = y.mean(axis=1) if y.ndim == 2 else y
    steps = np.abs(np.diff(m))
    return float(abs(m[0] - m[-1]) / (np.percentile(steps, 99.9) + 1e-9))


def encode(wav, out, kbps, mono=False):
    """MP3 (LAME, with its gapless header) or AAC in .m4a, by the out file's extension."""
    codec = ["-c:a", "libmp3lame"] if out.endswith(".mp3") else ["-c:a", "aac", "-movflags", "+faststart"]
    ch = ["-ac", "1"] if mono else []
    subprocess.run([FFMPEG, "-v", "error", "-y", "-i", wav, *ch, *codec, "-b:a", f"{kbps}k", out], check=True)
