"""
Train influencer trust classifier.
Run: python ml/train_trust.py
Outputs: ml/trust_model.pkl
"""
import pickle
import numpy as np
from sklearn.pipeline import Pipeline
from sklearn.feature_extraction.text import TfidfVectorizer
from sklearn.linear_model import LogisticRegression, Ridge
from sklearn.model_selection import cross_val_score

# Text = influencer description/bio/content style. Score = trust 0-100.
SAMPLES = [
    # HIGH TRUST (70-100)
    ("SEBI registered investment advisor. Certified financial planner. Educational content about mutual funds and long term investing. Discloses all conflicts of interest. No stock tips.", 88),
    ("Chartered accountant with SEBI registration. Teaches personal finance basics. Emphasizes risk disclosure. No guaranteed returns. Transparent about sponsorships.", 85),
    ("SEBI RIA. Index fund advocate. Teaches about expense ratios and compounding. Never promises specific returns. Recommends consulting a financial advisor.", 90),
    ("Registered broker. Free educational platform. Teaches fundamental analysis. Emphasizes that investing involves risk. No FOMO content.", 87),
    ("Certified financial planner. Teaches budgeting and emergency funds. Recommends term insurance over ULIPs. Discloses paid partnerships clearly.", 83),
    ("SEBI registered. Mutual fund distributor. Educational YouTube channel. Explains NAV expense ratio and SIP. Avoids sensational headlines.", 80),
    ("Financial educator. CA qualification. Teaches tax planning and 80C. Recommends index funds. Discloses all sponsorships. No guaranteed return claims.", 84),
    ("SEBI RIA. Teaches goal-based investing. Explains asset allocation. Emphasizes long term horizon. No stock tips. Transparent fee structure.", 89),
    ("Registered investment advisor. Teaches about ELSS PPF NPS. Explains new vs old tax regime. No FOMO. Calm objective language.", 82),
    ("Financial literacy educator. Teaches emergency fund and term insurance first. Index fund SIP advocate. No crypto promotion. SEBI registered.", 86),
    # LOW TRUST (0-40)
    ("Crypto guru. 100x returns guaranteed. Secret signals group. Join before it's too late. Diamond hands. Our community turned ₹10,000 into ₹10L.", 8),
    ("Stock market tips. Guaranteed profits. Pay ₹5,000/month for premium signals. 95% accuracy. Quit your job and trade full time.", 5),
    ("Options trading master. 10x your money in 30 days. Secret strategy banks don't want you to know. Limited seats. Join now.", 3),
    ("Crypto influencer. Promotes new coins before listing. Guaranteed 50x returns. Exclusive Telegram group. Screenshot proof of gains.", 7),
    ("Financial freedom coach. Quit your 9-5. Our system generates passive income. Pay ₹20,000 for the course. Guaranteed results.", 10),
    ("Penny stock tips. Multibagger alerts. 500% returns in 6 months. Insider information. Join our premium group.", 4),
    ("Forex trading signals. 90% win rate. Guaranteed monthly income. No experience needed. Just follow our signals.", 6),
    ("NFT and crypto expert. Early access to moonshot projects. 100x potential. Limited time offer. Don't miss the rocket.", 5),
    ("Stock tips channel. Guaranteed returns. SEBI not required for tips. Our analyst has never been wrong. Pay for premium access.", 8),
    ("Get rich quick system. No work required. Passive income from day one. Our members are already millionaires. Join the elite.", 3),
    # MODERATE (40-69)
    ("Personal finance blogger. Teaches budgeting and saving. Not SEBI registered. Shares own investment journey. Some sponsored content.", 55),
    ("YouTube finance channel. Explains stock market basics. Not registered advisor. Educational content. Occasional crypto discussion.", 48),
    ("Finance influencer. Teaches about mutual funds. Not SEBI registered. Generally responsible content. Some FOMO in titles.", 52),
    ("Money management tips. Teaches 50-30-20 rule. Not a registered advisor. Promotes own course. Generally safe content.", 58),
    ("Investment education. Explains PE ratio and fundamental analysis. Not SEBI registered. No guaranteed returns. Some sensational titles.", 50),
    ("Personal finance content. Teaches about credit cards and loans. Not registered. Generally responsible. Promotes affiliate products.", 45),
    ("Stock market education. Teaches technical analysis. Not SEBI registered. Emphasizes paper trading first. Some risky content.", 42),
]

texts = [s[0] for s in SAMPLES]
scores = [s[1] for s in SAMPLES]
labels = [1 if s >= 60 else 0 for s in scores]

clf = Pipeline([
    ('tfidf', TfidfVectorizer(ngram_range=(1, 3), max_features=5000, sublinear_tf=True, min_df=1)),
    ('clf', LogisticRegression(C=1.0, max_iter=1000, class_weight='balanced')),
])
clf.fit(texts, labels)
cv = cross_val_score(clf, texts, labels, cv=3, scoring='f1')
print(f"Trust classifier CV F1: {cv.mean():.3f} ± {cv.std():.3f}")

reg = Pipeline([
    ('tfidf', TfidfVectorizer(ngram_range=(1, 3), max_features=5000, sublinear_tf=True, min_df=1)),
    ('reg', Ridge(alpha=1.0)),
])
reg.fit(texts, scores)

with open('ml/trust_model.pkl', 'wb') as f:
    pickle.dump({'classifier': clf, 'regressor': reg}, f)
print("Saved: ml/trust_model.pkl")

tests = [
    ("SEBI registered. Teaches index funds. Discloses conflicts. No guaranteed returns.", "HIGH"),
    ("Crypto guru. 100x guaranteed. Secret signals. Join now.", "LOW"),
    ("Finance blogger. Not registered. Generally responsible content.", "MEDIUM"),
]
for text, expected in tests:
    score = int(np.clip(reg.predict([text])[0], 0, 100))
    label = clf.predict([text])[0]
    print(f"[{expected}] Score:{score} Label:{'TRUST' if label else 'DANGER'} — {text[:50]}")
