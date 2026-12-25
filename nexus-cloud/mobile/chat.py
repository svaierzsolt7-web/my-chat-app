import json, sqlite3, urllib.request
from pathlib import Path
home = Path.home()/".nexus"
home.mkdir(mode=0o700, exist_ok=True)
db = sqlite3.connect(home/"chat.sqlite")
db.execute("CREATE TABLE IF NOT EXISTS messages (id INTEGER PRIMARY KEY, role TEXT, content TEXT)")
token = (home/"token").read_text().strip()
def ask(prompt):
    history = db.execute("SELECT role,content FROM messages ORDER BY id DESC LIMIT 8").fetchall()[::-1]
    messages = [{"role":"system","content":"You are Nexus, a coding assistant. Write secure, maintainable code. Never claim to have executed tools you cannot access."}]
    messages += [{"role":r,"content":c[:1500]} for r,c in history]
    messages.append({"role":"user","content":prompt})
    req = urllib.request.Request("http://127.0.0.1:8080/v1/chat/completions", data=json.dumps({"messages":messages,"max_tokens":512,"temperature":0.2}).encode(),headers={"Authorization":"Bearer "+token,"Content-Type":"application/json"})
    with urllib.request.urlopen(req,timeout=600) as response:
        answer=json.load(response)["choices"][0]["message"]["content"]
    with db:
        db.executemany("INSERT INTO messages(role,content) VALUES (?,?)",[("user",prompt),("assistant",answer)])
    return answer
if __name__=="__main__":
    while True:
        try:
            prompt=input("You: ").strip()
            if prompt=="/quit": break
            if prompt: print("Nexus:",ask(prompt))
        except (EOFError,KeyboardInterrupt): break
        except Exception as exc: print("Error:",exc)
