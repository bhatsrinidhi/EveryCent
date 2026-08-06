from datetime import date
from decimal import Decimal

from pydantic import BaseModel, Field, field_validator

from app.category_config import get_categories, is_valid_category


class ExpenseCreate(BaseModel):
    amount: Decimal = Field(gt=0)
    currency: str = Field(min_length=3, max_length=3)
    category: str
    merchant: str | None = None
    expense_date: date
    notes: str | None = None

    @field_validator("currency")
    @classmethod
    def normalize_currency(cls, value: str) -> str:
        return value.upper()

    @field_validator("category")
    @classmethod
    def validate_category(cls, value: str) -> str:
        if not is_valid_category(value):
            allowed = ", ".join(get_categories())
            raise ValueError(f"Invalid category '{value}'. Allowed: {allowed}")
        return value


class ExpenseResponse(BaseModel):
    id: int
    amount: Decimal
    currency: str
    category: str
    merchant: str | None
    expense_date: date
    notes: str | None

    model_config = {"from_attributes": True}


class ExpenseListResponse(BaseModel):
    expenses: list[ExpenseResponse]
    summary: dict[str, dict[str, Decimal]]


class ReceiptScanResponse(BaseModel):
    amount: Decimal | None = None
    currency: str | None = None
    merchant: str | None = None
    expense_date: date | None = None
    suggested_category: str
    raw_text: str
    total_found: bool
