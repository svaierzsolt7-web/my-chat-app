import tempfile
import unittest
from pathlib import Path
from workspace import Workspace

class WorkspaceTests(unittest.TestCase):
    def test_roundtrip(self):
        with tempfile.TemporaryDirectory() as root:
            w = Workspace(root)
            w.write("src/main.py", "print(1)")
            self.assertEqual(w.read("src/main.py"), "print(1)")
            self.assertEqual(w.list_files(), ["src/main.py"])

    def test_escape(self):
        with tempfile.TemporaryDirectory() as root:
            w = Workspace(root)
            for name in ("../outside", "/etc/passwd", ".env"):
                with self.assertRaises(ValueError):
                    w.resolve(name)

    def test_symlink_escape(self):
        with tempfile.TemporaryDirectory() as root, tempfile.TemporaryDirectory() as outside:
            (Path(root)/"link").symlink_to(outside, target_is_directory=True)
            with self.assertRaises(ValueError):
                Workspace(root).resolve("link/file")

if __name__ == "__main__":
    unittest.main()
