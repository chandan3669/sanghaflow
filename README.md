<div align="center">
  <img src="docs/assets/team-aldro-logo.jpg" alt="Team ALDRO Logo" width="180" />
  <h1>SanghaFlow</h1>
  <p><strong>Offline-First, AI-Powered Cooperative &amp; B2B Logistics Ecosystem for Odisha's Women SHGs</strong></p>

  <p>
    <img src="https://img.shields.io/badge/Next.js-16_Static_Export-011039?style=for-the-badge&logo=nextdotjs&logoColor=white" alt="Next.js 16" />
    <img src="https://img.shields.io/badge/FastAPI_+_LightGBM-Tree_SHAP-059669?style=for-the-badge&logo=fastapi&logoColor=white" alt="FastAPI + LightGBM" />
    <img src="https://img.shields.io/badge/Capacitor-Android_APK-993300?style=for-the-badge&logo=android&logoColor=white" alt="Capacitor Android APK" />
    <img src="https://img.shields.io/badge/Offline--First-IndexedDB_Sync-1c1d1f?style=for-the-badge" alt="Offline-First IndexedDB" />
    <img src="https://img.shields.io/badge/Trilingual-EN_%7C_%E0%AC%93%E0%AC%A1%E0%AC%BC%E0%AC%BF%E0%AC%86_%7C_%E0%A4%B9%E0%A4%BF%E0%A4%A8%E0%A5%8D%E0%A4%A6%E0%A5%80-993300?style=for-the-badge" alt="Trilingual EN | Odia | Hindi" />
    <img src="https://img.shields.io/badge/ICDCIT_2027-Track_2:_Smart_Rural_Economy-011039?style=for-the-badge" alt="ICDCIT Track 2" />
  </p>
</div>

---

## 📱 Download Android APK (Scan QR)

Install **SanghaFlow** directly on any Android phone (Android 8.0+, offline-first IndexedDB + native Odia/Hindi/English voice):

<div align="center">
  <img src="https://api.qrserver.com/v1/create-qr-code/?size=180x180&data=https://github.com/chandan3669/sanghaflow/releases/latest/download/SanghaFlow.apk" alt="Scan to Download SanghaFlow Android APK" width="180" />
  <br /><br />
  <a href="https://github.com/chandan3669/sanghaflow/releases/latest/download/SanghaFlow.apk">
    <img src="https://img.shields.io/badge/Download-SanghaFlow.apk_(Latest_Release)-059669?style=for-the-badge&logo=android&logoColor=white" alt="Download SanghaFlow.apk" />
  </a>
</div>

> **Quick Install:** Scan with phone camera → Tap **Download** → Allow **Install from Unknown Sources**.
> Direct URL: [`https://github.com/chandan3669/sanghaflow/releases/latest/download/SanghaFlow.apk`](https://github.com/chandan3669/sanghaflow/releases/latest/download/SanghaFlow.apk)

---

## The Grassroots Problem & Our Solution

Rural Women Self-Help Groups (SHGs) under Odisha's **Mission Shakti** and Cluster Level Federations (CLFs) produce high-demand food and craft goods—mango pickle, ragi laddu, millet cookies, badi, turmeric powder, and urad papad—yet lose **18–30% of their net profit** to four structural bottlenecks:

1. **Retail Input Markups:** Buying raw materials individually at local retail rates instead of unlocking wholesale Minimum Order Quantities (MOQs).
2. **Opaque Mandi Volatility:** Sudden price spikes in raw mango, mustard oil, or urad dal erode margins before batches are sold.
3. **Fragmented B2B & Logistics Access:** No unified bridge connecting rural SHG producers, local retail vendors, and regional cargo vehicles.
4. **Low-Literacy & Connectivity Barriers:** Rural SHG leaders operate in 2G/offline zones and need **voice-first guidance** in **Odia (`ଓଡ଼ିଆ`)** and **Hindi (`हिन्दी`)**.

**SanghaFlow** solves all four end-to-end with an offline-first Next.js + Capacitor Android app, an explainable LightGBM + Tree SHAP Mandi AI engine, a synchronized 4-portal B2B logistics ecosystem, and a **100% local, zero-API-key trilingual voice co-pilot**.

---

## 4-Portal Ecosystem Architecture

| Portal | Route | Core Capabilities |
| :--- | :--- | :--- |
| **SHG Producer Portal** | `/dashboard` | **Maushi Weekly Production Planner & Auto-BOM** (6 canonical products, 7 raw materials), **Margin Guard** receipt with wholesale uplift, **CLF Cooperative Bulk Pooling**, **Explainable Mandi AI** (LightGBM + Tree SHAP), **Bilingual Govt Scheme Matcher**, **Transport Requests**, and **Mela Stall Booking**. |
| **Local Vendor Portal** | `/vendor` | Direct B2B storefront to browse verified SHG inventory, place wholesale orders (with optional transport), and track live shipment checkpoints. |
| **Transport Operator Portal** | `/transport` | Fleet registration (Mini Trucks, Pickup Vans, 3-Wheeler Cargo Autos) and real-time route checkpoint & ETA updates synced across all portals. |
| **CLF / Super Admin Center** | `/admin` | End-to-end manual orchestration, **Dual-Profit Ledger** (Product Margin + Logistics Margin), live **Govt Scheme Manager**, **Mela Manager**, and **Bulk Pool MOQ Locking**. |

---

## Zero-API-Key Local Trilingual Voice Co-pilot (`ଓଡ଼ିଆ` | `हिन्दी` | `EN`)

Built specifically for low-literacy rural SHG women, SanghaFlow includes two offline-first voice accessibility layers with **zero external LLM API keys or network latency**:

- **1-Tap `<SpeakButton />` Read-Aloud:** Embedded across **Margin Guard Receipts**, **CLF Bulk Pool Cards**, **Mandi AI Forecast Cards**, **Govt Scheme Checklists**, and **Mela & Transport Cards** with an instant `ଓଡ଼ିଆ / हिं` audio toggle and animated sound-wave pulse.
- **Floating Live Conversational Co-pilot (`ମାଉସୀ / दीदी AI`):** Powered by a deterministic local NLU engine (`localVoiceBrain.ts`) wired directly to a reactive workspace snapshot (`liveSystemContext.ts`), `ecosystemStore`, `schemesData`, and the FastAPI ML backend (`/predict` & `/explain`).
  - Supports **Odia (`or-IN`)**, **Hindi (`hi-IN`)**, and **English (`en-IN`)** with automatic script detection.
  - Answers live questions on current batch profit, product-specific *what-if* calculations, Auto-BOM raw materials, bulk pool MOQ progress, Mandi AI price alerts, Govt schemes, live vehicle tracking, and Mela stall status—plus voice-triggered tab navigation.

---

## System Architecture

```mermaid
flowchart TB
    subgraph Client["Web PWA & Capacitor Android APK (Offline-First)"]
        P1["SHG Portal (/dashboard)"]
        P2["Vendor Portal (/vendor)"]
        P3["Transport Portal (/transport)"]
        P4["Admin Command (/admin)"]
        Store["Reactive Ecosystem Store & Schemes"]
        IDB["IndexedDB Offline Sync Queue"]
        Voice["Local Trilingual Voice Brain (OR / HI / EN)"]
        Bridge["Live System Context Bridge"]

        P1 & P2 & P3 & P4 <--> Store
        P1 <--> IDB
        P1 & P2 & P3 & P4 --> Bridge
        Bridge --> Voice
    end

    subgraph Backend["FastAPI ML & Sync Backend (Python)"]
        API["REST API (/api/v1)"]
        LGBM["LightGBM + Tree SHAP Engine"]
        DB["PostgreSQL / SQLite Fallback"]

        API <--> LGBM
        API <--> DB
    end

    IDB -- "Idempotent Batch Sync" --> API
    Voice -. "Live /predict & /explain (with local fallback)" .-> API
```

---

## Project Structure

```text
sanghaflow/
├── .github/workflows/
│   └── build-android-apk.yml     # Automated Capacitor Android APK CI/CD + Release
├── backend/
│   ├── app/                      # FastAPI routers, SQLAlchemy models, LightGBM + SHAP services
│   ├── ml_artifacts/             # Trained LightGBM model & Odisha sourcing hubs JSON
│   ├── tests/                    # Pytest suite
│   ├── seed.py                   # Canonical Odisha SHG, product & pool seeder
│   └── requirements.txt
├── docs/
│   ├── assets/                   # Team ALDRO logo & ML evaluation plots
│   └── DESIGN.md                 # Gaatha × SanghaFlow visual design specification
├── web/
│   ├── public/art/               # Hand-crafted watercolor & folk-art product assets
│   ├── src/
│   │   ├── app/                  # App Router pages (/, /login, /dashboard, /vendor, /transport, /admin)
│   │   ├── components/           # Planner, Bulk Pools, Mandi AI, Schemes, Voice Assistant, SpeakButton
│   │   └── lib/                  # localVoiceBrain, voiceEngine, liveSystemContext, ecosystemStore, offlineDb, i18n
│   ├── capacitor.config.ts       # Capacitor Android configuration (in.sanghaflow.app)
│   └── next.config.ts            # Static export (output: "export")
└── README.md
```

---

## Quick Start & Local Setup

### 1. FastAPI ML Backend (`backend/`)
```bash
cd backend
python -m venv .venv
# Windows: .venv\Scripts\activate  |  macOS/Linux: source .venv/bin/activate
pip install -r requirements.txt
python seed.py
uvicorn app.main:app --reload --port 8000
```

### 2. Next.js Frontend (`web/`)
```bash
cd web
cp .env.example .env.local
npm install
npm run dev
```
Open **`http://localhost:3000`** in your browser.

### 3. Build Capacitor Android APK
```bash
cd web
npm run build
npx cap add android   # first time only
npx cap sync android
cd android && ./gradlew assembleDebug
```
Or download the latest CI-built APK directly from **[GitHub Releases](https://github.com/chandan3669/sanghaflow/releases/latest/download/SanghaFlow.apk)**.

---

## Demo Portal Credentials

Use 1-click portal cards on `/login` or sign in directly with passcode **`1234`**:

| Role | Email | Passcode | Portal Route |
| :--- | :--- | :--- | :--- |
| **SHG Leader** (`Maa Tarini SHG • Khordha`) | `shg@sanghaflow.in` | `1234` | `/dashboard` |
| **Local Vendor** (`Utkal Fresh Mart • Bhubaneswar`) | `vendor@sanghaflow.in` | `1234` | `/vendor` |
| **Transport Operator** (`Odisha Rural Logistics`) | `transport@sanghaflow.in` | `1234` | `/transport` |
| **CLF / Super Admin** (`SanghaFlow Central Admin`) | `admin@sanghaflow.in` | `1234` | `/admin` |

---

## Team ALDRO

Built with purpose by **Team ALDRO** (*Algorithm • Logic • Data • Response • Optimization*) for **ICDCIT 2027 — Track 2: Smart Rural Economy**:

- **Team Leader:** **Chandan Kumar Barman**
- **Mission:** Engineering explainable AI, cooperative economics, and offline-first voice-accessible systems for rural women's self-reliance.
