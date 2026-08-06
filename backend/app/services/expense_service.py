from collections import defaultdict
from datetime import date
from decimal import Decimal

from sqlalchemy.orm import Session

from app.models.expense import Expense
from app.schemas.expense import ExpenseCreate, ExpenseListResponse, ExpenseResponse


def create_expense(db: Session, payload: ExpenseCreate) -> Expense:
    expense = Expense(
        amount=payload.amount,
        currency=payload.currency,
        category=payload.category,
        merchant=payload.merchant,
        expense_date=payload.expense_date,
        notes=payload.notes,
    )
    db.add(expense)
    db.commit()
    db.refresh(expense)
    return expense


def list_expenses(db: Session, year: int, month: int | None = None) -> ExpenseListResponse:
    query = db.query(Expense).filter(
        Expense.expense_date >= date(year, month or 1, 1)
    )

    if month is not None:
        if month == 12:
            query = query.filter(Expense.expense_date < date(year + 1, 1, 1))
        else:
            query = query.filter(Expense.expense_date < date(year, month + 1, 1))
    else:
        query = query.filter(Expense.expense_date < date(year + 1, 1, 1))

    expenses = query.order_by(Expense.expense_date.desc(), Expense.id.desc()).all()
    summary: dict[str, dict[str, Decimal]] = defaultdict(lambda: defaultdict(Decimal))

    for expense in expenses:
        summary[expense.currency][expense.category] += Decimal(str(expense.amount))

    normalized_summary = {
        currency: dict(categories)
        for currency, categories in summary.items()
    }

    return ExpenseListResponse(
        expenses=[ExpenseResponse.model_validate(expense) for expense in expenses],
        summary=normalized_summary,
    )
