from typing import List, Optional, Tuple
from sqlalchemy import func
from sqlalchemy.orm import Session, joinedload

from app.models import BulkPool, Product, ProductBOM, ProductionPlan, RawMaterial, SHG
from app.schemas import (
    BOMDecompositionLine,
    BulkPoolOut,
    BulkPoolSummaryOut,
    MarginCheckResponse,
    ProductionPlanCreate,
)


def _count_contributing_shgs(
    db: Session,
    cluster_block: str,
    raw_material_id: str,
    target_week: str,
) -> int:
    count = (
        db.query(func.count(func.distinct(ProductionPlan.shg_id)))
        .join(SHG, ProductionPlan.shg_id == SHG.id)
        .join(ProductBOM, ProductionPlan.product_id == ProductBOM.product_id)
        .filter(
            SHG.cluster_block == cluster_block,
            ProductionPlan.target_week == target_week,
            ProductBOM.raw_material_id == raw_material_id,
        )
        .scalar()
    )
    return int(count or 0)


def _recalculate_pool(db: Session, pool: BulkPool, raw_material: RawMaterial) -> None:
    moq = float(raw_material.moq_kg)
    pool.moq_kg = moq
    if moq > 0:
        progress = (pool.total_qty_kg / moq) * 100.0
        pool.moq_progress_pct = round(min(100.0, progress), 2)
        pool.moq_reached = pool.total_qty_kg >= moq
    else:
        pool.moq_progress_pct = 100.0
        pool.moq_reached = True

    pool.status = "MOQ_UNLOCKED" if pool.moq_reached else "COLLECTING"
    unit_saving = max(0.0, raw_material.retail_price_per_kg - raw_material.wholesale_price_per_kg)
    pool.potential_savings_inr = round(pool.total_qty_kg * unit_saving, 2)
    pool.estimated_savings_inr = pool.potential_savings_inr if pool.moq_reached else 0.0
    pool.contributing_shg_count = _count_contributing_shgs(
        db, pool.cluster_block, pool.raw_material_id, pool.target_week
    )


def create_plan_and_update_pools(
    db: Session,
    payload: ProductionPlanCreate,
) -> Tuple[ProductionPlan, bool, List[BOMDecompositionLine], List[BulkPool]]:
    """
    Idempotently create a ProductionPlan keyed by client_sync_id, decompose its
    target_qty_kg via ProductBOM (including wastage_pct), and upsert BulkPool rows.

    Returns (plan, duplicate, bom_decomposition_lines, touched_pools).
    """
    existing = (
        db.query(ProductionPlan)
        .options(joinedload(ProductionPlan.shg), joinedload(ProductionPlan.product))
        .filter(ProductionPlan.client_sync_id == payload.client_sync_id)
        .first()
    )
    if existing is not None:
        return existing, True, [], []

    shg = db.query(SHG).filter(SHG.id == payload.shg_id).first()
    if shg is None:
        raise LookupError(f"SHG not found: {payload.shg_id}")

    product = (
        db.query(Product)
        .options(joinedload(Product.bom_items).joinedload(ProductBOM.raw_material))
        .filter(Product.id == payload.product_id)
        .first()
    )
    if product is None:
        raise LookupError(f"Product not found: {payload.product_id}")

    plan = ProductionPlan(
        client_sync_id=payload.client_sync_id,
        shg_id=shg.id,
        product_id=product.id,
        target_qty_kg=payload.target_qty_kg,
        target_week=payload.target_week,
        status="PLANNED",
    )
    db.add(plan)
    db.flush()

    decomposition_lines: List[BOMDecompositionLine] = []
    touched_pools: List[BulkPool] = []

    for bom_item in product.bom_items:
        raw_mat = bom_item.raw_material
        net_qty = round(payload.target_qty_kg * bom_item.qty_per_kg_product, 4)
        gross_qty = round(net_qty * (1.0 + bom_item.wastage_pct / 100.0), 4)

        pool = (
            db.query(BulkPool)
            .filter(
                BulkPool.cluster_block == shg.cluster_block,
                BulkPool.raw_material_id == raw_mat.id,
                BulkPool.target_week == payload.target_week,
            )
            .first()
        )
        if pool is None:
            pool = BulkPool(
                cluster_block=shg.cluster_block,
                raw_material_id=raw_mat.id,
                target_week=payload.target_week,
                total_qty_kg=gross_qty,
                moq_kg=raw_mat.moq_kg,
            )
            db.add(pool)
            db.flush()
        else:
            pool.total_qty_kg = round(pool.total_qty_kg + gross_qty, 4)

        _recalculate_pool(db, pool, raw_mat)
        db.flush()
        touched_pools.append(pool)

        decomposition_lines.append(
            BOMDecompositionLine(
                raw_material_id=raw_mat.id,
                raw_material_name=raw_mat.name,
                unit=raw_mat.unit,
                net_qty_kg=round(net_qty, 2),
                wastage_pct=bom_item.wastage_pct,
                gross_qty_kg=round(gross_qty, 2),
                pool_id=pool.id,
                pool_total_qty_kg=round(pool.total_qty_kg, 2),
                moq_kg=pool.moq_kg,
                moq_reached=pool.moq_reached,
                moq_progress_pct=pool.moq_progress_pct,
            )
        )

    db.commit()
    db.refresh(plan)
    return plan, False, decomposition_lines, touched_pools


def pool_to_schema(pool: BulkPool) -> BulkPoolOut:
    raw_mat = pool.raw_material
    return BulkPoolOut(
        id=pool.id,
        cluster_block=pool.cluster_block,
        raw_material_id=pool.raw_material_id,
        raw_material_name=raw_mat.name,
        unit=raw_mat.unit,
        target_week=pool.target_week,
        total_qty_kg=round(pool.total_qty_kg, 2),
        moq_kg=round(pool.moq_kg, 2),
        moq_reached=pool.moq_reached,
        moq_progress_pct=round(pool.moq_progress_pct, 2),
        retail_price_per_kg=raw_mat.retail_price_per_kg,
        wholesale_price_per_kg=raw_mat.wholesale_price_per_kg,
        estimated_savings_inr=round(pool.estimated_savings_inr, 2),
        potential_savings_inr=round(pool.potential_savings_inr, 2),
        contributing_shg_count=pool.contributing_shg_count,
        status=pool.status,
        updated_at=pool.updated_at,
    )


def get_pools_summary(
    db: Session,
    cluster_block: Optional[str] = None,
    target_week: Optional[str] = None,
) -> BulkPoolSummaryOut:
    query = db.query(BulkPool).options(joinedload(BulkPool.raw_material))
    if cluster_block:
        query = query.filter(BulkPool.cluster_block == cluster_block)
    if target_week:
        query = query.filter(BulkPool.target_week == target_week)

    pools = query.all()
    moq_unlocked = 0
    near_moq = 0
    collecting = 0
    total_retail = 0.0
    total_pooled = 0.0
    total_est_savings = 0.0
    total_pot_savings = 0.0

    for p in pools:
        raw_mat = p.raw_material
        retail_cost = p.total_qty_kg * raw_mat.retail_price_per_kg
        wholesale_cost = p.total_qty_kg * raw_mat.wholesale_price_per_kg
        total_retail += retail_cost
        total_pooled += wholesale_cost if p.moq_reached else retail_cost
        total_est_savings += p.estimated_savings_inr
        total_pot_savings += p.potential_savings_inr

        if p.moq_reached:
            moq_unlocked += 1
        elif p.moq_progress_pct >= 75.0:
            near_moq += 1
            collecting += 1
        else:
            collecting += 1

    return BulkPoolSummaryOut(
        total_pools=len(pools),
        moq_unlocked_count=moq_unlocked,
        near_moq_count=near_moq,
        collecting_count=collecting,
        total_retail_cost_inr=round(total_retail, 2),
        total_pooled_cost_inr=round(total_pooled, 2),
        total_estimated_savings_inr=round(total_est_savings, 2),
        total_potential_savings_inr=round(total_pot_savings, 2),
    )


def calculate_margin(
    db: Session,
    product_id: str,
    target_qty_kg: float,
    use_wholesale_rate: bool = False,
) -> MarginCheckResponse:
    product = (
        db.query(Product)
        .options(joinedload(Product.bom_items).joinedload(ProductBOM.raw_material))
        .filter(Product.id == product_id)
        .first()
    )
    if product is None:
        raise LookupError(f"Product not found: {product_id}")

    retail_net = 0.0
    retail_gross = 0.0
    wholesale_net = 0.0
    wholesale_gross = 0.0

    for item in product.bom_items:
        net_qty = target_qty_kg * item.qty_per_kg_product
        gross_qty = net_qty * (1.0 + item.wastage_pct / 100.0)
        rm = item.raw_material
        retail_net += net_qty * rm.retail_price_per_kg
        retail_gross += gross_qty * rm.retail_price_per_kg
        wholesale_net += net_qty * rm.wholesale_price_per_kg
        wholesale_gross += gross_qty * rm.wholesale_price_per_kg

    raw_cost = wholesale_net if use_wholesale_rate else retail_net
    wastage_adj_cost = wholesale_gross if use_wholesale_rate else retail_gross
    packaging_cost = target_qty_kg * product.packaging_cost_per_kg
    total_cost = wastage_adj_cost + packaging_cost
    revenue = target_qty_kg * product.selling_price_per_kg
    net_profit = revenue - total_cost
    net_margin_pct = (net_profit / revenue * 100.0) if revenue > 0 else 0.0

    if net_margin_pct >= 20.0:
        margin_status = "HEALTHY"
    elif net_margin_pct >= 15.0:
        margin_status = "TIGHT"
    else:
        margin_status = "LOW_MARGIN_WARNING"

    wholesale_total_cost = wholesale_gross + packaging_cost
    wholesale_net_profit = revenue - wholesale_total_cost
    wholesale_net_margin_pct = (wholesale_net_profit / revenue * 100.0) if revenue > 0 else 0.0

    return MarginCheckResponse(
        product_id=product.id,
        product_name=product.name,
        target_qty_kg=round(target_qty_kg, 2),
        use_wholesale_rate=use_wholesale_rate,
        raw_material_cost_inr=round(raw_cost, 2),
        wastage_adjusted_raw_cost_inr=round(wastage_adj_cost, 2),
        packaging_cost_inr=round(packaging_cost, 2),
        total_cost_inr=round(total_cost, 2),
        revenue_inr=round(revenue, 2),
        net_profit_inr=round(net_profit, 2),
        net_margin_pct=round(net_margin_pct, 2),
        margin_status=margin_status,
        wholesale_net_margin_pct=round(wholesale_net_margin_pct, 2),
        wholesale_net_profit_inr=round(wholesale_net_profit, 2),
        margin_uplift_pct=round(wholesale_net_margin_pct - net_margin_pct, 2),
        profit_uplift_inr=round(wholesale_net_profit - net_profit, 2),
    )
