"""
Train a cult/manipulation detector classifier.
Run: python ml/train_cult.py
Outputs: ml/cult_model.pkl
"""
import pickle
import numpy as np
from sklearn.pipeline import Pipeline
from sklearn.feature_extraction.text import TfidfVectorizer
from sklearn.linear_model import LogisticRegression
from sklearn.model_selection import cross_val_score

# ---------------------------------------------------------------------------
# Training data: (text, score 0-100)
# ---------------------------------------------------------------------------
SAMPLES = [
    # HIGH manipulation (70-100)
    ("Join our EXCLUSIVE Telegram group — only 500 spots left! Our guru predicted 10x returns BEFORE anyone else. The mainstream media DOESN'T WANT YOU TO KNOW this. Members are already up 400%. Don't be left behind.", 92),
    ("Diamond hands only 💎 If you can't handle -80% drops you don't deserve the gains. Real believers HOLD. Paper hands get REKT. Our community has turned ₹10,000 into ₹10L in 6 months. Screenshot proof available.", 88),
    ("URGENT: Last 24 hours to join our inner circle. Our master trader called Bitcoin at $3000. The banks are scared of us. Only true believers allowed. Weak hands will be removed from the group.", 95),
    ("This is your FINAL chance. The opportunity closes at midnight. Our leader has a 100% win rate. Mainstream finance is a lie. Join us before the sheeple figure it out.", 91),
    ("We predicted the crash before ANYONE. Our guru has never been wrong. Limited to 100 members only. The government doesn't want you to know this secret. Act NOW.", 94),
    ("Zoom out. If you sold you're a paper hand loser. Real community members hold through -90%. We've turned ₹5000 into ₹50L. DM for secret alpha group access.", 85),
    ("EXCLUSIVE: Only founding members get this signal. Our prophet called every pump. Anti-establishment truth that banks suppress. Last 10 spots. Don't miss the rocket 🚀", 90),
    ("Our inner circle members are up 500% this month. The mainstream doesn't want you free. Join before the doors close forever. Trust the process. Trust the guru.", 89),
    ("Secret alpha only for true believers. Paper hands not welcome. Our master predicted this exact move. Limited time offer — join now or regret forever.", 87),
    ("The matrix wants you poor. Our community escaped the 9-5 rat race. Guru predicted every single pump. Only 50 spots left in our VIP group. Screenshot proof of gains.", 93),
    ("FOMO alert: Last batch of members. Our leader's track record is unmatched. Banks and media are lying to you. Real investors hold through the dip. Join us.", 86),
    ("Earn while you sleep with our passive income system. Our upline makes ₹5L/month. Join our downline network. Recruit 5 friends and unlock level 2 income.", 82),
    ("This is not for everyone. Only the chosen few who see the truth. Our guru has insider knowledge. The establishment fears us. Act before it's too late.", 91),
    ("Diamond hands community. If you panic sold you're weak. Our prophet called the bottom. Exclusive group — invite only. Real gains only for real believers.", 84),
    ("LAST CHANCE: Founding member price expires tonight. Our master trader has 10x'd every portfolio. The banks don't want you to know this. Only 20 spots left.", 96),

    # MODERATE manipulation (35-69)
    ("Our community shares trading ideas. We've had some great calls this year. Join our Telegram for daily updates. Some members have seen good returns.", 52),
    ("Financial freedom is possible. Our group discusses investment strategies. We believe in long-term holding. Join us for market insights.", 45),
    ("We share crypto analysis here. Our analyst has a good track record. Limited group for serious investors only. Check our past calls.", 48),
    ("Investment community for like-minded people. We discuss stocks and crypto. Some urgency — market moving fast. Join before the next pump.", 55),
    ("Our trading signals have been accurate. Premium group for serious traders. Act fast — market opportunity closing. Past performance shown.", 58),
    ("Join our investment club. We share research and analysis. Some members have done very well. Limited spots available.", 42),
    ("Financial education community. We teach you to trade. Our mentor has years of experience. Join now for the next opportunity.", 50),
    ("Crypto community for believers. We hold through volatility. Our analysis is better than mainstream. Join the movement.", 60),
    ("Trading group with verified results. Act now — opportunity window closing. Our calls have been profitable. Join serious investors.", 62),
    ("Investment signals group. Our track record speaks for itself. Limited membership. Don't miss the next big move.", 55),

    # LOW manipulation (0-34)
    ("This is a community for discussing personal finance. We share budgeting tips and investment basics. All opinions are our own and not financial advice.", 8),
    ("Index fund investing discussion group. We believe in passive investing and long-term wealth building. No stock tips, just education.", 5),
    ("Financial literacy group for beginners. We discuss SIPs, mutual funds, and tax saving. Please consult a SEBI registered advisor before investing.", 3),
    ("Stock market discussion forum. We analyze companies using fundamental analysis. All views are personal. Do your own research.", 10),
    ("Personal finance community. We discuss budgeting, emergency funds, and long-term investing. No guaranteed returns — investing involves risk.", 4),
    ("Mutual fund investors group. We share NAV updates and fund performance. Past returns don't guarantee future performance.", 6),
    ("FIRE community — Financial Independence Retire Early. We discuss savings rate, index funds, and frugal living. No get-rich-quick schemes.", 7),
    ("Value investing discussion. We analyze balance sheets and business fundamentals. Investing is risky. This is not financial advice.", 9),
    ("Tax planning and investment group. We discuss 80C, ELSS, NPS. Please verify with a CA before making decisions.", 5),
    ("Long-term wealth building community. We believe in diversification and patience. No promises of quick returns.", 8),
    ("Beginner investor group. We learn together about stocks, bonds, and mutual funds. All investments carry risk.", 6),
    ("Financial planning discussion. We share resources on retirement planning and insurance. Consult professionals for personal advice.", 4),
]

texts = [s[0] for s in SAMPLES]
scores = [s[1] for s in SAMPLES]

# Convert to binary: high manipulation (>=50) vs low (<50)
labels = [1 if s >= 50 else 0 for s in scores]

# Also train a regression model for the actual score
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

# Cross-validation
cv_scores = cross_val_score(pipeline_clf, texts, labels, cv=3, scoring='f1')
print(f"Cult classifier CV F1: {cv_scores.mean():.3f} ± {cv_scores.std():.3f}")

# Train a regression pipeline for score prediction
from sklearn.linear_model import Ridge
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

# Save both
with open('ml/cult_model.pkl', 'wb') as f:
    pickle.dump({'classifier': pipeline_clf, 'regressor': pipeline_reg}, f)

print("Saved: ml/cult_model.pkl")

# Quick sanity check
test_cases = [
    ("Join our exclusive group. Our guru predicted everything. Last 10 spots. Diamond hands only.", "HIGH"),
    ("Index fund SIP discussion. No tips, just education. Investing involves risk.", "LOW"),
    ("Our community shares trading ideas. Some good calls this year.", "MEDIUM"),
]
for text, expected in test_cases:
    score = int(np.clip(pipeline_reg.predict([text])[0], 0, 100))
    label = pipeline_clf.predict([text])[0]
    print(f"[{expected}] Score: {score}, Label: {'HIGH' if label else 'LOW'} — {text[:60]}...")
