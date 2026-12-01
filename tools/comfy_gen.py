"""Generate images with FLUX.2 Klein 4B through a running local ComfyUI (http://127.0.0.1:8188).

Builds the API graph in code (text to image, or edit with 1-2 reference images), optionally with a style LoRA and a
BiRefNet cut-out (ComfyUI core LoadBackgroundRemovalModel + RemoveBackground), queues it, waits, and copies the
results into --out. Writes the exact graph next to each result as <name>.workflow.json so any image can be re-made.

Jobs come from a JSON file: a list of {"name", "prompt", "seed"?, "refs"?: [paths], "w"?, "h"?, "steps"?,
"init"?: path, "denoise"?}. With "init" (SB-T17) the job is a partial repaint: the image is the starting latent and only
the last `denoise` share of the schedule runs (w and h must be the init image's size, multiples of 16).

  python tools/comfy_gen.py jobs.json --out art/work/seeds [--lora sb_woodblock.safetensors --lora-strength 1.0]
                            [--cutout] [--steps 4] [--model flux-2-klein-4b-fp8.safetensors]

Defaults follow ComfyUI's own FLUX.2 Klein 4B distilled templates: euler, Flux2Scheduler 4 steps, CFG 1, negative =
zeroed conditioning, references through VAEEncode + ReferenceLatent on both conditionings.
"""
import argparse, json, os, shutil, sys, time, urllib.request, uuid

COMFY = "http://127.0.0.1:8188"
COMFY_DIR = r"E:\AI\ComfyUI_windows_portable\ComfyUI"


def build(job, a):
    g, n = {}, [0]

    def add(cls, **inputs):
        n[0] += 1
        k = str(n[0])
        g[k] = {"class_type": cls, "inputs": inputs}
        return k

    w, h = job.get("w", a.size), job.get("h", a.size)
    unet = add("UNETLoader", unet_name=a.model, weight_dtype="default")
    model = [unet, 0]
    if a.lora:
        model = [add("LoraLoaderModelOnly", model=model, lora_name=a.lora, strength_model=a.lora_strength), 0]
    clip = add("CLIPLoader", clip_name="qwen_3_4b.safetensors", type="flux2", device="default")
    vae = add("VAELoader", vae_name="flux2-vae.safetensors")
    pos = [add("CLIPTextEncode", clip=[clip, 0], text=job["prompt"]), 0]
    if a.cfg == 1.0:
        neg = [add("ConditioningZeroOut", conditioning=pos), 0]
    else:
        neg = [add("CLIPTextEncode", clip=[clip, 0], text=a.negative), 0]
    for ref in job.get("refs", []):
        img = add("LoadImage", image=ref)
        img = add("ImageScaleToTotalPixels", image=[img, 0], upscale_method="lanczos", megapixels=1.0,
                  resolution_steps=1)
        lat = [add("VAEEncode", pixels=[img, 0], vae=[vae, 0]), 0]
        pos = [add("ReferenceLatent", conditioning=pos, latent=lat), 0]
        neg = [add("ReferenceLatent", conditioning=neg, latent=lat), 0]
    guider = add("CFGGuider", model=model, positive=pos, negative=neg, cfg=a.cfg)
    sampler = add("KSamplerSelect", sampler_name="euler")
    sigmas = [add("Flux2Scheduler", steps=job.get("steps", a.steps), width=w, height=h), 0]
    noise = add("RandomNoise", noise_seed=job.get("seed", 1))
    if job.get("init"):
        # Partial repaint (SB-T17): start from the init image's latent and run only the last `denoise` share of the
        # schedule, so its shapes stay where they are.
        img = add("LoadImage", image=job["init"])
        latent = add("VAEEncode", pixels=[img, 0], vae=[vae, 0])
        sigmas = [add("SplitSigmasDenoise", sigmas=sigmas, denoise=job.get("denoise", 0.6)), 1]
    else:
        latent = add("EmptyFlux2LatentImage", width=w, height=h, batch_size=1)
    out = add("SamplerCustomAdvanced", noise=[noise, 0], guider=[guider, 0], sampler=[sampler, 0],
              sigmas=sigmas, latent_image=[latent, 0])
    image = add("VAEDecode", samples=[out, 0], vae=[vae, 0])
    prefix = f"sbt03/{a.tag}/{job['name']}"
    add("SaveImage", images=[image, 0], filename_prefix=prefix)
    if a.cutout:
        bg = add("LoadBackgroundRemovalModel", bg_removal_name="birefnet.safetensors")
        mask = add("RemoveBackground", bg_removal_model=[bg, 0], image=[image, 0])
        # RemoveBackground marks the object as 1; JoinImageWithAlpha takes a ComfyUI mask (1 = transparent)
        mask = add("InvertMask", mask=[mask, 0])
        rgba = add("JoinImageWithAlpha", image=[image, 0], alpha=[mask, 0])
        add("SaveImage", images=[rgba, 0], filename_prefix=prefix + "_cut")
    return g


def post(path, body):
    req = urllib.request.Request(COMFY + path, data=json.dumps(body).encode(), headers={"Content-Type": "application/json"})
    return json.loads(urllib.request.urlopen(req).read())


def get(path):
    return json.loads(urllib.request.urlopen(COMFY + path).read())


def stage_ref(path):
    """Copy a reference image into ComfyUI's input folder; return the name LoadImage expects."""
    dst_dir = os.path.join(COMFY_DIR, "input", "sbt03")
    os.makedirs(dst_dir, exist_ok=True)
    name = os.path.basename(path)
    shutil.copyfile(path, os.path.join(dst_dir, name))
    return f"sbt03/{name}"


def main():
    p = argparse.ArgumentParser()
    p.add_argument("jobs")
    p.add_argument("--out", required=True)
    p.add_argument("--tag", default="run")
    p.add_argument("--model", default="flux-2-klein-4b-fp8.safetensors")
    p.add_argument("--lora")
    p.add_argument("--lora-strength", type=float, default=1.0)
    p.add_argument("--steps", type=int, default=4)
    p.add_argument("--cfg", type=float, default=1.0)
    p.add_argument("--negative", default="")
    p.add_argument("--size", type=int, default=1024)
    p.add_argument("--cutout", action="store_true")
    a = p.parse_args()
    jobs = json.load(open(a.jobs, encoding="utf-8"))
    os.makedirs(a.out, exist_ok=True)
    client = str(uuid.uuid4())
    log = []
    for job in jobs:
        job = dict(job)
        job["refs"] = [stage_ref(r) for r in job.get("refs", [])]
        if job.get("init"):
            job["init"] = stage_ref(job["init"])
        graph = build(job, a)
        t0 = time.time()
        pid = post("/prompt", {"prompt": graph, "client_id": client})["prompt_id"]
        while True:
            hist = get(f"/history/{pid}")
            if pid in hist:
                break
            time.sleep(0.5)
        secs = time.time() - t0
        h = hist[pid]
        if h.get("status", {}).get("status_str") != "success":
            print(f"FAIL {job['name']}: {json.dumps(h.get('status'))[:800]}", flush=True)
            continue
        saved = []
        for node_out in h["outputs"].values():
            for im in node_out.get("images", []):
                src = os.path.join(COMFY_DIR, "output", im["subfolder"], im["filename"])
                suffix = "_cut" if "_cut" in im["filename"] else ""
                dst = os.path.join(a.out, f"{job['name']}{suffix}.png")
                shutil.copyfile(src, dst)
                saved.append(dst)
        with open(os.path.join(a.out, f"{job['name']}.workflow.json"), "w", encoding="utf-8") as f:
            json.dump(graph, f, indent=1)
        log.append({"name": job["name"], "seconds": round(secs, 1)})
        print(f"OK {job['name']} {secs:.1f}s", flush=True)
    with open(os.path.join(a.out, f"_timing_{a.tag}.json"), "w", encoding="utf-8") as f:
        json.dump(log, f, indent=1)


if __name__ == "__main__":
    main()
