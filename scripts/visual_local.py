"""One offline, in-memory illustration per worker. stdout carries only the PNG."""
import base64
import contextlib
import io
import json
import os
import secrets
import signal
import sys
import tempfile
from pathlib import Path

from visual_tiles import TiledDecoder
from visual_download import revision, root

STYLES = {
    "studio": "High-detail 3D scientific render, sculpted forms, realistic surface textures, soft directional lighting, rim light, ambient occlusion, sharp focus",
    "ink": "Black ink scientific line drawing, precise contours, white paper, fine stippling",
    "paper": "Hand-painted scientific watercolor illustration on textured paper, delicate washes",
}


class StreamingBlocks:
    """Load the pinned 4-bit blocks one at a time rather than keeping 6.7 GB resident."""

    def __init__(self, directory, name, blocks):
        self.directory = directory
        self.name = name
        self.count = len(blocks)
        self.block_type = type(blocks[0])

    def __len__(self):
        return self.count

    def __iter__(self):
        import mlx.core as mx
        from mlx import nn
        from mflux.weights.weight_handler import WeightHandler

        # MLX loads safetensors lazily. Release each block after evaluating its outputs.
        if self.name == "t5_blocks":
            weights = WeightHandler._load_t5_encoder(self.directory)[0][self.name]
        else:
            weights = WeightHandler.load_transformer(self.directory)[0][self.name]
        for index in range(self.count):
            block = self.block_type(index)
            nn.quantize(block, bits=4)
            block.update(weights[index])
            weights[index] = None

            def evaluate(*args, **kwargs):
                result = block(*args, **kwargs)
                mx.eval(result)
                return result

            yield evaluate
            del block


def checkpoint_view(directory):
    # exFAT adds ._ sidecars that match MFLUX's *.safetensors glob.
    # Expose only the actual shards without copying them to the startup disk.
    for name in ("tokenizer", "tokenizer_2", "config.json"):
        (directory / name).symlink_to(root / name)
    for name in ("transformer", "text_encoder", "text_encoder_2", "vae"):
        (directory / name).mkdir()
        for shard in (root / name).glob("[0-9]*.safetensors"):
            (directory / name / shard.name).symlink_to(shard)


def render(data, directory):
    if not (root / ".ready").exists() or (root / ".ready").read_text() != revision:
        sys.exit("VISUAL_NOT_READY")
    checkpoint_view(directory)
    os.environ.update(HF_HUB_OFFLINE="1", TRANSFORMERS_OFFLINE="1", HF_HUB_DISABLE_TELEMETRY="1",
                      MPLCONFIGDIR=str(Path(os.environ["NRML_AI_ROOT"]) / "cache" / "visual-mpl"))
    import mlx.core as mx
    from mflux.config.config import Config
    from mflux.config.model_config import ModelConfig
    from mflux.flux.flux import Flux1
    from mflux.models.text_encoder.prompt_encoder import PromptEncoder

    prompt = f"{STYLES[data['style']]}. {data['prompt'].strip()}. Centered, unlabeled, no typography."
    mx.metal.set_memory_limit(4 * 1024**3, relaxed=False)
    mx.metal.set_cache_limit(128 * 1024**2)
    model = Flux1(model_config=ModelConfig.schnell(), local_path=str(directory))
    for name in ("transformer_blocks", "single_transformer_blocks"):
        setattr(model.transformer, name, StreamingBlocks(directory, name, getattr(model.transformer, name)))
    model.t5_text_encoder.t5_blocks = StreamingBlocks(directory, "t5_blocks", model.t5_text_encoder.t5_blocks)
    # MFLUX caches the embeddings by prompt. Drop both encoders before denoising.
    embeddings = PromptEncoder.encode_prompt(prompt, model.prompt_cache, model.t5_tokenizer,
                                              model.clip_tokenizer, model.t5_text_encoder, model.clip_text_encoder)
    mx.eval(*embeddings)
    model.t5_text_encoder = None
    model.clip_text_encoder = None
    mx.metal.clear_cache()
    size = data.get("size", 1024)
    if size not in (512, 1024):
        raise ValueError("Unsupported resolution")
    if size == 1024:
        model.vae = TiledDecoder(model.vae)
    result = model.generate_image(seed=secrets.randbits(31), prompt=prompt,
                                  config=Config(width=size, height=size, num_inference_steps=4))
    print(f"MLX peak {mx.metal.get_peak_memory() / 1024**2:.0f} MiB", file=sys.stderr)
    output = io.BytesIO()
    result.image.save(output, format="PNG")
    return base64.b64encode(output.getvalue()).decode("ascii")


if __name__ == "__main__":
    signal.alarm(360)
    with tempfile.TemporaryDirectory() as directory, contextlib.redirect_stdout(sys.stderr):
        encoded = render(json.load(sys.stdin), Path(directory))
    print(encoded)
