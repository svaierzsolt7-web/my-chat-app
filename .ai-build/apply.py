"""The source is already in this release. Check the build inputs before bundling."""
import json
from pathlib import Path

version = json.loads(Path(".ai-build/trigger.json").read_text())["version"]
if json.loads(Path("version.json").read_text())["version"] != version:
    raise SystemExit("Unexpected release version")
if not Path("supabase/functions/nexus-ai-research/repo-check.ts").is_file():
    raise SystemExit("Missing repository checker")
