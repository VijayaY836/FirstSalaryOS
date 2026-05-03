from fastapi import APIRouter
from pydantic import BaseModel
from typing import List, Optional
import re
import sys, os
sys.path.insert(0, os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
from ml.inference import predict_predator_score
from ml.feedback_store import submit_predator_feedback

router = APIRouter()

class PredatorInput(BaseModel):
    product_type: str
    pitch_text: str

class PredatorFeedback(BaseModel):
    pitch_text: str
    correct_score: int  # 0-100

COMMISSION_SIGNALS = [
    r'\b(government backed|government guaranteed|rbi backed|lic backed)\b',
    r'\b(zero risk|no risk|100% safe|absolutely safe|guaranteed returns)\b',
    r'\b(my best clients|all my clients|everyone is taking|popular plan)\b',
    r'\b(offer ends|this month|before march|special offer|limited period)\b',
    r'\b(tax savings|80c|tax free|tax benefit)\b',
]
RETURN_EXAGGERATION_SIGNALS = [
    r'\b(\d+%\s*(guaranteed|assured|fixed))\b',
    r'\b(returns? (?:of\s*)?\d+(?:\.\d+)?%)\b',
    r'\b(double in \d+ years?|triple in)\b',
    r'\b(better than fd|beats? inflation|market-linked with safety)\b',
]
HIDING_CHARGES_SIGNALS = [
    r'\b(small charges?|nominal charges?|minor deduction|admin fee)\b',
    r'\b(after charges|net of charges|charges are minimal)\b',
]
LOCK_IN_IGNORE_SIGNALS = [
    r'\b(\d+ year[s]? (?:lock|premium|term|plan))\b',
    r'\b(long term|stay invested|committed)\b',
]
ULIP_RED_FLAGS = [
    r'\b(insurance plus investment|both benefits|dual benefit)\b',
    r'\b(market linked|nav based|fund value)\b',
]

def score_signals(text: str, patterns: list) -> float:
    text_lower = text.lower()
    matches = sum(1 for p in patterns if re.search(p, text_lower, re.IGNORECASE))
    return matches / len(patterns) if patterns else 0.0

def calculate_predatory_score(text: str, product_type: str) -> int:
    score = (score_signals(text, COMMISSION_SIGNALS) * 0.30 +
             score_signals(text, RETURN_EXAGGERATION_SIGNALS) * 0.35 +
             score_signals(text, HIDING_CHARGES_SIGNALS) * 0.20 +
             score_signals(text, LOCK_IN_IGNORE_SIGNALS) * 0.15) * 100
    if product_type in ["LIC / Traditional Insurance", "ULIP"]:
        score = min(100, score * 1.3)
        if product_type == "ULIP":
            score = min(100, score + score_signals(text, ULIP_RED_FLAGS) * 15)
    return round(score)

def detect_claim_vs_reality(text: str, product_type: str) -> List[dict]:
    pairs = []
    text_lower = text.lower()
    if re.search(r'guarant', text_lower, re.IGNORECASE):
        pairs.append({"claim": "Returns are guaranteed / assured", "reality": "No market-linked product can guarantee returns. 'Assured' often refers to the sum assured on death, not investment returns. Read the exact policy document."})
    if re.search(r'(insurance.{0,20}(plus|and|with).{0,20}invest|dual benefit|both in one)', text_lower, re.IGNORECASE):
        pairs.append({"claim": "You get insurance AND investment benefits in one plan", "reality": "Combining insurance and investment is mathematically suboptimal. Get term insurance + mutual funds separately — same goals, 80% lower cost."})
    if re.search(r'(80c|tax (saving|benefit|free))', text_lower, re.IGNORECASE):
        pairs.append({"claim": "Great tax savings under Section 80C", "reality": "ELSS mutual funds give the same 80C benefit with a 3-year lock-in vs 15-25 years, and historically better returns."})
    m = re.search(r'(\d+(?:\.\d+)?)\s*%', text_lower)
    if m and float(m.group(1)) >= 7 and product_type == "LIC / Traditional Insurance":
        pairs.append({"claim": f"Returns of approximately {m.group(1)}%", "reality": "Traditional LIC endowment plans deliver 4-5% IRR after all charges. Actual IRR is rarely disclosed by agents."})
    return pairs

def generate_flags(text: str, product_type: str) -> List[dict]:
    flags = []
    text_lower = text.lower()
    if re.search(r'\boffer ends\b|\bthis month\b|\bbefore (march|april|may|june|july|august|september|october|november|december)\b', text_lower, re.IGNORECASE):
        flags.append({"title": "Artificial Urgency", "severity": "high", "explanation": "Insurance and investment products don't expire. 'Offer ends this month' is a sales tactic to prevent due diligence.", "comparison": None})
    if re.search(r'guarant|assured return|fixed return', text_lower, re.IGNORECASE):
        flags.append({"title": "Guaranteed Returns Claim", "severity": "high", "explanation": "SEBI and IRDAI do not allow advisors to guarantee returns. If someone guarantees returns, they are either lying or hiding conditions.", "comparison": "Index funds: ~12-15% CAGR historically, no guarantees, full transparency"})
    if not re.search(r'(commission|free|no charge)', text_lower, re.IGNORECASE):
        flags.append({"title": "No Mention of Advisor Commission", "severity": "medium", "explanation": "Absence of commission disclosure means your advisor likely earns 20-35% of your first year premium — a massive conflict of interest.", "comparison": "Ask: 'What is your commission on this product?'"})
    if product_type == "ULIP":
        flags.append({"title": "ULIP: High Charge Structure", "severity": "high", "explanation": "ULIPs have Premium Allocation Charges (3-8%), Fund Management Charges (1.35%), and Mortality Charges. Year 1 return can be deeply negative.", "comparison": "Term insurance + ELSS achieves the same goals at 80% lower cost"})
    if product_type == "LIC / Traditional Insurance" and re.search(r'\d{2,} year|long.?term|maturity', text_lower, re.IGNORECASE):
        flags.append({"title": "Long Lock-in Not Emphasized", "severity": "medium", "explanation": "Traditional LIC plans lock your money for 15-30 years. Surrendering early means significant losses.", "comparison": None})
    if re.search(r'my (best |other )?clients|all my clients|everyone is', text_lower, re.IGNORECASE):
        flags.append({"title": "Social Proof Manipulation", "severity": "medium", "explanation": "Claims about 'all my clients' are unverifiable. Your financial situation is unique.", "comparison": None})
    return flags

def generate_questions(product_type: str) -> List[str]:
    base = [
        "What is your exact commission on this product? (SEBI-registered advisors must disclose this)",
        "Can you show me the IRR (Internal Rate of Return) calculation including all charges?",
        "What happens if I stop paying premiums after 3 years? What will I actually receive?",
        "Are you SEBI-registered as an Investment Advisor (RIA) or just an insurance agent?",
        "Can I see the actual policy document before I sign anything?",
    ]
    if product_type == "ULIP":
        base.insert(2, "What are the total charges in Year 1, Year 3, and Year 10 as a percentage of my investment?")
        base.insert(3, "How does this compare to a term plan + ELSS mutual fund combination?")
    if product_type == "LIC / Traditional Insurance":
        base.insert(2, "What is the surrender value if I exit after 5 years vs 10 years?")
    return base[:6]

def generate_summary(score: int, product_type: str) -> str:
    if score >= 70:
        return f"This {product_type} pitch scores {score}/100 on predatory indicators — high risk. Multiple commission-driven selling signals and misleading return claims detected. Do not commit without independent verification from a fee-only SEBI-registered advisor."
    elif score >= 40:
        return f"Moderate predatory signals detected (score: {score}/100). The pitch isn't fully transparent. Ask the questions below before making any decision."
    else:
        return f"Low predatory signals (score: {score}/100). Still verify all claims independently and confirm the advisor is SEBI/IRDAI registered."

@router.post("/analyze")
def analyze_predator(data: PredatorInput):
    if len(data.pitch_text.strip()) < 30:
        return {"error": "Pitch text too short. Paste the actual description."}

    ml_result = predict_predator_score(data.pitch_text)

    if ml_result["model_available"]:
        score = ml_result["score"]
        if data.product_type in ["LIC / Traditional Insurance", "ULIP"]:
            score = min(100, int(score * 1.15))
        print(f"PREDATOR RADAR: ML MODEL — score={score}")
    else:
        score = calculate_predatory_score(data.pitch_text, data.product_type)
        print(f"PREDATOR RADAR: REGEX FALLBACK — score={score}")

    return {
        "predatory_score": score,
        "summary": generate_summary(score, data.product_type),
        "claim_vs_reality": detect_claim_vs_reality(data.pitch_text, data.product_type),
        "flags": generate_flags(data.pitch_text, data.product_type),
        "questions_to_ask": generate_questions(data.product_type),
        "product_type": data.product_type,
        "model_used": "trained_ml" if ml_result["model_available"] else "regex",
    }


@router.post("/feedback")
def predator_feedback(data: PredatorFeedback):
    """User rates the model's score. Model retrains immediately."""
    if not (0 <= data.correct_score <= 100):
        return {"error": "correct_score must be 0-100"}
    result = submit_predator_feedback(data.pitch_text, data.correct_score)
    return result
