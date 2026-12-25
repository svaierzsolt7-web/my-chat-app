import ast
import json
from workspace import Workspace

def verify(root):
    ws = Workspace(root)
    results = []
    for name in ws.list_files():
        if not name.endswith((".py", ".json")):
            continue
        try:
            source = ws.read(name)
            if name.endswith(".py"):
                ast.parse(source, filename=name)
            else:
                json.loads(source)
            results.append({"path":name,"ok":True})
        except (ValueError, SyntaxError, OSError) as exc:
            results.append({"path":name,"ok":False,"error":str(exc)})
    return {"kind":"static_syntax_only","files":results,"ok":all(r["ok"] for r in results)}
