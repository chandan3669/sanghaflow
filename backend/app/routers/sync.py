from typing import List, Set
from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session, joinedload

from app.database import get_db
from app.models import BulkPool
from app.schemas import (
    BatchSyncItemResult,
    BatchSyncRequest,
    BatchSyncResponse,
)
from app.services.bom_pool_engine import (
    create_plan_and_update_pools,
    pool_to_schema,
)

router = APIRouter(prefix="/api/v1", tags=["Offline Batch Sync"])


@router.post("/sync/batch", response_model=BatchSyncResponse)
def sync_batch(
    payload: BatchSyncRequest,
    db: Session = Depends(get_db),
):
    synced_count = 0
    duplicate_count = 0
    failed_count = 0
    results: List[BatchSyncItemResult] = []
    touched_pool_ids: Set[str] = set()

    for item in payload.items:
        try:
            plan, duplicate, _, touched_pools = create_plan_and_update_pools(db, item)
            if duplicate:
                duplicate_count += 1
                results.append(
                    BatchSyncItemResult(
                        client_sync_id=item.client_sync_id,
                        status="duplicate",
                        plan_id=plan.id,
                    )
                )
            else:
                synced_count += 1
                for pool in touched_pools:
                    touched_pool_ids.add(pool.id)
                results.append(
                    BatchSyncItemResult(
                        client_sync_id=item.client_sync_id,
                        status="synced",
                        plan_id=plan.id,
                    )
                )
        except Exception as exc:
            db.rollback()
            failed_count += 1
            results.append(
                BatchSyncItemResult(
                    client_sync_id=item.client_sync_id,
                    status="failed",
                    error=str(exc),
                )
            )

    updated_pools = []
    if touched_pool_ids:
        pools = (
            db.query(BulkPool)
            .options(joinedload(BulkPool.raw_material))
            .filter(BulkPool.id.in_(list(touched_pool_ids)))
            .all()
        )
        updated_pools = [pool_to_schema(p) for p in pools]

    return BatchSyncResponse(
        synced_count=synced_count,
        duplicate_count=duplicate_count,
        failed_count=failed_count,
        results=results,
        updated_pools=updated_pools,
    )
