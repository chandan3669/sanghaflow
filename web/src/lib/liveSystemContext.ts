"use client";

import { useSyncExternalStore } from "react";
import { CANONICAL_PRODUCTS, CANONICAL_RAW_MATERIALS } from "./catalog";

export interface LiveBomMaterial {
  nameEn: string;
  nameOr: string;
  nameHi: string;
  unit: string;
  grossQtyKg: number;
  retailPrice: number;
  wholesalePrice: number;
}

export interface LiveBulkPoolItem {
  rawMaterialName: string;
  nameOr: string;
  nameHi: string;
  unit: string;
  clusterBlock: string;
  totalQtyKg: number;
  moqKg: number;
  moqProgressPct: number;
  moqReached: boolean;
  contributingShgCount: number;
  wholesalePrice: number;
  retailPrice: number;
  savingsPerKg: number;
  estimatedSavingsInr: number;
}

export interface LiveMandiItem {
  commodity: string;
  nameOr: string;
  nameHi: string;
  currentPrice: number;
  predictedPrice: number;
  pctChange: number;
  actionSignal: string;
  adviceEn: string;
  adviceOr: string;
  hubs: string[];
}

export interface LiveSchemeItem {
  id: string;
  titleEn: string;
  titleOr: string;
  benefitEn: string;
  benefitOr: string;
  eligibilityEn: string;
  eligibilityOr: string;
  scorePct: number;
  isRecommended: boolean;
}

export interface LiveInventoryItem {
  shgName: string;
  productNameEn: string;
  productNameOr: string;
  availableQty: number;
  unit: string;
  pricePerUnit: number;
}

export interface LiveVendorOrderItem {
  id: string;
  vendorShop: string;
  productName: string;
  requestedQty: number;
  totalAmount: number;
  status: string;
  assignedShg?: string;
  assignedVehicleId?: string;
}

export interface LiveVehicleItem {
  id: string;
  vehicleType: string;
  vehicleNumber: string;
  baseDistrict: string;
  ratePerTrip: number;
  status: string;
  currentLocation: string;
  eta: string;
  routeProgress: number;
}

export interface LiveTransportRequestItem {
  id: string;
  requesterName: string;
  pickupLocation: string;
  dropLocation: string;
  cargoDetails: string;
  weightKg: number;
  status: string;
  assignedVehicleId?: string;
  checkpoints: { label: string; time: string; done: boolean }[];
}

export interface LiveMelaItem {
  id: string;
  titleEn: string;
  titleOr: string;
  location: string;
  dateRange: string;
  stallFee: number;
  registeredShgsCount: number;
  hasApplied: boolean;
}

export interface LivePendingPlanItem {
  shgName: string;
  productName: string;
  targetQtyKg: number;
  targetWeek: string;
}

export interface LiveSystemSnapshot {
  updatedAt: string;
  // 1. User & Network State
  userName: string;
  shgName: string;
  district: string;
  role: string;
  memberCount: number;
  enterpriseCategory: string;
  effectiveOnline: boolean;
  pendingOfflinePlansCount: number;
  pendingOfflinePlans: LivePendingPlanItem[];

  // 2. Live Planner & Margin Guard State
  selectedShgName: string;
  selectedProductNameEn: string;
  selectedProductNameOr: string;
  selectedProductNameHi: string;
  sellingPricePerKg: number;
  targetQtyKg: number;
  targetWeek: string;
  useWholesaleRate: boolean;
  bomMaterials: LiveBomMaterial[];
  rawMaterialCostInr: number;
  packagingCostInr: number;
  totalCostInr: number;
  revenueInr: number;
  netProfitInr: number;
  netMarginPct: number;
  marginStatus: string;
  wholesaleUpliftInr: number;
  wholesaleNetProfitInr: number;

  // 3. Live CLF Bulk Pools
  bulkPools: LiveBulkPoolItem[];

  // 4. Live Mandi AI Forecasts
  activeMandiCommodity: string;
  mandiForecasts: LiveMandiItem[];

  // 5. Live Government Schemes
  matchedSchemes: LiveSchemeItem[];

  // 6. Live Ecosystem Store
  shgInventory: LiveInventoryItem[];
  vendorOrders: LiveVendorOrderItem[];
  vehicles: LiveVehicleItem[];
  transportRequests: LiveTransportRequestItem[];
  melas: LiveMelaItem[];
}

const STORAGE_KEY = "sanghaflow_live_system_snapshot";

function createInitialSnapshot(): LiveSystemSnapshot {
  const defaultProd = CANONICAL_PRODUCTS[0];
  return {
    updatedAt: new Date().toISOString(),
    userName: "Maa Tarini SHG",
    shgName: "Maa Tarini SHG",
    district: "Khordha",
    role: "shg_leader",
    memberCount: 12,
    enterpriseCategory: "mango_pickle",
    effectiveOnline: true,
    pendingOfflinePlansCount: 0,
    pendingOfflinePlans: [],

    selectedShgName: "Maa Tarini SHG",
    selectedProductNameEn: defaultProd.name_en,
    selectedProductNameOr: defaultProd.name_or,
    selectedProductNameHi: defaultProd.name_hi,
    sellingPricePerKg: defaultProd.selling_price_per_kg,
    targetQtyKg: 50,
    targetWeek: "2026-11-30",
    useWholesaleRate: false,
    bomMaterials: [],
    rawMaterialCostInr: 0,
    packagingCostInr: 0,
    totalCostInr: 0,
    revenueInr: 0,
    netProfitInr: 0,
    netMarginPct: 0,
    marginStatus: "HEALTHY",
    wholesaleUpliftInr: 0,
    wholesaleNetProfitInr: 0,

    bulkPools: [],
    activeMandiCommodity: CANONICAL_RAW_MATERIALS[0].mandi_commodity,
    mandiForecasts: CANONICAL_RAW_MATERIALS.map((m) => ({
      commodity: m.mandi_commodity,
      nameOr: m.name_or,
      nameHi: m.name_hi,
      currentPrice: m.mandi_current_price,
      predictedPrice: m.mandi_predicted_price,
      pctChange: Number(
        (
          ((m.mandi_predicted_price - m.mandi_current_price) /
            Math.max(1, m.mandi_current_price)) *
          100
        ).toFixed(2)
      ),
      actionSignal:
        m.mandi_predicted_price > m.mandi_current_price
          ? "LOCK BULK POOL NOW"
          : "WAIT / BUY NORMAL",
      adviceEn: m.mandi_advice_en,
      adviceOr: m.mandi_advice_or,
      hubs: m.mandi_hubs,
    })),
    matchedSchemes: [],
    shgInventory: [],
    vendorOrders: [],
    vehicles: [],
    transportRequests: [],
    melas: [],
  };
}

let currentSnapshot: LiveSystemSnapshot = createInitialSnapshot();
const listeners = new Set<() => void>();

function notifyListeners() {
  for (const listener of listeners) {
    listener();
  }
}

export function publishLiveSystemSnapshot(
  partial: Partial<LiveSystemSnapshot>
): void {
  currentSnapshot = {
    ...currentSnapshot,
    ...partial,
    updatedAt: new Date().toISOString(),
  };
  if (typeof window !== "undefined") {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(currentSnapshot));
    } catch {
      // Ignore storage quota errors
    }
  }
  notifyListeners();
}

export function getLiveSystemSnapshot(): LiveSystemSnapshot {
  if (typeof window !== "undefined" && currentSnapshot.bulkPools.length === 0) {
    try {
      const raw = window.localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw) as Partial<LiveSystemSnapshot>;
        currentSnapshot = { ...currentSnapshot, ...parsed };
      }
    } catch {
      // Ignore parse errors
    }
  }
  return currentSnapshot;
}

export function subscribeLiveSystemSnapshot(listener: () => void): () => void {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

function getServerSnapshot(): LiveSystemSnapshot {
  return currentSnapshot;
}

export function useLiveSystemSnapshot(): LiveSystemSnapshot {
  return useSyncExternalStore(
    subscribeLiveSystemSnapshot,
    getLiveSystemSnapshot,
    getServerSnapshot
  );
}
