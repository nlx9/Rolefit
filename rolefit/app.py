"""Rolefit web app. Run with the project's Python interpreter."""
from io import BytesIO
from pathlib import Path
import re
import sys
from urllib.request import urlopen
import webbrowser
from zipfile import ZipFile

from flask import Flask, jsonify, request
from waitress import create_server
from fetch_data import prepare_data

from matching import catalog, classifier, examples, job_details, parse_resume, predict, recommend, report
from coach import coach, insights
from career import register, layout
from train import MODEL, train

HOST = "127.0.0.1"
PORT = 8739
URL = f"http://{HOST}:{PORT}"
MAX_FILE = 5 * 1024 * 1024
MAX_TEXT = 30000
app = Flask(__name__, static_folder="static", static_url_path="/static")
app.config.update(MAX_CONTENT_LENGTH=MAX_FILE + 65536, TRUSTED_HOSTS=["127.0.0.1", "localhost"])


@app.after_request
def headers(response):
    response.headers["X-Content-Type-Options"] = "nosniff"
    response.headers["Content-Security-Policy"] = (
        "default-src 'self'; object-src 'none'; frame-ancestors 'none'; base-uri 'none'; style-src 'self' 'unsafe-inline'"
    )
    if request.path.startswith("/api/"):
        response.headers["Cache-Control"] = "no-store"
    return response


@app.get("/")
def home():
    return app.send_static_file("index.html")


@app.get("/api/health")
def health():
    return "rolefit"


@app.get("/api/sample")
def sample():
    return examples()


@app.get("/api/jobs")
def jobs():
    term = request.args.get("q", "").strip().casefold()[:100]
    choices = {}
    for job in catalog():
        if term in (job["title"] + " " + " ".join(job["skills"])).casefold():
            choices.setdefault(job["title"], job)
    return jsonify(sorted(choices.values(), key=lambda job: job["title"]))


def read_file(data, extension):
    if extension == ".txt":
        return data.decode("utf-8-sig")
    if extension == ".pdf":
        from pypdf import PdfReader
        doc = PdfReader(BytesIO(data))
        if doc.is_encrypted or len(doc.pages) > 20:
            raise ValueError("pdf")
        return "\n".join(page.extract_text() or "" for page in doc.pages)
    from docx import Document
    with ZipFile(BytesIO(data)) as doc:
        if sum(item.file_size for item in doc.infolist()) > 30 * 1024 * 1024:
            raise ValueError("docx")
    doc = Document(BytesIO(data))
    lines = [p.text for p in doc.paragraphs]
    for table in doc.tables:
        lines.extend(cell.text for row in table.rows for cell in row.cells)
    return "\n".join(lines)


def validate(text):
    if not isinstance(text, str) or len(text.strip()) < 20:
        return "short"
    if len(text) > MAX_TEXT:
        return "long"
    if len(re.findall(r"[a-zA-Z]{2,}", text)) < 4:
        return "english"
    return None


register(app, validate)


@app.errorhandler(413)
def large_file(_):
    return {"error": "size"}, 413


@app.post("/api/parse")
def parse():
    file = request.files.get("file")
    suffix = Path(file.filename or "").suffix.lower() if file else ""
    if suffix not in {".pdf", ".docx", ".txt"}:
        return {"error": "format"}, 400
    data = file.read(MAX_FILE + 1)
    if len(data) > MAX_FILE:
        return {"error": "size"}, 413
    try:
        text = read_file(data, suffix).strip().replace("\r\n", "\n").replace("\r", "\n")
    except Exception:
        return {"error": "unreadable"}, 422
    error = validate(text)
    if error:
        return {"error": "unreadable" if error == "short" else error}, 422
    feedback = coach(text)
    try:
        structure = layout(data, suffix)
    except Exception:
        structure = {"kind": suffix[1:].upper()}
    return {"text": text, "profile": feedback["profile"], "feedback": feedback, "layout": structure}


@app.post("/api/coach")
def writing_review():
    body = request.get_json(silent=True)
    if not isinstance(body, dict):
        return {"error": "short"}, 400
    resume = body.get("resume")
    job = body.get("job", "")
    error = validate(resume)
    if error:
        return {"error": error, "field": "resume"}, 422
    if job and validate(job):
        return {"error": validate(job), "field": "job"}, 422
    return coach(resume, job or "")


@app.post("/api/analyze")
def analyze():
    body = request.get_json(silent=True)
    if not isinstance(body, dict):
        return {"error": "short"}, 400
    resume = body.get("resume")
    error = validate(resume)
    if error:
        return {"error": error, "field": "resume"}, 422
    if body.get("mode") == "discover":
        return {"results": recommend(resume)}
    job = body.get("job")
    error = validate(job)
    if error:
        return {"error": error, "field": "job"}, 422
    pair = report(parse_resume(resume), job_details(job), predict(resume, [job])[0])
    insights(resume, job, pair)
    return {"results": [pair]}


if __name__ == "__main__":
    launch = "--open" in sys.argv
    if launch:
        try:
            with urlopen(URL + "/api/health", timeout=1) as response:
                if response.read(20) == b"rolefit":
                    webbrowser.open(URL)
                    sys.exit(0)
        except OSError:
            pass
    prepare_data()
    if not MODEL.is_file():
        train()
    classifier()
    server = create_server(app, host=HOST, port=PORT, max_request_body_size=MAX_FILE + 1048576)
    if launch:
        webbrowser.open(URL)
    print(f"Rolefit is running at {URL}", flush=True)
    server.run()
