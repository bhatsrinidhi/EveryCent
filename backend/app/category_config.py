import json
from functools import lru_cache

from app.settings import settings


@lru_cache
def get_categories() -> tuple[str, ...]:
    with settings.categories_path.open(encoding="utf-8") as handle:
        categories = json.load(handle)
    if not isinstance(categories, list) or not categories:
        raise ValueError("categories.json must contain a non-empty list of category names")
    return tuple(str(category) for category in categories)


def is_valid_category(category: str) -> bool:
    return category in get_categories()
