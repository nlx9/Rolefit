"""Refit the selected notebook model, keeping the original held-out resumes separate."""
from hashlib import sha256
from pathlib import Path
from uuid import uuid4

import joblib
import pandas as pd
from sklearn.ensemble import ExtraTreesClassifier
from sklearn.metrics import accuracy_score, f1_score
from sklearn.model_selection import StratifiedGroupKFold

from features import CV, JD, LABEL, LABELS, SEED, clean, fit_feature_state, transform

ROOT = Path(__file__).resolve().parent
DATA = ROOT.parent / "Resume_JD_Kaggle" / "resume_jd_paired_v2.csv"
MODEL = ROOT / "model.joblib"
EXPECTED = "56d139832acd775dd9b6cb872b2cb11e0a607847b3ced51e5b174901b564a50b"


def prepare():
    if sha256(DATA.read_bytes()).hexdigest() != EXPECTED:
        raise ValueError("Expected the original Resume-JD v2 CSV.")
    data = pd.read_csv(DATA, usecols=[CV, JD, LABEL]).dropna().copy()
    data[LABEL] = data[LABEL].str.strip().str.casefold()
    for col in (CV, JD):
        data[col] = data[col].map(clean)
    data = data.loc[data[[CV, JD]].ne("").all(axis=1)].copy()
    keys = ["cv_key", "job_key"]
    data["cv_key"] = data[CV].str.casefold()
    data["job_key"] = data[JD].str.casefold()
    conflicts = data.groupby(keys)[LABEL].transform("nunique").gt(1)
    data = data.loc[~conflicts].drop_duplicates(keys).reset_index(drop=True)
    outer = StratifiedGroupKFold(n_splits=5, shuffle=True, random_state=SEED)
    dev, test = next(outer.split(data, data[LABEL], groups=data.cv_key))
    development = data.iloc[dev]
    inner = StratifiedGroupKFold(n_splits=4, shuffle=True, random_state=SEED)
    train, valid = next(inner.split(development, development[LABEL], groups=development.cv_key))
    combined = pd.concat([development.iloc[train], development.iloc[valid]], ignore_index=True)
    return combined, data.iloc[test]


def train():
    dev, test = prepare()
    print("Training on", len(dev), "pairs. Held out:", len(test), flush=True)
    state = fit_feature_state(dev)
    model = ExtraTreesClassifier(
        n_estimators=280, min_samples_leaf=2, random_state=SEED, n_jobs=2
    )
    model.fit(transform(dev, state)[1], dev[LABEL])
    preds = model.predict(transform(test, state)[1])
    accuracy = accuracy_score(test[LABEL], preds)
    f1 = f1_score(test[LABEL], preds, labels=LABELS, average="macro")
    print(f"Test accuracy {accuracy:.2%}, macro F1 {f1:.2%}", flush=True)
    if len(test) != 1920 or (preds == test[LABEL]).sum() != 1732:
        raise ValueError("Unexpected model results. Check versions against the notebook.")
    target = ROOT / f".model-{uuid4().hex}.tmp"
    try:
        with target.open("xb") as stream:
            joblib.dump((model, state), stream, compress=3)
        target.replace(MODEL)
    finally:
        target.unlink(missing_ok=True)


if __name__ == "__main__":
    train()
