# Local memory embeddings

Nexus uses [MinishLab potion-base-2M](https://huggingface.co/minishlab/potion-base-2M/tree/389b9f64be5aa4ae7a6bc6fe95ef20ce485ae5da), a static English Model2Vec model distributed under the [MIT license](LICENSE). The version here uses signed 8-bit weights, one scale per token, and the original WordPiece vocabulary. See [the packing script](../../scripts/pack-memory-model.py) for checksums and build instructions.

The browser downloads this public asset from the app origin. Matching runs in memory on the device. The file contains no user data.
