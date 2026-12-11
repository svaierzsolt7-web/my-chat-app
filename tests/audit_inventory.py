"""Conservative source inventory: candidates for testing, not a functionality certification."""
import json
import re
from collections import Counter
from html.parser import HTMLParser
from pathlib import Path
from urllib.parse import urlsplit

ROOT = Path(__file__).resolve().parents[1]
OUT = ROOT / "audit-artifacts" / "inventory"
OUT.mkdir(parents=True, exist_ok=True)

class PageInventory(HTMLParser):
    def __init__(self):
        super().__init__()
        self.ids = []
        self.controls = []
        self.assets = []
    def handle_starttag(self, tag, attrs):
        a = dict(attrs)
        if a.get("id"):
            self.ids.append(a["id"])
        if tag in {"button","input","select","textarea","summary","a","label"} or a.get("role") in {"button","switch","tab"}:
            self.controls.append({"tag":tag,"line":self.getpos()[0],"id":a.get("id"),
                "name":a.get("aria-label") or a.get("title") or a.get("name"),
                "for":a.get("for"),"role":a.get("role"),"type":a.get("type")})
        for key in ("src","href","srcset"):
            v=a.get(key)
            if not v:
                continue
            for raw in ([x.strip().split()[0] for x in v.split(",") if x.strip()] if key=="srcset" else [v]):
                p=urlsplit(raw)
                if not p.scheme and not p.netloc and p.path:
                    self.assets.append({"line":self.getpos()[0],"path":p.path,"exists":(ROOT / p.path).exists()})

pages={}
for file in sorted(ROOT.glob("*.html")):
    parser=PageInventory()
    parser.feed(file.read_text(encoding="utf-8"))
    pages[file.name]={"controls":parser.controls,"duplicate_ids":[k for k,v in Counter(parser.ids).items() if v>1],
                      "assets":parser.assets,"ids":parser.ids}

# Calls with a literal first or second argument only; expressions, templates and dynamically
# generated data require the runtime inventory and manual interaction coverage.
patterns={
    "dialogs":r"\b(?:modal|nxHubPanel|nxCommunityPanel|nxUiSettingsHub)\(\s*(['\"])(.*?)\1",
    "buttons":r"\bbtn\(\s*(['\"])(.*?)\1",
    "actions":r"\b(?:action|field|check)\(\s*[^,\n]+,\s*(['\"])(.*?)\1",
    "dom_id_references":r"\$\(\s*(['\"])([\w-]+)\1\s*\)",
    "rpc_names":r"\brpc\(\s*(['\"])(nx_\w+)\1",
}
modules={}
for file in sorted(ROOT.glob("*.js")):
    raw=file.read_text(encoding="utf-8")
    matches={k:[{"label":m.group(2),"line":raw.count("\n",0,m.start())+1}
                for m in re.finditer(pattern,raw)] for k,pattern in patterns.items()}
    modules[file.name]={"bytes":file.stat().st_size,"candidates":matches,
                        "event_listener_sites":len(re.findall(r"\.addEventListener\(",raw)),
                        "interval_sites":len(re.findall(r"\bsetInterval\(",raw))}
css={f.name:{"bytes":f.stat().st_size} for f in sorted(ROOT.glob("*.css"))}
migrations=[str(f.relative_to(ROOT)) for f in sorted((ROOT/"supabase"/"migrations").glob("*.sql"))]
summary={"html_pages":len(pages),"javascript_files":len(modules),"css_files":len(css),
         "static_controls":sum(len(x["controls"]) for x in pages.values()),
         "literal_dialog_candidates":sum(len(x["candidates"]["dialogs"]) for x in modules.values()),
         "literal_button_candidates":sum(len(x["candidates"]["buttons"]) for x in modules.values()),
         "literal_action_field_candidates":sum(len(x["candidates"]["actions"]) for x in modules.values()),
         "migration_files":len(migrations),"root_js_bytes":sum(x["bytes"] for x in modules.values()),
         "root_css_bytes":sum(x["bytes"] for x in css.values())}
report={"scope":"Static candidates; dynamic UI and backend behavior are NOT certified by this inventory.",
        "summary":summary,"pages":pages,"modules":modules,"css":css,"migrations":migrations}
(OUT/"source-inventory.json").write_text(json.dumps(report,indent=2))
print("SOURCE INVENTORY "+json.dumps(summary))
