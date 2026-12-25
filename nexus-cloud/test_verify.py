import tempfile
import unittest
from pathlib import Path
from workspace import Workspace
from verify import verify
from memory import Memory

class VerificationTests(unittest.TestCase):
    def test_detect_and_repair(self):
        with tempfile.TemporaryDirectory() as root:
            w = Workspace(root)
            w.write("main.py", "def broken(")
            w.write("config.json", "{")
            self.assertFalse(verify(root)["ok"])
            w.write("main.py", "def fixed():\n    return 1\n")
            w.write("config.json", "{}")
            self.assertTrue(verify(root)["ok"])

    def test_memory_project_isolation(self):
        with tempfile.TemporaryDirectory() as root:
            m = Memory(str(Path(root)/"memory.db"))
            m.add("a","owner","Roblox scripting")
            m.add("b","owner","Roblox animation")
            results = m.search("a","Roblox")
            self.assertEqual(len(results),1)
            self.assertIn("scripting",results[0][1])

if __name__ == "__main__":
    unittest.main()
