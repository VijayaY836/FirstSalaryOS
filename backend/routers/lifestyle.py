from fastapi import APIRouter
from pydantic import BaseModel
from typing import List
import sys, os
sys.path.insert(0, os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
from ml.inference import predict_transaction

router = APIRouter()

class Transaction(BaseModel):
    merchant: str
    amount: float
    date: str

class LifestyleInput(BaseModel):
    transactions: List[Transaction]

@router.post("/classify")
def classify_transactions(data: LifestyleInput):
    results = []
    for txn in data.transactions:
        pred = predict_transaction(txn.merchant.upper())
        results.append({
            "merchant": txn.merchant,
            "amount": txn.amount,
            "date": txn.date,
            "category": pred["category"] or "Other",
            "is_emotional_trigger": pred["is_emotional_trigger"] or False,
            "model_used": "trained_ml" if pred["model_available"] else "fallback",
        })
    return {"classified": results}
