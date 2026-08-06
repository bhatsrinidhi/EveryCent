from fastapi import APIRouter, File, HTTPException, UploadFile

from app.schemas.expense import ReceiptScanResponse
from app.services.categorizer import suggest_category
from app.services.ocr import extract_text_from_image
from app.services.parser import parse_receipt_text

router = APIRouter(prefix="/api/receipts", tags=["receipts"])

ALLOWED_CONTENT_TYPES = {"image/jpeg", "image/png", "image/jpg", "image/webp"}


@router.post("/scan", response_model=ReceiptScanResponse)
async def scan_receipt(file: UploadFile = File(...)) -> ReceiptScanResponse:
    if file.content_type not in ALLOWED_CONTENT_TYPES:
        raise HTTPException(status_code=400, detail="Only JPEG and PNG receipt images are supported")

    image_bytes = await file.read()
    if not image_bytes:
        raise HTTPException(status_code=400, detail="Uploaded file is empty")

    try:
        raw_text = extract_text_from_image(image_bytes)
    except Exception as exc:
        raise HTTPException(status_code=422, detail=f"OCR failed: {exc}") from exc

    parsed = parse_receipt_text(raw_text)
    suggested_category = suggest_category(raw_text)

    return ReceiptScanResponse(
        amount=parsed["amount"],
        currency=parsed["currency"],
        merchant=parsed["merchant"],
        expense_date=parsed["expense_date"],
        suggested_category=suggested_category,
        raw_text=raw_text,
        total_found=parsed["total_found"],
    )
