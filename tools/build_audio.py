"""SB-T09: the game's sound files from the masters in art/audio/, like build_sprites.py for the art.

  python tools/build_audio.py            masters -> src/assets/audio/ and its manifest.json, sizes printed
  python tools/build_audio.py --masters  first copies the picks (SB-T09-Q7) from their sources into art/audio/

Effects: each at one loudness (RMS of its loud part -18 dBFS, peak at most -1 dBFS), MP3 mono 96 kbps (LAME through
ffmpeg, SB-T09-Q1). Music: the loop master (FLAC, cut by art/pipeline/t09_loops.py) as AAC .m4a and MP3, 96 kbps
stereo; Phaser takes the first the browser reports (src/audio/sounds.ts). The manifest keeps each master's sha256, so
src/audio/sounds.test.ts fails when a master changed after the last build.
"""
import hashlib, json, os, shutil, subprocess, sys

ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), ".."))
sys.path.insert(0, os.path.join(ROOT, "art", "pipeline"))
from t09_audio_info import FFMPEG  # noqa: E402
from t09_loops import encode  # noqa: E402
from t09_page import norm_effect  # noqa: E402

MASTERS = os.path.join(ROOT, "art", "audio")
OUT = os.path.join(ROOT, "src", "assets", "audio")
A = r"E:\GameDev Assets\Audio"

# The picks (SB-T09-Q7): cue -> (where it came from, master file name, credit, licence, page).
KEN = "https://kenney.nl/assets/"
SFX = {
    "tap": (rf"{A}\Kenney - Interface Sounds\Audio\click_003.ogg", "tap.ogg", "Kenney, Interface Sounds: click_003", "CC0", KEN + "interface-sounds"),
    "served": ("art/work/audio/synth/synth_koto_pluck.wav", "served.wav", "made for this game (art/pipeline/t09_synth.py, koto-like pluck)", "original", ""),
    "tray": (rf"{A}\Kenney - Impact Sounds\Audio\impactWood_light_002.ogg", "tray.ogg", "Kenney, Impact Sounds: impactWood_light_002", "CC0", KEN + "impact-sounds"),
    "order": ("art/work/audio/synth/synth_chime.wav", "order.wav", "made for this game (art/pipeline/t09_synth.py, bell arpeggio)", "original", ""),
    "refused": (rf"{A}\Kenney - Impact Sounds\Audio\impactWood_heavy_000.ogg", "refused.ogg", "Kenney, Impact Sounds: impactWood_heavy_000", "CC0", KEN + "impact-sounds"),
    "tick": ("art/work/audio/synth/synth_woodblock.wav", "tick.wav", "made for this game (art/pipeline/t09_synth.py, wood block)", "original", ""),
    "strike": (rf"{A}\Kenney - Impact Sounds\Audio\impactPlate_heavy_001.ogg", "strike.ogg", "Kenney, Impact Sounds: impactPlate_heavy_001", "CC0", KEN + "impact-sounds"),
    "fail": ("art/work/audio/synth/synth_koto_fail.wav", "fail.wav", "made for this game (art/pipeline/t09_synth.py, falling koto run)", "original", ""),
    "win": ("art/work/audio/synth/synth_koto_win.wav", "win.wav", "made for this game (art/pipeline/t09_synth.py, rising koto run)", "original", ""),
    "button": (rf"{A}\Kenney - UI Audio\Audio\click1.ogg", "button.ogg", "Kenney, UI Audio: click1", "CC0", KEN + "ui-audio"),
    "coin": (rf"{A}\Kenney - Casino Audio\Audio\chip-lay-1.ogg", "coin.ogg", "Kenney, Casino Audio: chip-lay-1", "CC0", KEN + "casino-audio"),
    "crack": (rf"{A}\Kenney - Impact Sounds\Audio\impactGlass_light_000.ogg", "crack.ogg", "Kenney, Impact Sounds: impactGlass_light_000", "CC0", KEN + "impact-sounds"),
    "thaw": (rf"{A}\Kenney - Interface Sounds\Audio\glass_005.ogg", "thaw.ogg", "Kenney, Interface Sounds: glass_005", "CC0", KEN + "interface-sounds"),
}
ACE = "made locally with ACE-Step 1.5 turbo (MIT) in ComfyUI, art/pipeline/t09_music.py"
MUSIC = {
    "level": ("art/work/audio/page/tmp/level_1.wav", "level.flac", f"{ACE}, seed 11; a 60.0 s loop from 6.37 s (t09_loops.py)", "own output, MIT model", "https://huggingface.co/ACE-Step/Ace-Step1.5"),
    "home": ("art/work/audio/page/tmp/home_3.wav", "home.flac", f"{ACE}, seed 29; a 57.1 s loop from 4.13 s (t09_loops.py)", "own output, MIT model", "https://huggingface.co/ACE-Step/Ace-Step1.5"),
}
KBPS = 96


def sha(path):
    return hashlib.sha256(open(path, "rb").read()).hexdigest()


def copy_masters():
    os.makedirs(os.path.join(MASTERS, "sfx"), exist_ok=True)
    os.makedirs(os.path.join(MASTERS, "music"), exist_ok=True)
    for _, (src, name, *_r) in SFX.items():
        shutil.copyfile(os.path.join(ROOT, src) if not os.path.isabs(src) else src, os.path.join(MASTERS, "sfx", name))
    for _, (src, name, *_r) in MUSIC.items():
        subprocess.run([FFMPEG, "-v", "error", "-y", "-i", os.path.join(ROOT, src), "-c:a", "flac", os.path.join(MASTERS, "music", name)], check=True)
    lines = ["# Sound credits (SB-T09-Q7)", "", "Every sound and both music loops of the game, where each came from and its licence.",
             "Kenney's packs are CC0 (each pack's page read on 2026-12-02; attribution not required, given anyway).", "",
             "| In the game | Source | Licence |", "|---|---|---|"]
    for cue, (_, name, credit, lic, url) in list(SFX.items()) + list(MUSIC.items()):
        lines.append(f"| `{name}` | {credit} | {f'[{lic}]({url})' if url else lic} |")
    open(os.path.join(MASTERS, "CREDITS.md"), "w", encoding="utf-8").write("\n".join(lines) + "\n")
    print("masters copied to", MASTERS)


def build():
    tmp = os.path.join(ROOT, "art", "work", "audio", "build")
    os.makedirs(tmp, exist_ok=True)
    os.makedirs(os.path.join(OUT, "sfx"), exist_ok=True)
    os.makedirs(os.path.join(OUT, "music"), exist_ok=True)
    man = {"sfx": {}, "music": {}}
    for cue, (_, name, *_r) in SFX.items():
        m = os.path.join(MASTERS, "sfx", name)
        wav = os.path.join(tmp, cue + ".wav")
        norm_effect(m, wav)
        out = os.path.join(OUT, "sfx", cue + ".mp3")
        encode(wav, out, KBPS, mono=True)
        man["sfx"][cue] = {"master": f"sfx/{name}", "sha256": sha(m), "bytes": os.path.getsize(out)}
    for loop, (_, name, *_r) in MUSIC.items():
        m = os.path.join(MASTERS, "music", name)
        files = {}
        for ext in ("m4a", "mp3"):
            out = os.path.join(OUT, "music", f"music_{loop}.{ext}")
            encode(m, out, KBPS)
            files[ext] = os.path.getsize(out)
        man["music"][loop] = {"master": f"music/{name}", "sha256": sha(m), "bytes": files}
    json.dump(man, open(os.path.join(OUT, "manifest.json"), "w", encoding="utf-8"), indent=1)
    print(f"{'file':28s} {'bytes':>8s}")
    total = 0
    for cue, v in man["sfx"].items():
        total += v["bytes"]
        print(f"sfx/{cue}.mp3{'':{24 - len(cue) - 4}s} {v['bytes']:8d}")
    print(f"{'effects in all':28s} {total:8d}")
    for loop, v in man["music"].items():
        for ext, b in v["bytes"].items():
            print(f"music/music_{loop}.{ext:20s} {b:8d}")


if __name__ == "__main__":
    if "--masters" in sys.argv:
        copy_masters()
    build()
