"""
Train UPI transaction category + emotional trigger classifier.
Run: python ml/train_lifestyle.py
Outputs: ml/lifestyle_model.pkl
"""
import pickle
import numpy as np
from sklearn.pipeline import Pipeline
from sklearn.feature_extraction.text import TfidfVectorizer
from sklearn.linear_model import LogisticRegression
from sklearn.preprocessing import LabelEncoder
from sklearn.model_selection import cross_val_score

# (merchant_description, category, is_emotional_trigger)
# is_emotional_trigger: 1 = payday/peer/emotional spike, 0 = routine
SAMPLES = [
    # Food
    ("SWIGGY ORDER", "Food", 0), ("ZOMATO ORDER", "Food", 0),
    ("SWIGGY INSTAMART", "Food", 0), ("DOMINOS PIZZA", "Food", 0),
    ("MCDONALDS", "Food", 0), ("KFC INDIA", "Food", 0),
    ("BARBEQUE NATION", "Food", 1), ("TAJ HOTEL RESTAURANT", "Food", 1),
    ("FINE DINING RESTAURANT", "Food", 1), ("LUXURY RESTAURANT", "Food", 1),
    ("LOCAL DHABA", "Food", 0), ("CANTEEN PAYMENT", "Food", 0),
    ("BIGBASKET", "Food", 0), ("GROFERS", "Food", 0),
    ("DMART RETAIL", "Food", 0), ("RELIANCE FRESH", "Food", 0),
    # Shopping
    ("MYNTRA FASHION", "Shopping", 0), ("AMAZON PURCHASE", "Shopping", 0),
    ("FLIPKART ORDER", "Shopping", 0), ("AJIO FASHION", "Shopping", 0),
    ("NYKAA BEAUTY", "Shopping", 1), ("SEPHORA INDIA", "Shopping", 1),
    ("H AND M INDIA", "Shopping", 1), ("ZARA INDIA", "Shopping", 1),
    ("APPLE STORE", "Shopping", 1), ("SAMSUNG STORE", "Shopping", 1),
    ("CROMA ELECTRONICS", "Shopping", 1), ("RELIANCE DIGITAL", "Shopping", 0),
    ("MEESHO ORDER", "Shopping", 0), ("SNAPDEAL", "Shopping", 0),
    # Entertainment
    ("NETFLIX SUBSCRIPTION", "Entertainment", 0),
    ("SPOTIFY PREMIUM", "Entertainment", 0),
    ("AMAZON PRIME", "Entertainment", 0),
    ("BOOKMYSHOW TICKET", "Entertainment", 1),
    ("PVR CINEMAS", "Entertainment", 1),
    ("INOX MOVIES", "Entertainment", 1),
    ("DISNEY HOTSTAR", "Entertainment", 0),
    ("YOUTUBE PREMIUM", "Entertainment", 0),
    ("GAMING PURCHASE", "Entertainment", 1),
    ("STEAM GAMES", "Entertainment", 1),
    # Transport
    ("OLA RIDE", "Transport", 0), ("UBER RIDE", "Transport", 0),
    ("RAPIDO BIKE", "Transport", 0), ("METRO CARD RECHARGE", "Transport", 0),
    ("IRCTC TRAIN TICKET", "Transport", 0),
    ("MAKEMYTRIP FLIGHT", "Transport", 1),
    ("GOIBIBO HOTEL", "Transport", 1),
    ("OYO ROOMS", "Transport", 1),
    ("PETROL PUMP", "Transport", 0),
    ("FASTAG RECHARGE", "Transport", 0),
    # Health
    ("APOLLO PHARMACY", "Health", 0),
    ("MEDPLUS PHARMACY", "Health", 0),
    ("PRACTO CONSULTATION", "Health", 0),
    ("GYM MEMBERSHIP", "Health", 0),
    ("CULT FIT SUBSCRIPTION", "Health", 0),
    ("HOSPITAL PAYMENT", "Health", 0),
    # Utilities
    ("ELECTRICITY BILL", "Utilities", 0),
    ("WATER BILL", "Utilities", 0),
    ("GAS CYLINDER", "Utilities", 0),
    ("BROADBAND BILL", "Utilities", 0),
    ("MOBILE RECHARGE", "Utilities", 0),
    ("DTH RECHARGE", "Utilities", 0),
    # Finance
    ("SIP MUTUAL FUND", "Finance", 0),
    ("EMI PAYMENT", "Finance", 0),
    ("INSURANCE PREMIUM", "Finance", 0),
    ("CREDIT CARD BILL", "Finance", 0),
    ("LOAN REPAYMENT", "Finance", 0),
    ("PPF DEPOSIT", "Finance", 0),
    # Education
    ("UDEMY COURSE", "Education", 0),
    ("COURSERA SUBSCRIPTION", "Education", 0),
    ("BYJU'S PAYMENT", "Education", 0),
    ("UNACADEMY SUBSCRIPTION", "Education", 0),
    ("BOOK PURCHASE", "Education", 0),
]

texts = [s[0] for s in SAMPLES]
categories = [s[1] for s in SAMPLES]
triggers = [s[2] for s in SAMPLES]

le = LabelEncoder()
cat_labels = le.fit_transform(categories)

cat_clf = Pipeline([
    ('tfidf', TfidfVectorizer(ngram_range=(1, 2), max_features=3000, sublinear_tf=True)),
    ('clf', LogisticRegression(C=2.0, max_iter=1000, class_weight='balanced')),
])
cat_clf.fit(texts, cat_labels)
cv_cat = cross_val_score(cat_clf, texts, cat_labels, cv=3, scoring='f1_weighted')
print(f"Category classifier CV F1: {cv_cat.mean():.3f} ± {cv_cat.std():.3f}")

trigger_clf = Pipeline([
    ('tfidf', TfidfVectorizer(ngram_range=(1, 2), max_features=3000, sublinear_tf=True)),
    ('clf', LogisticRegression(C=1.0, max_iter=1000, class_weight='balanced')),
])
trigger_clf.fit(texts, triggers)
cv_trig = cross_val_score(trigger_clf, texts, triggers, cv=3, scoring='f1')
print(f"Trigger classifier CV F1: {cv_trig.mean():.3f} ± {cv_trig.std():.3f}")

with open('ml/lifestyle_model.pkl', 'wb') as f:
    pickle.dump({
        'category_classifier': cat_clf,
        'trigger_classifier': trigger_clf,
        'label_encoder': le,
    }, f)
print("Saved: ml/lifestyle_model.pkl")
print(f"Categories: {list(le.classes_)}")

tests = [
    ("SWIGGY ORDER", "Food", 0),
    ("ZARA INDIA", "Shopping", 1),
    ("METRO CARD RECHARGE", "Transport", 0),
    ("BOOKMYSHOW TICKET", "Entertainment", 1),
]
for text, exp_cat, exp_trig in tests:
    pred_cat = le.inverse_transform(cat_clf.predict([text]))[0]
    pred_trig = trigger_clf.predict([text])[0]
    print(f"'{text}' → Cat:{pred_cat}(exp:{exp_cat}) Trigger:{pred_trig}(exp:{exp_trig})")
