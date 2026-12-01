from contextlib import asynccontextmanager
from pathlib import Path

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from app.database import Base, engine
from app.routers import catalog, forecasts, plans, pools, sync
from app.services.ml_service import load_ml_artifacts

ARTIFACTS_DIR = Path(__file__).resolve().parent.parent / "ml_artifacts"


@asynccontextmanager
async def lifespan(app: FastAPI):
    Base.metadata.create_all(bind=engine)
    ml_bundle, hubs_bundle = load_ml_artifacts(ARTIFACTS_DIR)
    app.state.ml_bundle = ml_bundle
    app.state.hubs_bundle = hubs_bundle
    yield


app = FastAPI(
    title="SanghaFlow API",
    description="Offline-First Cooperative Raw-Material Pooling & Explainable Mandi Forecasting for Odisha SHGs",
    version="1.0.0",
    lifespan=lifespan,
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(catalog.router)
app.include_router(plans.router)
app.include_router(pools.router)
app.include_router(forecasts.router)
app.include_router(sync.router)


@app.get("/health", tags=["Health"])
def health_check():
    return {
        "status": "ok",
        "service": "sanghaflow-api",
        "ml_loaded": hasattr(app.state, "ml_bundle") and app.state.ml_bundle is not None,
        "hubs_loaded": hasattr(app.state, "hubs_bundle") and app.state.hubs_bundle is not None,
    }
