"""Replay one tool request under two retry policies in isolated SQLite stores."""
import sqlite3
from contextlib import closing
from typing import Literal
from uuid import uuid4

from fastapi import FastAPI, Response
from pydantic import BaseModel, ConfigDict, Field

app = FastAPI(docs_url=None, redoc_url=None, openapi_url=None)


class Run(BaseModel):
    model_config = ConfigDict(extra="forbid", str_strip_whitespace=True)
    scenario: Literal["timeout", "wrong", "missing", "partial", "delayed", "ok"]
    repo: Literal["web", "api"]
    title: str = Field(min_length=1, max_length=80)


def inspect(intent, rows):
    """Decide from observed records alone, without knowing which fault ran."""
    matches = [row for row in rows if row["request_key"] == intent["request_key"]]
    if not matches:
        return "unresolved"
    if len(matches) > 1:
        return "duplicate"
    task = matches[0]
    if task["repo"] != intent["repo"]:
        return "wrong_repository"
    if task["title"] != intent["title"]:
        return "title_mismatch"
    return "verified"


def create(db, intent, scenario):
    if scenario == "missing":
        return  # Accepted into a simulated queue, no observable write.
    repo = intent["repo"]
    if scenario == "wrong":
        repo = "api" if repo == "web" else "web"
    title = "" if scenario == "partial" else intent["title"]
    with db:
        db.execute("INSERT INTO tasks(request_key, repo, title, visible) VALUES(?,?,?,?)",
                   (intent["request_key"], repo, title, scenario != "delayed"))
    if scenario == "timeout":
        raise TimeoutError("Acknowledgement lost after commit")


def replay(db, intent, scenario, retry):
    db.execute("""CREATE TABLE tasks (
        id INTEGER PRIMARY KEY, request_key TEXT NOT NULL,
        repo TEXT NOT NULL, title TEXT NOT NULL, visible INTEGER NOT NULL
    )""")
    trace = []
    for attempt in range(1, 3):
        try:
            create(db, intent, scenario)
            trace.append(f"Attempt {attempt} · Accepted")
            break
        except TimeoutError:
            trace.append(f"Attempt {attempt} · Timed out")
            if not retry:
                break

    for check in range(1, 3):
        if check == 2 and scenario == "delayed":
            # Deterministic visibility boundary instead of sleeping in a request.
            with db:
                db.execute("UPDATE tasks SET visible = 1 WHERE request_key = ?",
                           (intent["request_key"],))
        rows = [dict(row) for row in db.execute(
            "SELECT id, request_key, repo, title FROM tasks WHERE request_key = ? AND visible = 1 ORDER BY id",
            (intent["request_key"],))]
        verdict = inspect(intent, rows)
        trace.append(f"Read {check} · {len(rows)} visible")
        if verdict != "unresolved":
            break

    return {"attempts": attempt, "trace": trace, "rows": rows, "verdict": verdict}


def run_policy(intent, scenario, retry):
    with closing(sqlite3.connect(":memory:")) as db:
        db.row_factory = sqlite3.Row
        return replay(db, intent, scenario, retry)


@app.post("/api/verify")
def verify(run: Run, response: Response):
    response.headers["Cache-Control"] = "no-store"
    intent = {"request_key": uuid4().hex, "repo": run.repo, "title": run.title}
    return {"intent": intent, "scenario": run.scenario,
            "blind": run_policy(intent, run.scenario, retry=True),
            "checked": run_policy(intent, run.scenario, retry=False)}
