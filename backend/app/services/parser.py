import io
import re
from datetime import date, datetime
from decimal import Decimal, InvalidOperation

CURRENCY_SYMBOLS = {
    "$": "USD",
    "₹": "INR",
    "€": "EUR",
    "£": "GBP",
    "¥": "JPY",
}

TOTAL_PATTERNS = [
    re.compile(r"(?:grand\s+)?total(?:\s+due)?[\s:]*[\$₹€£]?\s*([\d,]+\.\d{2})", re.IGNORECASE),
    re.compile(r"amount\s+due[\s:]*[\$₹€£]?\s*([\d,]+\.\d{2})", re.IGNORECASE),
    re.compile(r"balance\s+due[\s:]*[\$₹€£]?\s*([\d,]+\.\d{2})", re.IGNORECASE),
    re.compile(r"[\$₹€£]\s*([\d,]+\.\d{2})\s*$", re.MULTILINE),
]

DATE_PATTERNS = [
    re.compile(r"(\d{1,2})[/-](\d{1,2})[/-](\d{2,4})"),
    re.compile(r"(\d{4})[/-](\d{1,2})[/-](\d{1,2})"),
]


def _parse_amount(raw_amount: str) -> Decimal | None:
    try:
        return Decimal(raw_amount.replace(",", ""))
    except InvalidOperation:
        return None


def extract_total(text: str) -> tuple[Decimal | None, bool]:
    for pattern in TOTAL_PATTERNS:
        matches = pattern.findall(text)
        if not matches:
            continue
        amount = _parse_amount(matches[-1])
        if amount is not None:
            return amount, True

    fallback = re.findall(r"[\$₹€£]?\s*([\d,]+\.\d{2})", text)
    if fallback:
        amount = _parse_amount(fallback[-1])
        if amount is not None:
            return amount, True

    return None, False


def extract_currency(text: str) -> str | None:
    for symbol, code in CURRENCY_SYMBOLS.items():
        if symbol in text:
            return code

    code_match = re.search(r"\b(USD|INR|EUR|GBP|JPY|CAD|AUD)\b", text, re.IGNORECASE)
    if code_match:
        return code_match.group(1).upper()

    return None


def extract_date(text: str) -> date | None:
    for pattern in DATE_PATTERNS:
        match = pattern.search(text)
        if not match:
            continue

        parts = [int(part) for part in match.groups()]
        try:
            if len(parts[0]) == 4 or parts[0] > 1900:
                year, month, day = parts[0], parts[1], parts[2]
            else:
                month, day, year = parts[0], parts[1], parts[2]
                if year < 100:
                    year += 2000
            return date(year, month, day)
        except ValueError:
            continue

    return None


def extract_merchant(text: str) -> str | None:
    for line in text.splitlines():
        cleaned = line.strip()
        if not cleaned:
            continue
        if re.fullmatch(r"[\d\s\-/:]+", cleaned):
            continue
        if len(cleaned) < 2:
            continue
        return cleaned[:255]
    return None


def parse_receipt_text(text: str) -> dict:
    amount, total_found = extract_total(text)
    return {
        "amount": amount,
        "currency": extract_currency(text),
        "merchant": extract_merchant(text),
        "expense_date": extract_date(text) or date.today(),
        "total_found": total_found,
    }
