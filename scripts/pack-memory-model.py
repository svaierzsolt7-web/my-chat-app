"""Rebuild the local int8 Model2Vec asset, with Python and NumPy.

Run from the repository root. Download tokenizer.json and model.safetensors from
https://huggingface.co/minishlab/potion-base-2M/tree/389b9f64be5aa4ae7a6bc6fe95ef20ce485ae5da
then run `python3 scripts/pack-memory-model.py /path/to/download`.
"""
import hashlib
import json
from pathlib import Path
import struct
import sys

import numpy as np


def read_file(filename, expected_sha256):
    content = (Path(sys.argv[1]) / filename).read_bytes()
    if hashlib.sha256(content).hexdigest() != expected_sha256:
        raise ValueError("Unexpected source file " + filename)
    return content


tokenizer = read_file("tokenizer.json", "e67e803f624fb4d67dea1c730d06e1067e1b14d830e2c2202569e3ef0f70bb50")
raw = read_file("model.safetensors", "f95ffde02ad06f63ae38eb9d400038cd5ccaf8411ec3cb650c6025113f96cbb8")
vocab = json.loads(tokenizer)["model"]["vocab"]
offset = 8 + struct.unpack_from("<Q", raw)[0]
weights = np.frombuffer(raw, "<f4", offset=offset).reshape(len(vocab), 64)
# Keep the different magnitudes learned by token weighting.
scales = np.max(np.abs(weights), axis=1) / 127
values = np.rint(weights / np.where(scales > 0, scales, 1)[:, None]).astype("i1")
tokens = "\n".join(sorted(vocab, key=vocab.get)).encode()
with Path("assets/memory/potion-2m-q8.bin").open("wb") as output:
    output.write(struct.pack("<I", len(vocab)))
    output.write(scales.astype("<f4").tobytes())
    output.write(values.tobytes())
    output.write(tokens)
