"""
Train MLM pitch classifier.
Run: python ml/train_mlm.py
Outputs: ml/mlm_model.pkl
"""
import pickle
import numpy as np
from sklearn.pipeline import Pipeline
from sklearn.feature_extraction.text import TfidfVectorizer
from sklearn.linear_model import LogisticRegression, Ridge
from sklearn.model_selection import cross_val_score

SAMPLES = [
    # HIGH MLM (score 70-100)
    ("Join our network and build your downline. Recruit 5 people and unlock level 2 income. Passive income while you sleep. Our upline earns ₹5L/month.", 92),
    ("Amway business opportunity. Buy products monthly to stay active. Build your team. Binary compensation plan. Residual income forever.", 90),
    ("This is not a job, it's a business. Be your own boss. Financial freedom through network marketing. Recruit friends and family to grow your team.", 88),
    ("Herbalife distributor opportunity. Minimum monthly purchase required. Build downline for passive income. Our top earners make ₹10L/month.", 91),
    ("QNet independent representative. Buy products to qualify. Refer others and earn commission on their purchases. Unlimited income potential.", 95),
    ("Vestige marketing plan. PV BV system. Monthly target to maintain active status. Build network of distributors. Earn on 7 levels deep.", 89),
    ("This business model is simple. Buy products, use them, share with others. Your network is your net worth. Recruit and earn residual income.", 85),
    ("MLM compensation plan. Unilevel structure. Earn on every person in your downline. No cap on earnings. Join before the next cycle.", 93),
    ("Network marketing opportunity. Products sell themselves. Just recruit 3 people who recruit 3 people. Geometric growth of income.", 87),
    ("Direct selling business. Monthly autoship required. Build your team. Matrix plan pays on 5 levels. Top distributors earn crores.", 91),
    ("Modicare business plan. Buy products monthly. Refer others. Earn on their purchases. Build passive income stream.", 86),
    ("Mi Lifestyle marketing. PV points system. Monthly purchase mandatory. Recruit and earn on downline. Financial freedom guaranteed.", 90),
    ("Safe Shop business opportunity. Buy products to activate account. Refer friends. Earn commission on their purchases and their referrals.", 88),
    ("RCM business. Monthly purchase required. Build network. Earn on multiple levels. Our leaders earn ₹50,000/month passively.", 84),
    ("Forever Living distributor. Buy products monthly. Recruit others. Earn on their sales. Residual income for life.", 89),
    # LOW MLM (score 0-30)
    ("We are hiring sales executives. Fixed salary plus commission on sales. No investment required. Interview at our office.", 5),
    ("Freelance work opportunity. Project-based payment. No recruitment required. Work from home on your own schedule.", 8),
    ("Part-time job opening. ₹15,000/month fixed. No products to buy. No recruitment. Just customer service work.", 3),
    ("Startup looking for co-founder. Equity based. No upfront investment. Build product together.", 10),
    ("Teaching opportunity. Tutor students online. Earn per session. No recruitment. No products.", 4),
    ("Content writing work. Per article payment. No investment. No downline. Just writing skills needed.", 6),
    ("Data entry work from home. Fixed payment per task. No recruitment. No products to buy.", 5),
    ("Delivery partner opportunity. Earn per delivery. No investment. No recruitment. Flexible hours.", 7),
    ("E-commerce seller opportunity. Sell on Amazon/Flipkart. No recruitment. Earn on your own sales only.", 12),
    ("Consulting opportunity. Fixed project fee. No recruitment. No products. Just expertise needed.", 8),
    # MODERATE (30-69)
    ("Direct sales opportunity. Sell our products and earn commission. No mandatory purchase. Optional team building.", 45),
    ("Insurance agent opportunity. Earn commission on policies sold. No mandatory purchase. IRDAI licensed.", 30),
    ("Real estate agent. Earn commission on property sales. No investment. No recruitment required.", 25),
    ("Affiliate marketing. Promote products online. Earn commission on sales. No recruitment required.", 35),
    ("Franchise opportunity. Buy franchise rights. Sell products. No recruitment of distributors required.", 40),
]

texts = [s[0] for s in SAMPLES]
scores = [s[1] for s in SAMPLES]
labels = [1 if s >= 50 else 0 for s in scores]

clf = Pipeline([
    ('tfidf', TfidfVectorizer(ngram_range=(1, 3), max_features=5000, sublinear_tf=True, min_df=1)),
    ('clf', LogisticRegression(C=1.0, max_iter=1000, class_weight='balanced')),
])
clf.fit(texts, labels)
cv = cross_val_score(clf, texts, labels, cv=3, scoring='f1')
print(f"MLM classifier CV F1: {cv.mean():.3f} ± {cv.std():.3f}")

reg = Pipeline([
    ('tfidf', TfidfVectorizer(ngram_range=(1, 3), max_features=5000, sublinear_tf=True, min_df=1)),
    ('reg', Ridge(alpha=1.0)),
])
reg.fit(texts, scores)

with open('ml/mlm_model.pkl', 'wb') as f:
    pickle.dump({'classifier': clf, 'regressor': reg}, f)
print("Saved: ml/mlm_model.pkl")

tests = [
    ("Join our downline. Recruit 5 people. Passive income. Monthly purchase required.", "HIGH"),
    ("Fixed salary job. No recruitment. No products to buy.", "LOW"),
    ("Direct sales. Commission on sales. Optional team building.", "MEDIUM"),
]
for text, expected in tests:
    score = int(np.clip(reg.predict([text])[0], 0, 100))
    label = clf.predict([text])[0]
    print(f"[{expected}] Score:{score} Label:{'MLM' if label else 'LEGIT'} — {text[:50]}")
