"""Local CV parsing, one-pair classification and retrieval over the Kaggle catalogue."""
import csv
from functools import lru_cache
import re

import joblib
import numpy as np
import pandas as pd
from sklearn.feature_extraction.text import TfidfVectorizer

from features import CV, JD, LABEL, CV_TITLE, JOB_TITLE, SKILL_PATTERNS, YEARS, clean, required_section, transform
from train import DATA, MODEL

# Extra dictionary entries are for the skill report and retrieval only. The
# inputs of the classifier use the exact same vocabulary as the notebook.
DISPLAY = {
    "aws": "AWS", "sql": "SQL", "postgresql": "PostgreSQL", "node.js": "Node.js",
    "typescript": "TypeScript", "javascript": "JavaScript", "power bi": "Power BI",
    "pytorch": "PyTorch", "tensorflow": "TensorFlow", "seo": "SEO", ".net": ".NET",
}
ADDITIONAL = {
    "Statistical Modeling": r"statistical modell?ing", "Azure": "azure", "GCP": "gcp|google cloud",
    "Pandas": "pandas", "NumPy": "numpy", "Scikit-learn": "scikit-learn|sklearn", "NLP": "nlp|natural language processing",
    "Airflow": "airflow", "Spark": r"(?:apache )?spark|pyspark", "MongoDB": "mongodb", "MySQL": "mysql",
    "Redis": "redis", "Kafka": "kafka", "GraphQL": "graphql", "REST": r"rest(?:ful)?(?: apis?)?",
    "Angular": "angular", "Vue.js": r"vue(?:\.js)?", "Django": "django", "Flask": "flask",
    "FastAPI": "fastapi", "HTML": "html5?", "CSS": "css3?", "Tailwind": "tailwind(?: css)?",
    "UX": "ux|user experience", "UI": "ui|user interface",
    "CI/CD": r"ci\s*/\s*cd", "Jenkins": "jenkins", "Ansible": "ansible", "Prometheus": "prometheus",
    "Grafana": "grafana", "Bash": "bash", "Spring Boot": "spring boot", "Rust": "rust",
    "Go": "golang|go programming", "PHP": "php", "Ruby": "ruby", "Swift": "swift(?:ui)?", "Kotlin": "kotlin",
    "React Native": "react native", "Flutter": "flutter", "Android": "android", "iOS": "ios",
    "Gradle": "gradle", "SQLite": "sqlite", "Snowflake": "snowflake", "PowerPoint": "powerpoint",
    "Computer Vision": "computer vision", "MLflow": "mlflow", "ETL": "etl", "Hadoop": "hadoop",
}
ENTITIES = {DISPLAY.get(k, k.title()): pat for k, pat in SKILL_PATTERNS.items()}
ENTITIES.update({key: re.compile(r"(?<![\w+#])(?:" + expr + r")(?![\w+#])", re.I)
                 for key, expr in ADDITIONAL.items()})
DEGREE = re.compile(r"\b(?:bachelor(?:'s)?|master(?:'s)?|ph\.?d|b\.?sc|m\.?sc|mba|b\.?tech)\b", re.I)
ROLE = re.compile(r"\b(?:engineer|scientist|analyst|developer|architect|manager|specialist|designer|administrator|consultant|lead|programmer|researcher|intern|accountant|marketer|writer)\b", re.I)


def entities(text):
    return {key for key, pattern in ENTITIES.items() if pattern.search(text)}


def years(text):
    match = YEARS.search(text) or re.search(r"\b(\d{1,2})\+?\s*yrs?\b", text, re.I)
    return int(match[1]) if match else None


def title(text, is_job):
    match = (JOB_TITLE if is_job else CV_TITLE).search(text[:180])
    if match and len(match[1]) < 85:
        return match[1]
    for line in text.splitlines()[:12]:
        line = re.sub(r"^(?:title|role|job title|position)\s*:\s*", "", line.strip(), flags=re.I)
        line = re.sub(r"^(?:we are (?:hiring|looking for)|seeking|hiring) (?:an? )?", "", line, flags=re.I)
        line = re.split(r"[,;|•]|\.\s|\s+(?:with|to join|at|for|who|required|responsible for)\s+", line, 1, flags=re.I)[0]
        if len(line) <= 75 and ROLE.search(line) and "@" not in line:
            return line.strip(" -:")
    return ""


def parse_resume(text):
    cv = clean(text)
    return {
        "role": title(text, False), "years": years(cv), "skills": sorted(entities(cv)),
        "education": list(dict.fromkeys(m.group() for m in DEGREE.finditer(cv)))[:5],
    }


def job_details(text):
    job = clean(text)
    # The Kaggle templates mark a precise section. For a user's free-form
    # description, consider all lines, including multi-line bullet lists.
    template = JOB_TITLE.search(job[:200])
    section = required_section(job) if template else ""
    return {"title": title(text, True), "years": years(job), "skills": sorted(entities(section or job))}


@lru_cache(maxsize=1)
def catalog():
    items = []
    seen = set()
    with DATA.open(encoding="utf-8-sig", newline="") as source:
        for row in csv.DictReader(source):
            text = row[JD]
            if text not in seen:
                seen.add(text)
                items.append({**job_details(text), "description": text, "id": len(items)})
    return items


@lru_cache(maxsize=1)
def examples():
    with DATA.open(encoding="utf-8-sig", newline="") as source:
        for row in csv.DictReader(source):
            if row[LABEL] == "high" and "Python" in row[JD] and "years" in row[JD]:
                return {"resume": row[CV], "job": row[JD]}
    raise ValueError("Example unavailable in this dataset.")


@lru_cache(maxsize=1)
def classifier():
    return joblib.load(MODEL)


def predict(resume, descriptions):
    model, state = classifier()
    frame = pd.DataFrame({CV: clean(resume), JD: [clean(text) for text in descriptions]})
    probabilities = model.predict_proba(transform(frame, state)[1])
    return [dict(zip(model.classes_, row.tolist())) for row in probabilities]


def report(profile, job, scores):
    required = set(job["skills"])
    known = set(profile["skills"])
    return {
        "profile": profile, "job": job, "label": max(scores, key=scores.get),
        "scores": {key: round(value * 100, 1) for key, value in scores.items()},
        "matched": sorted(known & required), "missing": sorted(required - known),
    }


@lru_cache(maxsize=1)
def index():
    vectorizer = TfidfVectorizer(stop_words="english", ngram_range=(1, 2), sublinear_tf=True)
    matrix = vectorizer.fit_transform(
        item["title"] + " " + " ".join(item["skills"]) + " " + item["description"] for item in catalog()
    )
    return vectorizer, matrix


def recommend(resume):
    profile = parse_resume(resume)
    items = catalog()
    vectorizer, matrix = index()
    query = " ".join([profile["role"], *profile["skills"], clean(resume)])
    similarity = (matrix @ vectorizer.transform([query]).T).toarray().ravel()
    skills = set(profile["skills"])
    # Ignore generic overlap with the boilerplate in the source descriptions.
    keywords = set(re.findall(r"[a-z]{3,}", query.lower())) - {
        "senior", "lead", "expert", "engineer", "developer", "specialist", "architect", "analyst"
    }
    ranking = []
    for i in np.argsort(-similarity):
        job = items[i]
        common = skills.intersection(job["skills"])
        role_terms = set(re.findall(r"[a-z]{3,}", job["title"].lower()))
        if common or (role_terms & keywords and similarity[i] > 0.025):
            coverage = len(common) / max(1, len(job["skills"]))
            relevance = float(similarity[i]) + 0.4 * coverage
            if job["years"] is not None and profile["years"] is not None:
                shortfall = max(job["years"] - profile["years"], 0)
                relevance -= min(shortfall * 0.06, 0.30)
            ranking.append((i, relevance))
    ranking.sort(key=lambda pair: pair[1], reverse=True)
    # Keep multiple different roles in the shortlist before model reranking.
    counts, candidates = {}, []
    for i, relevance in ranking:
        name = items[i]["title"]
        if counts.get(name, 0) >= 5:
            continue
        candidates.append((items[i], relevance))
        counts[name] = counts.get(name, 0) + 1
        if len(candidates) == 60:
            break
    if not candidates:
        return []
    scores = predict(resume, [job["description"] for job, _ in candidates])
    ranked = []
    for (job, relevance), votes in zip(candidates, scores):
        weight = votes["high"] + 0.5 * votes["medium"] + relevance
        ranked.append((weight, report(profile, job, votes)))
    picks = {}
    for _, result in sorted(ranked, key=lambda pair: pair[0], reverse=True):
        picks.setdefault(result["job"]["title"], result)
    return list(picks.values())[:5]
