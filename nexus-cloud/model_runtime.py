import os
from pathlib import Path

def select_model():
    explicit = os.getenv("NEXUS_MODEL")
    if explicit:
        path = Path(explicit)
        if not path.is_file():
            raise FileNotFoundError("Configured model missing")
        return path
    root = Path(os.getenv("NEXUS_MODEL_DIR","/models"))
    budget = int(os.getenv("NEXUS_MODEL_MAX_BYTES","4000000000"))
    candidates = [p for p in root.glob("*.gguf") if p.is_file() and p.stat().st_size <= budget]
    if not candidates:
        raise FileNotFoundError("No eligible GGUF checkpoint")
    return max(candidates,key=lambda p:(p.stat().st_size,p.name))

def load_model():
    from llama_cpp import Llama
    return Llama(model_path=str(select_model()), n_ctx=int(os.getenv("NEXUS_CONTEXT","8192")), n_threads=int(os.getenv("NEXUS_THREADS","4")), n_gpu_layers=int(os.getenv("NEXUS_GPU_LAYERS","0")), verbose=False)
