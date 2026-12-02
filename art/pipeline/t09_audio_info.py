"""SB-T09: facts about candidate sound files, to pick what goes on the listening page: length, peak and loudness (RMS
dBFS), and the pitch's direction (the strongest frequency in the first and the last third), which tells a rising
jingle from a falling one without listening. Decodes with ffmpeg (SB-T09-Q1).

  python art/pipeline/t09_audio_info.py <file or folder> ...
"""
import glob, os, subprocess, sys
import numpy as np

FFMPEG = glob.glob(os.path.expandvars(r"%LOCALAPPDATA%\Microsoft\WinGet\Packages\Gyan.FFmpeg.Essentials*\*\bin\ffmpeg.exe"))[0]
SR = 44100


def decode(path, sr=SR, mono=True):
    """The file as float32 samples (mono, or (n, 2) stereo) at `sr`."""
    ch = 1 if mono else 2
    raw = subprocess.run([FFMPEG, "-v", "error", "-i", path, "-f", "f32le", "-ac", str(ch), "-ar", str(sr), "-"], capture_output=True, check=True).stdout
    a = np.frombuffer(raw, dtype=np.float32)
    return a if mono else a.reshape(-1, 2)


def peak_hz(x, sr=SR):
    if len(x) < 2048:
        return 0.0
    w = np.hanning(len(x))
    spec = np.abs(np.fft.rfft(x * w))
    f = np.fft.rfftfreq(len(x), 1 / sr)
    band = (f > 150) & (f < 4000)
    return float(f[band][np.argmax(spec[band])])


def info(path):
    x = decode(path)
    n = len(x)
    rms = float(np.sqrt(np.mean(x ** 2))) if n else 0.0
    third = n // 3
    return {
        "s": round(n / SR, 3),
        "peak": round(float(np.max(np.abs(x))) if n else 0.0, 3),
        "rms_db": round(20 * np.log10(rms + 1e-9), 1),
        "hz_first": round(peak_hz(x[:third])),
        "hz_last": round(peak_hz(x[-third:])),
    }


if __name__ == "__main__":
    files = []
    for a in sys.argv[1:]:
        files += sorted(glob.glob(os.path.join(a, "**", "*.*"), recursive=True)) if os.path.isdir(a) else [a]
    for f in files:
        if f.lower().endswith((".ogg", ".wav", ".mp3", ".flac", ".m4a")):
            i = info(f)
            print(f"{os.path.relpath(f):70s} {i['s']:7.3f}s peak {i['peak']:.2f} rms {i['rms_db']:6.1f} dB  {i['hz_first']:5d} -> {i['hz_last']:5d} Hz")
