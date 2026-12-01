from typing import List, Optional
from fastapi import APIRouter, Depends, Query
from sqlalchemy.orm import Session, joinedload

from app.database import get_db
from app.models import BulkPool
from app.schemas import BulkPoolOut, BulkPoolSummaryOut
from app.services.bom_pool_engine import get_pools_summary, pool_to_schema

router = APIRouter(prefix="/api/v1", tags=["Bulk Pools & Savings"])


@router.get("/pools", response_model=List[BulkPoolOut])
def list_bulk_pools(
    cluster_block: Optional[str] = Query(None),
    target_week: Optional[str] = Query(None),
    db: Session = Depends(get_db),
):
    query = db.query(BulkPool).options(joinedload(BulkPool.raw_material))
    if cluster_block:
        query = query.filter(BulkPool.cluster_block == cluster_block)
    if target_week:
        query = query.filter(BulkPool.target_week == target_week)

    pools = query.order_by(BulkPool.moq_progress_pct.desc(), BulkPool.cluster_block).all()
    return [pool_to_schema(p) for p in pools]


@router.get("/pools/summary", response_model=BulkPoolSummaryOut)
def bulk_pools_summary(
    cluster_block: Optional[str] = Query(None),
    target_week: Optional[str] = Query(None),
    db: Session = Depends(get_db),
):
    return get_pools_summary(db=db, cluster_block=cluster_block, target_week=target_week)
