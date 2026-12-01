"use client";

import { useEffect, useMemo, useState } from "react";
import {
  AlertTriangle,
  CheckCircle2,
  CloudOff,
  Minus,
  Package,
  Plus,
  RefreshCw,
  ShieldAlert,
  ShieldCheck,
  Sparkles,
} from "lucide-react";
import { checkMargin, createPlan } from "@/lib/api";
import { UI_TEXT, type Lang } from "@/lib/i18n";
import type {
  BOMDecompositionLine,
  MarginCheckResponse,
  PendingOfflinePlan,
  Product,
  SHG,
} from "@/lib/types";

interface ShgPlannerViewProps {
  lang: Lang;
  shgs: SHG[];
  products: Product[];
  effectiveOnline: boolean;
  pendingPlans: PendingOfflinePlan[];
  isSyncing: boolean;
  onEnqueueOffline: (plan: PendingOfflinePlan) => Promise<void>;
  onSyncNow: () => Promise<void>;
  onPlanSubmittedOnline: () => Promise<void>;
}

function computeLocalMargin(
  product: Product,
  qtyKg: number,
  useWholesaleRate: boolean
): MarginCheckResponse {
  let retailNet = 0;
  let retailGross = 0;
  let wsNet = 0;
  let wsGross = 0;

  for (const item of product.bom_items) {
    const netQty = qtyKg * item.qty_per_kg_product;
    const grossQty = netQty * (1 + item.wastage_pct / 100);
    retailNet += netQty * item.retail_price_per_kg;
    retailGross += grossQty * item.retail_price_per_kg;
    wsNet += netQty * item.wholesale_price_per_kg;
    wsGross += grossQty * item.wholesale_price_per_kg;
  }

  const rawCost = useWholesaleRate ? wsNet : retailNet;
  const adjCost = useWholesaleRate ? wsGross : retailGross;
  const packCost = qtyKg * product.packaging_cost_per_kg;
  const totalCost = adjCost + packCost;
  const revenue = qtyKg * product.selling_price_per_kg;
  const netProfit = revenue - totalCost;
  const netMarginPct = revenue > 0 ? (netProfit / revenue) * 100 : 0;

  const wsTotalCost = wsGross + packCost;
  const wsProfit = revenue - wsTotalCost;
  const wsMarginPct = revenue > 0 ? (wsProfit / revenue) * 100 : 0;

  let marginStatus: "HEALTHY" | "TIGHT" | "LOW_MARGIN_WARNING" = "LOW_MARGIN_WARNING";
  if (netMarginPct >= 20) marginStatus = "HEALTHY";
  else if (netMarginPct >= 15) marginStatus = "TIGHT";

  return {
    product_id: product.id,
    product_name: product.name,
    target_qty_kg: qtyKg,
    use_wholesale_rate: useWholesaleRate,
    raw_material_cost_inr: Math.round(rawCost * 100) / 100,
    wastage_adjusted_raw_cost_inr: Math.round(adjCost * 100) / 100,
    packaging_cost_inr: Math.round(packCost * 100) / 100,
    total_cost_inr: Math.round(totalCost * 100) / 100,
    revenue_inr: Math.round(revenue * 100) / 100,
    net_profit_inr: Math.round(netProfit * 100) / 100,
    net_margin_pct: Math.round(netMarginPct * 100) / 100,
    margin_status: marginStatus,
    wholesale_net_margin_pct: Math.round(wsMarginPct * 100) / 100,
    wholesale_net_profit_inr: Math.round(wsProfit * 100) / 100,
    margin_uplift_pct: Math.round((wsMarginPct - netMarginPct) * 100) / 100,
    profit_uplift_inr: Math.round((wsProfit - netProfit) * 100) / 100,
  };
}

export function ShgPlannerView({
  lang,
  shgs,
  products,
  effectiveOnline,
  pendingPlans,
  isSyncing,
  onEnqueueOffline,
  onSyncNow,
  onPlanSubmittedOnline,
}: ShgPlannerViewProps) {
  const t = UI_TEXT[lang];

  const [selectedShgId, setSelectedShgId] = useState<string>("");
  const [selectedProductId, setSelectedProductId] = useState<string>("");
  const [targetQtyKg, setTargetQtyKg] = useState<number>(50);
  const [targetWeek, setTargetWeek] = useState<string>("2026-11-30");
  const [useWholesaleRate, setUseWholesaleRate] = useState<boolean>(false);

  const [apiMarginData, setApiMarginData] = useState<MarginCheckResponse | null>(null);
  const [isSubmitting, setIsSubmitting] = useState<boolean>(false);
  const [feedbackMsg, setFeedbackMsg] = useState<{
    type: "success" | "offline" | "error";
    text: string;
    bomLines?: BOMDecompositionLine[];
  } | null>(null);

  const effectiveShgId = selectedShgId || shgs[0]?.id || "";
  const effectiveProductId = selectedProductId || products[0]?.id || "";

  const selectedShg = useMemo(
    () => shgs.find((s) => s.id === effectiveShgId) || null,
    [shgs, effectiveShgId]
  );
  const selectedProduct = useMemo(
    () => products.find((p) => p.id === effectiveProductId) || null,
    [products, effectiveProductId]
  );

  const localMarginData = useMemo(() => {
    if (!selectedProduct || targetQtyKg <= 0) return null;
    return computeLocalMargin(selectedProduct, targetQtyKg, useWholesaleRate);
  }, [selectedProduct, targetQtyKg, useWholesaleRate]);

  // Live Margin Guard check when online (local BOM fallback when offline)
  useEffect(() => {
    if (!selectedProduct || targetQtyKg <= 0 || !effectiveOnline) return;

    let cancelled = false;
    checkMargin({
      product_id: selectedProduct.id,
      target_qty_kg: targetQtyKg,
      use_wholesale_rate: useWholesaleRate,
    })
      .then((res) => {
        if (!cancelled) setApiMarginData(res);
      })
      .catch(() => {
        if (!cancelled) setApiMarginData(null);
      });

    return () => {
      cancelled = true;
    };
  }, [selectedProduct, targetQtyKg, useWholesaleRate, effectiveOnline]);

  const marginData = effectiveOnline && apiMarginData ? apiMarginData : localMarginData;

  const bomPreview = useMemo(() => {
    if (!selectedProduct || targetQtyKg <= 0) return [];
    return selectedProduct.bom_items.map((item) => {
      const net = targetQtyKg * item.qty_per_kg_product;
      const gross = net * (1 + item.wastage_pct / 100);
      return {
        ...item,
        grossQtyKg: Math.round(gross * 100) / 100,
      };
    });
  }, [selectedProduct, targetQtyKg]);

  const adjustQty = (delta: number) => {
    setTargetQtyKg((prev) => Math.max(5, Math.round((prev + delta) * 10) / 10));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedShg || !selectedProduct || targetQtyKg <= 0) return;

    setIsSubmitting(true);
    setFeedbackMsg(null);
    const syncId =
      typeof crypto !== "undefined" && crypto.randomUUID
        ? `shg-${crypto.randomUUID()}`
        : `shg-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;

    const payload = {
      client_sync_id: syncId,
      shg_id: selectedShg.id,
      product_id: selectedProduct.id,
      target_qty_kg: targetQtyKg,
      target_week: targetWeek,
    };

    const queueLocally = async () => {
      await onEnqueueOffline({
        ...payload,
        shg_name: selectedShg.name,
        product_name: selectedProduct.name,
        status: "PENDING_SYNC",
        created_at: new Date().toISOString(),
      });
      setFeedbackMsg({
        type: "offline",
        text:
          lang === "or"
            ? `${selectedProduct.name} (${targetQtyKg} କିଲୋ) ଅଫଲାଇନ୍ ତାଲିକାରେ ସେଭ୍ ହୋଇଛି। ନେଟୱାର୍କ ଆସିଲେ ସିଙ୍କ୍ ହେବ।`
            : `Saved ${selectedProduct.name} (${targetQtyKg} kg) to your phone's offline queue. Tap "Sync Now" when online.`,
      });
    };

    if (!effectiveOnline) {
      await queueLocally();
      setIsSubmitting(false);
      return;
    }

    try {
      const res = await createPlan(payload);
      await onPlanSubmittedOnline();
      setFeedbackMsg({
        type: "success",
        text:
          lang === "or"
            ? `${selectedShg.name} ପାଇଁ ${selectedProduct.name} (${targetQtyKg} କିଲୋ) ଯୋଜନା ସେଭ୍ ହୋଇଛି ଓ ବଲ୍କ ପୁଲ୍ ରେ ଯୋଗ ହୋଇଛି!`
            : `Plan saved for ${selectedShg.name}! ${selectedProduct.name} (${targetQtyKg} kg) added to ${selectedShg.cluster_block} bulk pool.`,
        bomLines: res.bom_decomposition,
      });
    } catch {
      await queueLocally();
    } finally {
      setIsSubmitting(false);
    }
  };

  const marginTheme = useMemo(() => {
    if (!marginData) {
      return {
        bg: "bg-stone-100 border-stone-300 text-stone-900",
        badge: "bg-stone-700 text-white",
        label: "...",
        Icon: ShieldCheck,
      };
    }
    if (marginData.margin_status === "HEALTHY") {
      return {
        bg: "bg-emerald-50 border-emerald-400 text-emerald-950",
        badge: "bg-emerald-800 text-white",
        label: t.marginHealthy,
        Icon: ShieldCheck,
      };
    }
    if (marginData.margin_status === "TIGHT") {
      return {
        bg: "bg-amber-50 border-amber-400 text-amber-950",
        badge: "bg-amber-600 text-white",
        label: t.marginTight,
        Icon: AlertTriangle,
      };
    }
    return {
      bg: "bg-rose-50 border-rose-400 text-rose-950",
      badge: "bg-rose-700 text-white",
      label: t.marginLow,
      Icon: ShieldAlert,
    };
  }, [marginData, t]);

  const MarginIcon = marginTheme.Icon;

  return (
    <div className="space-y-5">
      {/* Section Header */}
      <div className="rounded-2xl border border-[#E5DFD3] bg-[#FFFDF8] p-4 shadow-sm sm:p-6">
        <h2 className="text-xl font-extrabold text-stone-900 sm:text-2xl">
          {t.planHeading}
        </h2>
        <p className="mt-1 text-sm font-medium text-stone-600">{t.planSubheading}</p>

        <form onSubmit={handleSubmit} className="mt-5 space-y-5">
          {/* SHG & Product Selectors */}
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label
                htmlFor="shg-select"
                className="mb-1.5 block text-sm font-bold text-stone-800"
              >
                {t.selectShg}
              </label>
              <select
                id="shg-select"
                value={effectiveShgId}
                onChange={(e) => setSelectedShgId(e.target.value)}
                className="min-h-[52px] w-full rounded-xl border-2 border-[#D6CFC2] bg-white px-3.5 text-base font-semibold text-stone-900 focus:border-emerald-700 focus:outline-none"
              >
                {shgs.map((shg) => (
                  <option key={shg.id} value={shg.id}>
                    {shg.name} ({shg.cluster_block})
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label
                htmlFor="product-select"
                className="mb-1.5 block text-sm font-bold text-stone-800"
              >
                {t.selectProduct}
              </label>
              <select
                id="product-select"
                value={effectiveProductId}
                onChange={(e) => setSelectedProductId(e.target.value)}
                className="min-h-[52px] w-full rounded-xl border-2 border-[#D6CFC2] bg-white px-3.5 text-base font-semibold text-stone-900 focus:border-emerald-700 focus:outline-none"
              >
                {products.map((prod) => (
                  <option key={prod.id} value={prod.id}>
                    {prod.name} — ₹{prod.selling_price_per_kg}/kg
                  </option>
                ))}
              </select>
            </div>
          </div>

          {/* Quantity Stepper + Week */}
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label
                htmlFor="qty-input"
                className="mb-1.5 block text-sm font-bold text-stone-800"
              >
                {t.targetQty}
              </label>
              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={() => adjustQty(-5)}
                  aria-label="Decrease 5 kg"
                  className="inline-flex min-h-[52px] min-w-[56px] items-center justify-center gap-1 rounded-xl border-2 border-[#D6CFC2] bg-stone-100 px-3 text-base font-extrabold text-stone-900 hover:bg-stone-200 active:scale-[0.97]"
                >
                  <Minus className="h-4 w-4" />5
                </button>

                <input
                  id="qty-input"
                  type="number"
                  min={1}
                  step={1}
                  value={targetQtyKg}
                  onChange={(e) =>
                    setTargetQtyKg(Math.max(1, Number(e.target.value) || 1))
                  }
                  className="min-h-[52px] w-24 flex-1 rounded-xl border-2 border-[#D6CFC2] bg-white px-3 text-center text-xl font-extrabold text-stone-900 focus:border-emerald-700 focus:outline-none"
                />

                <button
                  type="button"
                  onClick={() => adjustQty(5)}
                  aria-label="Increase 5 kg"
                  className="inline-flex min-h-[52px] min-w-[56px] items-center justify-center gap-1 rounded-xl border-2 border-emerald-700 bg-emerald-50 px-3 text-base font-extrabold text-emerald-900 hover:bg-emerald-100 active:scale-[0.97]"
                >
                  <Plus className="h-4 w-4" />5
                </button>

                <button
                  type="button"
                  onClick={() => adjustQty(10)}
                  aria-label="Increase 10 kg"
                  className="inline-flex min-h-[52px] min-w-[60px] items-center justify-center gap-1 rounded-xl border-2 border-emerald-700 bg-emerald-50 px-3 text-base font-extrabold text-emerald-900 hover:bg-emerald-100 active:scale-[0.97]"
                >
                  <Plus className="h-4 w-4" />
                  10
                </button>
              </div>
            </div>

            <div>
              <label
                htmlFor="week-input"
                className="mb-1.5 block text-sm font-bold text-stone-800"
              >
                {t.targetWeek}
              </label>
              <input
                id="week-input"
                type="date"
                value={targetWeek}
                onChange={(e) => setTargetWeek(e.target.value)}
                className="min-h-[52px] w-full rounded-xl border-2 border-[#D6CFC2] bg-white px-3.5 text-base font-semibold text-stone-900 focus:border-emerald-700 focus:outline-none"
              />
            </div>
          </div>

          {/* Margin Guard Banner */}
          {marginData && (
            <div className={`rounded-2xl border-2 p-4 ${marginTheme.bg}`}>
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <MarginIcon className="h-6 w-6 shrink-0" />
                  <span className="text-base font-extrabold">{t.marginGuardTitle}</span>
                </div>
                <span
                  className={`rounded-full px-3 py-1 text-xs font-extrabold tracking-wide ${marginTheme.badge}`}
                >
                  {marginTheme.label}
                </span>
              </div>

              <div className="mt-3 grid grid-cols-2 gap-3 sm:grid-cols-3">
                <div className="rounded-xl bg-white/80 p-3">
                  <div className="text-xs font-semibold text-stone-600">
                    {t.estProfit}
                  </div>
                  <div className="mt-0.5 text-2xl font-black text-stone-900">
                    ₹{marginData.net_profit_inr.toLocaleString("en-IN")}
                  </div>
                </div>

                <div className="rounded-xl bg-white/80 p-3">
                  <div className="text-xs font-semibold text-stone-600">
                    {t.netMargin}
                  </div>
                  <div className="mt-0.5 text-2xl font-black text-stone-900">
                    {marginData.net_margin_pct.toFixed(1)}%
                  </div>
                </div>

                <div className="col-span-2 rounded-xl bg-emerald-800 p-3 text-white sm:col-span-1">
                  <div className="flex items-center gap-1 text-xs font-semibold text-emerald-100">
                    <Sparkles className="h-3.5 w-3.5" />
                    <span>{t.wholesaleUplift}</span>
                  </div>
                  <div className="mt-0.5 text-xl font-black">
                    {marginData.profit_uplift_inr > 0
                      ? `+₹${marginData.profit_uplift_inr.toLocaleString("en-IN")}`
                      : `₹${marginData.wholesale_net_profit_inr.toLocaleString("en-IN")}`}
                  </div>
                </div>
              </div>

              <label className="mt-3 flex min-h-[48px] cursor-pointer items-center gap-3 rounded-xl bg-white/75 px-3.5 py-2 text-sm font-bold text-stone-900">
                <input
                  type="checkbox"
                  checked={useWholesaleRate}
                  onChange={(e) => setUseWholesaleRate(e.target.checked)}
                  className="h-5 w-5 rounded border-stone-400 accent-emerald-800"
                />
                <span>{t.useWholesaleToggle}</span>
              </label>
            </div>
          )}

          {/* Auto-BOM Preview */}
          {bomPreview.length > 0 && (
            <div className="rounded-2xl border border-[#E5DFD3] bg-[#F9F6EE] p-4">
              <div className="flex items-center gap-2">
                <Package className="h-5 w-5 text-emerald-800" />
                <div>
                  <h3 className="text-sm font-extrabold text-stone-900">{t.bomTitle}</h3>
                  <p className="text-xs text-stone-600">{t.bomSubtitle}</p>
                </div>
              </div>
              <div className="mt-3 grid gap-2 sm:grid-cols-2">
                {bomPreview.map((item) => (
                  <div
                    key={item.id}
                    className="flex items-center justify-between rounded-xl border border-[#E5DFD3] bg-white px-3.5 py-2.5"
                  >
                    <div>
                      <div className="text-sm font-bold text-stone-900">
                        {item.raw_material_name}
                      </div>
                      <div className="text-xs text-stone-500">
                        Retail ₹{item.retail_price_per_kg} → Pool ₹
                        {item.wholesale_price_per_kg}/{item.unit}
                      </div>
                    </div>
                    <div className="text-right">
                      <div className="text-lg font-black text-emerald-900">
                        {item.grossQtyKg} {item.unit}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Primary Submit Button */}
          <button
            type="submit"
            disabled={isSubmitting || !selectedShg || !selectedProduct}
            className={`flex min-h-[56px] w-full items-center justify-center gap-2 rounded-2xl px-6 text-lg font-extrabold text-white shadow-md transition active:scale-[0.99] disabled:opacity-60 ${
              effectiveOnline
                ? "bg-emerald-800 hover:bg-emerald-900"
                : "bg-amber-600 hover:bg-amber-700"
            }`}
          >
            {effectiveOnline ? (
              <CheckCircle2 className="h-6 w-6" />
            ) : (
              <CloudOff className="h-6 w-6" />
            )}
            <span>
              {isSubmitting
                ? t.submitting
                : effectiveOnline
                ? t.submitPlan
                : t.saveOffline}
            </span>
          </button>
        </form>

        {/* Feedback Banner */}
        {feedbackMsg && (
          <div
            role="status"
            className={`mt-4 rounded-2xl border-2 p-4 text-sm font-bold ${
              feedbackMsg.type === "success"
                ? "border-emerald-400 bg-emerald-50 text-emerald-950"
                : feedbackMsg.type === "offline"
                ? "border-amber-400 bg-amber-50 text-amber-950"
                : "border-rose-400 bg-rose-50 text-rose-950"
            }`}
          >
            <p>{feedbackMsg.text}</p>
            {feedbackMsg.bomLines && feedbackMsg.bomLines.length > 0 && (
              <div className="mt-2 flex flex-wrap gap-2">
                {feedbackMsg.bomLines.map((line) => (
                  <span
                    key={line.raw_material_id}
                    className={`rounded-lg px-2.5 py-1 text-xs font-extrabold ${
                      line.moq_reached
                        ? "bg-emerald-800 text-white"
                        : "bg-amber-200 text-amber-950"
                    }`}
                  >
                    {line.raw_material_name}: {line.moq_progress_pct}% MOQ
                  </span>
                ))}
              </div>
            )}
          </div>
        )}
      </div>

      {/* Offline Sync Queue Card */}
      <div className="rounded-2xl border border-[#E5DFD3] bg-[#FFFDF8] p-4 shadow-sm sm:p-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <div
              className={`flex h-11 w-11 items-center justify-center rounded-xl ${
                pendingPlans.length > 0
                  ? "bg-amber-100 text-amber-800"
                  : "bg-emerald-100 text-emerald-800"
              }`}
            >
              <CloudOff className="h-5 w-5" />
            </div>
            <div>
              <h3 className="text-base font-extrabold text-stone-900">
                {t.offlineQueueTitle}
              </h3>
              <p className="text-sm font-semibold text-stone-600">
                {pendingPlans.length > 0
                  ? `${pendingPlans.length} ${t.pendingSyncCount}`
                  : t.noPending}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onSyncNow}
            disabled={isSyncing || pendingPlans.length === 0 || !effectiveOnline}
            className="inline-flex min-h-[52px] items-center justify-center gap-2 rounded-xl bg-emerald-800 px-5 text-base font-extrabold text-white shadow-sm transition hover:bg-emerald-900 active:scale-[0.98] disabled:cursor-not-allowed disabled:bg-stone-300 disabled:text-stone-600"
          >
            <RefreshCw className={`h-5 w-5 ${isSyncing ? "animate-spin" : ""}`} />
            <span>{isSyncing ? t.syncing : t.syncNow}</span>
          </button>
        </div>

        {pendingPlans.length > 0 && (
          <div className="mt-4 space-y-2">
            {pendingPlans.map((item) => (
              <div
                key={item.client_sync_id}
                className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-amber-300 bg-amber-50 px-3.5 py-3"
              >
                <div>
                  <div className="text-sm font-extrabold text-stone-900">
                    {item.product_name} — {item.target_qty_kg} kg
                  </div>
                  <div className="text-xs font-medium text-stone-700">
                    {item.shg_name} • {item.target_week}
                  </div>
                </div>
                <span className="rounded-full bg-amber-600 px-3 py-1 text-xs font-extrabold text-white">
                  PENDING_SYNC
                </span>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
