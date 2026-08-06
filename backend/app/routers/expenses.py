from fastapi import APIRouter, Depends, HTTPException, Query
from sqlalchemy.orm import Session

from app.db import get_db
from app.schemas.expense import ExpenseCreate, ExpenseListResponse, ExpenseResponse
from app.services.expense_service import create_expense, list_expenses

router = APIRouter(prefix="/api/expenses", tags=["expenses"])


@router.post("", response_model=ExpenseResponse, status_code=201)
def save_expense(payload: ExpenseCreate, db: Session = Depends(get_db)) -> ExpenseResponse:
    expense = create_expense(db, payload)
    return ExpenseResponse.model_validate(expense)


@router.get("", response_model=ExpenseListResponse)
def get_expenses(
    year: int = Query(..., ge=2000, le=2100),
    month: int | None = Query(default=None, ge=1, le=12),
    db: Session = Depends(get_db),
) -> ExpenseListResponse:
    return list_expenses(db, year=year, month=month)
