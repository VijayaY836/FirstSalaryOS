from fastapi import APIRouter
from pydantic import BaseModel
from typing import List, Optional

router = APIRouter()

class Obligation(BaseModel):
    type: str
    amount: float
    frequency: str
    notes: Optional[str] = ""

class ObligationInput(BaseModel):
    gross_salary: float
    take_home: Optional[float] = None
    obligations: List[Obligation] = []

def estimate_takehome(gross: float) -> float:
    annual = gross * 12
    taxable = annual - 50000
    if taxable <= 300000: tax = 0
    elif taxable <= 600000: tax = (taxable - 300000) * 0.05
    elif taxable <= 900000: tax = 15000 + (taxable - 600000) * 0.10
    elif taxable <= 1200000: tax = 45000 + (taxable - 900000) * 0.15
    else: tax = 90000 + (taxable - 1200000) * 0.20
    tax = tax * 1.04
    if taxable <= 700000: tax = max(0, tax - 25000)
    pf = min(gross * 0.5 * 0.12, 1800)
    return gross - (tax / 12) - pf

def normalize_monthly(amount: float, frequency: str) -> float:
    if frequency == "quarterly": return amount / 3
    elif frequency == "annually": return amount / 12
    return amount

def generate_insights(take_home: float, total_obligations: float, obligation_pct: float, real_disposable: float, monthly_obligations: list) -> list:
    insights = []
    if obligation_pct > 40:
        insights.append({"type": "danger", "message": f"Family obligations consume {obligation_pct}% of take-home. Financially unsustainable. You need a direct conversation about a structured monthly cap — this will spiral into debt otherwise."})
    elif obligation_pct > 25:
        insights.append({"type": "warning", "message": f"At {obligation_pct}% of take-home, obligations are high but manageable. Build ₹{int(take_home * 2):,} emergency fund before increasing any transfers."})
    else:
        insights.append({"type": "positive", "message": f"Obligations at {obligation_pct}% is within healthy range. You have room to build savings while supporting family. Maintain this balance."})

    if real_disposable < 5000:
        insights.append({"type": "danger", "message": f"Only ₹{int(real_disposable):,} left after obligations. Any unexpected expense creates a debt spiral. This needs immediate restructuring or income increase."})
    elif real_disposable < 10000:
        insights.append({"type": "warning", "message": f"₹{int(real_disposable):,} disposable is tight. Build a ₹15,000 buffer in liquid fund before any discretionary spending."})

    if any(o["type"] == "Parent EMI co-signed" for o in monthly_obligations):
        insights.append({"type": "warning", "message": "Co-signed EMI creates legal liability on your CIBIL score. If payments are missed, it damages your credit even if it's not 'your' loan. Monitor this monthly."})
    
    if obligation_pct < 15 and real_disposable > 15000:
        insights.append({"type": "positive", "message": f"Strong position — {obligation_pct}% obligations, ₹{int(real_disposable):,} disposable. You can support family AND build wealth. Start a ₹5,000/month SIP immediately."})
    
    return insights[:4]

@router.post("/analyze")
def analyze_obligations(data: ObligationInput):
    take_home = data.take_home or estimate_takehome(data.gross_salary)

    monthly_obligations = []
    total_obligations = 0
    for ob in data.obligations:
        monthly = normalize_monthly(ob.amount, ob.frequency)
        total_obligations += monthly
        monthly_obligations.append({"type": ob.type, "monthly_amount": round(monthly), "original_amount": ob.amount, "frequency": ob.frequency})

    real_disposable = take_home - total_obligations
    obligation_pct = round((total_obligations / take_home * 100) if take_home > 0 else 0, 1)

    pie_data = [{"name": o["type"], "value": o["monthly_amount"]} for o in monthly_obligations]
    pie_data.append({"name": "Disposable", "value": max(0, round(real_disposable))})

    insights = generate_insights(take_home, total_obligations, obligation_pct, real_disposable, monthly_obligations)

    return {
        "take_home": round(take_home),
        "total_obligations": round(total_obligations),
        "obligation_pct": obligation_pct,
        "real_disposable": round(real_disposable),
        "monthly_obligations": monthly_obligations,
        "pie_data": pie_data,
        "insights": insights,
    }
