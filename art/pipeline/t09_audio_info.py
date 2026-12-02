"""SB-T09: facts about candidate sound files, to pick what goes on the listening page: length, peak and loudness (RMS
dBFS), and the pitch's direction (the strongest frequency in the first and the last third), which tells a rising
jingle from a falling one without listening. Decodes with ffmpeg (SB-T09-Q1).

  python art/pipeline/t09_audio_info.py <file or folder> ...
"""
import glob, os, shutil, subprocess, sys, wave
import numpy as np


def find_ffmpeg():
    """ffmpeg on the PATH, else winget's Gyan.FFmpeg.Essentials (SB-T09-Q1), which Git Bash's PATH lacks."""
    found = shutil.which("ffmpeg") or next(iter(glob.glob(os.path.expandvars(
        r"%LOCALAPPDATA%\Microsoft\WinGet\Packages\Gyan.FFmpeg.Essentials*\*\bin\ffmpeg.exe"))), None)
    if not found:
        sys.exit("ffmpeg not found: not on the PATH and no winget Gyan.FFmpeg.Essentials "
                 "(winget install Gyan.FFmpeg.Essentials, SB-T09-Q1)")
    return found


FFMPEG = find_ffmpeg()
SR = 44100


def decode(path, sr=SR, mono=True):
    """The file as float32 samples (mono, or (n, 2) stereo) at `sr`."""
    ch = 1 if mono else 2
    raw = subprocess.run([FFMPEG, "-v", "error", "-i", path, "-f", "f32le", "-ac", str(ch), "-ar", str(sr), "-"], capture_output=True, check=True).stdout
    a = np.frombuffer(raw, dtype=np.float32)
    return a if mono else a.reshape(-1, 2)


def norm_effect(src, wav_out, target_db=-18.0):
    """One effect at a shared loudness (RMS of its loud part), peak no higher than -1 dBFS, mono WAV (the listening
    page and tools/build_audio.py)."""
    x = decode(src)
    loud = x[np.abs(x) > 0.05 * np.max(np.abs(x))]
    rms = np.sqrt(np.mean(loud ** 2)) if len(loud) else 1.0
    g = min(10 ** (target_db / 20) / rms, 0.89 / np.max(np.abs(x)))
    y = x * g
    with wave.open(wav_out, "wb") as w:
        w.setnchannels(1)
        w.setsampwidth(2)
        w.setframerate(SR)
        w.writeframes((y * 32767).astype(np.int16).tobytes())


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
