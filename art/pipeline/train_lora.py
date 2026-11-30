"""Run an ai-toolkit training config with FLUX.2 Klein 4B's text encoder taken from the local copy.

ai-toolkit 0.13.43 hard-codes the Klein 4B text encoder as the hub id "Qwen/Qwen3-4B"
(extensions_built_in/diffusion_models/flux2/flux2_klein_model.py line 53) and ignores te_name_or_path for this arch.
This wrapper sets the class attribute to the local folder, then runs ai-toolkit's own run.py, so nothing in the
trainer is edited and nothing is downloaded.

  E:\\AI\\ai-toolkit\\.venv\\Scripts\\python.exe art/pipeline/train_lora.py art/pipeline/train_sb_woodblock.yaml
"""
import os, sys, runpy

AITK = r"E:\AI\ai-toolkit"
LOCAL_TE = r"E:\AI\train\qwen3-4b"

cfg = os.path.abspath(sys.argv[1])
os.environ.setdefault("HF_HOME", r"E:\AI\hf-cache")
os.environ.setdefault("HF_HUB_OFFLINE", "1")
os.chdir(AITK)
sys.path.insert(0, AITK)

from extensions_built_in.diffusion_models.flux2.flux2_klein_model import Flux2Klein4BModel  # noqa: E402
from toolkit.models.v2.text_encoders.qwen3 import Qwen3TextEncoder  # noqa: E402

Flux2Klein4BModel.flux2_klein_te_path = LOCAL_TE

# FLUX.2 Klein reads only the encoder's hidden states (flux2/src/pipeline.py line 198), but the causal-LM forward
# also computes logits over the 151k vocabulary for every token, which ran out of memory on 8 GB while caching
# text embeddings (first run, 2026-11-30). Keeping logits for one token leaves the hidden states unchanged.
_orig_forward = Qwen3TextEncoder.forward


def _forward_few_logits(self, *args, **kwargs):
    kwargs.setdefault("logits_to_keep", 1)
    return _orig_forward(self, *args, **kwargs)


Qwen3TextEncoder.forward = _forward_few_logits

# flux2_model.get_prompt_embeds moves the encoder whenever `text_encoder.device != device_torch`; on this setup that
# is true on every call (cuda:0 vs cuda), and a second move of the quanto-quantised weights fails in torch's
# swap_tensors ("Couldn't swap QLinear.weight", second run, 2026-11-30). Skip a move that changes nothing.
import torch  # noqa: E402

_orig_to = Qwen3TextEncoder.to


def _to_if_needed(self, *args, **kwargs):
    device, dtype, _, _ = torch._C._nn._parse_to(*args, **kwargs)
    if device is not None and dtype is None:
        if device.type == "cuda" and device.index is None:
            device = torch.device("cuda", torch.cuda.current_device())
        if all(p.device == device for p in self.parameters()):
            return self
    return _orig_to(self, *args, **kwargs)


Qwen3TextEncoder.to = _to_if_needed
sys.argv = ["run.py", cfg]
runpy.run_path(os.path.join(AITK, "run.py"), run_name="__main__")
