"""
URL feature extraction — importable module so pickle works correctly.
"""
import re
import math
from collections import Counter


def _entropy(s: str) -> float:
    if not s:
        return 0
    counts = Counter(s)
    total = len(s)
    return -sum((c / total) * math.log2(c / total) for c in counts.values())


SUSPICIOUS_TLDS = {
    'xyz', 'top', 'club', 'online', 'site', 'info', 'biz', 'tk', 'ml', 'ga',
    'cf', 'gq', 'pw', 'cc', 'ws', 'su', 'icu', 'vip', 'win', 'bid', 'loan',
    'work', 'click', 'link', 'download', 'stream', 'gdn', 'review', 'trade',
    'date', 'faith', 'racing', 'party', 'science', 'accountant',
}
LEGIT_TLDS = {'com', 'org', 'net', 'gov', 'edu', 'in', 'co', 'io', 'ac'}
BRAND_KEYWORDS = [
    'sebi', 'rbi', 'nse', 'bse', 'zerodha', 'groww', 'hdfc', 'icici', 'sbi',
    'axis', 'kotak', 'paytm', 'phonepe', 'google', 'amazon', 'microsoft',
    'apple', 'paypal', 'netflix',
]
LOOKALIKE_PATTERNS = [
    r'[a-z]+-[a-z]+(official|india|secure|login|verify|update|alert|support|help)',
    r'(secure|login|verify|update|account|banking|invest|profit|earn|free|bonus)',
    r'\d{4,}',
    r'[a-z]{20,}',
]


def extract_url_features(url: str) -> list:
    url = url.lower().strip()
    clean = re.sub(r'^https?://', '', url)
    domain_part = clean.split('/')[0]
    path_part = '/'.join(clean.split('/')[1:]) if '/' in clean else ''

    parts = domain_part.split('.')
    tld = parts[-1] if len(parts) > 1 else ''
    subdomain_count = max(0, len(parts) - 2)
    domain_name = parts[-2] if len(parts) >= 2 else domain_part

    has_brand_in_subdomain = any(b in '.'.join(parts[:-2]) for b in BRAND_KEYWORDS) if len(parts) > 2 else False
    has_brand_in_path = any(b in path_part for b in BRAND_KEYWORDS)
    has_lookalike = any(re.search(p, domain_name) for p in LOOKALIKE_PATTERNS)

    digit_ratio = sum(c.isdigit() for c in domain_name) / max(len(domain_name), 1)

    return [
        len(url),
        len(domain_name),
        len(path_part),
        subdomain_count,
        domain_name.count('-'),
        domain_part.count('.'),
        digit_ratio,
        int(bool(re.match(r'\d+\.\d+\.\d+\.\d+', domain_part))),
        int(bool(re.search(r':\d+', domain_part))),
        int('@' in url),
        int('//' in path_part),
        sum(c in '!@#$%^&*()+=[]{}|;:,<>?' for c in url),
        int('redirect' in url or 'url=' in url or 'link=' in url),
        int('free' in url or 'bonus' in url or 'prize' in url or 'winner' in url),
        int('login' in url or 'signin' in url or 'verify' in url or 'secure' in url),
        int(any(w in url for w in ['profit', 'earn', 'invest', 'return', 'guaranteed', 'scheme', 'doubl', 'triple', 'lakh', 'crore'])),
        int(url.startswith('https')),
        int(tld in SUSPICIOUS_TLDS),
        int(tld in LEGIT_TLDS),
        path_part.count('/'),
        int('?' in url),
        url.count('&') + (1 if '?' in url else 0),
        _entropy(domain_name),
        int(has_brand_in_subdomain),
        int(has_brand_in_path),
        int(has_lookalike),
    ]
