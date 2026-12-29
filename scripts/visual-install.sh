#!/bin/sh
set -eu
if [ ! -x .visual-runtime/bin/python ]; then
  uv venv --python python3.11 .visual-runtime
fi
# Avoid a persistent wheel cache and exFAT's large allocation blocks for tiny files.
uv pip install --no-cache --only-binary :all: --python .visual-runtime/bin/python mflux==0.6.2 transformers==4.49.0 torch==2.6.0
