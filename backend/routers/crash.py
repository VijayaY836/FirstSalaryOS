from fastapi import APIRouter
from pydantic import BaseModel
from typing import List, Dict

router = APIRouter()

class CrashInput(BaseModel):
    portfolio: float
    sip: float
    scenario: str

SCENARIOS = {
    "2008_CRISIS": {
        "drop_duration": 15, # Crash happens over 15 months slowly
        "max_drawdown": 0.55, # Portfolio goes down 55%
        "recovery_months": 36, # 3 years to recover to previous highs
        "post_recovery_cagr": 0.16 # Structural bull run afterwards
    },
    "2020_COVID": {
        "drop_duration": 2, # Very fast terrifying flash drop
        "max_drawdown": 0.38,
        "recovery_months": 8,
        "post_recovery_cagr": 0.28 # Massive stimulus bull run
    },
    "DOT_COM": {
        "drop_duration": 30, # Agonizing multi-year bleed
        "max_drawdown": 0.78, # 78% brutal nuke
        "recovery_months": 50,
        "post_recovery_cagr": 0.11
    }
}

@router.post("/simulate")
def simulate_crash(data: CrashInput):
    scenario = SCENARIOS.get(data.scenario, SCENARIOS["2008_CRISIS"])
    
    total_months = 60 # Simulate a 5-year psychological journey
    timeline = []
    
    nav = 100.0
    units = data.portfolio / nav if data.portfolio > 0 else 0
    
    hold_portfolio = data.portfolio
    panic_portfolio = data.portfolio
    panic_account_balance = data.portfolio 
    
    # We will force the 'panic moment' when the portfolio hits exactly the bottom
    panic_month = scenario["drop_duration"] 
    
    nav_monthly_drawdown = scenario["max_drawdown"] / scenario["drop_duration"]
    nav_recovery_rate = (1.0 / (1.0 - scenario["max_drawdown"])) ** (1 / scenario["recovery_months"]) - 1
    post_recovery_rate = (1.0 + scenario["post_recovery_cagr"]) ** (1 / 12) - 1

    for m in range(0, total_months + 1):
        if m == 0:
            timeline.append({
                "month": m,
                "label": "Start",
                "holdValue": hold_portfolio,
                "panicValue": panic_portfolio
            })
            continue
            
        # Physics Engine: Calculate the NAV trajectory
        if m <= scenario["drop_duration"]:
            nav -= (100.0 * nav_monthly_drawdown)
            nav = max(nav, 5.0) # Absolute floor
        elif m <= scenario["drop_duration"] + scenario["recovery_months"]:
            nav *= (1 + nav_recovery_rate)
        else:
            nav *= (1 + post_recovery_rate)
            
        # The Hero Route: Holding & Buying the Dip aggressively
        if data.sip > 0:
            units += data.sip / nav
        hold_portfolio = units * nav
        
        # The Tragic Route: Panic Selling
        if m < panic_month:
            panic_portfolio = hold_portfolio
            panic_account_balance = hold_portfolio
        elif m == panic_month:
            panic_account_balance = hold_portfolio # Liquidate everything exactly at the bottom
            panic_account_balance += data.sip # Add this month's cash to the bank
            panic_portfolio = panic_account_balance
        else:
            # Parked safely in a Fixed Deposit earning 5.5% manually
            panic_account_balance *= (1 + (0.055 / 12)) 
            panic_account_balance += data.sip 
            panic_portfolio = panic_account_balance

        timeline.append({
            "month": m,
            "label": f"M{m}",
            "holdValue": round(hold_portfolio, 0),
            "panicValue": round(panic_portfolio, 0)
        })
        
    return {
        "timeline": timeline,
        "max_drawdown_pct": round(scenario["max_drawdown"] * 100),
        "months_to_recover": scenario["recovery_months"],
        "final_hold": round(hold_portfolio),
        "final_panic": round(panic_portfolio),
        "opportunity_loss": round(hold_portfolio - panic_portfolio)
    }
