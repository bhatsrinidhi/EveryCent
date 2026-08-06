# Everycent

Everycent is a local-first web app for tracking monthly expenses from receipt photos. Upload a receipt, review the extracted total and suggested category, save the expense, and view month-by-month category splits on the dashboard.

## Features

- Receipt image upload with local Tesseract OCR
- Review and edit amount, currency, category, merchant, and date before saving
- Rule-based category suggestions (Food, Travel, Misc, and more)
- Multi-currency expense tracking
- Monthly dashboard with per-currency category charts and summary tables
- Receipt images are discarded after scanning

## Project structure

```
everycent/
├── backend/          FastAPI API + OCR pipeline
├── frontend/         React + Vite UI
├── shared/           Shared category config
└── docker-compose.yml
```

## Prerequisites

- Python 3.11+
- Node.js 20+
- Tesseract OCR

### Install Tesseract

```bash
# macOS
brew install tesseract

# Ubuntu/Debian
sudo apt-get install tesseract-ocr
```

## Local development

### Backend

```bash
cd backend
python3 -m venv .venv
source .venv/bin/activate
pip install -r requirements.txt
cp .env.example .env
uvicorn app.main:app --reload --port 8000
```

### Frontend

```bash
cd frontend
npm install
cp .env.example .env
npm run dev
```

Open [http://localhost:5173](http://localhost:5173).

The Vite dev server proxies `/api` requests to the backend on port 8000.

## API

| Method | Path | Description |
| --- | --- | --- |
| `POST` | `/api/receipts/scan` | Upload receipt image, return OCR draft |
| `POST` | `/api/expenses` | Save a confirmed expense |
| `GET` | `/api/expenses?year=2026&month=8` | List expenses and category summary |

## Categories

Categories are defined in [`shared/categories.json`](shared/categories.json). Edit this file to add or remove categories, then restart the backend and rebuild the frontend.

## Docker

```bash
docker compose up --build
```

- Frontend: [http://localhost:8080](http://localhost:8080)
- Backend: [http://localhost:8000](http://localhost:8000)

## Notes

- OCR accuracy depends on receipt quality. Always review extracted values before saving.
- Reports show totals separately per currency. Currency conversion is not included in v1.
