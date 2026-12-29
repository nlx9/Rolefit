"""Text transformations shared by training and inference, from finalCode_Jupyter."""
from difflib import SequenceMatcher
from html import unescape
import re
import unicodedata

import numpy as np
import pandas as pd
from scipy.sparse import csr_matrix, hstack
from sklearn.feature_extraction import DictVectorizer
from sklearn.feature_extraction.text import TfidfVectorizer

CV = "resume_text"
JD = "job_description"
LABEL = "match_label"
LABELS = ["low", "medium", "high"]
SEED = 42


def clean(text):
    text = unicodedata.normalize("NFKC", unescape(str(text)))
    text = re.sub(
        r"(?i)\b[\w.%+-]+@[\w.-]+\.[a-z]{2,}\b|https?://\S+|www\.\S+",
        " ",
        text,
    )
    return " ".join(text.split())


ALIASES = {
    "python": ["python", "py3 engine", "py3", "python3"],
    "javascript": ["javascript", "js", "modern js", "typed javascript", "ecmascript"],
    "typescript": ["typescript", "ts", "typed javascript"],
    "react": ["react", "react.js", "reactjs", "frontend react framework"],
    "node.js": ["node", "node.js", "nodejs", "server-side runtime"],
    "sql": ["sql"],
    "postgresql": ["postgresql", "postgres", "relational db engine"],
    "aws": ["aws", "amazon web services", "aws cloud platform"],
    "kubernetes": ["kubernetes", "k8s", "container orchestration engine"],
    "docker": ["docker", "docker containers", "oci containers", "containerization"],
    "machine learning": ["machine learning", "ml"],
    "artificial intelligence": ["artificial intelligence", "ai", "genai", "predictive ai"],
    "deep learning": ["deep learning", "deep learning architectures"],
    "git": ["git", "github"],
    "java": ["java"],
    "c++": ["c++"],
    "c#": ["c#"],
    ".net": [".net"],
    "terraform": ["terraform", "infrastructure as code", "iac"],
    "excel": ["excel"],
    "tableau": ["tableau"],
    "power bi": ["power bi"],
    "figma": ["figma"],
    "seo": ["seo"],
    "pytorch": ["pytorch"],
    "tensorflow": ["tensorflow"],
    "linux": ["linux"],
}

SKILL_PATTERNS = {
    name: re.compile(
        r"(?<![\w+#])(?:"
        + "|".join(map(re.escape, sorted(aliases, key=len, reverse=True)))
        + r")(?![\w+#])",
        re.I,
    )
    for name, aliases in ALIASES.items()
}

TOKEN = re.compile(r"\.?[\w]+(?:[+#]+|(?:\.[\w]+)*)")
YEARS = re.compile(r"\b(\d{1,2})\+?\s+years?\b", re.I)
REQUIREMENTS = re.compile(
    r"deep knowledge in:|tools like|technical skills?:|required skills?:", re.I
)
CV_TITLE = re.compile(r"^(.+?)\s+(?:with\s+\d|bringing over\s+\d)", re.I)
JOB_TITLE = re.compile(
    r"^(?:We are looking for a|Seeking a skilled)\s+"
    r"(.+?)\s+(?:with a minimum|to join)",
    re.I,
)
CV_SKILLS = re.compile(
    r"(?:background includes:|competencies cover)\s*"
    r"(.+?)(?=\.\s+(?:Seeking|Proven)|$)",
    re.I,
)
PROFICIENCY = [
    re.compile(
        r"theoretical knowledge|self-taught|minor capacity|familiar with|exposure to",
        re.I,
    ),
    re.compile(
        r"production-grade|subject matter expert|architected|advanced optimization",
        re.I,
    ),
]


def skills(text):
    return {name for name, pattern in SKILL_PATTERNS.items() if pattern.search(text)}


def words(text):
    return set(TOKEN.findall(text.casefold()))


def required_section(job):
    match = REQUIREMENTS.search(job)
    if not match:
        return ""
    tail = job[match.end():].strip()
    return re.split(r"\.(?:\s|$)|\n|;", tail, maxsplit=1)[0].strip()


def pair_features(frame):
    basic_rows, extra_rows, categories = [], [], []

    for cv, job in frame[[CV, JD]].itertuples(index=False, name=None):
        requirements = required_section(job) or job
        all_cv_skills = skills(cv)
        required_skills = skills(requirements)
        cv_words, job_words = words(cv), words(requirements)

        cv_head = " ".join(cv.split()[:14])
        job_head = " ".join(job.split()[:14])
        cv_years_match, job_years_match = YEARS.search(cv), YEARS.search(job)
        cv_years = int(cv_years_match[1]) if cv_years_match else -1
        job_years = int(job_years_match[1]) if job_years_match else -1
        years_known = min(cv_years, job_years) >= 0
        years_gap = cv_years - job_years if years_known else 0

        overlap = len(all_cv_skills & required_skills)
        basic_rows.append([
            overlap, overlap / max(1, len(required_skills)),
            len(all_cv_skills), len(required_skills),
            len(cv_words & job_words) / max(1, len(job_words)),
            len(words(cv_head) & words(job_head)),
            years_gap, int(years_known), len(cv_words), len(words(job)),
        ])

        cv_title_match, job_title_match = CV_TITLE.search(cv), JOB_TITLE.search(job)
        cv_title = (cv_title_match[1] if cv_title_match else " ".join(cv.split()[:6]))
        job_title = (job_title_match[1] if job_title_match else " ".join(job.split()[:6]))
        cv_title, job_title = cv_title.casefold().strip(), job_title.casefold().strip()

        section_match = CV_SKILLS.search(cv)
        cv_skill_text = section_match[1] if section_match else cv
        cv_skills = skills(cv_skill_text)
        shared_skills = cv_skills & required_skills
        shared_words = words(cv_skill_text) & job_words

        cv_clauses = [part.strip().casefold() for part in cv_skill_text.split(",") if part.strip()]
        job_clauses = [part.strip().casefold() for part in requirements.split(",") if part.strip()]

        proficiency = [
            sum(bool(pattern.search(clause)) for clause in cv_clauses)
            for pattern in PROFICIENCY
        ]
        matched_proficiency = [
            sum(
                bool((skills(clause) & required_skills) and pattern.search(clause))
                for clause in cv_clauses
            )
            for pattern in PROFICIENCY
        ]

        extra_rows.append([
            cv_years, job_years, years_gap, len(cv_clauses), len(job_clauses),
            len(shared_skills), len(cv_skills), len(required_skills),
            len(shared_skills) / max(1, len(required_skills)),
            len(shared_skills) / max(1, len(cv_skills)),
            len(shared_words), len(shared_words) / max(1, len(job_words)),
            SequenceMatcher(None, cv_title, job_title).ratio(),
            len(words(cv_title) & words(job_title)),
            sum(clause in cv_skill_text.casefold() for clause in job_clauses),
            *proficiency, *matched_proficiency,
        ])

        categories.append({
            "resume_role": cv_title,
            "job_role": job_title,
            "role_pair": f"{cv_title} / {job_title}",
            **{f"overlap:{word}": 1 for word in shared_words},
            **{f"cv_skill:{skill}": 1 for skill in cv_skills},
            **{f"job_skill:{skill}": 1 for skill in required_skills},
            **{f"match_skill:{skill}": 1 for skill in shared_skills},
        })

    return np.asarray(basic_rows), np.asarray(extra_rows), categories


def fit_feature_state(frame):
    documents = pd.concat([frame[CV], frame[JD]]).drop_duplicates()

    word_tfidf = TfidfVectorizer(
        ngram_range=(1, 2), min_df=2, sublinear_tf=True, dtype=np.float32
    ).fit(documents)

    char_tfidf = TfidfVectorizer(
        analyzer="char_wb", ngram_range=(3, 5), min_df=3,
        max_features=50000, dtype=np.float32,
    ).fit(documents)

    _, _, categories = pair_features(frame)
    category_encoder = DictVectorizer().fit(categories)

    return word_tfidf, char_tfidf, category_encoder


def transform(frame, state):
    word_tfidf, char_tfidf, encoder = state
    basic, extra, categories = pair_features(frame)

    resume, job = frame[CV], frame[JD]
    sections = [
        (resume, job),
        (resume, job.map(required_section)),
        (
            resume.map(lambda text: " ".join(text.split()[:14])),
            job.map(lambda text: " ".join(text.split()[:14])),
        ),
    ]

    similarities = []
    for vectorizer in [word_tfidf, char_tfidf]:
        for left, right in sections:
            a, b = vectorizer.transform(left), vectorizer.transform(right)
            similarities.append(np.asarray(a.multiply(b).sum(axis=1)).ravel())

    dense = np.column_stack([basic, *similarities, extra])
    sparse = hstack(
        [csr_matrix(dense), encoder.transform(categories)], format="csr"
    )
    return dense, sparse
