import re

from app.category_config import get_categories

CATEGORY_RULES: list[tuple[str, tuple[str, ...]]] = [
    ("Food", ("restaurant", "cafe", "coffee", "starbucks", "mcdonald", "pizza", "burger", "food", "dining", "kitchen", "bistro", "bakery")),
    ("Travel", ("uber", "lyft", "airline", "flight", "hotel", "gas", "fuel", "parking", "transit", "taxi", "metro", "rail")),
    ("Healthcare", ("pharmacy", "cvs", "walgreens", "clinic", "hospital", "dental", "medical", "health")),
    ("Shopping", ("amazon", "walmart", "target", "costco", "store", "market", "shop", "retail", "mall")),
    ("Entertainment", ("cinema", "movie", "theater", "netflix", "spotify", "game", "concert", "museum")),
    ("Utilities", ("electric", "water", "internet", "utility", "phone", "mobile", "broadband", "power")),
    ("Necessities", ("grocery", "grocer", "supermarket", "household", "cleaning", "supplies")),
]


def suggest_category(text: str) -> str:
    normalized = text.lower()
    for category, keywords in CATEGORY_RULES:
        if any(re.search(rf"\b{re.escape(keyword)}\b", normalized) for keyword in keywords):
            return category

    return "Misc" if "Misc" in get_categories() else get_categories()[0]
