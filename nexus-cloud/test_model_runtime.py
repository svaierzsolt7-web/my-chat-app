import os
import tempfile
import unittest
from pathlib import Path
from unittest.mock import patch
from model_runtime import select_model

class ModelTests(unittest.TestCase):
    def test_select_with_budget(self):
        with tempfile.TemporaryDirectory() as root:
            for name,size in [("small.gguf",4),("medium.gguf",8),("large.gguf",16)]:
                (Path(root)/name).write_bytes(b"x"*size)
            with patch.dict(os.environ,{"NEXUS_MODEL":"","NEXUS_MODEL_DIR":root,"NEXUS_MODEL_MAX_BYTES":"10"}):
                self.assertEqual(select_model().name,"medium.gguf")
    def test_missing_explicit(self):
        with tempfile.TemporaryDirectory() as root:
            with patch.dict(os.environ,{"NEXUS_MODEL":str(Path(root)/"missing.gguf")}):
                with self.assertRaises(FileNotFoundError):
                    select_model()
