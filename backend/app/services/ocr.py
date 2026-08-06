import io

import pytesseract
from PIL import Image, ImageEnhance, ImageOps

from app.settings import settings

if settings.tesseract_cmd:
    pytesseract.pytesseract.tesseract_cmd = settings.tesseract_cmd


def preprocess_image(image: Image.Image) -> Image.Image:
    gray = ImageOps.grayscale(image)
    enhanced = ImageEnhance.Contrast(gray).enhance(1.8)
    max_width = 1800
    if enhanced.width > max_width:
        ratio = max_width / enhanced.width
        enhanced = enhanced.resize((max_width, int(enhanced.height * ratio)))
    return enhanced


def extract_text_from_image(image_bytes: bytes) -> str:
    with Image.open(io.BytesIO(image_bytes)) as image:
        processed = preprocess_image(image)
        return pytesseract.image_to_string(processed)
