<div align="center">
  <img src="docs/team-aldro-logo.jpg" alt="Team ALDRO Logo" width="220" />
  <h1>SanghaFlow — Offline-First, Explainable AI & Cooperative Supply-Chain Engine for Rural Women SHGs</h1>
  <p><strong>Built by Team ALDRO (Algorithm • Logic • Data • Response • Optimization)</strong></p>
  <p><em>4th Hackathon - 2027 (KIIT / ICDCIT 2027) — Track 2: Smart Rural Economy</em></p>
</div>

SanghaFlow empowers rural Odisha Women Self-Help Groups (SHGs) and Cluster Level Federations (CLFs) to pool weekly raw-material demand, unlock wholesale Minimum Order Quantities (MOQs), protect product profit margins, and act on plain-language mandi price forecasts in both **English** and **ଓଡ଼ିଆ (Odia)** — even on intermittent rural connectivity.

---

## About Team ALDRO

**Team ALDRO** is a focused AI and systems engineering team building explainable, offline-first software for real-world rural impact at **ICDCIT 2027**:

- **A – Algorithm:** LightGBM & exact Tree SHAP explainable price forecasting
- **L – Logic:** Auto-BOM decomposition, MOQ unlocking & Margin Guard
- **D – Data:** Pan-India Agmarknet + Odisha SHG cluster intelligence
- **R – Response:** Offline-first IndexedDB queueing & bilingual EN/Odia alerts (2G/3G/4G/5G)
- **O – Optimization:** Cooperative wholesale pooling that maximizes SHG net profit

---

## Download Android App (Offline + 2G/3G/4G/5G)

*Runs locally on Android phones — built for rural Odisha SHGs to work seamlessly Offline and on 2G/3G, 4G, or 5G networks.*

- **Direct Android APK Download:** [Download SanghaFlow.apk](https://github.com/chandan3669/sanghaflow/releases/latest/download/SanghaFlow.apk)
- **Live Web PWA:** [https://sanghaflow.vercel.app](https://sanghaflow.vercel.app)

Scan with your phone camera to download & install the Android APK directly:

![Scan to Download SanghaFlow Android APK](https://api.qrserver.com/v1/create-qr-code/?size=180x180&data=https://github.com/chandan3669/sanghaflow/releases/latest/download/SanghaFlow.apk)

---

## Architecture

1. **`backend/` — FastAPI + SQLAlchemy 2.0 + LightGBM + Tree SHAP**
   - **Auto-BOM & Bulk Pool Engine:** Decomposes SHG production plans into wastage-adjusted raw material quantities, upserts cluster-week `BulkPool`s, tracks MOQ unlock progress, and computes retail vs. wholesale savings.
   - **Margin Guard:** Evaluates net profit (₹), margin %, and status (`HEALTHY` ≥ 20%, `TIGHT` 15–20%, `LOW_MARGIN_WARNING` < 15%) with bulk wholesale uplift.
   - **Offline-First Batch Sync:** Idempotent `client_sync_id` deduplication for `/api/v1/plans` and `/api/v1/sync/batch`.
   - **Explainable Mandi AI:** Live LightGBM inference + exact Tree SHAP (`pred_contrib=True`) from `backend/ml_artifacts/sanghaflow_lgbm.pkl` and Odisha sourcing hub recommendations from `backend/ml_artifacts/odisha_sourcing_hubs.json`.
   - **Database:** PostgreSQL/Supabase via `DATABASE_URL` with automatic local SQLite fallback (`sanghaflow_local.db`).

2. **`web/` — Offline-First Next.js App Router PWA**
   - Rural-first, high-contrast daylight UI with 48px–56px thumb-friendly touch targets and mobile bottom navigation.
   - **Bilingual UI (English / ଓଡ଼ିଆ)** and **IndexedDB (`idb`)** offline queue with automatic + manual batch sync.
   - Configured with `output: "export"` and `images: { unoptimized: true }` for static PWA and Capacitor Android APK builds.

3. **`docs/` — Model & Evaluation Artifacts**
   - `global_feature_importance.png`
   - `odisha_actual_vs_predicted.png`

---

## Local Setup & Run Instructions

### 1. Backend (`backend/`)
```bash
cd backend
pip install -r requirements.txt
python seed.py
uvicorn app.main:app --reload --port 8000
```
Run backend tests:
```bash
pytest -v
```

### 2. Frontend (`web/`)
```bash
cd web
cp .env.example .env.local
npm install
npm run dev
```
Open `http://localhost:3000` (API expected at `http://127.0.0.1:8000`).

---

## Key API Endpoints (`/api/v1`)
- `GET /health` — Service & ML artifact health check
- `GET /api/v1/shgs`, `GET /api/v1/products`, `GET /api/v1/raw-materials`, `GET /api/v1/meta/locations`
- `POST /api/v1/plans`, `GET /api/v1/plans` — Idempotent production plan creation & Auto-BOM pool upsert
- `POST /api/v1/margin-check` — Margin Guard profitability & wholesale uplift calculator
- `GET /api/v1/pools`, `GET /api/v1/pools/summary` — Live cluster bulk pools & savings analytics
- `POST /api/v1/sync/batch` — Offline-first batch sync
- `GET /api/v1/forecasts?state=Odisha&district=Khordha&commodity=Onion` — LightGBM + Tree SHAP forecast (EN + OR)
- `GET /api/v1/sourcing-hubs/{commodity}` — Top Odisha wholesale sourcing hubs
