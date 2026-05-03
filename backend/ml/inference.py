"""
Model inference — loads all trained .pkl models at startup.
Falls back gracefully if models not yet trained.
"""
import pickle
import os
import numpy as np

_BASE = os.path.dirname(__file__)

def _load(name):
    path = os.path.join(_BASE, name)
    if os.path.exists(path):
        with open(path, 'rb') as f:
            return pickle.load(f)
    return None

_cult     = _load('cult_model.pkl')
_predator = _load('predator_model.pkl')
_mlm      = _load('mlm_model.pkl')
_trust    = _load('trust_model.pkl')
_lifestyle = _load('lifestyle_model.pkl')

def predict_cult_score(text: str) -> dict:
    if _cult is None:
        return {"score": None, "is_high_risk": None, "model_available": False}
    score = int(np.clip(_cult['regressor'].predict([text])[0], 0, 100))
    is_high = bool(_cult['classifier'].predict([text])[0])
    return {"score": score, "is_high_risk": is_high, "model_available": True}

def predict_predator_score(text: str) -> dict:
    if _predator is None:
        return {"score": None, "is_predatory": None, "model_available": False}
    score = int(np.clip(_predator['regressor'].predict([text])[0], 0, 100))
    is_pred = bool(_predator['classifier'].predict([text])[0])
    return {"score": score, "is_predatory": is_pred, "model_available": True}

def predict_mlm_score(text: str) -> dict:
    if _mlm is None:
        return {"score": None, "is_mlm": None, "model_available": False}
    score = int(np.clip(_mlm['regressor'].predict([text])[0], 0, 100))
    is_mlm = bool(_mlm['classifier'].predict([text])[0])
    return {"score": score, "is_mlm": is_mlm, "model_available": True}

def predict_trust_score(text: str) -> dict:
    if _trust is None:
        return {"score": None, "is_trustworthy": None, "model_available": False}
    score = int(np.clip(_trust['regressor'].predict([text])[0], 0, 100))
    is_trust = bool(_trust['classifier'].predict([text])[0])
    return {"score": score, "is_trustworthy": is_trust, "model_available": True}

def predict_transaction(merchant: str) -> dict:
    if _lifestyle is None:
        return {"category": None, "is_emotional_trigger": None, "model_available": False}
    le = _lifestyle['label_encoder']
    cat_idx = _lifestyle['category_classifier'].predict([merchant])[0]
    category = le.inverse_transform([cat_idx])[0]
    is_trigger = bool(_lifestyle['trigger_classifier'].predict([merchant])[0])
    return {"category": category, "is_emotional_trigger": is_trigger, "model_available": True}

_url = _load('url_model.pkl')

def predict_url(url: str) -> dict:
    if _url is None:
        return {"is_suspicious": None, "probability": None, "model_available": False}
    from ml.url_features import extract_url_features
    import numpy as np
    feats = extract_url_features(url)
    X = np.array([feats])
    is_suspicious = bool(_url['classifier'].predict(X)[0])
    prob = float(_url['classifier'].predict_proba(X)[0][1])
    return {"is_suspicious": is_suspicious, "probability": round(prob, 3), "model_available": True}
