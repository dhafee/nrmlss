"""Download a pinned, data-only MFLUX checkpoint to the configured drive."""
import hashlib
import json
import os
from pathlib import Path
import subprocess
from concurrent.futures import ThreadPoolExecutor

repo = "dhairyashil/FLUX.1-schnell-mflux-4bit"
revision = "0e0b247ac48b8bf86fd5b440813b7da5854e238b"
root = Path(os.environ["NRML_MODELS_DIR"]) / "flux-schnell-4bit"
base = "https://huggingface.co/"
curl = ["curl", "-q", "-fsSL", "--proto", "=https", "--retry", "4", "--connect-timeout", "30", "--speed-limit", "1024", "--speed-time", "90"]

def download(item):
    name = item["rfilename"]
    if name in (".gitattributes", "comparison.png"):
        return
    path = root / name
    if not path.resolve().is_relative_to(root.resolve()) or path.suffix not in {".json", ".txt", ".model", ".safetensors", ".md"}:
        raise ValueError(name)
    path.parent.mkdir(exist_ok=True, parents=True)
    part = path.with_suffix(path.suffix + ".part")
    source = path if path.exists() else part
    if not source.exists() or source.stat().st_size < item["size"]:
        subprocess.run(curl + ["-C", "-", "-o", str(source), f"{base}{repo}/resolve/{revision}/{name}"], check=True)
    if source.stat().st_size != item["size"]:
        raise ValueError(name)
    with source.open("rb") as f:
        if "lfs" in item:
            valid = hashlib.file_digest(f, "sha256").hexdigest() == item["lfs"]["sha256"]
        else:
            valid = hashlib.sha1(f"blob {item['size']}\0".encode() + f.read()).hexdigest() == item["blobId"]
    if not valid:
        raise ValueError(f"Checksum mismatch: {name}")
    if source != path:
        part.replace(path)
    print("Verified", name, flush=True)

if __name__ == "__main__":
    info = json.loads(subprocess.check_output(curl + [f"{base}api/models/{repo}/revision/{revision}?blobs=true"]))
    assert info["sha"] == revision
    with ThreadPoolExecutor(max_workers=3) as pool:
        list(pool.map(download, sorted(info["siblings"], key=lambda i: -i["size"])))
    (root / ".ready").write_text(revision)
