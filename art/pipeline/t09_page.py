"""SB-T09 Done when 2: the listening page. Every candidate effect encoded as the game would ship it (MP3, mono) and
every music candidate cut into a loop (t09_loops.py) in MP3 and AAC (.m4a), both at the music bitrate, so the page
plays what the game would play; the loops play on Web Audio with loop on, as Phaser does, so the seam is heard.

  python art/pipeline/t09_page.py      then open http://localhost:5173/art/work/audio/page/  (the dev server)

Sources: E:\\GameDev Assets\\Audio (Kenney packs, OpenGameArt music, each licence read on its page on 2026-12-02),
art/work/audio/ace (ACE-Step 1.5 takes, t09_music.py), art/work/audio/synth (t09_synth.py).
"""
import html, json, os, sys
import numpy as np

sys.path.insert(0, os.path.dirname(__file__))
from t09_audio_info import decode, info  # noqa: E402
from t09_loops import encode, make_loop, seam_jump  # noqa: E402
import wave  # noqa: E402

A = r"E:\GameDev Assets\Audio"
K = {
    "if": os.path.join(A, "Kenney - Interface Sounds", "Audio"),
    "ui": os.path.join(A, "Kenney - UI Audio", "Audio"),
    "im": os.path.join(A, "Kenney - Impact Sounds", "Audio"),
    "ca": os.path.join(A, "Kenney - Casino Audio", "Audio"),
    "rp": os.path.join(A, "Kenney - RPG Audio", "Audio"),
    "jp": os.path.join(A, "Kenney - Music Jingles", "Audio", "Pizzicato jingles"),
    "js": os.path.join(A, "Kenney - Music Jingles", "Audio", "Steel jingles"),
}
OGA = os.path.join(A, "OpenGameArt - CC0 Music")
SYN = "art/work/audio/synth"
ACE = "art/work/audio/ace"
OUT = "art/work/audio/page"

KEN_LIC = {
    "if": ("Kenney, Interface Sounds", "https://kenney.nl/assets/interface-sounds"),
    "ui": ("Kenney, UI Audio", "https://kenney.nl/assets/ui-audio"),
    "im": ("Kenney, Impact Sounds", "https://kenney.nl/assets/impact-sounds"),
    "ca": ("Kenney, Casino Audio", "https://kenney.nl/assets/casino-audio"),
    "rp": ("Kenney, RPG Audio", "https://kenney.nl/assets/rpg-audio"),
    "jp": ("Kenney, Music Jingles", "https://kenney.nl/assets/music-jingles"),
    "js": ("Kenney, Music Jingles", "https://kenney.nl/assets/music-jingles"),
}


def k(pack, name):
    src, url = KEN_LIC[pack]
    return {"path": os.path.join(K[pack], name), "credit": f"{src}: {name}", "licence": "CC0", "url": url}


def syn(name, what):
    return {"path": os.path.join(SYN, name), "credit": f"made for this game in Python ({what})", "licence": "original", "url": ""}


# Each cue (rules section 9, SB-T09-Q5) and its candidates; "steps" plays a run of five rising pentatonic steps
# (SB-T09-Q4). The first candidate is the recommendation on paper (by what it is and its measures, before listening).
CUES = [
    ("tap", "Tap a plate (light, very frequent)", False, [k("if", "click_003.ogg"), k("ui", "click3.ogg"), syn("synth_pop.wav", "a soft pop")]),
    ("served", "Dish served at a seat (rises on a run, SB-T09-Q4)", True, [syn("synth_koto_pluck.wav", "a koto-like plucked string"), k("if", "pluck_001.ogg"), k("im", "impactPlate_light_000.ogg")]),
    ("tray", "Plate parked in the tray (a thunk)", False, [k("im", "impactWood_light_002.ogg"), k("im", "impactPlank_medium_000.ogg"), k("im", "impactSoft_medium_001.ogg")]),
    ("order", "Order complete (strong; also an item placed on Home)", False, [syn("synth_chime.wav", "a bell arpeggio"), k("if", "confirmation_002.ogg"), k("jp", "jingles_PIZZI10.ogg")]),
    ("refused", "Refused tap (a bonk)", False, [k("im", "impactWood_heavy_000.ogg"), k("if", "error_004.ogg"), k("if", "bong_001.ogg")]),
    ("tick", "Countdown tick, each second", False, [syn("synth_woodblock.wav", "a wood block"), syn("synth_woodblock_low.wav", "a lower wood block"), k("if", "tick_002.ogg")]),
    ("strike", "Strike (plates tumble off the belt)", False, [k("im", "impactPlate_heavy_001.ogg"), k("im", "impactPlate_medium_003.ogg"), k("im", "impactGlass_heavy_002.ogg")]),
    ("fail", "Fail sting", False, [k("jp", "jingles_PIZZI01.ogg"), k("js", "jingles_STEEL01.ogg"), syn("synth_koto_fail.wav", "a falling koto run")]),
    ("win", "Win jingle", False, [k("jp", "jingles_PIZZI02.ogg"), k("js", "jingles_STEEL02.ogg"), syn("synth_koto_win.wav", "a rising koto run")]),
    ("button", "A button", False, [k("ui", "click1.ogg"), k("if", "click_001.ogg"), k("if", "select_002.ogg")]),
    ("coin", "A win coin lands on the counter (5 in a row)", False, [k("ca", "chip-lay-1.ogg"), k("ca", "chips-collide-1.ogg"), k("rp", "handleCoins.ogg")]),
    ("crack", "Frost cracks", False, [k("im", "impactGlass_light_000.ogg"), k("im", "impactGlass_medium_001.ogg"), k("if", "glass_002.ogg")]),
    ("thaw", "Frost gone (can be tapped)", False, [k("if", "glass_005.ogg"), k("if", "glass_001.ogg"), k("im", "impactBell_heavy_000.ogg")]),
]


def oga(file, title, author, slug, **kw):
    return {"path": os.path.join(OGA, file), "credit": f"{title} by {author} (OpenGameArt)", "licence": "CC0",
            "url": f"https://opengameart.org/content/{slug}", **kw}


def ace(name, bpm):
    meta = json.load(open(os.path.join(ACE, name + ".json"), encoding="utf-8"))
    return {"path": os.path.join(ACE, name + ".flac"), "credit": f"made locally with ACE-Step 1.5 (seed {meta['seed']})",
            "licence": "MIT model, own output", "url": "https://huggingface.co/ACE-Step/Ace-Step1.5", "bpm": bpm}


MUSIC = [
    ("level", "Level loop", [ace("ace_level_1", 112), ace("ace_level_2", 112), ace("ace_level_3", 112),
                             oga("MintoDog - Cozy Puzzle In-Game 1.mp3", "Cozy Puzzle In-Game 1", "MintoDog", "cozy-puzzle-in-game-1", bpm=118),
                             oga("Tozan - Tyhosiasian.ogg", "Tyhosiasian", "Tozan", "tyhosiasian")]),
    ("home", "Home loop", [ace("ace_home_1", 84), ace("ace_home_2", 84), ace("ace_home_3", 84),
                           oga("Kistol - Hot Springs Town.mp3", "Hot Springs Town", "Kistol", "hot-springs-town"),
                           oga("MintoDog - Cozy Puzzle Title.mp3", "Cozy Puzzle Title", "MintoDog", "cozy-puzzle-title", whole=True)]),
]
SFX_KBPS = 96
MUSIC_KBPS = 96


def norm_effect(src, wav_out, target_db=-18.0):
    """One effect at a shared loudness (RMS of its loud part), peak no higher than -1 dBFS, mono WAV."""
    x = decode(src)
    loud = x[np.abs(x) > 0.05 * np.max(np.abs(x))]
    rms = np.sqrt(np.mean(loud ** 2)) if len(loud) else 1.0
    g = min(10 ** (target_db / 20) / rms, 0.89 / np.max(np.abs(x)))
    y = x * g
    with wave.open(wav_out, "wb") as w:
        w.setnchannels(1)
        w.setsampwidth(2)
        w.setframerate(44100)
        w.writeframes((y * 32767).astype(np.int16).tobytes())


def write_page(data):
    with open(os.path.join(os.path.dirname(__file__), "t09_page.html"), encoding="utf-8") as f:
        page = f.read()
    with open(os.path.join(OUT, "index.html"), "w", encoding="utf-8") as f:
        f.write(page.replace("/*DATA*/null", json.dumps(data)))
    print("page:", os.path.join(OUT, "index.html"))


def main():
    if "--page-only" in sys.argv:
        # The page again from the last build's data.json, after a change to t09_page.html only.
        return write_page(json.load(open(os.path.join(OUT, "data.json"), encoding="utf-8")))
    os.makedirs(os.path.join(OUT, "sfx"), exist_ok=True)
    os.makedirs(os.path.join(OUT, "music"), exist_ok=True)
    tmp = os.path.join(OUT, "tmp")
    os.makedirs(tmp, exist_ok=True)
    data = {"cues": [], "music": []}
    for cue, label, steps, cands in CUES:
        row = {"id": cue, "label": label, "steps": steps, "cands": []}
        for i, c in enumerate(cands):
            cid = f"{cue}_{'abc'[i]}"
            wav = os.path.join(tmp, cid + ".wav")
            norm_effect(c["path"], wav)
            mp3 = os.path.join(OUT, "sfx", cid + ".mp3")
            encode(wav, mp3, SFX_KBPS, mono=True)
            row["cands"].append({**{k_: v for k_, v in c.items() if k_ != "path"}, "id": cid, "file": f"sfx/{cid}.mp3",
                                 "bytes": os.path.getsize(mp3), "s": info(c["path"])["s"]})
        data["cues"].append(row)
        print("cue", cue, flush=True)
    for loop, label, cands in MUSIC:
        row = {"id": loop, "label": label, "cands": []}
        for i, c in enumerate(cands):
            cid = f"{loop}_{i + 1}"
            wav = os.path.join(tmp, cid + ".wav")
            t0, length, score = make_loop(c["path"], wav, bpm=c.get("bpm"), whole=c.get("whole", False))
            with wave.open(wav) as w:
                y = np.frombuffer(w.readframes(w.getnframes()), dtype=np.int16).reshape(-1, 2) / 32767
            files = {}
            for ext in ("mp3", "m4a"):
                f = os.path.join(OUT, "music", f"{cid}.{ext}")
                encode(wav, f, MUSIC_KBPS)
                files[ext] = {"file": f"music/{cid}.{ext}", "bytes": os.path.getsize(f)}
            row["cands"].append({**{k_: v for k_, v in c.items() if k_ not in ("path", "whole")}, "id": cid, "files": files,
                                 "start": round(t0, 2), "s": round(length, 2), "sim": round(score, 3), "seam": round(seam_jump(y), 2)})
            print("loop", cid, round(t0, 2), round(length, 2), round(score, 3), flush=True)
        data["music"].append(row)
    with open(os.path.join(OUT, "data.json"), "w", encoding="utf-8") as f:
        json.dump(data, f, indent=1)
    write_page(data)


if __name__ == "__main__":
    main()
