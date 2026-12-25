import os, sqlite3, threading, time
from pathlib import Path
import json
from agent import develop
from model_runtime import load_model
from memory import Memory
from research import fetch_reference
from urllib.parse import urlsplit
from workspace import Workspace
from fastapi.responses import PlainTextResponse, StreamingResponse
import io
import zipfile
from fastapi import FastAPI, HTTPException, Depends
from fastapi.security import HTTPBearer, HTTPAuthorizationCredentials
from fastapi.responses import HTMLResponse
from pydantic import BaseModel, Field
import secrets

app = FastAPI(title="Nexus AI Cloud")
db = os.getenv("NEXUS_DB", "nexus.db")
token = os.environ["NEXUS_TOKEN"]
if len(token) < 32:
    raise RuntimeError("NEXUS_TOKEN must contain at least 32 characters")
auth = HTTPBearer()
worker_state = {"ready": False, "error": None}
def authorize(c: HTTPAuthorizationCredentials = Depends(auth)):
    if not secrets.compare_digest(c.credentials, token):
        raise HTTPException(403, "Invalid token")

def connect():
    return sqlite3.connect(db, timeout=30)
with connect() as c:
    c.execute("CREATE TABLE IF NOT EXISTS tasks(id INTEGER PRIMARY KEY, prompt TEXT NOT NULL, status TEXT NOT NULL, result TEXT)")
    if "conversation" not in [row[1] for row in c.execute("PRAGMA table_info(tasks)")]:
        c.execute("ALTER TABLE tasks ADD COLUMN conversation TEXT NOT NULL DEFAULT 'default'")
    c.execute("UPDATE tasks SET status='queued' WHERE status='running'")

class Task(BaseModel):
    conversation: str = Field(default="default", pattern=r"^[a-zA-Z0-9_-]{1,64}$")
    prompt: str = Field(min_length=1, max_length=24000)

@app.get("/health")
def health():
    return {"ready": worker_state["ready"]}

@app.get("/status", dependencies=[Depends(authorize)])
def status():
    with connect() as c:
        counts = dict(c.execute("SELECT status,count(*) FROM tasks GROUP BY status"))
    return {"worker":dict(worker_state),"tasks":counts}

@app.post("/tasks", dependencies=[Depends(authorize)])
def submit(task: Task):
    if task.prompt.startswith("/continue "):
        try:
            parts = task.prompt.split(" ",2)
            project_workspace(int(parts[1]))
            if not parts[2].strip():
                raise ValueError()
        except (ValueError, IndexError):
            raise HTTPException(400,"Use /continue PROJECT_ID instructions")
    with connect() as c:
        c.execute("BEGIN IMMEDIATE")
        if c.execute("SELECT count(*) FROM tasks WHERE status IN ('queued','running')").fetchone()[0] >= 20:
            raise HTTPException(429, "Task queue full")
        cur = c.execute("INSERT INTO tasks(prompt,status,conversation) VALUES (?, 'queued',?)", (task.prompt,task.conversation))
        return {"id": cur.lastrowid}

@app.get("/tasks", dependencies=[Depends(authorize)])
def tasks():
    with connect() as c:
        c.row_factory = sqlite3.Row
        return [dict(row) for row in c.execute("SELECT * FROM tasks ORDER BY id DESC LIMIT 100")]

RESEARCH_CURRICULUM = (
    "https://docs.python.org/3/tutorial/classes.html",
    "https://docs.python.org/3/library/asyncio.html",
    "https://luau.org/syntax",
    "https://create.roblox.com/docs/scripting",
    "https://docs.blender.org/api/current/info_quickstart.html",
    "https://developer.mozilla.org/en-US/docs/Web/JavaScript/Guide",
    "https://www.sqlite.org/lang.html",
)

def schedule_research():
    if os.getenv("NEXUS_IDLE_RESEARCH","0") != "1":
        return
    with connect() as c:
        c.execute("BEGIN IMMEDIATE")
        if c.execute("SELECT 1 FROM tasks WHERE status IN ('queued','running') LIMIT 1").fetchone():
            return
        for url in RESEARCH_CURRICULUM:
            prompt = "/research " + url
            if not c.execute("SELECT 1 FROM tasks WHERE prompt=? LIMIT 1",(prompt,)).fetchone():
                c.execute("INSERT INTO tasks(prompt,status) VALUES (?, 'queued')",(prompt,))
                break

def worker():
    try:
        model = load_model()
    except Exception as exc:
        worker_state["error"] = type(exc).__name__
        return
    worker_state["ready"] = True
    while True:
        with connect() as c:
            c.execute("BEGIN IMMEDIATE")
            row = c.execute("SELECT id,prompt,conversation FROM tasks WHERE status='queued' ORDER BY id LIMIT 1").fetchone()
            if row:
                c.execute("UPDATE tasks SET status='running' WHERE id=?", (row[0],))
        if not row:
            schedule_research()
            time.sleep(2)
            continue
        try:
            if row[1].startswith("/research "):
                url = row[1][10:].strip()
                reference = fetch_reference(url)
                Memory(db).add("global",reference["source"],reference["text"])
                result = json.dumps({"source":reference["source"],"characters":len(reference["text"])})
                with connect() as c:
                    c.execute("UPDATE tasks SET status='completed',result=? WHERE id=?", (result,row[0]))
                continue
            if row[1].startswith("/continue "):
                parts = row[1].split(" ",2)
                project_id = int(parts[1])
                ws = project_workspace(project_id)
                objective = parts[2]
                refs = Memory(db).search(str(project_id),objective) + Memory(db).search("global",objective)
                result = json.dumps(develop(model,ws.root,objective,references=refs))
                with connect() as c:
                    c.execute("UPDATE tasks SET status='completed',result=? WHERE id=?", (result,row[0]))
                continue
            if row[1].startswith("/build "):
                result = json.dumps(develop(model, Path(db).resolve().parent / "projects" / str(row[0]), row[1][7:], references=Memory(db).search("global",row[1][7:])))
                with connect() as c:
                    c.execute("UPDATE tasks SET status='completed',result=? WHERE id=?", (result,row[0]))
                continue
            with connect() as c:
                history = c.execute("SELECT prompt,result FROM tasks WHERE conversation=? AND id<? AND status='completed' AND substr(prompt,1,1)!='/' ORDER BY id DESC LIMIT 4",(row[2],row[0])).fetchall()
            messages = [{"role":"system","content":"You are Nexus, a software engineering assistant. Produce precise code and tests. Do not claim to have executed tools."}]
            for prompt, answer in reversed(history):
                messages.extend([{"role":"user","content":prompt[:1000]},{"role":"assistant","content":(answer or "")[:1000]}])
            messages.append({"role":"user","content":row[1]})
            response = model.create_chat_completion(messages=messages,max_tokens=2048)
            result = response["choices"][0]["message"]["content"]
            status = "completed"
        except Exception as e:
            result, status = str(e), "failed"
        with connect() as c:
            c.execute("UPDATE tasks SET status=?,result=? WHERE id=?", (status,result,row[0]))

def project_workspace(task_id):
    with connect() as c:
        row = c.execute("SELECT prompt FROM tasks WHERE id=?", (task_id,)).fetchone()
    if not row or not row[0].startswith("/build "):
        raise HTTPException(404, "Project not found")
    return Workspace(Path(db).resolve().parent / "projects" / str(task_id))

@app.get("/projects/{task_id}/files", dependencies=[Depends(authorize)])
def project_files(task_id: int):
    return project_workspace(task_id).list_files()

@app.get("/projects/{task_id}/file", dependencies=[Depends(authorize)], response_class=PlainTextResponse)
def project_file(task_id: int, path: str):
    try:
        return project_workspace(task_id).read(path)
    except (ValueError, OSError):
        raise HTTPException(404, "File unavailable")

@app.get("/projects/{task_id}/download", dependencies=[Depends(authorize)])
def download_project(task_id: int):
    ws = project_workspace(task_id)
    buffer = io.BytesIO()
    total = 0
    with zipfile.ZipFile(buffer, "w", compression=zipfile.ZIP_DEFLATED) as archive:
        for name in ws.list_files():
            try:
                data = ws.read(name).encode("utf-8")
            except (ValueError, OSError):
                raise HTTPException(409, "Project contains an unreadable file")
            total += len(data)
            if total > 10000000:
                raise HTTPException(413, "Project export exceeds size limit")
            archive.writestr(name, data)
    buffer.seek(0)
    return StreamingResponse(buffer, media_type="application/zip", headers={"Content-Disposition":f'attachment; filename="nexus-project-{task_id}.zip"'})

class Reference(BaseModel):
    url: str = Field(max_length=2048)

@app.post("/projects/{task_id}/research", dependencies=[Depends(authorize)])
def research(task_id: int, reference: Reference):
    project_workspace(task_id)
    try:
        result = fetch_reference(reference.url)
        Memory(db).add(str(task_id),result["source"],result["text"])
        return {"source":result["source"],"characters":len(result["text"])}
    except (ValueError, OSError):
        raise HTTPException(400,"Reference unavailable or not allowed")

class Note(BaseModel):
    body: str = Field(min_length=1, max_length=100000)
    source: str = Field(default="owner", max_length=256)

@app.post("/projects/{task_id}/memory", dependencies=[Depends(authorize)])
def add_note(task_id: int, note: Note):
    project_workspace(task_id)
    Memory(db).add(str(task_id), note.source, note.body)
    return {"saved": True}

@app.get("/projects/{task_id}/memory", dependencies=[Depends(authorize)])
def search_notes(task_id: int, q: str):
    project_workspace(task_id)
    return Memory(db).search(str(task_id), q)

@app.on_event("startup")
def start():
    threading.Thread(target=worker, daemon=True).start()

@app.get("/", response_class=HTMLResponse)
def home():
    return Path(__file__).with_name("index.html").read_text()
