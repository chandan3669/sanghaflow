from fastapi import APIRouter, Depends, HTTPException, Query, Request
from sqlalchemy.orm import Session

from app.database import get_db
from app.models import DemandForecast
from app.schemas import ForecastResponse, SourcingHubsResponse
from app.services.ml_service import get_sourcing_hubs, run_forecast

router = APIRouter(prefix="/api/v1", tags=["Explainable AI Forecasts & Sourcing Hubs"])


@router.get("/forecasts", response_model=ForecastResponse)
def get_price_forecast(
    request: Request,
    state: str = Query("Odisha"),
    district: str = Query("Khordha"),
    commodity: str = Query("Onion"),
    db: Session = Depends(get_db),
):
    try:
        result = run_forecast(
            ml_bundle=request.app.state.ml_bundle,
            hubs_bundle=request.app.state.hubs_bundle,
            state=state,
            district=district,
            commodity=commodity,
        )
    except LookupError as exc:
        raise HTTPException(status_code=404, detail=str(exc))

    record = DemandForecast(
        state=result.state,
        district=result.district,
        commodity=result.commodity,
        predicted_price_per_kg=result.predicted_price_per_kg,
        current_price_per_kg=result.current_price_per_kg,
        pct_change=result.pct_change,
        action_signal=result.action_signal,
        explanation_en=result.explanation_en,
        explanation_or=result.explanation_or,
    )
    db.add(record)
    db.commit()

    return result


@router.get("/sourcing-hubs/{commodity}", response_model=SourcingHubsResponse)
def list_sourcing_hubs(commodity: str, request: Request):
    matched_commodity, hubs, note = get_sourcing_hubs(
        request.app.state.hubs_bundle,
        commodity,
    )
    if not hubs:
        raise HTTPException(
            status_code=404,
            detail=f"No sourcing hubs found for commodity '{commodity}'.",
        )
    return SourcingHubsResponse(
        commodity=matched_commodity,
        hubs=hubs,
        note=note,
    )
