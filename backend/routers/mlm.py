from fastapi import APIRouter
from pydantic import BaseModel
from typing import Optional, List
import re
import sys, os
sys.path.insert(0, os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
from ml.inference import predict_mlm_score

router = APIRouter()

class MLMInput(BaseModel):
    company: str
    pitch: str
    relationship: str
    invested: Optional[float] = 0

MLM_FACTS = {
    "Amway": {"failure_rate": 99.7, "median_annual": 700},
    "Herbalife": {"failure_rate": 99.5, "median_annual": 0},
    "Modicare": {"failure_rate": 99.0, "median_annual": 1200},
    "Vestige": {"failure_rate": 98.5, "median_annual": 800},
    "Mi Lifestyle": {"failure_rate": 99.2, "median_annual": 600},
    "Forever Living": {"failure_rate": 99.6, "median_annual": 500},
    "Safe Shop": {"failure_rate": 99.1, "median_annual": 700},
    "RCM": {"failure_rate": 98.8, "median_annual": 900},
    "QNet": {"failure_rate": 99.8, "median_annual": 0},
    "Oriflame": {"failure_rate": 98.0, "median_annual": 1500},
    "Tupperware": {"failure_rate": 97.5, "median_annual": 2000},
    "Avon": {"failure_rate": 97.0, "median_annual": 1800},
}

PYRAMID_PATTERNS = [
    r'\b(recruit|downline|upline|team|network|levels?)\b',
    r'\b(passive income|earn while you sleep|residual income|leveraged income)\b',
    r'\b(business opportunity|own your business|be your own boss|financial freedom)\b',
    r'\b(buy products|minimum purchase|monthly target|pv|bv|point value|business volume)\b',
    r'\b(matrix|binary plan|unilevel|compensation plan)\b',
]
INCOME_CLAIM_PATTERNS = [
    r'\b(₹\s*\d+\s*(lakh|crore|k)\s*(per|a)\s*(month|year|week))\b',
    r'\b(\d+x|multiple streams|unlimited income|no cap|sky.?s the limit)\b',
    r'\b(screenshot|proof of income|my last month|look at my earnings)\b',
]

def detect_mlm_signals(pitch: str) -> dict:
    text = pitch.lower()
    pyramid_score = sum(1 for p in PYRAMID_PATTERNS if re.search(p, text, re.IGNORECASE))
    income_score = sum(1 for p in INCOME_CLAIM_PATTERNS if re.search(p, text, re.IGNORECASE))
    return {"pyramid_score": pyramid_score, "income_claim_score": income_score, "is_mlm": pyramid_score >= 2 or income_score >= 1}

def build_pyramid_flags(pitch: str, company: str) -> List[str]:
    flags = []
    text = pitch.lower()
    if re.search(r'\b(recruit|downline|build a team)\b', text, re.IGNORECASE):
        flags.append("Income depends on recruiting others — this is the defining structure of a pyramid scheme.")
    if re.search(r'\b(minimum purchase|monthly target|pv|bv)\b', text, re.IGNORECASE):
        flags.append("Mandatory product purchases to stay 'active' means YOU are the customer, not the market.")
    if re.search(r'\b(passive income|residual|earn while you sleep)\b', text, re.IGNORECASE):
        flags.append("'Passive income' in MLMs requires constant recruitment — it's not passive, it's predatory.")
    if re.search(r'\b(screenshot|proof of income|my earnings)\b', text, re.IGNORECASE):
        flags.append("Income screenshots are cherry-picked outliers. MLM income disclosures show >99% earn nothing.")
    if company in MLM_FACTS:
        f = MLM_FACTS[company]
        flags.append(f"{company}'s own income disclosure: {f['failure_rate']}% of distributors earn less than ₹{f['median_annual']:,}/year.")
    return flags

def build_financial_reality(company: str, invested: float) -> List[dict]:
    items = []
    if company in MLM_FACTS:
        f = MLM_FACTS[company]
        items.append({"label": f"% of {company} distributors who profit", "value": f"{100 - f['failure_rate']}%", "positive": False})
        items.append({"label": "Median annual earnings (India)", "value": f"₹{f['median_annual']:,}", "positive": False})
    if invested > 0:
        items.append({"label": "Amount invested", "value": f"₹{int(invested):,}", "positive": False})
        items.append({"label": "Statistical probability of recovery", "value": "< 1%", "positive": False})
        items.append({"label": "Same amount in NIFTY 50 index fund (10yr)", "value": f"₹{int(invested * 2.59):,}", "positive": True})
    return items

# ── Rich template engine for exit scripts ────────────────────────────────────

_SCRIPTS = {
    "friend": {
        "no_investment": [
            {
                "scenario": "WhatsApp / Text message",
                "message": "Hey, I've been thinking about it and I've decided not to move forward with {company}. I've been doing some research on my finances and I need to keep things simple right now. This has nothing to do with you — I really value our friendship and I'm glad you thought of me."
            },
            {
                "scenario": "In-person / Phone call",
                "message": "I wanted to be upfront with you because I respect our friendship. I've looked into {company} more carefully and it's just not the right fit for where I am financially right now. I've got some specific savings goals I'm working toward and I need to stay focused on those. I hope you understand — this isn't about you at all."
            },
            {
                "scenario": "If they push back",
                "message": "I hear you, and I know you genuinely believe in this. But I've made my decision and I need you to respect it. I don't want {company} to become a source of tension between us — our friendship matters more than any business opportunity. Let's just leave it here and move on."
            },
        ],
        "with_investment": [
            {
                "scenario": "WhatsApp / Text message",
                "message": "Hey, I need to be honest with you — I've decided to exit {company}. I've invested ₹{invested} and after doing the math properly, I realize this isn't working for me. I'm going to file for a product refund. I don't blame you at all — I know you believed in it. But I need to make this call for my own financial health."
            },
            {
                "scenario": "In-person / Phone call",
                "message": "I wanted to talk to you directly because I respect you. I've been tracking my {company} activity and the numbers don't add up for me. I've spent ₹{invested} and I'm not seeing a realistic path to recovering that, let alone profiting. I'm going to exit and file for whatever refund I can get. I'm not angry — I just need to be honest about where I stand."
            },
            {
                "scenario": "If they push back",
                "message": "I understand you think I just need more time or effort. But I've done the analysis and I've made my decision. I've already lost ₹{invested} and I'm not willing to lose more. I'm asking you to respect this as a financial decision, not a personal one. Our friendship is more important to me than this, which is exactly why I'm being straight with you."
            },
        ],
    },
    "family": {
        "no_investment": [
            {
                "scenario": "WhatsApp / Text message",
                "message": "I've been thinking about {company} and I've decided it's not for me right now. I know you want the best for me and I appreciate that. But I've been doing my own financial planning and I need to stay focused on my current goals. Please don't take this personally — I love you and I'm grateful you thought of me."
            },
            {
                "scenario": "In-person conversation",
                "message": "I want to be honest with you because you're family. I've looked into {company} carefully and I don't think it's the right fit for my financial situation right now. I have specific goals I'm working toward — building an emergency fund, starting my SIPs — and I need to stay focused. I know you mean well and I love you for it."
            },
            {
                "scenario": "If they keep pushing",
                "message": "I know you believe in this and I know you want to help me. But I've made my decision and I need you to trust me on this. I've done my research and {company} isn't right for me. Please let's not let this become a recurring conversation — I love you and I don't want this to create distance between us."
            },
        ],
        "with_investment": [
            {
                "scenario": "WhatsApp / Text message",
                "message": "I need to tell you something important. I've decided to exit {company}. I've put in ₹{invested} and after looking at the numbers honestly, I can't see a realistic path forward. I'm going to try to recover what I can through the refund process. I'm not upset with you — I know you believed in this. But I have to make this call."
            },
            {
                "scenario": "In-person conversation",
                "message": "I need to have an honest conversation with you. I've been in {company} for a while now, I've invested ₹{invested}, and the reality is that it's not working. I've looked at the income disclosure data and the math doesn't support continuing. I'm going to exit. I'm telling you this because you're family and I don't want secrets between us — not because I'm blaming you."
            },
            {
                "scenario": "If they keep pushing",
                "message": "I hear you. But I've made this decision after careful thought and I need you to respect it. I've already lost ₹{invested} and I'm not willing to lose more. I love you and I don't want this to damage our relationship — which is exactly why I'm being direct instead of just disappearing. Please let's move on from this."
            },
        ],
    },
    "colleague": {
        "no_investment": [
            {
                "scenario": "WhatsApp / Text message",
                "message": "Hey, thanks for thinking of me for {company}. After looking into it more, I've decided it's not something I want to pursue. I'm keeping my finances pretty focused right now and this doesn't fit my current plan. No hard feelings at all — appreciate you reaching out."
            },
            {
                "scenario": "In-person at work",
                "message": "I wanted to let you know I've decided not to move forward with {company}. I've done some research and it's just not the right fit for my financial goals right now. I'd prefer to keep our work relationship separate from business opportunities going forward — hope you understand."
            },
            {
                "scenario": "If they keep bringing it up at work",
                "message": "I've already told you I'm not interested in {company} and that decision is final. I'd really appreciate it if we could keep our work interactions professional and not bring this up again. I value working with you and I don't want this to become awkward between us."
            },
        ],
        "with_investment": [
            {
                "scenario": "WhatsApp / Text message",
                "message": "I need to let you know I'm exiting {company}. I've invested ₹{invested} and after reviewing the numbers, I've decided to cut my losses and move on. I'm going to file for a refund on unused products. I don't hold this against you — I made my own decision to join. Just wanted to be transparent."
            },
            {
                "scenario": "In-person at work",
                "message": "I wanted to tell you directly — I'm leaving {company}. I've put in ₹{invested} and the returns aren't materializing. I've done the math and I need to stop the bleeding. I'm not blaming you — I did my own due diligence before joining. I just wanted you to hear it from me rather than find out another way."
            },
            {
                "scenario": "If they push back",
                "message": "I appreciate your perspective but my decision is final. I've lost ₹{invested} and I'm not investing more time or money. I'd like to keep this professional and not let it affect our working relationship. Let's just move forward."
            },
        ],
    },
    "acquaintance": {
        "no_investment": [
            {
                "scenario": "WhatsApp / Text message",
                "message": "Thanks for reaching out about {company}. After looking into it, I've decided it's not something I want to pursue right now. My finances are pretty locked in at the moment. Appreciate you thinking of me though."
            },
            {
                "scenario": "Follow-up if they push",
                "message": "I've already decided I'm not interested in {company}. I'm not looking for any new financial commitments right now. Thanks for understanding."
            },
            {
                "scenario": "If they keep messaging",
                "message": "I've said I'm not interested and that's not going to change. Please don't contact me about {company} again. Thanks."
            },
        ],
        "with_investment": [
            {
                "scenario": "WhatsApp / Text message",
                "message": "I need to let you know I'm exiting {company}. I've invested ₹{invested} and I've decided to cut my losses. I'm filing for a refund. I won't be continuing."
            },
            {
                "scenario": "If they push back",
                "message": "My decision is final. I've lost ₹{invested} and I'm not putting in more. Please don't contact me about this again."
            },
            {
                "scenario": "Final message if they persist",
                "message": "I've made my position clear. I'm not continuing with {company} under any circumstances. Further messages about this will be ignored."
            },
        ],
    },
    "stranger": {
        "no_investment": [
            {
                "scenario": "WhatsApp / Text message",
                "message": "Not interested in {company}. Please don't contact me about this again."
            },
            {
                "scenario": "If they follow up",
                "message": "I said I'm not interested. This is my final response on this topic."
            },
            {
                "scenario": "Block and report",
                "message": "Block this contact. You owe a stranger no explanation. Report the number if they continue."
            },
        ],
        "with_investment": [
            {
                "scenario": "WhatsApp / Text message",
                "message": "I'm exiting {company} and filing for a refund on my ₹{invested} investment. Do not contact me further about this."
            },
            {
                "scenario": "If they threaten or pressure",
                "message": "I am aware of my legal rights. I am filing for a refund through official channels. Any further pressure or threats will be reported to the appropriate authorities."
            },
            {
                "scenario": "Escalation",
                "message": "Block this contact immediately. If you've been defrauded, file a complaint at the National Consumer Helpline (1800-11-4000) or cybercrime.gov.in."
            },
        ],
    },
}

def generate_exit_scripts(company: str, relationship: str, invested: float) -> List[dict]:
    rel = relationship if relationship in _SCRIPTS else "acquaintance"
    variant = "with_investment" if invested > 0 else "no_investment"
    templates = _SCRIPTS[rel][variant]

    scripts = []
    for t in templates:
        msg = t["message"].replace("{company}", company)
        if invested > 0:
            msg = msg.replace("{invested}", f"{int(invested):,}")
        scripts.append({"scenario": t["scenario"], "message": msg})
    return scripts

def build_recovery_steps(invested: float, relationship: str) -> List[dict]:
    steps = [
        {"title": "Stop all purchases immediately", "detail": "Do not buy any more products or pay any fees. Every rupee spent now compounds the loss. Cancel any auto-debit or standing instructions."},
        {"title": "Send your exit message this week", "detail": "Use the scripts above. Pick the one that fits your situation. The longer you delay, the harder it gets psychologically — and the more they'll try to re-engage you."},
    ]
    if invested > 0:
        steps.append({
            "title": "File for refund within 30 days",
            "detail": "Most MLMs have a 30-day product buyback policy under direct selling guidelines. File immediately at the company's official portal. Keep all receipts and order confirmations. If refused, escalate to the National Consumer Helpline: 1800-11-4000."
        })
    if relationship in ["friend", "family"]:
        steps.append({
            "title": "Say it once, then hold the boundary",
            "detail": "Give your exit message once, clearly and warmly. After that, if they bring it up again, simply say 'I've already told you my decision' and change the subject. You don't owe repeated justifications to anyone."
        })
    if relationship == "family":
        steps.append({
            "title": "Separate the relationship from the business",
            "detail": "Your family member genuinely believed they were helping you. Acknowledge that intention while being firm about your decision. Don't let the MLM become a permanent source of family tension — it's not worth it."
        })
    steps.append({
        "title": "Redirect the money and energy",
        "detail": "Open a Zerodha or Groww account. Set up a ₹500/month NIFTY 50 index SIP. The time you would have spent recruiting is now time you spend building real wealth. That's the actual win here."
    })
    if invested > 5000:
        steps.append({
            "title": "Do a financial damage assessment",
            "detail": f"Calculate total money spent: products, registration fees, travel, time. This is your real cost. Use it as a reference point — not for guilt, but to make sure you never make an uninformed financial decision again. Use the Salary Reality module to rebuild your savings plan."
        })
    return steps

@router.post("/analyze")
def analyze_mlm(data: MLMInput):
    invested = float(data.invested or 0)

    ml_result = predict_mlm_score(data.pitch)
    if ml_result["model_available"]:
        is_mlm_pitch = ml_result["is_mlm"]
    else:
        signals = detect_mlm_signals(data.pitch)
        is_mlm_pitch = signals["is_mlm"]

    is_mlm = is_mlm_pitch or data.company in MLM_FACTS
    pyramid_flags = build_pyramid_flags(data.pitch, data.company)
    financial_reality = build_financial_reality(data.company, invested)

    if is_mlm:
        verdict_title = "This is an MLM scheme."
        verdict_body = f"The pitch for {data.company} matches classic multi-level marketing patterns. The business model mathematically requires most participants to lose money to pay the few at the top. {MLM_FACTS[data.company]['failure_rate']}% of {data.company} distributors earn less than ₹{MLM_FACTS[data.company]['median_annual']:,}/year." if data.company in MLM_FACTS else f"The pitch for {data.company} matches classic MLM patterns. The business model mathematically requires most participants to lose money to pay the few at the top."
    else:
        verdict_title = "Possible MLM — verify before proceeding."
        verdict_body = "Some MLM signals detected but not conclusive. Research the company's income disclosure statement and ask to see audited earnings before committing anything."

    exit_scripts = generate_exit_scripts(data.company, data.relationship, invested)
    recovery_steps = build_recovery_steps(invested, data.relationship)

    return {
        "is_mlm": is_mlm,
        "verdict_title": verdict_title,
        "verdict_body": verdict_body,
        "pyramid_flags": pyramid_flags,
        "financial_reality": financial_reality,
        "exit_scripts": exit_scripts,
        "recovery_steps": recovery_steps,
    }

class MLMInput(BaseModel):
    company: str
    pitch: str
    relationship: str  # friend, family, colleague, acquaintance, stranger
    invested: Optional[float] = 0

# Known MLM income disclosure facts
MLM_FACTS = {
    "Amway": {"failure_rate": 99.7, "median_annual": 700, "country": "India"},
    "Herbalife": {"failure_rate": 99.5, "median_annual": 0, "country": "India"},
    "Modicare": {"failure_rate": 99.0, "median_annual": 1200, "country": "India"},
    "Vestige": {"failure_rate": 98.5, "median_annual": 800, "country": "India"},
    "Mi Lifestyle": {"failure_rate": 99.2, "median_annual": 600, "country": "India"},
    "Forever Living": {"failure_rate": 99.6, "median_annual": 500, "country": "India"},
    "Safe Shop": {"failure_rate": 99.1, "median_annual": 700, "country": "India"},
    "RCM": {"failure_rate": 98.8, "median_annual": 900, "country": "India"},
}

PYRAMID_PATTERNS = [
    r'\b(recruit|downline|upline|team|network|levels?)\b',
    r'\b(passive income|earn while you sleep|residual income|leveraged income)\b',
    r'\b(business opportunity|own your business|be your own boss|financial freedom)\b',
    r'\b(buy products|minimum purchase|monthly target|pv|bv|point value|business volume)\b',
    r'\b(matrix|binary plan|unilevel|compensation plan)\b',
]

INCOME_CLAIM_PATTERNS = [
    r'\b(₹\s*\d+\s*(lakh|crore|k)\s*(per|a)\s*(month|year|week))\b',
    r'\b(\d+x|multiple streams|unlimited income|no cap|sky.?s the limit)\b',
    r'\b(screenshot|proof of income|my last month|look at my earnings)\b',
]

def detect_mlm_signals(pitch: str) -> dict:
    text = pitch.lower()
    pyramid_score = sum(1 for p in PYRAMID_PATTERNS if re.search(p, text, re.IGNORECASE))
    income_score = sum(1 for p in INCOME_CLAIM_PATTERNS if re.search(p, text, re.IGNORECASE))
    return {
        "pyramid_score": pyramid_score,
        "income_claim_score": income_score,
        "is_mlm": pyramid_score >= 2 or income_score >= 1,
    }

def build_pyramid_flags(pitch: str, company: str) -> List[str]:
    flags = []
    text = pitch.lower()

    if re.search(r'\b(recruit|downline|build a team)\b', text, re.IGNORECASE):
        flags.append("Income depends on recruiting others — this is the defining structure of a pyramid scheme.")
    if re.search(r'\b(minimum purchase|monthly target|pv|bv)\b', text, re.IGNORECASE):
        flags.append("Mandatory product purchases to stay 'active' means YOU are the customer, not the market.")
    if re.search(r'\b(passive income|residual|earn while you sleep)\b', text, re.IGNORECASE):
        flags.append("'Passive income' in MLMs requires constant recruitment — it's not passive, it's predatory.")
    if re.search(r'\b(screenshot|proof of income|my earnings)\b', text, re.IGNORECASE):
        flags.append("Income screenshots are cherry-picked outliers. MLM income disclosure statements show >99% earn nothing.")
    if company in MLM_FACTS:
        f = MLM_FACTS[company]
        flags.append(f"{company}'s own income disclosure shows {f['failure_rate']}% of distributors earn less than ₹{f['median_annual']:,}/year.")

    return flags

def build_financial_reality(company: str, invested: float) -> List[dict]:
    items = []
    if company in MLM_FACTS:
        f = MLM_FACTS[company]
        items.append({"label": f"% of {company} distributors who profit", "value": f"{100 - f['failure_rate']}%", "positive": False})
        items.append({"label": "Median annual earnings (India)", "value": f"₹{f['median_annual']:,}", "positive": False})
    if invested > 0:
        items.append({"label": "Amount you've invested", "value": f"₹{int(invested):,}", "positive": False})
        items.append({"label": "Statistical probability of recovery", "value": "< 1%", "positive": False})
        items.append({"label": "If invested in index fund instead (10yr)", "value": f"₹{int(invested * 2.59):,}", "positive": True})
    return items

async def generate_exit_scripts(company: str, relationship: str, invested: float) -> List[dict]:
    """Use Ollama to generate personalized exit scripts."""
    
    relationship_context = {
        "friend": "a close friend who I value and don't want to hurt",
        "family": "a family member which makes this especially delicate",
        "colleague": "a colleague I work with daily",
        "acquaintance": "an acquaintance I'm not close to",
        "stranger": "someone I met online or barely know",
    }.get(relationship, "someone")

    invested_context = f" I have invested ₹{int(invested):,} so far." if invested > 0 else ""

    prompt = f"""You are a financial counselor helping someone exit an MLM (multi-level marketing) scheme called {company}. 
The person who recruited them is {relationship_context}.{invested_context}

Generate exactly 3 exit scripts — short, realistic messages they can send or say. Each should:
- Be warm but firm
- NOT insult the scheme directly (to preserve the relationship)
- Give a believable personal reason for leaving
- Be under 80 words each

Format as JSON array:
[
  {{"scenario": "Text message / WhatsApp", "message": "..."}},
  {{"scenario": "In-person / phone call", "message": "..."}},
  {{"scenario": "If they push back hard", "message": "..."}}
]

Return ONLY the JSON array, no other text."""

    try:
        async with httpx.AsyncClient(timeout=120) as client:
            response = await client.post(OLLAMA_URL, json={
                "model": OLLAMA_MODEL,
                "prompt": prompt,
                "stream": False,
                "format": "json",
            })
            if response.status_code == 200:
                raw = response.json().get("response", "")
                # Extract JSON from response
                import json
                match = re.search(r'\[.*\]', raw, re.DOTALL)
                if match:
                    return json.loads(match.group())
    except Exception as e:
        pass

    # Fallback if Ollama unavailable
    return [
        {
            "scenario": "Text message / WhatsApp",
            "message": f"Hey, I've been thinking about it and I've decided to step back from {company} for now. I'm going through some financial re-evaluation and need to simplify things. Nothing against you at all — I really appreciate you thinking of me."
        },
        {
            "scenario": "In-person / phone call",
            "message": f"I wanted to talk to you directly — I've decided {company} isn't the right fit for me right now. I've got some personal financial goals I'm focused on and I need to keep my expenses tight. I hope you understand and I really value our relationship."
        },
        {
            "scenario": "If they push back hard",
            "message": f"I hear you, and I know you believe in this. But I've made my decision and it's final — I'm not in a position to continue. I don't want this to become a point of tension between us. Can we just agree to leave it here?"
        },
    ]

def build_recovery_steps(invested: float, relationship: str) -> List[dict]:
    steps = [
        {"title": "Stop all purchases immediately", "detail": "Do not buy any more products or pay any fees. Every rupee spent now is compounding the loss."},
        {"title": "Send your exit message this week", "detail": "Use the scripts above. The longer you delay, the harder it gets psychologically."},
    ]
    if invested > 0:
        steps.append({"title": "File for refund within 30 days", "detail": f"Most MLMs have a 30-day buyback policy. File immediately at the company's official portal for product refunds on unused inventory."})
    if relationship in ["friend", "family"]:
        steps.append({"title": "Set a clear boundary once", "detail": "Say it once, warmly and firmly. After that, change the subject if they bring it up again. You don't owe repeated justifications."})
    steps.append({"title": "Redirect the energy", "detail": "The time and money you would have spent: open a Zerodha account, set up a ₹500/month NIFTY 50 index SIP. That's it."})
    return steps

@router.post("/analyze")
async def analyze_mlm(data: MLMInput):
    invested = float(data.invested or 0)

    # ML model for pitch classification
    ml_result = predict_mlm_score(data.pitch)
    if ml_result["model_available"]:
        is_mlm_pitch = ml_result["is_mlm"]
        print(f"MLM ESCAPE: ML MODEL — score={ml_result['score']} is_mlm={is_mlm_pitch}")
    else:
        signals = detect_mlm_signals(data.pitch)
        is_mlm_pitch = signals["is_mlm"]

    is_mlm = is_mlm_pitch or data.company in MLM_FACTS
    pyramid_flags = build_pyramid_flags(data.pitch, data.company)
    financial_reality = build_financial_reality(data.company, invested)

    if is_mlm:
        verdict_title = "This is an MLM scheme."
        verdict_body = f"The recruitment pitch for {data.company} matches classic multi-level marketing patterns. The business model mathematically requires most participants to lose money to pay the few at the top."
    else:
        verdict_title = "Possible MLM — verify before proceeding."
        verdict_body = "Some MLM signals detected but not conclusive. Research the company's income disclosure statement and ask to see audited earnings before committing anything."

    exit_scripts = await generate_exit_scripts(data.company, data.relationship, invested)
    recovery_steps = build_recovery_steps(invested, data.relationship)

    return {
        "is_mlm": is_mlm,
        "verdict_title": verdict_title,
        "verdict_body": verdict_body,
        "pyramid_flags": pyramid_flags,
        "financial_reality": financial_reality,
        "exit_scripts": exit_scripts,
        "recovery_steps": recovery_steps,
    }