# FirstSalary OS

**A financial protection and awareness platform built for India's first-time salaried workers.**

Most personal finance apps tell you to "save 30%." FirstSalary OS tells you the truth — what your salary actually means in your city, who's trying to exploit you, and how to protect yourself from predatory products, crypto cults, MLMs, and financial manipulation.

---

## What It Is

FirstSalary OS is a full-stack web application with 9 active modules, each targeting a specific financial threat or decision that first-jobbers in India face. It combines rule-based financial logic, NLP pattern detection, Monte Carlo simulation, and a locally-running LLM (Ollama/llama3) to deliver hyper-local, India-specific analysis — not generic advice.

---

## System Architecture

```
┌─────────────────────────────────────────────────────────┐
│                     Browser (React)                      │
│  Vite + React 18 + Tailwind CSS + Framer Motion         │
│  Recharts (charts) · Lucide (icons) · Axios/Fetch (API) │
└────────────────────────┬────────────────────────────────┘
                         │ HTTP (proxied via Vite → :8000)
┌────────────────────────▼────────────────────────────────┐
│                  FastAPI Backend (Python)                 │
│  uvicorn · Pydantic · httpx · python-dotenv             │
│                                                          │
│  /api/salary      /api/cult       /api/predator         │
│  /api/obligations /api/mlm        /api/goals            │
│  /api/chat        /api/trust      /api/crash            │
└────────────────────────┬────────────────────────────────┘
                         │ HTTP (localhost:11434)
┌────────────────────────▼────────────────────────────────┐
│              Ollama (Local LLM Runtime)                  │
│  Model: llama3 · Runs entirely on your machine          │
│  No data leaves your device                             │
└─────────────────────────────────────────────────────────┘
```

### Key Design Decisions

- **Local-first AI**: All LLM inference runs via Ollama on `localhost:11434`. No OpenAI, no cloud API keys, no data sent externally.
- **Graceful degradation**: Every Ollama call has a rule-based fallback. If the model is offline or slow, the app still works — it just uses regex/math instead of AI verdicts.
- **Streaming responses**: The chatbot uses `StreamingResponse` (FastAPI) + `ReadableStream` (browser) so tokens appear as they're generated, avoiding long waits.
- **City-specific data**: Cost of living is hardcoded from NoBroker, NSSO, CMIE, and Zomato/Swiggy averages (Q1 2025) for 10 Indian cities — not generic national averages.
- **Client-side privacy**: The Lifestyle Inflation module processes UPI CSV data entirely in the browser. No transaction data is sent to the backend.

---

## Tech Stack

| Layer | Technology |
|---|---|
| Frontend framework | React 18 + Vite |
| Styling | Tailwind CSS (custom design tokens) |
| Animations | Framer Motion |
| Charts | Recharts |
| Icons | Lucide React |
| HTTP client | Axios + native Fetch (streaming) |
| Routing | React Router v6 |
| Backend framework | FastAPI (Python) |
| Server | Uvicorn |
| Data validation | Pydantic v2 |
| HTTP (backend) | httpx (async) |
| ML models | scikit-learn (TF-IDF + Logistic Regression + Ridge) |
| Local LLM | Ollama (llama3) — chatbot + supporting modules |
| Fonts | Outfit (display) · Inter (body) · JetBrains Mono |

---

## Modules

### 01 · Salary Reality Check `/salary`
**What it does:** Takes your gross monthly salary, city, and living situation. Calculates your actual take-home after income tax (new regime FY 2024-25 slabs + 87A rebate) and PF deduction. Maps real cost of living from city-specific data. Shows savings rate, expense breakdown chart, and AI-generated insights.

**How it works:**
- Tax = new regime slabs on (annual salary − ₹50k standard deduction) × 1.04 cess, with ₹25k rebate if taxable income ≤ ₹7L
- PF = 12% of basic (assumed 50% of gross), capped at ₹1,800/month
- Take-home = Gross − Tax − PF
- Expenses pulled from `city_data.py` (rent, food, transport, utilities) by city + living situation
- Misc = 6% of take-home
- Ollama generates personalized insights; falls back to rule-based insights if offline

---

### 02 · Obligation Mapper `/obligation-mapper`
**What it does:** Accounts for family financial obligations that most apps ignore — monthly transfers home, co-signed EMIs, sibling education, wedding funds, medical expenses. Calculates your true disposable income after all obligations.

**How it works:**
- Normalizes all obligations to monthly amounts (quarterly ÷ 3, annual ÷ 12)
- Calculates obligation % of take-home
- Pie chart shows where money actually goes
- Flags co-signed EMI risk (CIBIL liability)
- Ollama generates empathetic, context-aware insights based on obligation profile

---

### 03 · Predator Radar `/predator-radar`
**What it does:** Paste any financial product pitch — insurance agent script, WhatsApp message, brochure. Select the product type. Get a predatory score, claim vs reality breakdown, red flags with severity, and questions to ask your advisor.

**How it works:**
- Primary: trained scikit-learn model (TF-IDF + Logistic Regression classifier + Ridge regressor) loaded from `ml/predator_model.pkl` at startup
- Product-type multiplier applied on top of ML score (LIC/ULIP scored 15% higher due to historical mis-selling patterns)
- Regex pattern matching generates claim vs reality pairs, red flags, and advisor questions independently of the ML score
- Summary verdict generated deterministically from score — no AI call needed
- Falls back to rule-based regex scoring if model file not found
- No Ollama dependency — sub-millisecond response
- Training data: labeled financial product pitches (predatory vs legitimate); retrain with `python ml/train_predator.py`

---

### 04 · Crypto Cult Detector `/cult-detector`
**What it does:** Paste any Telegram message, group description, or crypto community post. Get a manipulation score out of 100, a radar chart of the manipulation fingerprint across 6 dimensions, and a verdict.

**How it works:**
- Primary: trained scikit-learn model (TF-IDF + Logistic Regression classifier + Ridge regressor) loaded from `ml/cult_model.pkl` at startup
- The classifier predicts high/low risk; the regressor predicts the 0–100 score
- Regex lexicons (BITE model + Cialdini framework) compute 6 indicator scores independently for the radar chart: urgency, exclusivity, guru worship, anti-establishment, fake scarcity, loss suppression
- Income claim detection adds weight to the final score
- Falls back to pure regex scoring if model file not found
- No Ollama dependency — sub-millisecond response
- Training data: labeled Telegram/crypto community messages; retrain anytime with `python ml/train_cult.py`

---

### 05 · MLM Escape Map `/mlm-escape`
**What it does:** Enter the company name, amount invested, who recruited you, and the pitch. Get pyramid scheme red flags, real income disclosure data for known companies, and AI-generated exit scripts tailored to your relationship with the recruiter.

**How it works:**
- Pattern matching against pyramid scheme signals (recruit/downline language, passive income claims, income screenshots)
- Hardcoded income disclosure facts for 8 major Indian MLMs (Amway, Herbalife, Vestige, etc.)
- Ollama generates 3 personalized exit scripts (WhatsApp, in-person, pushback scenario) based on company + relationship + amount invested
- Falls back to template scripts if Ollama offline

---

### 06 · Lifestyle Inflation Sentinel `/lifestyle-inflation`
**What it does:** Upload or paste UPI transaction CSV data. Detects payday spending spikes, peer-induced spending events, and emotional trigger patterns. Shows weekly spending graph with trigger annotations.

**How it works:**
- Entirely client-side — no data sent to backend
- Groups transactions by week, detects `payday` and `peer_event` triggers
- Calculates payday multiplier and peer multiplier vs baseline week average
- Bar chart color-codes weeks by trigger type (red = payday, purple = peer event, grey = baseline)
- Category breakdown with spend percentages

---

### 07 · Goal Simulator `/goal-simulator`
**What it does:** Enter your income, expenses, current savings, and monthly SIP. Add up to 3 financial goals. Run a Monte Carlo simulation that shows optimistic (90th percentile), realistic (50th), and pessimistic (10th) trajectories with probability percentages.

**How it works:**
- 1,000 simulation paths over 60 months
- Each month: random return drawn from Gaussian(μ=0.11/12, σ=0.15/√12) — approximating NIFTY 50 historical stats
- 5% monthly chance of a major life event (medical, family) wiping 2 months of savings
- Regular savings drawn from Gaussian(μ=base_savings, σ=15% of base)
- Percentile paths extracted: 90th = optimistic, 50th = realistic, 10th = pessimistic
- Ollama explains results in plain language per goal; falls back to rule-based explanation

---

### 08 · Community Trust Score `/community-trust`
**What it does:** Enter any financial influencer, YouTube channel, or creator name. Get a trust score out of 100 across 4 dimensions: SEBI registration, return claim accuracy, conflict disclosure, and language safety.

**How it works:**
- Entirely Ollama-powered — the model acts as an OSINT forensic profiler
- Scores 4 dimensions 0–100 based on training data knowledge of the creator
- Returns verdict: `TRUSTWORTHY`, `USE_CAUTION`, or `DANGEROUS`
- Falls back to neutral 50/50 scores with offline warning if Ollama unavailable

---

### 09 · Market Crash Simulator `/crash-simulator`
**What it does:** Enter your portfolio value, monthly SIP, and choose a historical crash scenario (2008 Financial Crisis, 2020 COVID crash, 2000 Dot-com bust). See the 5-year mathematical outcome of holding + buying the dip vs panic selling at the bottom.

**How it works:**
- Deterministic physics engine simulating NAV trajectory through 3 phases: drawdown, recovery, post-recovery bull run
- Hold path: continues SIP throughout, accumulates units at depressed NAV
- Panic path: liquidates at the bottom month, parks in FD at 5.5% annual
- Shows opportunity loss = final hold value − final panic value
- Scenarios: 2008 (55% drawdown, 36mo recovery), COVID (38% drawdown, 8mo recovery), Dot-com (78% drawdown, 50mo recovery)

---

### AI Chatbot (floating widget)
**What it does:** A persistent chat assistant available on every page. Answers questions about salary, scams, investments, and financial protection. Responses are short and sharp (max 3-4 sentences).

**How it works:**
- Streaming via FastAPI `StreamingResponse` + browser `ReadableStream`
- Tokens appear as they're generated — no waiting for full response
- System prompt locks the assistant to concise, protective financial advice
- Runs entirely on local Ollama

---

## Project Structure

```
firstsalary-os/
├── backend/
│   ├── main.py                  # FastAPI app, router registration, CORS
│   ├── requirements.txt
│   ├── .env.example
│   ├── data/
│   │   └── city_data.py         # Hardcoded cost-of-living data for 10 cities
│   ├── ml/
│   │   ├── train_cult.py        # Train cult detector model → cult_model.pkl
│   │   ├── train_predator.py    # Train predator model → predator_model.pkl
│   │   ├── inference.py         # Loads .pkl files, exposes predict functions
│   │   ├── cult_model.pkl       # Trained model (generated, not in git)
│   │   └── predator_model.pkl   # Trained model (generated, not in git)
│   └── routers/
│       ├── salary.py
│       ├── obligations.py
│       ├── predator.py          # Uses trained ML model
│       ├── cult.py              # Uses trained ML model
│       ├── mlm.py
│       ├── goals.py
│       ├── trust.py
│       ├── crash.py
│       └── chat.py
└── frontend/
    ├── index.html
    ├── vite.config.js           # Proxy: /api → localhost:8000
    ├── tailwind.config.js       # Custom design tokens
    └── src/
        ├── App.jsx              # Routes + ChatBot mount
        ├── main.jsx
        ├── index.css            # Global styles, glass-card, signal-badge
        ├── components/
        │   ├── Layout.jsx       # Sidebar, mobile header, bg image
        │   └── ChatBot.jsx      # Floating streaming chatbot
        └── pages/
            ├── Dashboard.jsx
            ├── SalaryCheck.jsx
            ├── ObligationMapper.jsx
            ├── PredatorRadar.jsx
            ├── CultDetector.jsx
            ├── MLMEscape.jsx
            ├── LifestyleInflation.jsx
            ├── GoalSimulator.jsx
            ├── CommunityTrust.jsx
            └── CrashSimulator.jsx
```

---

## Getting Started

### Prerequisites
- Python 3.10+
- Node.js 18+
- [Ollama](https://ollama.com) installed and running

### 1. Pull the LLM model
```bash
ollama pull llama3
```

### 2. Start the backend
```bash
cd backend
python -m venv venv
venv\Scripts\activate        # Windows
# source venv/bin/activate   # Mac/Linux
pip install -r requirements.txt
```

### 3. Train the ML models (one-time)
```bash
python ml/train_cult.py
python ml/train_predator.py
```
This generates `ml/cult_model.pkl` and `ml/predator_model.pkl`. Only needs to be run once (or when you add more training data).

### 4. Start the backend server
```bash
uvicorn main:app --reload --port 8000
```

### 5. Start the frontend
```bash
cd frontend
npm install
npm run dev
```

Open `http://localhost:5173`

---

## Ollama Integration Pattern

Every AI-powered router follows the same pattern:

```python
async def call_ollama(prompt: str) -> dict | str | None:
    try:
        async with httpx.AsyncClient(timeout=120.0) as client:
            response = await client.post(OLLAMA_URL, json={
                "model": OLLAMA_MODEL,
                "prompt": prompt,
                "stream": False,
                "format": "json"   # omit for free-text responses
            })
            if response.status_code == 200:
                raw = response.json().get("response", "")
                # parse and return
    except Exception as e:
        print(f"Ollama failed: {e}")
    return None  # triggers fallback
```

If `None` is returned, the router falls back to its rule-based logic. This means the app is fully functional even without Ollama running — AI just enhances the output when available.

The chatbot uses streaming instead:

```python
async def stream_response():
    async with client.stream("POST", OLLAMA_URL, json={...,"stream": True}) as response:
        async for line in response.aiter_lines():
            chunk = json.loads(line)
            yield chunk["message"]["content"]
```

---

## ML Model Architecture (Cult Detector & Predator Radar)

Both models use the same pipeline structure:

```
Text Input
    │
    ▼
TF-IDF Vectorizer
  - ngram_range: (1, 3)
  - max_features: 5,000
  - sublinear_tf: True
    │
    ├──▶ Logistic Regression (Classifier)
    │      → binary: high_risk / low_risk
    │
    └──▶ Ridge Regression (Regressor)
           → continuous score: 0–100
```

Both pipelines are serialized to `.pkl` files and loaded once at FastAPI startup via `ml/inference.py`. Inference is synchronous and takes < 1ms per request.

**Model performance (cross-validation on training set):**
| Model | CV F1 Score |
|---|---|
| Cult Detector classifier | 0.872 ± 0.112 |
| Predator Radar classifier | 0.963 ± 0.052 |

**To retrain with more data:** add labeled samples to `train_cult.py` or `train_predator.py` and re-run. The more labeled examples, the better the model generalizes.

**Fallback chain:**
1. Trained ML model (`.pkl` exists) → sub-millisecond
2. Rule-based regex scoring → still fast, less accurate

--- (New Regime FY 2024-25)

| Taxable Income | Rate |
|---|---|
| Up to ₹3,00,000 | 0% |
| ₹3,00,001 – ₹6,00,000 | 5% |
| ₹6,00,001 – ₹9,00,000 | 10% |
| ₹9,00,001 – ₹12,00,000 | 15% |
| ₹12,00,001 – ₹15,00,000 | 20% |
| Above ₹15,00,000 | 30% |

- Standard deduction: ₹50,000
- Health & Education Cess: 4%
- Section 87A rebate: ₹25,000 if taxable income ≤ ₹7,00,000

---

## Notes

- Cult Detector and Predator Radar use trained scikit-learn models for instant, sub-millisecond scoring — no Ollama dependency.
- The Ollama timeout is set to 120 seconds across routers that still use it (salary insights, obligations, goals, MLM, trust, chatbot). llama3 on CPU can take 15–30 seconds per response — this is expected.
- The `format: "json"` parameter in Ollama requests instructs the model to return structured JSON, but responses are still parsed defensively with regex extraction as a safety net.
- UPI data in the Lifestyle Inflation module never leaves the browser — there is no backend endpoint for it.
- All city cost data is static and sourced from Q1 2025 indices. It is not fetched from any live API.
- The `.pkl` model files are generated locally. Retrain on first clone with `python ml/train_cult.py && python ml/train_predator.py`.
