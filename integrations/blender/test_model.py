"""No accounts, inference downloads or real prompts."""
import unittest
from unittest.mock import patch
import nexus_studio as ns


class LocalModel(unittest.TestCase):
    def setUp(self):
        self.calls = []
        self.answers = []
        self.details = {"details": {"format": "gguf"}}
        self.payload = {"model": "coder:7b", "question": "Example"}

    def fetch(self, port, path, body=None, **kwargs):
        self.assertEqual(port, 11434)
        if path == "/api/tags":
            return {"models": [{"name": "coder:7b", "size": 1000}, {"name": "test:cloud", "size": 100},
                               {"name":"server", "size":1000, "remote_host":"remote"}]}
        if path == "/api/show":
            return self.details
        self.assertEqual(path, "/api/chat")
        self.calls.append(body)
        self.assertNotIn("num_predict", body["options"])
        return {"message": {"content": self.answers.pop(0)}, "done": True}

    def test_syntax_and_revision(self):
        self.answers = ["```python\ndef broken(:\n```", "```python\nprint(1)\n```"]
        with patch.object(ns, "request_json", self.fetch):
            self.assertEqual(ns.local_models(), ["coder:7b"])
            result = ns.infer(self.payload, None, False)
        self.assertTrue(result["revised"])
        self.assertEqual(result["checks"], ["python syntax OK"])
        self.assertEqual(len(self.calls), 2)

    def test_planning_allowlist(self):
        self.answers = ['[{"script":"no"}]', '[{"target":1,"location":[3,2,1]}]']
        with patch.object(ns, "request_json", self.fetch):
            scene={"selected":[{"target":1}],"revision":"fixed"}
            result = ns.infer(self.payload, scene, True)
        self.assertEqual(result["revision"],"fixed")
        self.assertEqual(result["plan"][0]["location"],[3,2,1])
        self.assertEqual(len(self.calls),2)
        self.assertIn("format",self.calls[0])

    def test_reject_remote_and_missing_models(self):
        with patch.object(ns, "request_json", self.fetch):
            for name in ("not-installed", "test:cloud", "server"):
                with self.assertRaises(ValueError):
                    ns.infer(dict(self.payload, model=name),None,False)
            self.details["remote_model"]="alias"
            with self.assertRaises(ValueError):
                ns.infer(self.payload,None,False)
            self.assertEqual(self.calls,[])


if __name__ == "__main__":
    unittest.main()
