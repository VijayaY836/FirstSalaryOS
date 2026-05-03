from fastapi import APIRouter
from pydantic import BaseModel
from typing import Optional
import sys, os
sys.path.insert(0, os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
from data.city_data import get_city_data

router = APIRouter()

class SalaryInput(BaseModel):
    salary: float
    city: str
    living: str

def calculate_income_tax(annual_salary: float) -> float:
    taxable = annual_salary - 50000
    if taxable <= 300000: return 0
    elif taxable <= 600000: tax = (taxable - 300000) * 0.05
    elif taxable <= 900000: tax = 15000 + (taxable - 600000) * 0.10
    elif taxable <= 1200000: tax = 45000 + (taxable - 900000) * 0.15
    elif taxable <= 1500000: tax = 90000 + (taxable - 1200000) * 0.20
    else: tax = 150000 + (taxable - 1500000) * 0.30
    tax = tax * 1.04
    if taxable <= 700000: tax = max(0, tax - 25000)
    return tax / 12

def calculate_pf(gross_monthly: float) -> float:
    return min(gross_monthly * 0.5 * 0.12, 1800)

def generate_insights(salary: float, take_home: float, savings: float, savings_rate: float, rent: float, living: str, monthly_tax: float) -> list:
    insights = []
    if savings < 0:
        insights.append({"type": "danger", "message": f"Your expenses exceed take-home by ₹{abs(int(savings)):,}. Deficit situation — cut costs or find additional income immediately."})
    elif savings_rate < 10:
        insights.append({"type": "warning", "message": f"Only {savings_rate:.1f}% savings rate. One unexpected expense wipes your buffer. Build ₹{int(salary * 3):,} emergency fund first."})
    else:
        insights.append({"type": "positive", "message": f"Savings rate of {savings_rate:.1f}% is workable. Automate ₹{int(savings * 0.7):,}/month via SIP on salary day."})
    
    if rent > take_home * 0.40:
        insights.append({"type": "warning", "message": f"Rent is {rent/take_home*100:.0f}% of take-home. The 30% rule says max ₹{int(take_home * 0.30):,}. Consider a shared flat or cheaper area."})
    
    if monthly_tax > 0 and monthly_tax > 1000:
        tax_saving = min(int(monthly_tax * 0.20), 2500)
        insights.append({"type": "warning", "message": f"Paying ₹{int(monthly_tax):,}/month tax. Invest ₹1.5L/year in ELSS to save ~₹{tax_saving:,}/month under 80C."})
    
    if living == "With Parents":
        insights.append({"type": "positive", "message": "Living with parents = zero rent. Use this phase to aggressively build emergency fund (6 months expenses) and start SIPs before lifestyle inflation hits."})
    
    if savings_rate > 20:
        insights.append({"type": "positive", "message": f"Excellent {savings_rate:.1f}% savings rate. You're in the top 10% of first-jobbers. Maintain this discipline and you'll compound wealth faster than 95% of your peers."})
    
    return insights[:4]

@router.post("/analyze")
def analyze_salary(data: SalaryInput):
    city_info = get_city_data(data.city)
    gross = data.salary
    monthly_tax = calculate_income_tax(gross * 12)
    monthly_pf = calculate_pf(gross)
    take_home = gross - monthly_tax - monthly_pf

    rent = city_info["rent"][data.living]
    food = city_info["food"][data.living]
    transport = city_info["transport"] if data.living != "With Parents" else city_info["transport"] * 0.6
    utilities = city_info["utilities"][data.living]
    internet = city_info.get("internet", 600)
    phone = city_info.get("phone", 350)
    misc = take_home * 0.04

    total_expenses = rent + food + transport + utilities + internet + phone + misc
    savings = take_home - total_expenses
    savings_rate = (savings / take_home * 100) if take_home > 0 else 0

    breakdown = [
        {"category": "Take Home", "amount": round(take_home), "type": "income"},
        {"category": "Rent", "amount": round(rent), "type": "expense"},
        {"category": "Food", "amount": round(food), "type": "expense"},
        {"category": "Transport", "amount": round(transport), "type": "expense"},
        {"category": "Utilities", "amount": round(utilities), "type": "expense"},
        {"category": "Internet & Phone", "amount": round(internet + phone), "type": "expense"},
        {"category": "Misc", "amount": round(misc), "type": "expense"},
        {"category": "Savings", "amount": max(0, round(savings)), "type": "savings"},
    ]

    insights = generate_insights(data.salary, take_home, savings, savings_rate, rent, data.living, monthly_tax)

    return {
        "gross_salary": round(gross),
        "take_home": round(take_home),
        "monthly_tax": round(monthly_tax),
        "monthly_pf": round(monthly_pf),
        "total_expenses": round(total_expenses),
        "savings": round(savings),
        "savings_rate": round(savings_rate, 1),
        "breakdown": breakdown,
        "insights": insights,
        "city": data.city,
        "living": data.living,
    }
