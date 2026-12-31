"""Local, evidence-based English resume feedback. No generative API or training data writes."""
import re

import pandas as pd

from features import CV, JD, clean, transform
from matching import ENTITIES, classifier, job_details, parse_resume

VERBS = {
    "building": "Built", "managing": "Managed", "developing": "Developed",
    "creating": "Created", "maintaining": "Maintained", "designing": "Designed",
    "analyzing": "Analyzed", "analysing": "Analysed", "implementing": "Implemented",
    "leading": "Led", "testing": "Tested", "writing": "Wrote", "supporting": "Supported",
    "automating": "Automated", "improving": "Improved", "optimizing": "Optimized",
    "delivering": "Delivered", "coordinating": "Coordinated", "monitoring": "Monitored",
    "deploying": "Deployed", "integrating": "Integrated", "training": "Trained",
    "reporting": "Reported", "organizing": "Organized", "conducting": "Conducted",
    "preparing": "Prepared", "using": "Used", "working": "Worked",
}
ACTIONS = set(VERBS.values()) | {
    "Increased", "Reduced", "Launched", "Cut", "Grew", "Shipped", "Saved", "Wrote",
    "Migrated", "Refactored", "Established", "Evaluated", "Produced", "Collaborated",
    "Resolved", "Assisted", "Contributed", "Partnered", "Streamlined", "Achieved",
    "Documented", "Implemented", "Engineered", "Introduced", "Published", "Configured",
    "Built", "Build", "Develop", "Design", "Lead", "Manage", "Analyze", "Maintain",
}
ACTION = re.compile(r"^(?:" + "|".join(sorted(ACTIONS)) + r")\s+\S", re.I)
WEAK = re.compile(r"^(?:I (?:am |was )?)?(?:responsible for|in charge of|tasked with|duties included|my role was to)\s+", re.I)
METRIC = re.compile(
    r"(?:\d[\d,.]*\s*(?:%|percent\b|x\b|users?\b|customers?\b|hours?\b|minutes?\b|seconds?\b|days?\b|requests?\b|tickets?\b|records?\b|projects?\b|clients?\b|teams?\b|reports?\b|people\b|students?\b|transactions?\b|servers?\b|applications?\b|dashboards?\b|employees?\b|ms\b)|[$€£]\s*\d|\bfrom \d+ to \d+)", re.I
)
HEADING = re.compile(
    r"(?im)^[ \t]*(?:professional |technical |relevant |work |employment |selected |personal |career )?"
    r"(experience|projects?|skills|summary|education|certifications?|employment history|internships?)"
    r"\s*(?::|$)"
)
CONTACT = re.compile(r"(?<![\w.+-])[\w.+-]+@[\w.-]+\.[a-z]{2,}\b|(?<!\w)\+?\d(?:[ .()\-]?\d){8,14}\b", re.I)
EXPANSIONS = {
    "K8s": "Kubernetes (K8s)", "AWS": "Amazon Web Services (AWS)",
    "ML": "Machine Learning (ML)", "AI": "Artificial Intelligence (AI)",
    "JS": "JavaScript (JS)", "GCP": "Google Cloud Platform (GCP)",
}
WEIGHTS = {
    "roleCheck": 10, "contactCheck": 10, "sectionsCheck": 10, "skillsCheck": 10,
    "actionCheck": 15, "proofCheck": 15, "metricCheck": 15, "directCheck": 5,
    "lengthCheck": 10,
}


def sentences(text):
    for part in re.split(r"\n+|(?<=[.!?])\s+|[•▪●]", text):
        line = re.sub(r"^\s*(?:[-–*]|\d+[.)])\s+", "", part).strip()
        if line:
            yield line


def review(text):
    profile = parse_resume(text)
    lines = list(sentences(text))
    actions = [line for line in lines if ACTION.search(line)]
    weak = [line for line in lines if WEAK.search(line)]
    metrics = [line for line in lines if METRIC.search(line) and len(line.split()) >= 4]
    proof = [line for line in actions if any(ENTITIES[s].search(line) for s in profile["skills"])]
    long_lines = [line for line in lines if len(line.split()) > 32]
    headings = {m[1].lower() for m in HEADING.finditer(text)}
    checks = {
        "roleCheck": bool(profile["role"]), "contactCheck": bool(CONTACT.search(text)),
        "sectionsCheck": len(headings) >= 2, "skillsCheck": bool(profile["skills"]),
        "actionCheck": bool(actions), "proofCheck": bool(proof), "metricCheck": bool(metrics),
        "directCheck": not weak and bool(actions), "lengthCheck": not long_lines,
    }
    earned = {k: WEIGHTS[k] if ok else 0 for k, ok in checks.items()}
    earned["sectionsCheck"] = min(2, len(headings)) * 5
    return {
        "score": sum(earned.values()),
        "checks": [{"key": k, "points": WEIGHTS[k], "earned": earned[k], "ok": ok}
                   for k, ok in checks.items()],
        "counts": {"words": len(text.split()), "actions": len(actions), "metrics": len(metrics),
                   "sections": len(headings)},
        "profile": profile,
    }


def rewrites(text):
    # Only propose direct, meaning-preserving edits. Missing facts require user input.
    for line in sentences(text):
        if len(line) > 450:
            continue
        prefix = WEAK.match(line)
        if prefix:
            tail = line[prefix.end():]
            first = re.match(r"[a-zA-Z]+", tail)
            if first and first[0].lower() in VERBS:
                yield "stronger", line, VERBS[first[0].lower()] + tail[first.end():]
            continue
        for pattern, replacement in [
            (r"^I (?:have )?(?=[a-z]+\s)", ""),
            (r"^Demonstrated technical execution and history background includes:\s*", "\nSkills: "),
            (r"^My (?:technical )?skills (?:include|are)\s*:? *", "Skills: "),
            (r"\bworking across active teams\b", "of experience across teams"),
            (r"\bin order to\b", "to"),
            (r"\butilized\b", "used"),
            (r"\butilizing\b", "using"),
            (r"\bfor the purpose of\b", "for"),
        ]:
            revised = re.sub(pattern, replacement, line, count=1, flags=re.I)
            if revised == line:
                continue
            if not replacement and not ACTION.search(revised):
                continue
            revised = revised[:1].upper() + revised[1:]
            yield "headingEdit" if "Skills: " in replacement else "clearer", line, revised
            break
    for short, full in EXPANSIONS.items():
        if full.partition(" (")[0].casefold() in text.casefold():
            continue
        match = re.search(r"(?<![\w@./(])" + re.escape(short) + r"(?![\w@/]|[.]\w)", text)
        if match:
            yield "expand", short, full


def previews(text, current, job=""):
    candidates = []
    seen = set()
    for kind, before, after in rewrites(text):
        if before in seen or len(candidates) >= 5:
            continue
        seen.add(before)
        # The same text might also occur inside an unrelated, longer sentence.
        offset = text.index(before)
        line_start = re.search(r"(?:^|[.!?]\s+|[\n•▪●])\s*(?:(?:[-–*]|\d+[.)])\s+)?(" +
                               re.escape(before) + r")", text)
        if line_start:
            offset = line_start.start(1)
        if kind == "expand":
            offset = re.search(r"(?<![\w@./(])" + re.escape(before) + r"(?![\w@/]|[.]\w)", text).start()
        edited = text[:offset] + after + text[offset + len(before):]
        if len(edited) > 30000:
            continue
        item = {"kind": kind, "before": before, "after": after,
                "offset": len(text[:offset].encode("utf-16-le")) // 2,
                "delta": review(edited)["score"] - current["score"]}
        candidates.append((item, edited))
        if len(candidates) == 5:
            break
    if job:
        variants = [text] + [draft for _, draft in candidates]
        model, state = classifier()
        frame = pd.DataFrame({CV: [clean(cv) for cv in variants], JD: clean(job)})
        scores = model.predict_proba(transform(frame, state)[1])
        labels = model.classes_[scores.argmax(axis=1)]
        current["match"] = labels[0]
        target = job_details(job)
        current["target"] = target["title"]
        current["missing"] = sorted(set(target["skills"]) - set(current["profile"]["skills"]))
        for i, (item, _) in enumerate(candidates, 1):
            item["match"] = labels[i]
    return [item for item, _ in candidates]


def coach(text, job=""):
    result = review(text)
    result["edits"] = previews(text, result, job)
    # Anchored comments that need the writer's own facts, even without a rewrite.
    result["notes"] = []
    found = set()
    for line in sentences(text):
        if len(line.split()) > 32:
            key = "shorten"
        elif WEAK.search(line) and not any(e["before"] == line for e in result["edits"]):
            key = "specific"
        elif ACTION.search(line) and not METRIC.search(line):
            key = "quantify"
        elif ACTION.search(line) and not any(ENTITIES[s].search(line) for s in result["profile"]["skills"]):
            key = "context"
        else:
            continue
        if key not in found:
            found.add(key)
            result["notes"].append({"kind": key, "before": line[:280],
                                    "offset": len(text[:text.index(line)].encode("utf-16-le")) // 2})
    return result


def evidence(text, skill):
    match = ENTITIES[skill].search(text)
    if not match:
        return None
    start = max(0, match.start() - 48, text.rfind("\n", 0, match.start()) + 1)
    stop = min(len(text), match.end() + 60)
    end = text.find("\n", match.end(), stop)
    return {"prefix": ("…" if start else "") + text[start:match.start()],
            "term": match.group(), "suffix": text[match.end():end if end >= 0 else stop]
            + ("…" if end < 0 and stop < len(text) else "")}


def insights(resume, job, pair):
    state = classifier()[1]
    left, right = state[0].transform([clean(resume), clean(job)])
    pair["similarity"] = round(float(left.multiply(right).sum()) * 100, 1) if left.nnz and right.nnz else None
    pair["writing"] = review(resume)
    pair["evidence"] = [
        {"skill": skill, "cv": evidence(resume, skill), "job": evidence(job, skill)}
        for skill in pair["matched"] + pair["missing"]
    ]
