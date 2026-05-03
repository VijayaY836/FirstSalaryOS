"""
Stores user feedback (text + correct_score) to JSONL files.
Retrains the model incrementally when called.
"""
import json
import os
import pickle
import numpy as np
from datetime import datetime

_BASE = os.path.dirname(__file__)

CULT_FEEDBACK_FILE = os.path.join(_BASE, "cult_feedback.jsonl")
PREDATOR_FEEDBACK_FILE = os.path.join(_BASE, "predator_feedback.jsonl")


def _append_feedback(path: str, text: str, correct_score: int):
    entry = {"text": text, "score": correct_score, "ts": datetime.utcnow().isoformat()}
    with open(path, "a", encoding="utf-8") as f:
        f.write(json.dumps(entry, ensure_ascii=False) + "\n")


def _load_feedback(path: str) -> list:
    if not os.path.exists(path):
        return []
    entries = []
    with open(path, "r", encoding="utf-8") as f:
        for line in f:
            line = line.strip()
            if line:
                try:
                    entries.append(json.loads(line))
                except json.JSONDecodeError:
                    pass
    return entries


def _retrain(model_path: str, feedback_path: str, base_train_path: str):
    """
    Reload base training data, append feedback, retrain, save.
    Returns (new_model, n_feedback_samples).
    """
    import importlib.util, sys

    # Dynamically load the base training samples from the train_*.py file
    spec = importlib.util.spec_from_file_location("train_module", base_train_path)
    mod = importlib.util.module_from_spec(spec)
    spec.loader.exec_module(mod)
    base_texts = [s[0] for s in mod.SAMPLES]
    base_scores = [s[1] for s in mod.SAMPLES]

    # Append feedback
    feedback = _load_feedback(feedback_path)
    for fb in feedback:
        base_texts.append(fb["text"])
        base_scores.append(fb["score"])

    labels = [1 if s >= 50 else 0 for s in base_scores]

    from sklearn.pipeline import Pipeline
    from sklearn.feature_extraction.text import TfidfVectorizer
    from sklearn.linear_model import LogisticRegression, Ridge

    def make_pipeline(estimator):
        return Pipeline([
            ("tfidf", TfidfVectorizer(ngram_range=(1, 3), max_features=5000, sublinear_tf=True, min_df=1)),
            ("model", estimator),
        ])

    clf = make_pipeline(LogisticRegression(C=1.0, max_iter=1000, class_weight="balanced"))
    reg = make_pipeline(Ridge(alpha=1.0))

    clf.fit(base_texts, labels)
    reg.fit(base_texts, base_scores)

    bundle = {"classifier": clf, "regressor": reg}
    with open(model_path, "wb") as f:
        pickle.dump(bundle, f)

    return bundle, len(feedback)


# ── Public API ──────────────────────────────────────────────────────────────

def submit_cult_feedback(text: str, correct_score: int):
    _append_feedback(CULT_FEEDBACK_FILE, text, correct_score)
    model_path = os.path.join(_BASE, "cult_model.pkl")
    train_path = os.path.join(_BASE, "train_cult.py")
    bundle, n = _retrain(model_path, CULT_FEEDBACK_FILE, train_path)
    # Hot-reload inference module
    import ml.inference as inf
    inf._cult = bundle
    return {"status": "retrained", "feedback_samples": n}


def submit_predator_feedback(text: str, correct_score: int):
    _append_feedback(PREDATOR_FEEDBACK_FILE, text, correct_score)
    model_path = os.path.join(_BASE, "predator_model.pkl")
    train_path = os.path.join(_BASE, "train_predator.py")
    bundle, n = _retrain(model_path, PREDATOR_FEEDBACK_FILE, train_path)
    import ml.inference as inf
    inf._predator = bundle
    return {"status": "retrained", "feedback_samples": n}
