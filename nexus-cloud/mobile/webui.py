from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
import json, threading, secrets
from chat import ask
import chat
import sqlite3
chat.db.close()
chat.db = sqlite3.connect(Path.home()/".nexus/chat.sqlite",check_same_thread=False)
lock=threading.Lock()
csrf=secrets.token_hex(32)
HTML="""<!doctype html><html><meta name="viewport" content="width=device-width,initial-scale=1"><title>Nexus Mobile</title><style>body{background:#101318;color:#eee;font:16px system-ui;margin:20px}main{max-width:700px;margin:auto}textarea{width:95%;background:#202630;color:white;padding:12px;border:1px solid #444;border-radius:12px}button{padding:12px 24px;background:#5266dd;color:white;border:0;border-radius:10px}pre{white-space:pre-wrap;overflow-wrap:anywhere;background:#202630;padding:15px;border-radius:12px}</style><main><h1>Nexus AI</h1><p>Local inference • Private memory</p><section id="log"></section><form id="form"><textarea id="prompt" required placeholder="Ask Nexus to write code..." rows="4"></textarea><button id="send">Send</button></form></main><script>
const form=document.querySelector('#form'),log=document.querySelector('#log'),promptBox=document.querySelector('#prompt'),send=document.querySelector('#send');
function add(s){const p=document.createElement('pre');p.textContent=s;log.append(p)}
form.onsubmit=async e=>{e.preventDefault();const p=promptBox.value;promptBox.value='';add('You: '+p);send.disabled=true;try{const r=await fetch('/chat',{method:'POST',headers:{'Content-Type':'application/json','X-Nexus-CSRF':'TOKEN'},body:JSON.stringify({prompt:p})});const j=await r.json();add(j.answer||j.error)}catch(e){add(String(e))}finally{send.disabled=false}};
</script></html>"""
class Handler(BaseHTTPRequestHandler):
    def reply(self,status,data,kind):
        self.send_response(status);self.send_header("Content-Type",kind);self.send_header("Cache-Control","no-store");self.send_header("Content-Length",str(len(data)));self.end_headers();self.wfile.write(data)
    def do_GET(self):
        if self.path!="/": return self.reply(404,b"Not found","text/plain")
        self.reply(200,HTML.replace("TOKEN",csrf).encode(),"text/html; charset=utf-8")
    def do_POST(self):
        if self.path!="/chat" or self.headers.get("X-Nexus-CSRF")!=csrf or self.headers.get("Host")!="127.0.0.1:8090": return self.reply(403,b"{}","application/json")
        try:
            n=int(self.headers.get("Content-Length","0"))
            if not 0<n<=16000: raise ValueError("Invalid request size")
            prompt=json.loads(self.rfile.read(n))["prompt"]
            if not isinstance(prompt,str) or not prompt.strip(): raise ValueError("Invalid prompt")
            with lock: answer=ask(prompt)
            result={"answer":answer}
        except Exception as exc: result={"error":str(exc)}
        self.reply(200,json.dumps(result).encode(),"application/json")
if __name__=="__main__":
    ThreadingHTTPServer(("127.0.0.1",8090),Handler).serve_forever()
