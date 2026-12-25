"""Project file operations for the future autonomous agent."""
from pathlib import Path
import os
import tempfile

class Workspace:
    def __init__(self, root):
        self.root = Path(root).resolve()
        self.root.mkdir(parents=True, exist_ok=True)

    def resolve(self, name):
        relative = Path(name)
        if relative.is_absolute() or ".." in relative.parts:
            raise ValueError("Invalid project path")
        if any(p.startswith(".") for p in relative.parts):
            raise ValueError("Hidden paths are excluded")
        path = (self.root / relative).resolve()
        if not path.is_relative_to(self.root) or path == self.root:
            raise ValueError("Path outside workspace")
        return path

    def read(self, name):
        path = self.resolve(name)
        if path.stat().st_size > 256000:
            raise ValueError("File too large")
        return path.read_text(encoding="utf-8")

    def write(self, name, content):
        path = self.resolve(name)
        data = content.encode("utf-8")
        if len(data) > 256000:
            raise ValueError("File too large")
        path.parent.mkdir(parents=True, exist_ok=True)
        fd, tmp = tempfile.mkstemp(dir=path.parent)
        try:
            with os.fdopen(fd, "wb") as stream:
                stream.write(data)
            os.replace(tmp, path)
        finally:
            if os.path.exists(tmp):
                os.unlink(tmp)

    def list_files(self):
        result = []
        for path in self.root.rglob("*"):
            if len(result) >= 500:
                break
            relative = path.relative_to(self.root)
            if any(p.startswith(".") for p in relative.parts):
                continue
            if path.is_file() and not path.is_symlink() and path.resolve().is_relative_to(self.root):
                result.append(str(relative))
        return sorted(result)
