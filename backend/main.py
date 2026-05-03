from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from routers import salary, cult, predator, obligations, mlm, goals, chat, trust, crash

app = FastAPI(title="FirstSalary OS API", version="0.1.0")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173", "http://127.0.0.1:5173"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(salary.router, prefix="/api/salary", tags=["Salary"])
app.include_router(cult.router, prefix="/api/cult", tags=["Cult Detector"])
app.include_router(predator.router, prefix="/api/predator", tags=["Predator Radar"])
app.include_router(obligations.router, prefix="/api/obligations", tags=["Obligations Mapper"])
app.include_router(mlm.router, prefix="/api/mlm", tags=["MLM Escape"])
app.include_router(goals.router, prefix="/api/goals", tags=["Goal Simulator"])
app.include_router(chat.router, prefix="/api/chat", tags=["Chat"])
app.include_router(trust.router, prefix="/api/trust", tags=["Community Trust"])
app.include_router(crash.router, prefix="/api/crash", tags=["Crash Simulator"])

@app.get("/api/health")
def health():
    return {"status": "ok", "version": "0.1.0"}

from routers import lifestyle
app.include_router(lifestyle.router, prefix="/api/lifestyle", tags=["Lifestyle"])
