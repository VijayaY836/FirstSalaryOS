from fastapi import APIRouter
from pydantic import BaseModel
import sys, os
sys.path.insert(0, os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
from ml.inference import predict_trust_score, predict_url

router = APIRouter()

class TrustInput(BaseModel):
    query: str

KNOWN_CREATORS = {
    "pranjal kamra": {
        "name": "Pranjal Kamra", "handle": "@pranjalkamra", "platform": "YouTube",
        "followers": "3M+", "sebiReg": True, "sebiNum": "INA000010137",
        "trustScore": 82,
        "breakdown": [
            {"label": "Registration & Legal", "score": 95},
            {"label": "Return Claim Accuracy", "score": 80},
            {"label": "Conflict Disclosure", "score": 75},
            {"label": "Language Safety", "score": 78},
        ],
        "flags": ["SEBI registered RIA", "Discloses conflicts generally", "Occasional sponsored content", "Avoids guaranteed return claims"],
        "verdict": "TRUSTWORTHY",
        "ai_explanation": "Pranjal Kamra is SEBI-registered (INA000010137) and follows responsible disclosure norms. Educational content, avoids guaranteed return claims. Verify specific product recommendations independently.",
    },
    "ca rachana ranade": {
        "name": "CA Rachana Ranade", "handle": "@carachanaranade", "platform": "YouTube",
        "followers": "4M+", "sebiReg": True, "sebiNum": "INA000011827",
        "trustScore": 85,
        "breakdown": [
            {"label": "Registration & Legal", "score": 95},
            {"label": "Return Claim Accuracy", "score": 85},
            {"label": "Conflict Disclosure", "score": 80},
            {"label": "Language Safety", "score": 80},
        ],
        "flags": ["SEBI registered RIA", "CA qualification", "Educational focus", "Discloses sponsorships"],
        "verdict": "TRUSTWORTHY",
        "ai_explanation": "CA Rachana Ranade is SEBI-registered and a qualified CA. Primarily educational with fundamentals focus. One of the more reliable voices in Indian personal finance.",
    },
    "rachana ranade": {
        "name": "CA Rachana Ranade", "handle": "@carachanaranade", "platform": "YouTube",
        "followers": "4M+", "sebiReg": True, "sebiNum": "INA000011827",
        "trustScore": 85,
        "breakdown": [
            {"label": "Registration & Legal", "score": 95},
            {"label": "Return Claim Accuracy", "score": 85},
            {"label": "Conflict Disclosure", "score": 80},
            {"label": "Language Safety", "score": 80},
        ],
        "flags": ["SEBI registered RIA", "CA qualification", "Educational focus", "Discloses sponsorships"],
        "verdict": "TRUSTWORTHY",
        "ai_explanation": "CA Rachana Ranade is SEBI-registered and a qualified CA. Primarily educational with fundamentals focus. One of the more reliable voices in Indian personal finance.",
    },
    "akshat shrivastava": {
        "name": "Akshat Shrivastava", "handle": "@akshat_shrivastava", "platform": "YouTube",
        "followers": "2M+", "sebiReg": False, "sebiNum": "Unknown",
        "trustScore": 45,
        "breakdown": [
            {"label": "Registration & Legal", "score": 20},
            {"label": "Return Claim Accuracy", "score": 50},
            {"label": "Conflict Disclosure", "score": 45},
            {"label": "Language Safety", "score": 65},
        ],
        "flags": ["Not SEBI registered as RIA", "Promotes crypto and international investments", "Some FOMO-driven content", "Inconsistent conflict disclosures"],
        "verdict": "USE_CAUTION",
        "ai_explanation": "Akshat Shrivastava is not SEBI-registered. While some content is educational, he promotes crypto without adequate risk disclosure. Treat specific investment recommendations with significant skepticism.",
    },
    "warikoo": {
        "name": "Ankur Warikoo", "handle": "@warikoo", "platform": "YouTube/Instagram",
        "followers": "5M+", "sebiReg": False, "sebiNum": "N/A",
        "trustScore": 60,
        "breakdown": [
            {"label": "Registration & Legal", "score": 30},
            {"label": "Return Claim Accuracy", "score": 70},
            {"label": "Conflict Disclosure", "score": 60},
            {"label": "Language Safety", "score": 80},
        ],
        "flags": ["Not SEBI registered", "Personal finance habits focus, not stock tips", "Promotes own courses", "Generally avoids guaranteed return claims"],
        "verdict": "USE_CAUTION",
        "ai_explanation": "Ankur Warikoo is not SEBI-registered and focuses on personal finance habits. Content is generally safe but he promotes his own products. Not a substitute for a qualified financial advisor.",
    },
    "ankur warikoo": {
        "name": "Ankur Warikoo", "handle": "@warikoo", "platform": "YouTube/Instagram",
        "followers": "5M+", "sebiReg": False, "sebiNum": "N/A",
        "trustScore": 60,
        "breakdown": [
            {"label": "Registration & Legal", "score": 30},
            {"label": "Return Claim Accuracy", "score": 70},
            {"label": "Conflict Disclosure", "score": 60},
            {"label": "Language Safety", "score": 80},
        ],
        "flags": ["Not SEBI registered", "Personal finance habits focus", "Promotes own courses", "Generally avoids guaranteed return claims"],
        "verdict": "USE_CAUTION",
        "ai_explanation": "Ankur Warikoo is not SEBI-registered and focuses on personal finance habits. Content is generally safe but he promotes his own products. Not a substitute for a qualified financial advisor.",
    },
    "zerodha": {
        "name": "Zerodha / Varsity", "handle": "@zerodha", "platform": "Multiple",
        "followers": "10M+", "sebiReg": True, "sebiNum": "INZ000031633",
        "trustScore": 90,
        "breakdown": [
            {"label": "Registration & Legal", "score": 100},
            {"label": "Return Claim Accuracy", "score": 90},
            {"label": "Conflict Disclosure", "score": 85},
            {"label": "Language Safety", "score": 85},
        ],
        "flags": ["SEBI registered broker", "Varsity is free high-quality education", "No guaranteed return claims", "Transparent fee structure"],
        "verdict": "TRUSTWORTHY",
        "ai_explanation": "Zerodha is SEBI-registered with a strong track record. Their Varsity platform is one of the best free financial education resources in India. Highly reliable for learning.",
    },
    "groww": {
        "name": "Groww", "handle": "@groww", "platform": "App/YouTube",
        "followers": "5M+", "sebiReg": True, "sebiNum": "INZ000201137",
        "trustScore": 80,
        "breakdown": [
            {"label": "Registration & Legal", "score": 95},
            {"label": "Return Claim Accuracy", "score": 80},
            {"label": "Conflict Disclosure", "score": 75},
            {"label": "Language Safety", "score": 70},
        ],
        "flags": ["SEBI registered", "Educational content generally responsible", "Commercial interest in user activity", "Some marketing-driven content"],
        "verdict": "TRUSTWORTHY",
        "ai_explanation": "Groww is SEBI-registered and their educational content is generally responsible. Be aware they have commercial interest in you trading more. Use their education, make independent decisions.",
    },
    "shashank udupa": {
        "name": "Shashank Udupa", "handle": "@shashankudupa", "platform": "YouTube",
        "followers": "500K+", "sebiReg": True, "sebiNum": "INA200005323",
        "trustScore": 78,
        "breakdown": [
            {"label": "Registration & Legal", "score": 90},
            {"label": "Return Claim Accuracy", "score": 80},
            {"label": "Conflict Disclosure", "score": 72},
            {"label": "Language Safety", "score": 70},
        ],
        "flags": ["SEBI registered", "Mutual fund education focus", "Generally responsible content"],
        "verdict": "TRUSTWORTHY",
        "ai_explanation": "Shashank Udupa is SEBI-registered and focuses on mutual fund education. Generally responsible content. Verify specific recommendations independently.",
    },
}

DANGER_KEYWORDS = ["guaranteed", "100x", "secret", "insider", "pump", "moonshot", "lambo", "get rich", "passive income", "quit your job", "financial freedom fast", "10x returns"]
CAUTION_KEYWORDS = ["crypto", "nft", "options", "futures", "leverage", "forex", "penny stock", "multibagger", "hidden gem", "smallcap tips"]
SAFE_KEYWORDS = ["index fund", "sip", "mutual fund", "sebi", "long term", "diversify", "risk", "expense ratio", "emergency fund", "term insurance"]

def score_unknown(query: str) -> dict:
    q = query.lower()
    danger_hits = sum(1 for k in DANGER_KEYWORDS if k in q)
    caution_hits = sum(1 for k in CAUTION_KEYWORDS if k in q)
    safe_hits = sum(1 for k in SAFE_KEYWORDS if k in q)

    score = 50 - (danger_hits * 15) - (caution_hits * 8) + (safe_hits * 10)
    score = max(5, min(95, score))

    if score >= 70:
        verdict, explanation = "TRUSTWORTHY", f"'{query}' does not show obvious red flags in keyword analysis. Not in our verified database — always check SEBI registration at sebi.gov.in before following any financial advice."
    elif score >= 40:
        verdict, explanation = "USE_CAUTION", f"'{query}' is not in our verified database. Some concerning signals detected. Verify SEBI registration and never invest based solely on social media advice."
    else:
        verdict, explanation = "DANGEROUS", f"'{query}' shows multiple red flags. High-risk language patterns detected. Do not invest based on this source without independent verification from a SEBI-registered advisor."

    flags = []
    if danger_hits > 0: flags.append(f"High-risk language detected ({danger_hits} red flag terms)")
    if caution_hits > 0: flags.append(f"Speculative asset focus ({caution_hits} caution terms)")
    if safe_hits > 0: flags.append("Some responsible finance language present")
    flags.append("Not in verified database — manual SEBI verification required")

    return {
        "name": query, "handle": "Unknown", "platform": "Unknown",
        "followers": "Unknown", "sebiReg": False, "sebiNum": "Not verified",
        "trustScore": score,
        "breakdown": [
            {"label": "Registration & Legal", "score": 10},
            {"label": "Return Claim Accuracy", "score": max(10, 70 - danger_hits * 20)},
            {"label": "Conflict Disclosure", "score": 30},
            {"label": "Language Safety", "score": max(10, 60 - danger_hits * 15 + safe_hits * 10)},
        ],
        "flags": flags[:4],
        "verdict": verdict,
        "ai_explanation": explanation,
    }

@router.post("/analyze")
def analyze_trust(data: TrustInput):
    if len(data.query.strip()) < 2:
        return {"error": "Query too short."}
    key = data.query.strip().lower()

    # Check curated DB first (exact + partial match)
    if key in KNOWN_CREATORS:
        return KNOWN_CREATORS[key]
    for db_key, profile in KNOWN_CREATORS.items():
        if db_key in key or key in db_key:
            return profile

    # Unknown creator — use ML model on the query text
    ml = predict_trust_score(key)
    if ml["model_available"]:
        score = ml["score"]
        verdict = "TRUSTWORTHY" if score >= 70 else "USE_CAUTION" if score >= 40 else "DANGEROUS"
        explanation = (
            f"'{data.query}' is not in our verified database. ML analysis gives a trust score of {score}/100. "
            + ("No major red flags detected, but always verify SEBI registration at sebi.gov.in." if score >= 70
               else "Some risk signals detected. Verify SEBI registration and check for guaranteed return claims." if score >= 40
               else "High-risk signals detected. Do not invest based on this source without independent verification.")
        )
        return {
            "name": data.query, "handle": "Unknown", "platform": "Unknown",
            "followers": "Unknown", "sebiReg": False, "sebiNum": "Not verified",
            "trustScore": score,
            "breakdown": [
                {"label": "Registration & Legal", "score": 10},
                {"label": "Return Claim Accuracy", "score": min(score + 10, 100)},
                {"label": "Conflict Disclosure", "score": max(score - 10, 0)},
                {"label": "Language Safety", "score": score},
            ],
            "flags": ["Not in verified SEBI database", "ML-based analysis only — manual verification required"],
            "verdict": verdict,
            "ai_explanation": explanation,
        }

    # Final fallback: keyword scoring
    return score_unknown(data.query.strip())


class URLInput(BaseModel):
    url: str

def analyze_url_features(url: str) -> list:
    """Return human-readable red flags found in the URL."""
    import re
    flags = []
    u = url.lower().strip()
    clean = re.sub(r'^https?://', '', u)
    domain = clean.split('/')[0]
    parts = domain.split('.')
    tld = parts[-1] if len(parts) > 1 else ''
    domain_name = parts[-2] if len(parts) >= 2 else domain

    suspicious_tlds = {'xyz','top','club','online','site','info','biz','tk','ml','ga','cf','gq','pw','cc','ws','su','icu','vip','win','bid','loan','work','click','link','download','stream','gdn','review','trade','date','faith','racing','party','science','accountant'}
    brand_keywords = ['sebi','rbi','nse','bse','zerodha','groww','hdfc','icici','sbi','axis','kotak','paytm','phonepe','google','amazon','microsoft','apple','paypal','netflix']

    if not u.startswith('https'):
        flags.append({"flag": "No HTTPS", "detail": "Legitimate financial sites always use HTTPS. HTTP means your data is unencrypted.", "severity": "high"})
    if tld in suspicious_tlds:
        flags.append({"flag": f"Suspicious TLD (.{tld})", "detail": f"The .{tld} domain extension is commonly used by scam sites. Legitimate Indian financial services use .com, .in, .co.in, .gov.in, or .org.in.", "severity": "high"})
    if re.match(r'\d+\.\d+\.\d+\.\d+', domain):
        flags.append({"flag": "IP address instead of domain", "detail": "Legitimate websites use domain names, not raw IP addresses. This is a strong phishing indicator.", "severity": "critical"})
    if any(b in '.'.join(parts[:-2]) for b in brand_keywords) and len(parts) > 2:
        flags.append({"flag": "Brand name in subdomain", "detail": f"Scammers put real brand names in subdomains (e.g. sebi.fake-site.xyz) to fool you. The actual domain is what comes before the last dot.", "severity": "critical"})
    if any(b in domain_name for b in brand_keywords) and domain not in ['zerodha.com','groww.in','sebi.gov.in','rbi.org.in','nseindia.com','bseindia.com','hdfcbank.com','icicibank.com','sbi.co.in','axisbank.com','kotakbank.com','paytm.com','phonepe.com']:
        flags.append({"flag": "Brand name in domain (possible lookalike)", "detail": "This domain contains a well-known brand name but is not the official domain. Classic phishing technique.", "severity": "critical"})
    if domain_name.count('-') >= 2:
        flags.append({"flag": "Multiple hyphens in domain", "detail": "Legitimate financial sites rarely have multiple hyphens. Scam sites use them to create fake-looking official names.", "severity": "medium"})
    if any(w in u for w in ['verify','secure','login','update','alert','confirm','validate']):
        flags.append({"flag": "Urgency/action keywords in URL", "detail": "Words like 'verify', 'secure', 'login', 'update' in URLs are classic phishing tactics to create false urgency.", "severity": "medium"})
    if any(w in u for w in ['guaranteed','profit','earn','free','bonus','prize','winner','doubl','triple','lakh','crore']):
        flags.append({"flag": "Financial bait keywords", "detail": "URLs containing 'guaranteed', 'profit', 'free', 'bonus' are almost always scams or spam.", "severity": "high"})
    if len(parts) > 3:
        flags.append({"flag": f"Excessive subdomains ({len(parts)-2} levels)", "detail": "Scammers use deep subdomains to hide the real domain. The actual owner is the last two parts before the TLD.", "severity": "medium"})

    return flags

@router.post("/check-url")
def check_url(data: URLInput):
    if not data.url.strip():
        return {"error": "URL is empty."}

    url = data.url.strip()
    if not url.startswith('http'):
        url = 'https://' + url

    ml = predict_url(url)
    flags = analyze_url_features(url)

    if ml["model_available"]:
        prob = ml["probability"]
        is_suspicious = ml["is_suspicious"]
    else:
        # Fallback: flag-based scoring
        high = sum(1 for f in flags if f["severity"] in ["high", "critical"])
        prob = min(0.95, high * 0.3)
        is_suspicious = prob > 0.4

    if prob >= 0.7:
        verdict = "DANGEROUS"
        summary = "This URL shows strong indicators of a phishing or scam site. Do not enter any personal information, credentials, or payment details."
    elif prob >= 0.35:
        verdict = "SUSPICIOUS"
        summary = "This URL has some red flags. Proceed with extreme caution. Verify the domain independently before interacting with this site."
    else:
        verdict = "LIKELY SAFE"
        summary = "No major red flags detected. Still verify the domain is exactly correct before entering sensitive information."

    return {
        "url": data.url,
        "verdict": verdict,
        "suspicion_score": round(prob * 100),
        "summary": summary,
        "flags": flags,
        "model_used": "trained_ml" if ml["model_available"] else "rule_based",
    }
