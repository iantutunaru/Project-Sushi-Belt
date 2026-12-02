"""SB-T09: music takes made locally with ACE-Step 1.5 (MIT) through a running local ComfyUI (http://127.0.0.1:8188),
SB-T09-Q2. The graph is ComfyUI's own "ACE-Step 1.5 split" template (audio_ace_step_1_5_split.json): UNETLoader
acestep_v1.5_turbo, DualCLIPLoader qwen 0.6b + 1.7b (type ace), VAELoader ace_1.5_vae, TextEncodeAceStepAudio1.5,
EmptyAceStep1.5LatentAudio, ModelSamplingAuraFlow shift 3, KSampler 8 steps euler simple CFG 1, VAEDecodeAudio,
SaveAudio (FLAC).

  python art/pipeline/t09_music.py [--only home|level] [--out art/work/audio/ace]

Each take's prompt, seed, bpm and length are written beside it as <name>.json, so a picked take can be made again.
Time limit: 20 minutes a take; it says so if it stops there.
"""
import argparse, json, os, shutil, time, urllib.request

COMFY = "http://127.0.0.1:8188"
COMFY_OUT = r"E:\AI\ComfyUI_windows_portable\ComfyUI\output"
TAKE_LIMIT_S = 20 * 60

INSTRUMENTAL = "[Instrumental]"
TAKES = {
    "level": {
        "tags": "cozy Japanese restaurant video game music, upbeat and playful, koto and shamisen melody, light taiko, "
        "shaker and wood block percussion, warm bass, bright, cheerful, instrumental, steady groove, loopable background music",
        "bpm": 112,
        "key": "D major",
        "seeds": [11, 23, 37],
    },
    "home": {
        "tags": "calm cozy Japanese tea house video game menu music, koto, shakuhachi flute, soft hand drums, warm pads, "
        "gentle, relaxing, inviting, instrumental, loopable background music",
        "bpm": 84,
        "key": "G major",
        "seeds": [5, 17, 29],
    },
}
SECONDS = 75


def graph(tags, seed, bpm, key, seconds, prefix):
    return {
        "1": {"class_type": "UNETLoader", "inputs": {"unet_name": "acestep_v1.5_turbo.safetensors", "weight_dtype": "default"}},
        "2": {"class_type": "DualCLIPLoader", "inputs": {"clip_name1": "qwen_0.6b_ace15.safetensors", "clip_name2": "qwen_1.7b_ace15.safetensors", "type": "ace", "device": "default"}},
        "3": {"class_type": "VAELoader", "inputs": {"vae_name": "ace_1.5_vae.safetensors"}},
        "4": {"class_type": "TextEncodeAceStepAudio1.5", "inputs": {
            "clip": ["2", 0], "tags": tags, "lyrics": INSTRUMENTAL, "seed": seed, "bpm": bpm, "duration": float(seconds),
            "timesignature": "4", "language": "en", "keyscale": key, "generate_audio_codes": True, "cfg_scale": 2.0,
            "temperature": 0.85, "top_p": 0.9, "top_k": 0, "min_p": 0.0}},
        "5": {"class_type": "ConditioningZeroOut", "inputs": {"conditioning": ["4", 0]}},
        "6": {"class_type": "EmptyAceStep1.5LatentAudio", "inputs": {"seconds": float(seconds), "batch_size": 1}},
        "7": {"class_type": "ModelSamplingAuraFlow", "inputs": {"model": ["1", 0], "shift": 3.0}},
        "8": {"class_type": "KSampler", "inputs": {"model": ["7", 0], "positive": ["4", 0], "negative": ["5", 0], "latent_image": ["6", 0],
                                                   "seed": seed, "steps": 8, "cfg": 1.0, "sampler_name": "euler", "scheduler": "simple", "denoise": 1.0}},
        "9": {"class_type": "VAEDecodeAudio", "inputs": {"samples": ["8", 0], "vae": ["3", 0]}},
        "10": {"class_type": "SaveAudio", "inputs": {"audio": ["9", 0], "filename_prefix": prefix}},
    }


def post(path, body):
    req = urllib.request.Request(COMFY + path, data=json.dumps(body).encode(), headers={"Content-Type": "application/json"})
    return json.loads(urllib.request.urlopen(req, timeout=30).read())


def get(path):
    return json.loads(urllib.request.urlopen(COMFY + path, timeout=30).read())


def run(name, spec, seed, out):
    prefix = f"sbt09/{name}"
    pid = post("/prompt", {"prompt": graph(spec["tags"], seed, spec["bpm"], spec["key"], SECONDS, prefix)})["prompt_id"]
    start = time.time()
    while True:
        if time.time() - start > TAKE_LIMIT_S:
            print(f"STOPPED {name}: the 20-minute limit", flush=True)
            return None
        h = get(f"/history/{pid}")
        if pid in h:
            st = h[pid].get("status", {})
            if st.get("status_str") == "error":
                print(f"ERROR {name}: {json.dumps(st)[:600]}", flush=True)
                return None
            outs = h[pid].get("outputs", {}).get("10", {}).get("audio", [])
            if outs:
                a = outs[0]
                src = os.path.join(COMFY_OUT, a.get("subfolder", ""), a["filename"])
                dst = os.path.join(out, f"{name}.flac")
                shutil.copyfile(src, dst)
                with open(os.path.join(out, f"{name}.json"), "w", encoding="utf-8") as f:
                    json.dump({"model": "ACE-Step 1.5 turbo (MIT)", "tags": spec["tags"], "lyrics": INSTRUMENTAL, "seed": seed,
                               "bpm": spec["bpm"], "key": spec["key"], "seconds": SECONDS, "steps": 8}, f, indent=1)
                print(f"done {name} in {time.time() - start:.0f} s", flush=True)
                return dst
        time.sleep(2)


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--only", choices=list(TAKES))
    ap.add_argument("--out", default="art/work/audio/ace")
    a = ap.parse_args()
    os.makedirs(a.out, exist_ok=True)
    for loop, spec in TAKES.items():
        if a.only and loop != a.only:
            continue
        for i, seed in enumerate(spec["seeds"], 1):
            run(f"ace_{loop}_{i}", spec, seed, a.out)


if __name__ == "__main__":
    main()
