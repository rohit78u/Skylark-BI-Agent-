# Skylark BI Agent — Executive Platform

Skylark BI Agent is a conversational Business Intelligence platform built for founders to analyze sales pipeline, project execution, billing, collections, and cross-board performance.

---

## 🏗️ Architecture

```
Frontend (Next.js 14 + Tailwind CSS + Recharts)
  │
  ├──► REST API Requests (localhost:8000 / Production Render API)
  │
FastAPI Backend (Python 3.14 + Pandas + Pydantic + Uvicorn)
  ├── Monday.com GraphQL Client Adapter (Live Production Mode)
  ├── Excel Reference Data Loader (Development Fallback Mode)
  ├── Normalization & Data Quality Audit Engine
  ├── Authoritative Deterministic Analytics Engine (Pandas)
  └── Gemini Intent Parser & Executive Briefing Generator (google-genai)
```

---

## 🚀 Environment Variables

### Backend (`backend/.env`)
```ini
ENVIRONMENT=development
GEMINI_API_KEY=your_gemini_api_key_here
MONDAY_API_KEY=your_monday_api_key_here
MONDAY_DEALS_BOARD_ID=123456789
MONDAY_WORK_ORDERS_BOARD_ID=987654321
DEAL_FUNNEL_EXCEL_PATH=C:\Users\rohit\Downloads\Deal funnel Data.xlsx
WORK_ORDER_EXCEL_PATH=C:\Users\rohit\Downloads\Work_Order_Tracker Data.xlsx

# Configurable Closure Probability Weights (Assumptions)
HIGH_PROBABILITY_WEIGHT=0.80
MEDIUM_PROBABILITY_WEIGHT=0.50
LOW_PROBABILITY_WEIGHT=0.20
```

### Frontend (`frontend/.env.local`)
```ini
NEXT_PUBLIC_API_URL=http://localhost:8000
```

---

## 🛠️ Local Setup & Run Commands

### 1. Backend Setup
```powershell
cd backend
python -m venv venv
.\venv\Scripts\activate
pip install -r requirements.txt
python -m uvicorn app.main:app --host 0.0.0.0 --port 8000 --reload
```

### 2. Frontend Setup
```powershell
cd frontend
npm install
npm run dev
```
Open `http://localhost:3000` in your browser.

---

## 🧪 Testing Commands

### Run Backend Unit Tests (`pytest`)
```powershell
cd backend
python -m pytest tests/
```

### Run Frontend Type Check & Production Build
```powershell
cd frontend
npm run type-check
npm run build
```

---

## ☁️ Production Deployment Instructions

### Deploy Backend to Render
1. Push repository to GitHub.
2. Log in to [Render.com](https://render.com) -> New Web Service.
3. Connect repository, set root directory to `backend`, build command: `pip install -r requirements.txt`, start command: `uvicorn app.main:app --host 0.0.0.0 --port $PORT`.
4. Add environment variables (`GEMINI_API_KEY`, `MONDAY_API_KEY`, `MONDAY_DEALS_BOARD_ID`, `MONDAY_WORK_ORDERS_BOARD_ID`).

### Deploy Frontend to Vercel
1. Log in to [Vercel.com](https://vercel.com) -> Add New Project.
2. Select repository, set root directory to `frontend`.
3. Add environment variable `NEXT_PUBLIC_API_URL=https://<your-render-backend-name>.onrender.com`.
4. Click Deploy.
