from typing import List, Optional
from fastapi import APIRouter, Depends, HTTPException, Query
from sqlalchemy.orm import Session, joinedload

from app.database import get_db
from app.models import ProductionPlan
from app.schemas import (
    MarginCheckRequest,
    MarginCheckResponse,
    ProductionPlanCreate,
    ProductionPlanCreateResponse,
    ProductionPlanOut,
)
from app.services.bom_pool_engine import (
    calculate_margin,
    create_plan_and_update_pools,
)

router = APIRouter(prefix="/api/v1", tags=["Production Plans & Margin Guard"])


def _plan_to_out(plan: ProductionPlan) -> ProductionPlanOut:
    return ProductionPlanOut(
        id=plan.id,
        client_sync_id=plan.client_sync_id,
        shg_id=plan.shg_id,
        shg_name=plan.shg.name if plan.shg else None,
        cluster_block=plan.shg.cluster_block if plan.shg else None,
        product_id=plan.product_id,
        product_name=plan.product.name if plan.product else None,
        target_qty_kg=plan.target_qty_kg,
        target_week=plan.target_week,
        status=plan.status,
        created_at=plan.created_at,
    )


@router.post("/plans", response_model=ProductionPlanCreateResponse)
def create_production_plan(
    payload: ProductionPlanCreate,
    db: Session = Depends(get_db),
):
    try:
        plan, duplicate, decomposition, _ = create_plan_and_update_pools(db, payload)
    except LookupError as exc:
        raise HTTPException(status_code=404, detail=str(exc))

    # Reload with relationships for output serialization
    plan_full = (
        db.query(ProductionPlan)
        .options(joinedload(ProductionPlan.shg), joinedload(ProductionPlan.product))
        .filter(ProductionPlan.id == plan.id)
        .first()
    )
    return ProductionPlanCreateResponse(
        plan=_plan_to_out(plan_full),
        duplicate=duplicate,
        bom_decomposition=decomposition,
    )


@router.get("/plans", response_model=List[ProductionPlanOut])
def list_production_plans(
    shg_id: Optional[str] = Query(None),
    target_week: Optional[str] = Query(None),
    db: Session = Depends(get_db),
):
    query = db.query(ProductionPlan).options(
        joinedload(ProductionPlan.shg),
        joinedload(ProductionPlan.product),
    )
    if shg_id:
        query = query.filter(ProductionPlan.shg_id == shg_id)
    if target_week:
        query = query.filter(ProductionPlan.target_week == target_week)

    plans = query.order_by(ProductionPlan.created_at.desc()).all()
    return [_plan_to_out(p) for p in plans]


@router.post("/margin-check", response_model=MarginCheckResponse)
def margin_check(
    payload: MarginCheckRequest,
    db: Session = Depends(get_db),
):
    try:
        return calculate_margin(
            db=db,
            product_id=payload.product_id,
            target_qty_kg=payload.target_qty_kg,
            use_wholesale_rate=payload.use_wholesale_rate,
        )
    except LookupError as exc:
        raise HTTPException(status_code=404, detail=str(exc))
