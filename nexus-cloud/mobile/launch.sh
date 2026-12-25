#!/data/data/com.termux/files/usr/bin/bash
set -euo pipefail
umask 077
ROOT="$(cd "$(dirname "$0")" && pwd)"
MODEL="${1:-$HOME/nexus-models/model.gguf}"
BIN="${LLAMA_SERVER:-$HOME/llama.cpp/build/bin/llama-server}"
[ -f "$MODEL" ] || { echo "Place a compatible GGUF model at $MODEL"; exit 1; }
[ -x "$BIN" ] || { echo "Build llama.cpp for Termux first"; exit 1; }
mkdir -p "$HOME/.nexus"
if [ ! -s "$HOME/.nexus/token" ]; then
  openssl rand -hex 32 > "$HOME/.nexus/token"
fi
exec "$BIN" --model "$MODEL" --host 127.0.0.1 --port 8080 --ctx-size "${NEXUS_CONTEXT:-2048}" --threads "${NEXUS_THREADS:-4}" --api-key-file "$HOME/.nexus/token"
