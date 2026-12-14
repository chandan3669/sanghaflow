export interface SHG {
  id: string;
  name: string;
  cluster_block: string;
  district: string;
  state: string;
  member_count: number;
  contact_phone: string | null;
  created_at: string;
}

export interface ProductBOMItem {
  id: string;
  raw_material_id: string;
  raw_material_name: string;
  unit: string;
  qty_per_kg_product: number;
  wastage_pct: number;
  retail_price_per_kg: number;
  wholesale_price_per_kg: number;
}

export interface Product {
  id: string;
  name: string;
  category: string;
  selling_price_per_kg: number;
  packaging_cost_per_kg: number;
  unit: string;
  bom_items: ProductBOMItem[];
}

export interface LocationsMeta {
  states: string[];
  districts_by_state: Record<string, string[]>;
  commodities: string[];
}

export interface ProductionPlanCreate {
  client_sync_id: string;
  shg_id: string;
  product_id: string;
  target_qty_kg: number;
  target_week: string;
}

export interface PendingOfflinePlan extends ProductionPlanCreate {
  shg_name: string;
  product_name: string;
  status: "PENDING_SYNC";
  created_at: string;
  user_scope?: string;
}

export interface BOMDecompositionLine {
  raw_material_id: string;
  raw_material_name: string;
  unit: string;
  net_qty_kg: number;
  wastage_pct: number;
  gross_qty_kg: number;
  pool_id: string;
  pool_total_qty_kg: number;
  moq_kg: number;
  moq_reached: boolean;
  moq_progress_pct: number;
}

export interface ProductionPlanOut {
  id: string;
  client_sync_id: string;
  shg_id: string;
  shg_name: string | null;
  cluster_block: string | null;
  product_id: string;
  product_name: string | null;
  target_qty_kg: number;
  target_week: string;
  status: string;
  created_at: string;
}

export interface ProductionPlanCreateResponse {
  plan: ProductionPlanOut;
  duplicate: boolean;
  bom_decomposition: BOMDecompositionLine[];
}

export interface BulkPool {
  id: string;
  cluster_block: string;
  raw_material_id: string;
  raw_material_name: string;
  unit: string;
  target_week: string;
  total_qty_kg: number;
  moq_kg: number;
  moq_reached: boolean;
  moq_progress_pct: number;
  retail_price_per_kg: number;
  wholesale_price_per_kg: number;
  estimated_savings_inr: number;
  potential_savings_inr: number;
  contributing_shg_count: number;
  status: string;
  updated_at: string;
}

export interface BulkPoolSummary {
  total_pools: number;
  moq_unlocked_count: number;
  near_moq_count: number;
  collecting_count: number;
  total_retail_cost_inr: number;
  total_pooled_cost_inr: number;
  total_estimated_savings_inr: number;
  total_potential_savings_inr: number;
}

export interface MarginCheckResponse {
  product_id: string;
  product_name: string;
  target_qty_kg: number;
  use_wholesale_rate: boolean;
  raw_material_cost_inr: number;
  wastage_adjusted_raw_cost_inr: number;
  packaging_cost_inr: number;
  total_cost_inr: number;
  revenue_inr: number;
  net_profit_inr: number;
  net_margin_pct: number;
  margin_status: "HEALTHY" | "TIGHT" | "LOW_MARGIN_WARNING";
  wholesale_net_margin_pct: number;
  wholesale_net_profit_inr: number;
  margin_uplift_pct: number;
  profit_uplift_inr: number;
}

export interface BatchSyncItemResult {
  client_sync_id: string;
  status: "synced" | "duplicate" | "failed";
  plan_id: string | null;
  error: string | null;
}

export interface BatchSyncResponse {
  synced_count: number;
  duplicate_count: number;
  failed_count: number;
  results: BatchSyncItemResult[];
  updated_pools: BulkPool[];
}

export interface ShapDriver {
  feature: string;
  label: string;
  shap_value: number;
  direction: "upward" | "downward";
}

export interface SourcingHub {
  rank: number;
  district: string;
  avg_production_1000_tons: number | null;
  avg_yield_kg_per_ha: number | null;
  basis: string;
}

export interface ForecastResponse {
  state: string;
  district: string;
  requested_district: string;
  district_fallback_used: boolean;
  commodity: string;
  last_week: string;
  predicted_price_per_kg: number;
  current_price_per_kg: number;
  pct_change: number;
  action_signal: "LOCK BULK POOL NOW" | "WAIT / BUY NORMAL" | "STABLE — STANDARD POOL";
  top_drivers: ShapDriver[];
  explanation_en: string;
  explanation_or: string;
  model_metrics: Record<string, unknown>;
  sourcing_hubs: SourcingHub[];
}

export interface SourcingHubsResponse {
  commodity: string;
  hubs: SourcingHub[];
  note: string | null;
}
