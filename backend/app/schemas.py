from datetime import datetime
from typing import Any, Dict, List, Optional
from pydantic import BaseModel, ConfigDict, Field, field_validator


# ---------------------------------------------------------------------------
# Catalog Schemas
# ---------------------------------------------------------------------------

class SHGOut(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: str
    name: str
    cluster_block: str
    district: str
    state: str
    member_count: int
    contact_phone: Optional[str] = None
    created_at: datetime


class RawMaterialOut(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: str
    name: str
    commodity_key: Optional[str] = None
    unit: str
    retail_price_per_kg: float
    wholesale_price_per_kg: float
    moq_kg: float
    supplier_name: Optional[str] = None


class ProductBOMItemOut(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: str
    raw_material_id: str
    raw_material_name: str
    unit: str
    qty_per_kg_product: float
    wastage_pct: float
    retail_price_per_kg: float
    wholesale_price_per_kg: float


class ProductOut(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: str
    name: str
    category: str
    selling_price_per_kg: float
    packaging_cost_per_kg: float
    unit: str
    bom_items: List[ProductBOMItemOut] = []


class LocationsMetaOut(BaseModel):
    states: List[str]
    districts_by_state: Dict[str, List[str]]
    commodities: List[str]


# ---------------------------------------------------------------------------
# Production Plan & Auto-BOM Schemas
# ---------------------------------------------------------------------------

class ProductionPlanCreate(BaseModel):
    client_sync_id: str = Field(..., min_length=1, max_length=64)
    shg_id: str = Field(..., min_length=1)
    product_id: str = Field(..., min_length=1)
    target_qty_kg: float = Field(..., gt=0)
    target_week: str = Field(..., pattern=r"^\d{4}-\d{2}-\d{2}$")


class BOMDecompositionLine(BaseModel):
    raw_material_id: str
    raw_material_name: str
    unit: str
    net_qty_kg: float
    wastage_pct: float
    gross_qty_kg: float
    pool_id: str
    pool_total_qty_kg: float
    moq_kg: float
    moq_reached: bool
    moq_progress_pct: float


class ProductionPlanOut(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: str
    client_sync_id: str
    shg_id: str
    shg_name: Optional[str] = None
    cluster_block: Optional[str] = None
    product_id: str
    product_name: Optional[str] = None
    target_qty_kg: float
    target_week: str
    status: str
    created_at: datetime


class ProductionPlanCreateResponse(BaseModel):
    plan: ProductionPlanOut
    duplicate: bool = False
    bom_decomposition: List[BOMDecompositionLine] = []


# ---------------------------------------------------------------------------
# Bulk Pool & Analytics Schemas
# ---------------------------------------------------------------------------

class BulkPoolOut(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: str
    cluster_block: str
    raw_material_id: str
    raw_material_name: str
    unit: str
    target_week: str
    total_qty_kg: float
    moq_kg: float
    moq_reached: bool
    moq_progress_pct: float
    retail_price_per_kg: float
    wholesale_price_per_kg: float
    estimated_savings_inr: float
    potential_savings_inr: float
    contributing_shg_count: int
    status: str
    updated_at: datetime


class BulkPoolSummaryOut(BaseModel):
    total_pools: int
    moq_unlocked_count: int
    near_moq_count: int
    collecting_count: int
    total_retail_cost_inr: float
    total_pooled_cost_inr: float
    total_estimated_savings_inr: float
    total_potential_savings_inr: float


# ---------------------------------------------------------------------------
# Margin Guard Schemas
# ---------------------------------------------------------------------------

class MarginCheckRequest(BaseModel):
    product_id: str = Field(..., min_length=1)
    target_qty_kg: float = Field(..., gt=0)
    use_wholesale_rate: bool = False


class MarginCheckResponse(BaseModel):
    product_id: str
    product_name: str
    target_qty_kg: float
    use_wholesale_rate: bool
    raw_material_cost_inr: float
    wastage_adjusted_raw_cost_inr: float
    packaging_cost_inr: float
    total_cost_inr: float
    revenue_inr: float
    net_profit_inr: float
    net_margin_pct: float
    margin_status: str  # HEALTHY | TIGHT | LOW_MARGIN_WARNING
    wholesale_net_margin_pct: float
    wholesale_net_profit_inr: float
    margin_uplift_pct: float
    profit_uplift_inr: float


# ---------------------------------------------------------------------------
# Offline-First Batch Sync Schemas
# ---------------------------------------------------------------------------

class BatchSyncRequest(BaseModel):
    items: List[ProductionPlanCreate] = Field(..., min_length=1)


class BatchSyncItemResult(BaseModel):
    client_sync_id: str
    status: str  # synced | duplicate | failed
    plan_id: Optional[str] = None
    error: Optional[str] = None


class BatchSyncResponse(BaseModel):
    synced_count: int
    duplicate_count: int
    failed_count: int
    results: List[BatchSyncItemResult]
    updated_pools: List[BulkPoolOut]


# ---------------------------------------------------------------------------
# Explainable AI Forecast & Sourcing Hubs Schemas
# ---------------------------------------------------------------------------

class ShapDriverOut(BaseModel):
    feature: str
    label: str
    shap_value: float
    direction: str  # upward | downward


class SourcingHubOut(BaseModel):
    rank: int
    district: str
    avg_production_1000_tons: Optional[float] = None
    avg_yield_kg_per_ha: Optional[float] = None
    basis: str


class ForecastResponse(BaseModel):
    state: str
    district: str
    requested_district: str
    district_fallback_used: bool
    commodity: str
    last_week: str
    predicted_price_per_kg: float
    current_price_per_kg: float
    pct_change: float
    action_signal: str
    top_drivers: List[ShapDriverOut]
    explanation_en: str
    explanation_or: str
    model_metrics: Dict[str, Any]
    sourcing_hubs: List[SourcingHubOut]


class SourcingHubsResponse(BaseModel):
    commodity: str
    hubs: List[SourcingHubOut]
    note: Optional[str] = None
