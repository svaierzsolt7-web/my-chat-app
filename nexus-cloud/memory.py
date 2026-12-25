"""Persistent project notes with local full-text retrieval."""
import sqlite3

class Memory:
    def __init__(self, path):
        self.path = path
        with sqlite3.connect(path) as db:
            db.execute("CREATE VIRTUAL TABLE IF NOT EXISTS notes USING fts5(project UNINDEXED, source UNINDEXED, body)")

    def add(self, project, source, body):
        if not body or len(body)>100000:
            raise ValueError("Invalid note length")
        with sqlite3.connect(self.path) as db:
            db.execute("INSERT INTO notes(project,source,body) VALUES (?,?,?)",(project,source,body))

    def search(self, project, query):
        terms = [t for t in query.split() if t.isalnum()][:12]
        if not terms:
            return []
        expression = " OR ".join('"'+t+'"' for t in terms)
        with sqlite3.connect(self.path) as db:
            return db.execute("SELECT source, snippet(notes,2,'[',']',' ... ',40) FROM notes WHERE notes MATCH ? AND project=? ORDER BY rank LIMIT 10",(expression,project)).fetchall()
