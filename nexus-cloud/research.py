import urllib.request
from urllib.parse import urlsplit
from html.parser import HTMLParser

HOSTS = {"docs.python.org", "create.roblox.com", "luau.org", "docs.blender.org", "developer.mozilla.org", "www.sqlite.org"}

def validate(url):
    p = urlsplit(url)
    if p.scheme != "https" or p.hostname not in HOSTS or p.username or p.password or p.port not in (None,443):
        raise ValueError("Documentation URL not allowed")
    return url

class Redirect(urllib.request.HTTPRedirectHandler):
    def redirect_request(self, req, fp, code, msg, headers, newurl):
        return super().redirect_request(req, fp, code, msg, headers, validate(newurl))

class Extract(HTMLParser):
    def __init__(self):
        super().__init__()
        self.parts = []
        self.hidden = 0
    def handle_starttag(self, tag, attrs):
        if tag in ("script","style","noscript"):
            self.hidden += 1
    def handle_endtag(self, tag):
        if tag in ("script","style","noscript"):
            self.hidden = max(0,self.hidden-1)
    def handle_data(self, data):
        if not self.hidden and data.strip():
            self.parts.append(data.strip())

def fetch_reference(url):
    opener = urllib.request.build_opener(urllib.request.ProxyHandler({}), Redirect())
    request = urllib.request.Request(validate(url),headers={"User-Agent":"NexusDocumentation/0.1","Accept":"text/html,text/plain"})
    with opener.open(request,timeout=10) as response:
        if response.headers.get_content_type() not in ("text/html","text/plain"):
            raise ValueError("Unsupported content")
        raw = response.read(512001)
        if len(raw)>512000:
            raise ValueError("Response too large")
        parser = Extract()
        parser.feed(raw.decode(response.headers.get_content_charset() or "utf-8",errors="replace"))
        return {"source":response.geturl(),"text":"\n".join(parser.parts)[:24000]}
