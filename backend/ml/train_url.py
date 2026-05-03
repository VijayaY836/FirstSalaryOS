"""
Train a fake/suspicious URL classifier.
Run: python ml/train_url.py
Outputs: ml/url_model.pkl
"""
import pickle
import sys, os
sys.path.insert(0, os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
import numpy as np
from sklearn.ensemble import GradientBoostingClassifier
from sklearn.model_selection import cross_val_score
from ml.url_features import extract_url_features

SAMPLES = [
    # LEGITIMATE (0)
    ("https://zerodha.com", 0), ("https://groww.in", 0), ("https://sebi.gov.in", 0),
    ("https://rbi.org.in", 0), ("https://nseindia.com", 0), ("https://bseindia.com", 0),
    ("https://hdfcbank.com", 0), ("https://icicibank.com", 0), ("https://sbi.co.in", 0),
    ("https://axisbank.com", 0), ("https://kotakbank.com", 0), ("https://paytm.com", 0),
    ("https://phonepe.com", 0), ("https://moneycontrol.com", 0),
    ("https://economictimes.indiatimes.com", 0), ("https://varsity.zerodha.com", 0),
    ("https://coin.zerodha.com", 0), ("https://kite.zerodha.com", 0),
    ("https://smallcase.com", 0), ("https://etmoney.com", 0), ("https://cleartax.in", 0),
    ("https://incometax.gov.in", 0), ("https://npscra.nsdl.co.in", 0),
    ("https://amfiindia.com", 0), ("https://mfuindia.com", 0),
    ("https://policybazaar.com", 0), ("https://coverfox.com", 0),
    ("https://bankbazaar.com", 0), ("https://paisabazaar.com", 0),
    ("https://indmoney.com", 0), ("https://upstox.com", 0), ("https://angelone.in", 0),
    ("https://5paisa.com", 0), ("https://icicidirect.com", 0), ("https://hdfcsec.com", 0),
    ("https://google.com", 0), ("https://youtube.com", 0), ("https://linkedin.com", 0),
    ("https://twitter.com", 0), ("https://instagram.com", 0),
    # FAKE / SUSPICIOUS (1)
    ("http://sebi-india-official.xyz", 1), ("http://rbi-alert-verify.top", 1),
    ("http://zerodha-login-secure.com", 1), ("http://groww-bonus-free.online", 1),
    ("http://hdfc-bank-update.site", 1), ("http://sbi-account-verify.info", 1),
    ("http://invest-guaranteed-returns.xyz", 1), ("http://free-profit-scheme.top", 1),
    ("http://doubl-money-fast.club", 1), ("http://earn-lakh-daily.online", 1),
    ("http://192.168.1.1/login/bank", 1), ("http://10.0.0.1/secure/verify", 1),
    ("http://sebi.gov.in.verify-account.xyz", 1), ("http://rbi.org.in.secure-login.top", 1),
    ("http://zerodha.com.account-update.site", 1), ("http://login-hdfc-bank-secure.com", 1),
    ("http://verify-sbi-account-now.info", 1), ("http://icici-bank-alert-update.xyz", 1),
    ("http://guaranteed-50percent-returns.com", 1), ("http://invest-now-profit-daily.top", 1),
    ("http://free-demat-account-bonus.xyz", 1), ("http://stock-tips-guaranteed-profit.online", 1),
    ("http://crypto-earn-1lakh-daily.site", 1), ("http://nse-india-official-tips.xyz", 1),
    ("http://bse-market-signals-free.top", 1), ("http://paytm-kyc-update-now.info", 1),
    ("http://phonepe-reward-claim.xyz", 1), ("http://amazon-prize-winner-india.top", 1),
    ("http://google-lucky-draw-india.site", 1), ("http://zer0dha.com", 1),
    ("http://gr0ww.in", 1), ("http://hdfc-bank.secure-login.xyz", 1),
    ("http://sbi.netbanking-update.top", 1), ("http://axis-bank-kyc-verify.online", 1),
    ("http://kotak-account-blocked.site", 1), ("http://invest-scheme-triple-money.xyz", 1),
    ("http://earn-passive-income-guaranteed.top", 1), ("http://sebi-registered-tips-free.club", 1),
    ("http://rbi-approved-investment.online", 1), ("http://mutual-fund-guaranteed-15percent.xyz", 1),
    ("http://ipo-allotment-guaranteed.top", 1), ("http://nifty-tips-100percent-accurate.site", 1),
    ("http://free-trading-signals-india.xyz", 1), ("http://login.hdfc.com.phishing-site.xyz", 1),
    ("http://secure.sbi.co.in.fake-domain.top", 1), ("http://update.icicibank.com.malicious.site", 1),
    ("http://verify.paytm.com.scam.online", 1), ("http://reward.phonepe.com.fraud.xyz", 1),
]

X = np.array([extract_url_features(url) for url, _ in SAMPLES])
y = np.array([label for _, label in SAMPLES])

clf = GradientBoostingClassifier(n_estimators=100, max_depth=4, learning_rate=0.1, random_state=42)
clf.fit(X, y)
cv = cross_val_score(clf, X, y, cv=5, scoring='f1')
print(f"URL classifier CV F1: {cv.mean():.3f} ± {cv.std():.3f}")

with open('ml/url_model.pkl', 'wb') as f:
    pickle.dump({'classifier': clf}, f)
print("Saved: ml/url_model.pkl")

tests = [
    ("https://zerodha.com", "LEGIT"), ("https://sebi.gov.in", "LEGIT"),
    ("http://sebi-india-official.xyz", "FAKE"), ("http://zerodha-login-secure.com", "FAKE"),
    ("http://guaranteed-returns-invest.top", "FAKE"), ("https://groww.in", "LEGIT"),
    ("http://rbi.org.in.verify-account.xyz", "FAKE"),
]
for url, expected in tests:
    feats = np.array([extract_url_features(url)])
    pred = clf.predict(feats)[0]
    prob = clf.predict_proba(feats)[0][1]
    print(f"[{expected}] {'FAKE' if pred else 'LEGIT'} ({prob:.0%}) — {url}")
