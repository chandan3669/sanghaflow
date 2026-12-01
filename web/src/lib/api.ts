import type {
  BatchSyncResponse,
  BulkPool,
  BulkPoolSummary,
  ForecastResponse,
  LocationsMeta,
  MarginCheckResponse,
  Product,
  ProductionPlanCreate,
  ProductionPlanCreateResponse,
  ProductionPlanOut,
  SHG,
  SourcingHubsResponse,
} from "./types";

const API_BASE =
  process.env.NEXT_PUBLIC_API_BASE_URL?.replace(/\/$/, "") ||
  "http://127.0.0.1:8000";

async function apiFetch<T>(path: string, init?: RequestInit): Promise<T> {
  const res = await fetch(`${API_BASE}${path}`, {
    ...init,
    headers: {
      "Content-Type": "application/json",
      ...(init?.headers || {}),
    },
  });
  if (!res.ok) {
    const detail = await res.text().catch(() => "");
    throw new Error(`API ${res.status}: ${detail || res.statusText}`);
  }
  return res.json() as Promise<T>;
}

export function fetchSHGs(): Promise<SHG[]> {
  return apiFetch<SHG[]>("/api/v1/shgs");
}

export function fetchProducts(): Promise<Product[]> {
  return apiFetch<Product[]>("/api/v1/products");
}

export function fetchLocationsMeta(): Promise<LocationsMeta> {
  return apiFetch<LocationsMeta>("/api/v1/meta/locations");
}

export function createPlan(
  payload: ProductionPlanCreate
): Promise<ProductionPlanCreateResponse> {
  return apiFetch<ProductionPlanCreateResponse>("/api/v1/plans", {
    method: "POST",
    body: JSON.stringify(payload),
  });
}

export function fetchPlans(params?: {
  shg_id?: string;
  target_week?: string;
}): Promise<ProductionPlanOut[]> {
  const qs = new URLSearchParams();
  if (params?.shg_id) qs.set("shg_id", params.shg_id);
  if (params?.target_week) qs.set("target_week", params.target_week);
  const query = qs.toString();
  return apiFetch<ProductionPlanOut[]>(`/api/v1/plans${query ? `?${query}` : ""}`);
}

export function checkMargin(payload: {
  product_id: string;
  target_qty_kg: number;
  use_wholesale_rate: boolean;
}): Promise<MarginCheckResponse> {
  return apiFetch<MarginCheckResponse>("/api/v1/margin-check", {
    method: "POST",
    body: JSON.stringify(payload),
  });
}

export function fetchPools(params?: {
  cluster_block?: string;
  target_week?: string;
}): Promise<BulkPool[]> {
  const qs = new URLSearchParams();
  if (params?.cluster_block && params.cluster_block !== "All") {
    qs.set("cluster_block", params.cluster_block);
  }
  if (params?.target_week) qs.set("target_week", params.target_week);
  const query = qs.toString();
  return apiFetch<BulkPool[]>(`/api/v1/pools${query ? `?${query}` : ""}`);
}

export function fetchPoolsSummary(params?: {
  cluster_block?: string;
  target_week?: string;
}): Promise<BulkPoolSummary> {
  const qs = new URLSearchParams();
  if (params?.cluster_block && params.cluster_block !== "All") {
    qs.set("cluster_block", params.cluster_block);
  }
  if (params?.target_week) qs.set("target_week", params.target_week);
  const query = qs.toString();
  return apiFetch<BulkPoolSummary>(
    `/api/v1/pools/summary${query ? `?${query}` : ""}`
  );
}

export function syncBatch(
  items: ProductionPlanCreate[]
): Promise<BatchSyncResponse> {
  return apiFetch<BatchSyncResponse>("/api/v1/sync/batch", {
    method: "POST",
    body: JSON.stringify({ items }),
  });
}

export function fetchForecast(params: {
  state: string;
  district: string;
  commodity: string;
}): Promise<ForecastResponse> {
  const qs = new URLSearchParams({
    state: params.state,
    district: params.district,
    commodity: params.commodity,
  });
  return apiFetch<ForecastResponse>(`/api/v1/forecasts?${qs.toString()}`);
}

export function fetchSourcingHubs(
  commodity: string
): Promise<SourcingHubsResponse> {
  return apiFetch<SourcingHubsResponse>(
    `/api/v1/sourcing-hubs/${encodeURIComponent(commodity)}`
  );
}
