from fastapi import APIRouter
from pydantic import BaseModel, Field
from typing import List
import random

router = APIRouter()

class GoalItem(BaseModel):
    id: int
    name: str = Field(..., alias="name")
    target_amount: float
    priority: int

class GoalInput(BaseModel):
    monthly_income: float
    monthly_expenses: float
    current_savings: float
    monthly_savings_rate: float
    goals: List[GoalItem]

def generate_explanation(goal_name: str, opt: dict, real: dict, pess: dict, target: float) -> str:
    if not real["achievable"] and not opt["achievable"]:
        return f"Achieving ₹{target:,.0f} for {goal_name} is unlikely within 5 years at your current savings rate. You need to either increase monthly savings, reduce expenses, or extend the timeline. Consider breaking this into a smaller intermediate goal first."
    if not real["achievable"] and opt["achievable"]:
        return f"The {goal_name} target of ₹{target:,.0f} is achievable only in the best-case scenario ({opt['months_to_goal']} months). Your realistic trajectory falls short. Increase monthly savings by 20–30% to make this reliably achievable."
    if pess["achievable"]:
        return f"You're in a strong position for {goal_name}. Even in the worst-case scenario you hit ₹{target:,.0f} in {pess['months_to_goal']} months. Realistically: {real['months_to_goal']} months. Stay consistent — don't let lifestyle inflation derail this."
    return f"You'll likely reach ₹{target:,.0f} for {goal_name} in {real['months_to_goal']} months (realistic scenario). But a bad run of expenses could push it out of reach. Keep 3 months of expenses as a buffer so you never have to pause your SIP."

@router.post("/simulate")
def simulate_goals(input_data: GoalInput):
    N_SIMS = 1000
    N_MONTHS = 60
    base_savings = max(0, input_data.monthly_savings_rate)

    SIMS = []
    for _ in range(N_SIMS):
        balance = input_data.current_savings
        path = []
        for m in range(1, N_MONTHS + 1):
            ret = random.gauss(0.11 / 12, 0.15 / 3.464)
            balance = balance * (1 + ret)
            if random.random() < 0.05:
                balance -= base_savings * 2
            else:
                sav = random.gauss(base_savings, base_savings * 0.15)
                balance += max(0, sav)
            balance = max(0, balance)
            path.append(balance)
        SIMS.append(path)

    chart_data = []
    for m in range(N_MONTHS):
        month_bals = sorted([sim[m] for sim in SIMS])
        chart_data.append({
            "month": m + 1,
            "optimistic": round(month_bals[int(N_SIMS * 0.9)], 2),
            "realistic": round(month_bals[int(N_SIMS * 0.5)], 2),
            "pessimistic": round(month_bals[int(N_SIMS * 0.1)], 2),
        })

    opt_path = [d["optimistic"] for d in chart_data]
    real_path = [d["realistic"] for d in chart_data]
    pess_path = [d["pessimistic"] for d in chart_data]

    goal_results = []
    for goal in input_data.goals:
        target = goal.target_amount
        opt_hit = next((m for m, v in enumerate(opt_path) if v >= target), None)
        real_hit = next((m for m, v in enumerate(real_path) if v >= target), None)
        pess_hit = next((m for m, v in enumerate(pess_path) if v >= target), None)

        opt = {"achievable": opt_hit is not None, "months_to_goal": opt_hit + 1 if opt_hit is not None else -1, "probability": 90}
        real = {"achievable": real_hit is not None, "months_to_goal": real_hit + 1 if real_hit is not None else -1, "probability": 50}
        pess = {"achievable": pess_hit is not None, "months_to_goal": pess_hit + 1 if pess_hit is not None else -1, "probability": 10}

        goal_results.append({
            "goal_name": goal.name,
            "target_amount": target,
            "scenarios": [opt, real, pess],
            "chart_data": chart_data,
            "ai_explanation": generate_explanation(goal.name, opt, real, pess, target),
        })

    savings_pct = (input_data.monthly_savings_rate / input_data.monthly_income * 100) if input_data.monthly_income > 0 else 0
    if savings_pct >= 20:
        summary = f"At {savings_pct:.1f}% savings rate, you're building a strong financial foundation. Avoid predatory lock-in products and stay invested through market volatility — your Monte Carlo trajectory is solid."
    elif savings_pct >= 10:
        summary = f"Your {savings_pct:.1f}% savings rate is a start, but most goals will be tight. Increase savings by ₹{int(input_data.monthly_income * 0.05):,}/month to move from 'possible' to 'probable' on your goals."
    else:
        summary = "Your savings rate is critically low. Before optimizing investments, reduce discretionary expenses. Use the Obligation Mapper to find hidden drains on your income."

    return {"goal_results": goal_results, "overall_summary": summary}
