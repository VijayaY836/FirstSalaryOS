from fastapi import APIRouter
from pydantic import BaseModel
from typing import List
import re
import sys, os
sys.path.insert(0, os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
from ml.inference import predict_cult_score
from ml.feedback_store import submit_cult_feedback

router = APIRouter()

class CultInput(BaseModel):
    text: str

class CultFeedback(BaseModel):
    text: str
    correct_score: int  # 0-100

URGENCY_PATTERNS = [
    r'\b(limited|last chance|expiring|closing|deadline|before it\'?s too late|hurry|act now|don\'?t miss|running out|today only|final)\b',
    r'\b(left behind|missing out|while you sleep|24 hours|48 hours)\b',
    r'\b(offer ends|spots left|only \d+ left)\b',
]
EXCLUSIVITY_PATTERNS = [
    r'\b(exclusive|secret|private|inner circle|vip|elite|chosen|select|members only|hidden)\b',
    r'\b(not for everyone|only \d+ people|invite only|closed group|alpha group)\b',
    r'\b(you deserve|you\'?re special|most people don\'?t)\b',
]
GURU_WORSHIP_PATTERNS = [
    r'\b(guru|our leader|master|mentor predicted|he knew|she knew|our founder)\b',
    r'\b(before anyone else|called it|was right|proven track record)\b',
    r'\b(follow him|follow her|trust the process|he says|she says)\b',
]
ANTI_ESTABLISHMENT_PATTERNS = [
    r'\b(mainstream|they don\'?t want|government doesn\'?t|banks don\'?t|media won\'?t|propaganda)\b',
    r'\b(escape the system|rat race|matrix|sheeple|wake up|real truth|what they hide)\b',
    r'\b(9-?5|traditional finance|old money|banksters)\b',
]
FAKE_SCARCITY_PATTERNS = [
    r'\b(only \d+ spots|\d+ seats left|limited seats|limited slots|closing soon)\b',
    r'\b(first \d+ members|early access|founding members|last batch)\b',
    r'\b(before it\'?s gone|not available|won\'?t last)\b',
]
LOSS_SUPPRESSION_PATTERNS = [
    r'\b(diamond hands|hodl|hold|dip|correction|temporary|paper hands|weak hands)\b',
    r'\b(zoom out|long term|they want you to sell|fud|fear uncertainty doubt)\b',
    r'\b(if you can\'?t handle|real believers|true believers|just hold)\b',
]
INCOME_CLAIM_PATTERNS = [
    r'\b(\d+x|[1-9]\d*00%|\d+ lakh[s]? in \d+|₹\d+ (lakhs?|crores?) in \d+)\b',
    r'\b(turned ₹|made ₹|earning ₹|made \$|earning \$)\b',
    r'\b(screenshot proof|proof of payment|payment proof)\b',
]

def score_pattern_group(text: str, patterns: list) -> float:
    text_lower = text.lower()
    total_matches = 0
    max_score = len(patterns) * 2
    for pattern in patterns:
        matches = len(re.findall(pattern, text_lower, re.IGNORECASE))
        total_matches += min(matches, 2)
    return min(total_matches / max_score, 1.0) if max_score > 0 else 0.0

def get_indicators(text: str) -> tuple:
    indicators = {
        "urgency": score_pattern_group(text, URGENCY_PATTERNS),
        "exclusivity": score_pattern_group(text, EXCLUSIVITY_PATTERNS),
        "guru_worship": score_pattern_group(text, GURU_WORSHIP_PATTERNS),
        "anti_establishment": score_pattern_group(text, ANTI_ESTABLISHMENT_PATTERNS),
        "fake_scarcity": score_pattern_group(text, FAKE_SCARCITY_PATTERNS),
        "loss_suppression": score_pattern_group(text, LOSS_SUPPRESSION_PATTERNS),
    }
    income_claim = score_pattern_group(text, INCOME_CLAIM_PATTERNS) > 0.1
    return indicators, income_claim

def generate_verdict(score: int) -> str:
    if score >= 70:
        return "This content shows strong cult radicalization patterns. The language is specifically engineered to bypass your rational judgment — urgency, exclusivity, and guru framing are being weaponized together. This is a high-risk community that may cause financial harm."
    elif score >= 40:
        return "Moderate manipulation patterns detected. Some red flags present, but not conclusive. Proceed with caution — verify all claims independently and never invest money you can't afford to lose."
    else:
        return "Low manipulation score. This content doesn't show strong cult language patterns. Still verify any investment claims independently and check SEBI registration for any advisors."

def generate_top_flags(indicators: dict, income_claim: bool) -> List[str]:
    messages = {
        "urgency": "Artificial urgency — 'limited time' pressure is a manipulation tactic, not a real constraint",
        "exclusivity": "Exclusivity framing — 'secret group' language creates false identity and belonging",
        "guru_worship": "Guru worship patterns — unhealthy dependence on a single person's predictions",
        "anti_establishment": "Anti-establishment rhetoric — used to isolate you from trusted information sources",
        "fake_scarcity": "Manufactured scarcity — 'only X spots left' is almost always fabricated",
        "loss_suppression": "Loss suppression language — discourages you from acknowledging or acting on losses",
    }
    flags = [messages[k] for k, v in sorted(indicators.items(), key=lambda x: x[1], reverse=True)[:3] if v > 0.15]
    if income_claim:
        flags.append("Unverified extreme income claims — these are highly irregular and statistically misleading")
    return flags[:4]

def generate_actions(score: int) -> List[dict]:
    if score >= 70:
        return [
            {"safe": False, "message": "Do NOT invest any money based on this community's advice without independent SEBI-registered advisor verification."},
            {"safe": False, "message": "Leave or mute this group for 30 days. Cult-like communities rely on daily exposure to maintain influence."},
            {"safe": True, "message": "Cross-check any 'predictions' against actual dated posts — most 'we called it' claims are retroactive."},
            {"safe": True, "message": "Talk to someone outside the community about your financial decisions before acting."},
        ]
    elif score >= 40:
        return [
            {"safe": True, "message": "Treat all return claims skeptically. Ask for audited, time-stamped proof before trusting any performance numbers."},
            {"safe": True, "message": "Check if any advisors mentioned here are SEBI-registered at sebi.gov.in before following their advice."},
            {"safe": False, "message": "Avoid making any large financial decisions based solely on this community's consensus."},
        ]
    else:
        return [
            {"safe": True, "message": "Low risk content detected. Still verify any specific investment claims independently."},
            {"safe": True, "message": "Check SEBI registration for any financial advisors you plan to follow."},
        ]

@router.post("/analyze")
def analyze_cult(data: CultInput):
    if len(data.text.strip()) < 20:
        return {"error": "Text too short to analyze. Paste at least a few sentences."}

    ml_result = predict_cult_score(data.text)
    indicators, income_claim = get_indicators(data.text)

    if ml_result["model_available"]:
        score = ml_result["score"]
        print(f"CULT DETECTOR: ML MODEL — score={score}")
    else:
        # Pure regex fallback
        weights = {"urgency":0.20,"exclusivity":0.15,"guru_worship":0.20,"anti_establishment":0.15,"fake_scarcity":0.15,"loss_suppression":0.15}
        composite = sum(indicators[k] * weights[k] for k in indicators)
        if income_claim:
            composite = min(1.0, composite + 0.2)
        score = round(composite * 100)
        print(f"CULT DETECTOR: REGEX FALLBACK — score={score}")

    return {
        "score": score,
        "verdict": generate_verdict(score),
        "ai_verdict": None,
        "indicators": indicators,
        "top_flags": generate_top_flags(indicators, income_claim),
        "actions": generate_actions(score),
        "income_claim_detected": income_claim,
        "model_used": "trained_ml" if ml_result["model_available"] else "regex",
    }


@router.post("/feedback")
def cult_feedback(data: CultFeedback):
    """User rates the model's score. Model retrains immediately."""
    if not (0 <= data.correct_score <= 100):
        return {"error": "correct_score must be 0-100"}
    result = submit_cult_feedback(data.text, data.correct_score)
    return result
