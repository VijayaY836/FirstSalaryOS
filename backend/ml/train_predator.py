"""
Train a predatory financial product pitch classifier.
Run: python ml/train_predator.py
Outputs: ml/predator_model.pkl
"""
import pickle
import numpy as np
from sklearn.pipeline import Pipeline
from sklearn.feature_extraction.text import TfidfVectorizer
from sklearn.linear_model import LogisticRegression, Ridge
from sklearn.model_selection import cross_val_score

SAMPLES = [
    # HIGH predatory (70-100)
    ("Sir this is a very good plan. You pay only ₹50,000 per year for 20 years. After maturity you get ₹20 lakhs guaranteed plus bonuses. Insurance plus investment both in one plan. Very safe government backed. Tax benefits under 80C also. Returns are around 7-8% guaranteed. My many clients have taken this plan. Offer ends this month.", 88),
    ("This ULIP gives you market-linked returns with life cover. Only ₹1 lakh premium per year. Guaranteed minimum return of 8%. Dual benefit — insurance and investment. Very popular plan. Many of my clients are very happy. You should take before offer closes.", 85),
    ("LIC Jeevan Anand is the best plan. Pay for 21 years get money back guaranteed. Returns are 6-7% assured. Tax free maturity. Government backed so zero risk. My best clients have all taken this. Very limited period offer.", 82),
    ("This endowment plan gives guaranteed returns plus bonus. Insurance coverage included. Tax saving under 80C. Maturity amount guaranteed. My clients are very satisfied. Take before financial year ends.", 79),
    ("Invest ₹5000/month in this ULIP. Get ₹50 lakhs at maturity guaranteed. Life cover included. Market linked but with capital protection. Very safe. Offer ends soon. All my clients have taken this plan.", 91),
    ("This money back policy gives you returns every 5 years. Guaranteed sum assured. Bonus declared every year. Insurance plus savings. Tax benefit under 80C. Very popular. Limited period offer.", 80),
    ("Sir guaranteed 12% returns on this investment. Government scheme. No risk at all. Tax free. My clients are earning very well. You should invest before the deadline.", 94),
    ("This chit fund gives 15% guaranteed returns. Very safe. Many members already enrolled. Join before the next cycle starts. Guaranteed payout every month.", 92),
    ("Invest in our real estate fund. Guaranteed 18% annual returns. No market risk. Capital protected. Limited slots. My clients have doubled their money. Act fast.", 95),
    ("This insurance plan gives you ₹1 crore at maturity. Pay only ₹10,000/month. Guaranteed returns. Tax free. Government backed. Offer closes this week.", 89),
    ("ULIP with guaranteed NAV. Your money is safe even if market falls. Returns of 10-12% assured. Insurance cover included. Very popular among my clients.", 86),
    ("Traditional endowment plan. Guaranteed maturity benefit. Bonus every year. Tax saving. Insurance coverage. My best clients all have this. Limited period.", 78),

    # MODERATE (35-69)
    ("This mutual fund has given good returns historically. Past performance is not guaranteed. There is market risk. SIP of ₹5000/month recommended. Long term investment.", 45),
    ("NPS is a good retirement option. Tax benefits under 80CCD. Market linked returns. Long lock-in till retirement. Consider your risk appetite.", 30),
    ("This balanced fund invests in equity and debt. Moderate risk. Good for 5+ year horizon. Returns not guaranteed. Expense ratio is 1.2%.", 35),
    ("ELSS fund for tax saving. 3 year lock-in. Market linked returns. Risk involved. Good for long term wealth creation. Past returns around 12% CAGR.", 25),
    ("Fixed deposit with 7% interest rate. Safe investment. Returns guaranteed. Premature withdrawal penalty applies. Consider inflation impact.", 20),
    ("This index fund tracks NIFTY 50. Low expense ratio. Market returns. No fund manager risk. Long term investment recommended.", 10),
    ("Term insurance plan. Pure life cover. No investment component. Very affordable premium. Recommended for income protection.", 5),
    ("Health insurance plan. Covers hospitalization. No investment component. Premium increases with age. Read policy document carefully.", 8),
    ("PPF account. Government backed. 7.1% interest. 15 year lock-in. Tax free returns. Safe long term investment.", 12),
    ("Sovereign Gold Bond. Government of India. 2.5% annual interest plus gold price appreciation. 8 year tenure. Safe investment.", 10),

    # LOW predatory (0-34)
    ("Direct mutual fund through Zerodha Coin. Zero commission. Same fund, lower expense ratio. Long term SIP recommended. Market risk applies.", 8),
    ("Term plan from HDFC Life. Pure life cover. No investment. Very low premium. Recommended by financial advisors. No hidden charges.", 5),
    ("Index fund SIP. Tracks market. Low cost. No fund manager. Long term wealth creation. Risk involved. Do your own research.", 6),
    ("PPF is a safe government backed investment. 15 year lock-in. Tax free returns. Good for conservative investors.", 7),
    ("ELSS for 80C tax saving. 3 year lock-in. Market linked. Risk involved. Better than traditional insurance for tax saving.", 9),
    ("Health insurance is essential. Compare plans on Policybazaar. Check claim settlement ratio. Read exclusions carefully.", 4),
    ("Emergency fund first. 6 months expenses in liquid fund or savings account. Then start investing.", 3),
    ("Diversify across equity, debt, and gold. Don't put all money in one asset class. Rebalance annually.", 5),
]

texts = [s[0] for s in SAMPLES]
scores = [s[1] for s in SAMPLES]
labels = [1 if s >= 50 else 0 for s in scores]

pipeline_clf = Pipeline([
    ('tfidf', TfidfVectorizer(
        ngram_range=(1, 3),
        max_features=5000,
        sublinear_tf=True,
        min_df=1,
    )),
    ('clf', LogisticRegression(C=1.0, max_iter=1000, class_weight='balanced')),
])
pipeline_clf.fit(texts, labels)

cv_scores = cross_val_score(pipeline_clf, texts, labels, cv=3, scoring='f1')
print(f"Predator classifier CV F1: {cv_scores.mean():.3f} ± {cv_scores.std():.3f}")

pipeline_reg = Pipeline([
    ('tfidf', TfidfVectorizer(
        ngram_range=(1, 3),
        max_features=5000,
        sublinear_tf=True,
        min_df=1,
    )),
    ('reg', Ridge(alpha=1.0)),
])
pipeline_reg.fit(texts, scores)

with open('ml/predator_model.pkl', 'wb') as f:
    pickle.dump({'classifier': pipeline_clf, 'regressor': pipeline_reg}, f)

print("Saved: ml/predator_model.pkl")

test_cases = [
    ("Guaranteed 8% returns. Insurance plus investment. Tax saving. Offer ends this month. My clients are very happy.", "HIGH"),
    ("Index fund SIP. Market risk. Long term. Low cost. No guarantees.", "LOW"),
    ("This mutual fund has given good returns. Past performance not guaranteed. Market risk.", "MEDIUM"),
]
for text, expected in test_cases:
    score = int(np.clip(pipeline_reg.predict([text])[0], 0, 100))
    label = pipeline_clf.predict([text])[0]
    print(f"[{expected}] Score: {score}, Label: {'HIGH' if label else 'LOW'} — {text[:60]}...")
