"""Local CellGemma E4B MLX runner for the public Tahoe and K562 card examples."""
from http.server import BaseHTTPRequestHandler, HTTPServer
import argparse
import json
import os
from pathlib import Path
import sys
import traceback
import threading
import time

import numpy as np

DRUG_TEXT = {
    "trametinib": (
        "Drug name: Trametinib\n"
        "Drug SMILES: CC(=O)Nc1cccc(-n2c(=O)n(C3CC3)c(=O)c3c(Nc4ccc(I)cc4F)n(C)c(=O)c(C)c32)c1\n"
        "Concentration: 0.5 uM"
    ),
    "panobinostat": (
        "Drug name: Panobinostat\n"
        "Drug SMILES: Cc1[nH]c2ccccc2c1CCNCc1ccc(/C=C/C(=O)NO)cc1\n"
        "Concentration: 0.5 uM"
    ),
}


def model_dir():
    root = Path(os.environ["NRML_MODELS_DIR"]) / "cellgemma-mlx-4bit"
    if not (root / "model.safetensors").is_file() or not (root / "examples" / "predict.py").is_file():
        raise SystemExit("Expected the CellGemma MLX 4-bit export under NRML_MODELS_DIR/cellgemma-mlx-4bit.")
    return root


KNOCKDOWNS = ("MYC", "TP53", "EGFR", "KRAS", "PTEN", "MDM2")


def load_examples(path):
    knowledge = json.loads((path / "kg_sentences.json").read_text())
    examples = {
        "trametinib": {"dataset": "tahoe", "kind": "drug", "text": DRUG_TEXT["trametinib"]},
        "panobinostat": {"dataset": "tahoe", "kind": "drug", "text": DRUG_TEXT["panobinostat"]},
    }
    for gene in KNOCKDOWNS:
        sentence = knowledge[gene].strip()
        text = f"Gene knockdown: {sentence}"
        if not sentence or len(text) > 4000:
            raise SystemExit(f"Missing or oversized knowledge-graph sentence for {gene}.")
        examples[gene.lower()] = {"dataset": "k562", "kind": "knockdown", "text": text}
    return examples


def load_assays(path, mx, ExpressionDecoder, mean_baseline):
    sample_file = json.loads((path / "controls_sample.json").read_text())
    assays = {}
    for dataset in ("tahoe", "k562"):
        sample = sample_file[dataset]
        genes = [g.upper() for g in sample["genes"]]
        control = np.asarray(sample["cells"][0]["expression"], dtype=np.float32)
        decoder = ExpressionDecoder(path / "decoders" / dataset)
        mx.eval(decoder.weights)
        assays[dataset] = {
            "genes": genes,
            "control": control,
            "decoder": decoder,
            "baseline": mean_baseline(genes, control, decoder.means),
            "cell_line": sample["cell_line"],
        }
    return assays


def load_runtime(path):
    sys.path.insert(0, str(path / "examples"))
    import mlx.core as mx
    from mlx_lm import load, stream_generate
    from mlx_lm.sample_utils import make_sampler
    from biology import build_prompt, mean_baseline, ranked_genes, reconstruct
    from decoder import ExpressionDecoder
    mx.set_cache_limit(256 * 1024 ** 2)
    device = mx.device_info()
    weight_bytes = sum(p.stat().st_size for p in path.glob("*.safetensors"))
    mx.set_wired_limit(min(int(device["max_recommended_working_set_size"]),
                           int(device["memory_size"] * 0.75), weight_bytes + 2 * 1024 ** 3))
    started = time.perf_counter()
    model, tokenizer = load(str(path))
    mx.synchronize()
    tokenizer.add_eos_token("<turn|>")
    assays = load_assays(path, mx, ExpressionDecoder, mean_baseline)
    examples = load_examples(path)
    print(f"CellGemma loaded in {time.perf_counter() - started:.2f}s on {device.get('device_name')}", flush=True)
    return {
        "mx": mx, "model": model, "tokenizer": tokenizer,
        "stream_generate": stream_generate, "make_sampler": make_sampler,
        "build_prompt": build_prompt, "ranked_genes": ranked_genes, "reconstruct": reconstruct,
        "assays": assays, "examples": examples,
    }


def predict(runtime, example="trametinib", max_tokens=128):
    spec = runtime["examples"].get(example)
    if not spec:
        raise ValueError("Unsupported example")
    assay = runtime["assays"][spec["dataset"]]
    mx = runtime["mx"]
    prompt = runtime["build_prompt"](spec["text"], assay["genes"], assay["control"], assay["baseline"])
    tokens = runtime["tokenizer"].encode(prompt, add_special_tokens=False)
    mx.random.seed(42)
    mx.synchronize()
    text, last = "", None
    for response in runtime["stream_generate"](
        runtime["model"], runtime["tokenizer"], prompt=tokens, max_tokens=max_tokens,
        prefill_step_size=256, sampler=runtime["make_sampler"](temp=0.7, top_p=0.95, top_k=64),
    ):
        text += response.text
        last = response
    mx.synchronize()
    if last is None:
        raise RuntimeError("No generated tokens")
    up, down = runtime["ranked_genes"](text, assay["genes"])
    if not up and not down:
        raise RuntimeError("No recognized signed genes")
    _, change = runtime["reconstruct"](text, assay["genes"], assay["control"], assay["baseline"], assay["decoder"])
    index = {gene: i for i, gene in enumerate(assay["genes"])}

    def pack(names):
        genes, deltas = [], []
        for gene in names[:32]:
            genes.append(gene)
            value = float(change[index[gene]])
            deltas.append(value if np.isfinite(value) else None)
        return genes, deltas

    higher_genes, higher_changes = pack(up)
    lower_genes, lower_changes = pack(down)
    return {
        "higher": len(up), "lower": len(down), "example": example, "kind": spec["kind"],
        "dataset": spec["dataset"], "cell": assay["cell_line"], "cell_idx": 0,
        "truncated": last.finish_reason == "length",
        "generated_tokens": last.generation_tokens, "source": "local-mlx",
        "higher_genes": higher_genes, "lower_genes": lower_genes,
        "higher_changes": higher_changes, "lower_changes": lower_changes,
    }


class Handler(BaseHTTPRequestHandler):
    def log_message(self, format, *args):
        print(format % args, flush=True)

    def do_POST(self):
        if self.path != "/predict" or self.client_address[0] not in ("127.0.0.1", "::1"):
            self.send_error(404)
            return
        length = int(self.headers.get("Content-Length") or 0)
        if length > 4096:
            self.send_error(413)
            return
        try:
            body = json.loads(self.rfile.read(length) or b"{}")
            example = body.get("example") or body.get("drug", "trametinib")
            if example not in self.server.runtime["examples"]:
                raise ValueError()
        except (json.JSONDecodeError, ValueError, UnicodeDecodeError):
            self.send_error(400)
            return
        if not self.server.lock.acquire(blocking=False):
            self.send_error(503)
            return
        try:
            result = predict(self.server.runtime, example)
        except Exception:
            traceback.print_exc()
            self.send_error(502)
            return
        finally:
            self.server.lock.release()
        payload = json.dumps(result).encode()
        self.send_response(200)
        self.send_header("Content-Type", "application/json")
        self.send_header("Content-Length", str(len(payload)))
        self.end_headers()
        self.wfile.write(payload)


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--serve", action="store_true")
    parser.add_argument("--example", "--drug", dest="example",
                        choices=("trametinib", "panobinostat", "myc", "tp53", "egfr", "kras", "pten", "mdm2"),
                        default="trametinib")
    parser.add_argument("--max-tokens", type=int, default=128)
    parser.add_argument("--port", type=int, default=3118)
    args = parser.parse_args()
    runtime = load_runtime(model_dir())
    if args.serve:
        with HTTPServer(("127.0.0.1", args.port), Handler) as server:
            server.runtime = runtime
            server.lock = threading.Lock()
            print(f"CellGemma local adapter listening on 127.0.0.1:{args.port}", flush=True)
            server.serve_forever()
    print(json.dumps(predict(runtime, args.example, args.max_tokens)))


if __name__ == "__main__":
    main()
