#!/usr/bin/env bash
# One-time setup: Python voice/audio env, voice model, Remotion deps
set -euo pipefail
cd "$(dirname "$(realpath "$0")")"
python3 -m venv .venv && . .venv/bin/activate
pip install -q kokoro-onnx soundfile numpy scipy pyloudnorm pillow
mkdir -p models
for f in kokoro-v1.0.onnx voices-v1.0.bin; do [ -f models/$f ] || curl -sL -o models/$f https://huggingface.co/fastrtc/kokoro-onnx/resolve/main/$f; done
(cd video && npm install --silent)
python - <<'PY'
import numpy as np; from PIL import Image
Image.fromarray((np.random.default_rng(1).random((256,256))*255).astype(np.uint8),'L').save('video/public/grain.png')
PY
