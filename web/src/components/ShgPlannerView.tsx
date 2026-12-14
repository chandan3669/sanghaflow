"use client";

import { useEffect, useMemo, useState } from "react";
import {
  AlertTriangle,
  CheckCircle2,
  CloudOff,
  Minus,
  Package,
  Plus,
  Receipt,
  RefreshCw,
  ShieldAlert,
  ShieldCheck,
  Sparkles,
} from "lucide-react";
import { SpeakButton } from "@/components/SpeakButton";
import { checkMargin, createPlan } from "@/lib/api";
import {
  FALLBACK_SHGS,
  getCanonicalProductArt,
  getCanonicalProductsAsApiProducts,
  getLocalizedMaterialName,
  getLocalizedProductName,
} from "@/lib/catalog";
import { translateUnit, UI_TEXT, type Lang } from "@/lib/i18n";
import { publishLiveSystemSnapshot } from "@/lib/liveSystemContext";
import { publishVoiceContext } from "@/lib/voiceEngine";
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
  onSelectedMaterialsChange?: (materialNames: string[]) => void;
}

function getProductArt(name: string): string {
  return getCanonicalProductArt(name);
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
  effectiveOnline,
  pendingPlans,
  isSyncing,
  onEnqueueOffline,
  onSyncNow,
  onPlanSubmittedOnline,
  onSelectedMaterialsChange,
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

  const effectiveShgs = useMemo(
    () => (shgs.length > 0 ? shgs : FALLBACK_SHGS),
    [shgs]
  );
  const effectiveProducts = useMemo(
    () => getCanonicalProductsAsApiProducts(),
    []
  );

  const effectiveShgId = selectedShgId || effectiveShgs[0]?.id || "";
  const effectiveProductId = selectedProductId || effectiveProducts[0]?.id || "";

  const selectedShg = useMemo(
    () => effectiveShgs.find((s) => s.id === effectiveShgId) || null,
    [effectiveShgs, effectiveShgId]
  );
  const selectedProduct = useMemo(
    () => effectiveProducts.find((p) => p.id === effectiveProductId) || null,
    [effectiveProducts, effectiveProductId]
  );

  useEffect(() => {
    if (!onSelectedMaterialsChange || !selectedProduct) return;
    onSelectedMaterialsChange(
      selectedProduct.bom_items.map((b) => b.raw_material_name)
    );
  }, [selectedProduct, onSelectedMaterialsChange]);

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

  useEffect(() => {
    if (!selectedShg || !selectedProduct || !marginData) return;
    publishVoiceContext({
      shgName: selectedShg.name,
      district: selectedShg.district || "Khordha",
      selectedProductName: getLocalizedProductName(selectedProduct.name, "or"),
      selectedProductNameHi: getLocalizedProductName(selectedProduct.name, "hi"),
      targetQtyKg,
      marginStatus: marginData.margin_status,
      totalCostInr: marginData.total_cost_inr,
      revenueInr: marginData.revenue_inr,
      netProfitInr: marginData.net_profit_inr,
      netMarginPct: marginData.net_margin_pct,
      wholesaleUpliftInr: marginData.profit_uplift_inr,
    });
    publishLiveSystemSnapshot({
      selectedShgName: selectedShg.name,
      selectedProductNameEn: selectedProduct.name,
      selectedProductNameOr: getLocalizedProductName(selectedProduct.name, "or"),
      selectedProductNameHi: getLocalizedProductName(selectedProduct.name, "hi"),
      sellingPricePerKg: selectedProduct.selling_price_per_kg,
      targetQtyKg,
      targetWeek,
      useWholesaleRate,
      bomMaterials: bomPreview.map((item) => ({
        nameEn: item.raw_material_name,
        nameOr: getLocalizedMaterialName(item.raw_material_name, "or"),
        nameHi: getLocalizedMaterialName(item.raw_material_name, "hi"),
        unit: item.unit,
        grossQtyKg: item.grossQtyKg,
        retailPrice: item.retail_price_per_kg,
        wholesalePrice: item.wholesale_price_per_kg,
      })),
      rawMaterialCostInr: marginData.wastage_adjusted_raw_cost_inr,
      packagingCostInr: marginData.packaging_cost_inr,
      totalCostInr: marginData.total_cost_inr,
      revenueInr: marginData.revenue_inr,
      netProfitInr: marginData.net_profit_inr,
      netMarginPct: marginData.net_margin_pct,
      marginStatus: marginData.margin_status,
      wholesaleUpliftInr: marginData.profit_uplift_inr,
      wholesaleNetProfitInr: marginData.wholesale_net_profit_inr,
    });
  }, [
    selectedShg,
    selectedProduct,
    targetQtyKg,
    targetWeek,
    useWholesaleRate,
    bomPreview,
    marginData,
  ]);

  const marginOdiaSpeech = useMemo(() => {
    if (!marginData || !selectedProduct) return "";
    const prodOr = getLocalizedProductName(selectedProduct.name, "or");
    const statusOr =
      marginData.margin_status === "HEALTHY"
        ? "ଆପଣଙ୍କ ଲାଭ ବହୁତ ଭଲ ଅଛି"
        : marginData.margin_status === "TIGHT"
          ? "ମାର୍ଜିନ୍ ଟିକେ କମ୍ ଅଛି, ସତର୍କ ରୁହନ୍ତୁ"
          : "ସତର୍କତା! ଲାଭ ବହୁତ କମ୍ ଅଛି, ବଲ୍କ ପୁଲ୍ ବ୍ୟବହାର କରନ୍ତୁ";
    const upliftText =
      marginData.profit_uplift_inr > 0
        ? `ବଲ୍କ ପୁଲ୍ ରେ କିଣିଲେ ଅତିରିକ୍ତ ${Math.round(marginData.profit_uplift_inr)} ଟଙ୍କା ଅଧିକ ଲାଭ ମିଳିବ।`
        : "";
    return `${prodOr} ${targetQtyKg} କିଲୋ ପାଇଁ ମୋଟ ଖର୍ଚ୍ଚ ${Math.round(marginData.total_cost_inr)} ଟଙ୍କା, ଆନୁମାନିକ ଆୟ ${Math.round(marginData.revenue_inr)} ଟଙ୍କା ଏବଂ ଶୁଦ୍ଧ ଲାଭ ${Math.round(marginData.net_profit_inr)} ଟଙ୍କା। ${statusOr}। ${upliftText}`;
  }, [marginData, selectedProduct, targetQtyKg]);

  const marginHindiSpeech = useMemo(() => {
    if (!marginData || !selectedProduct) return "";
    const prodHi = getLocalizedProductName(selectedProduct.name, "hi");
    const statusHi =
      marginData.margin_status === "HEALTHY"
        ? "आपका मुनाफ़ा बहुत अच्छा है"
        : marginData.margin_status === "TIGHT"
          ? "मार्जिन थोड़ा कम है, सावधान रहें"
          : "चेतावनी! मुनाफ़ा बहुत कम है, बल्क पूल का उपयोग करें";
    const upliftText =
      marginData.profit_uplift_inr > 0
        ? `बल्क पूल से खरीदने पर ${Math.round(marginData.profit_uplift_inr)} रुपये अतिरिक्त मुनाफ़ा होगा।`
        : "";
    return `${prodHi} ${targetQtyKg} किलो के लिए कुल खर्च ${Math.round(marginData.total_cost_inr)} रुपये, अनुमानित आय ${Math.round(marginData.revenue_inr)} रुपये और शुद्ध लाभ ${Math.round(marginData.net_profit_inr)} रुपये है। ${statusHi}। ${upliftText}`;
  }, [marginData, selectedProduct, targetQtyKg]);

  const marginEnglishSpeech = useMemo(() => {
    if (!marginData || !selectedProduct) return "";
    return `${selectedProduct.name} for ${targetQtyKg} kg: total cost ₹${Math.round(marginData.total_cost_inr)}, expected revenue ₹${Math.round(marginData.revenue_inr)}, net profit ₹${Math.round(marginData.net_profit_inr)}.`;
  }, [marginData, selectedProduct, targetQtyKg]);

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
        border: "border-[#e7e2d0]",
        badge: "bg-stone-700 text-white",
        calloutBg: "bg-[#FFFDEE] border-[#e7e2d0] text-[#1c1d1f]",
        label: "...",
        Icon: ShieldCheck,
      };
    }
    if (marginData.margin_status === "HEALTHY") {
      return {
        border: "border-emerald-200",
        badge: "bg-[#059669] text-white",
        calloutBg: "bg-emerald-50/70 border-emerald-200 text-emerald-950",
        label: t.marginHealthy,
        Icon: ShieldCheck,
      };
    }
    if (marginData.margin_status === "TIGHT") {
      return {
        border: "border-amber-300",
        badge: "bg-[#993300] text-white",
        calloutBg: "bg-amber-50 border-amber-200 text-[#993300]",
        label: t.marginTight,
        Icon: AlertTriangle,
      };
    }
    return {
      border: "border-[#993300]/40",
      badge: "bg-[#993300] text-white",
      calloutBg: "bg-red-50 border-red-200 text-[#993300]",
      label: t.marginLow,
      Icon: ShieldAlert,
    };
  }, [marginData, t]);

  const MarginIcon = marginTheme.Icon;

  return (
    <div className="space-y-6">
      {/* Editorial Section Header */}
      <div className="rounded-[10px] border border-[#e7e2d0] bg-white p-5 shadow-sm sm:p-6">
        <p className="text-[11px] font-bold uppercase tracking-[0.2em] text-[#993300]">
          MAUSHI PLANNER &amp; AUTO-BOM
        </p>
        <h2 className="mt-1 font-serif text-2xl font-bold text-[#1c1d1f] sm:text-3xl">
          {t.planHeading}
        </h2>
        <p className="mt-1 text-sm text-[#444b4d]">{t.planSubheading}</p>
      </div>

      {/* 2-Column Desktop / Stacked Mobile Workspace */}
      <form onSubmit={handleSubmit} className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        {/* Left Column: Visual Enterprise Picker, Stepper & Auto-BOM Table */}
        <div className="space-y-6 lg:col-span-7">
          <div className="rounded-[10px] border border-[#e7e2d0] bg-white p-5 shadow-sm sm:p-6 space-y-5">
            {/* SHG Selector + Target Week */}
            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label
                  htmlFor="shg-select"
                  className="mb-1.5 block text-xs font-bold uppercase tracking-wider text-[#444b4d]"
                >
                  {t.selectShg}
                </label>
                <select
                  id="shg-select"
                  value={effectiveShgId}
                  onChange={(e) => setSelectedShgId(e.target.value)}
                  className="min-h-[48px] w-full rounded-[6px] border border-[#dcd5c0] bg-[#FFFDEE] px-3 text-sm font-semibold text-[#1c1d1f] focus:border-[#993300] focus:outline-none"
                >
                  {effectiveShgs.map((shg) => (
                    <option key={shg.id} value={shg.id}>
                      {shg.name} ({shg.cluster_block})
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label
                  htmlFor="week-input"
                  className="mb-1.5 block text-xs font-bold uppercase tracking-wider text-[#444b4d]"
                >
                  {t.targetWeek}
                </label>
                <input
                  id="week-input"
                  type="date"
                  value={targetWeek}
                  onChange={(e) => setTargetWeek(e.target.value)}
                  className="min-h-[48px] w-full rounded-[6px] border border-[#dcd5c0] bg-[#FFFDEE] px-3 text-sm font-semibold text-[#1c1d1f] focus:border-[#993300] focus:outline-none"
                />
              </div>
            </div>

            {/* Visual Enterprise / Product Cards with Watercolor Art */}
            <div>
              <label
                htmlFor="product-select"
                className="mb-2 block text-xs font-bold uppercase tracking-wider text-[#444b4d]"
              >
                {t.selectProduct}
              </label>

              {effectiveProducts.length > 0 ? (
                <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
                  {effectiveProducts.map((prod) => {
                    const selected = prod.id === effectiveProductId;
                    return (
                      <button
                        key={prod.id}
                        type="button"
                        onClick={() => setSelectedProductId(prod.id)}
                        className={`flex flex-col items-center rounded-[10px] border p-3 text-center transition ${
                          selected
                            ? "border-[#993300] bg-[#FFFDEE] ring-1 ring-[#993300]"
                            : "border-[#e7e2d0] bg-white hover:border-[#993300]/50"
                        }`}
                      >
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img
                          src={getProductArt(prod.name)}
                          alt={prod.name}
                          width={96}
                          height={96}
                          className="h-16 w-16 object-contain mix-blend-multiply"
                        />
                        <span className="mt-2 line-clamp-2 font-serif text-sm font-bold leading-relaxed text-[#1c1d1f]">
                          {getLocalizedProductName(prod.name, lang)}
                        </span>
                        <span className="mt-1 font-mono text-[11px] font-bold text-[#993300]">
                          ₹{prod.selling_price_per_kg}/{translateUnit(prod.unit, lang)}
                        </span>
                      </button>
                    );
                  })}
                </div>
              ) : (
                <select
                  id="product-select"
                  value={effectiveProductId}
                  onChange={(e) => setSelectedProductId(e.target.value)}
                  className="min-h-[48px] w-full rounded-[6px] border border-[#dcd5c0] bg-[#FFFDEE] px-3 text-sm font-semibold text-[#1c1d1f]"
                >
                  <option value="">Loading products...</option>
                </select>
              )}
            </div>

            {/* Quantity Stepper (48px+ Thumb Targets) */}
            <div>
              <label
                htmlFor="qty-input"
                className="mb-1.5 block text-xs font-bold uppercase tracking-wider text-[#444b4d]"
              >
                {t.targetQty}
              </label>
              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={() => adjustQty(-5)}
                  aria-label="Decrease 5 kg"
                  className="inline-flex min-h-[48px] min-w-[56px] items-center justify-center gap-1 rounded-[6px] border border-[#dcd5c0] bg-[#FFFDEE] px-3 text-sm font-bold text-[#1c1d1f] transition hover:border-[#993300] active:scale-[0.97]"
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
                  className="min-h-[48px] w-24 flex-1 rounded-[6px] border border-[#dcd5c0] bg-white px-3 text-center font-mono text-xl font-bold text-[#1c1d1f] focus:border-[#993300] focus:outline-none"
                />

                <button
                  type="button"
                  onClick={() => adjustQty(5)}
                  aria-label="Increase 5 kg"
                  className="inline-flex min-h-[48px] min-w-[56px] items-center justify-center gap-1 rounded-[6px] border border-[#059669]/40 bg-emerald-50 px-3 text-sm font-bold text-[#059669] transition hover:bg-emerald-100 active:scale-[0.97]"
                >
                  <Plus className="h-4 w-4" />5
                </button>

                <button
                  type="button"
                  onClick={() => adjustQty(10)}
                  aria-label="Increase 10 kg"
                  className="inline-flex min-h-[48px] min-w-[60px] items-center justify-center gap-1 rounded-[6px] border border-[#059669]/40 bg-emerald-50 px-3 text-sm font-bold text-[#059669] transition hover:bg-emerald-100 active:scale-[0.97]"
                >
                  <Plus className="h-4 w-4" />
                  10
                </button>
              </div>
            </div>
          </div>

          {/* Auto-BOM Raw Material Table */}
          {bomPreview.length > 0 && (
            <div className="rounded-[10px] border border-[#e7e2d0] bg-white p-5 shadow-sm sm:p-6">
              <div className="flex items-center gap-2.5">
                <Package className="h-5 w-5 text-[#993300]" aria-hidden="true" />
                <div>
                  <h3 className="font-serif text-lg font-bold text-[#1c1d1f]">
                    {t.bomTitle}
                  </h3>
                  <p className="text-xs text-[#444b4d]">{t.bomSubtitle}</p>
                </div>
              </div>

              <div className="mt-4 overflow-x-auto rounded-[8px] border border-[#e7e2d0]">
                <table className="w-full text-left text-xs">
                  <thead className="border-b border-[#e7e2d0] bg-[#FFFDEE] text-[11px] uppercase tracking-wider text-[#444b4d]">
                    <tr>
                      <th className="px-3.5 py-2.5">
                        {lang === "or" ? "କଞ୍ଚାମାଲ" : "Raw Material"}
                      </th>
                      <th className="px-3.5 py-2.5">
                        {lang === "or" ? "ଖୁଚୁରା → ପୁଲ୍" : "Retail → Pool"}
                      </th>
                      <th className="px-3.5 py-2.5 text-right">
                        {lang === "or" ? "ଆବଶ୍ୟକ ପରିମାଣ" : "Required Qty"}
                      </th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#f0ece0]">
                    {bomPreview.map((item) => (
                      <tr key={item.id}>
                        <td className="px-3.5 py-2.5 font-bold leading-relaxed text-[#1c1d1f]">
                          {getLocalizedMaterialName(item.raw_material_name, lang)}
                        </td>
                        <td className="px-3.5 py-2.5 font-mono text-[#444b4d]">
                          ₹{item.retail_price_per_kg} →{" "}
                          <span className="font-bold text-[#059669]">
                            ₹{item.wholesale_price_per_kg}/{translateUnit(item.unit, lang)}
                          </span>
                        </td>
                        <td className="px-3.5 py-2.5 text-right font-mono text-sm font-bold text-[#1c1d1f]">
                          {item.grossQtyKg} {translateUnit(item.unit, lang)}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}
        </div>

        {/* Right Column: Gaatha-Style Margin Guard Receipt Card */}
        <div className="space-y-4 lg:col-span-5">
          {marginData && (
            <div
              className={`rounded-[10px] border bg-white p-5 shadow-sm sm:p-6 ${marginTheme.border}`}
            >
              <div className="flex items-center justify-between gap-2 border-b border-dashed border-[#dcd5c0] pb-3.5">
                <div className="flex items-center gap-2">
                  <Receipt className="h-5 w-5 text-[#993300]" aria-hidden="true" />
                  <h3 className="font-serif text-lg font-bold text-[#1c1d1f]">
                    {t.marginGuardTitle}
                  </h3>
                </div>
                <div className="flex flex-wrap items-center gap-2">
                  <SpeakButton
                    textOr={marginOdiaSpeech}
                    textHi={marginHindiSpeech}
                    textEn={marginEnglishSpeech}
                    compact
                  />
                  <span
                    className={`inline-flex items-center gap-1 rounded-full px-3 py-1 text-[11px] font-bold tracking-wide ${marginTheme.badge}`}
                  >
                    <MarginIcon className="h-3.5 w-3.5" aria-hidden="true" />
                    {marginTheme.label}
                  </span>
                </div>
              </div>

              {/* Receipt Line Items */}
              <div className="mt-4 space-y-2.5 text-xs leading-relaxed">
                <div className="flex justify-between text-[#444b4d]">
                  <span>
                    {lang === "or"
                      ? "କଞ୍ଚାମାଲ ଖର୍ଚ୍ଚ (କ୍ଷତି ସହିତ)"
                      : "Raw Material Cost (Wastage Adj.)"}
                  </span>
                  <span className="font-mono font-semibold text-[#1c1d1f]">
                    ₹{marginData.wastage_adjusted_raw_cost_inr.toLocaleString("en-IN")}
                  </span>
                </div>
                <div className="flex justify-between text-[#444b4d]">
                  <span>{lang === "or" ? "ପ୍ୟାକେଜିଂ ଖର୍ଚ୍ଚ" : "Packaging Cost"}</span>
                  <span className="font-mono font-semibold text-[#1c1d1f]">
                    ₹{marginData.packaging_cost_inr.toLocaleString("en-IN")}
                  </span>
                </div>
                <div className="flex justify-between border-t border-[#f0ece0] pt-2 font-bold text-[#1c1d1f]">
                  <span>{lang === "or" ? "ମୋଟ ଖର୍ଚ୍ଚ" : "Total Input Cost"}</span>
                  <span className="font-mono">
                    ₹{marginData.total_cost_inr.toLocaleString("en-IN")}
                  </span>
                </div>
                <div className="flex justify-between font-bold text-[#1c1d1f]">
                  <span>{lang === "or" ? "ଆନୁମାନିକ ବିକ୍ରୟ ଆୟ" : "Expected Revenue"}</span>
                  <span className="font-mono">
                    ₹{marginData.revenue_inr.toLocaleString("en-IN")}
                  </span>
                </div>
              </div>

              {/* Highlighted Profit & Margin Block */}
              <div
                className={`mt-4 grid grid-cols-2 gap-3 rounded-[8px] border p-4 ${marginTheme.calloutBg}`}
              >
                <div>
                  <div className="text-[11px] font-bold uppercase tracking-wider opacity-80">
                    {t.estProfit}
                  </div>
                  <div className="mt-0.5 font-serif text-2xl font-bold">
                    ₹{marginData.net_profit_inr.toLocaleString("en-IN")}
                  </div>
                </div>
                <div className="text-right">
                  <div className="text-[11px] font-bold uppercase tracking-wider opacity-80">
                    {t.netMargin}
                  </div>
                  <div className="mt-0.5 font-serif text-2xl font-bold">
                    {marginData.net_margin_pct.toFixed(1)}%
                  </div>
                </div>
              </div>

              {/* Wholesale Pool Uplift Callout */}
              <div className="mt-3 rounded-[8px] bg-[#011039] px-4 py-3 text-white">
                <div className="flex items-center justify-between gap-2">
                  <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-amber-200">
                    <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
                    {t.wholesaleUplift}
                  </span>
                  <span className="font-mono text-base font-bold text-emerald-300">
                    {marginData.profit_uplift_inr > 0
                      ? `+₹${marginData.profit_uplift_inr.toLocaleString("en-IN")}`
                      : `₹${marginData.wholesale_net_profit_inr.toLocaleString("en-IN")}`}
                  </span>
                </div>
              </div>

              <label className="mt-3 flex min-h-[44px] cursor-pointer items-center gap-2.5 rounded-[6px] border border-[#e7e2d0] bg-[#FFFDEE] px-3 py-2 text-xs font-bold text-[#1c1d1f]">
                <input
                  type="checkbox"
                  checked={useWholesaleRate}
                  onChange={(e) => setUseWholesaleRate(e.target.checked)}
                  className="h-4 w-4 rounded border-[#dcd5c0] accent-[#059669]"
                />
                <span>{t.useWholesaleToggle}</span>
              </label>

              {/* Primary Emerald / Terracotta Submit CTA */}
              <button
                type="submit"
                disabled={isSubmitting || !selectedShg || !selectedProduct}
                className={`mt-4 flex min-h-[52px] w-full items-center justify-center gap-2 rounded-[6px] px-5 text-sm font-bold tracking-wide text-white shadow-sm transition active:scale-[0.99] disabled:opacity-60 ${
                  effectiveOnline
                    ? "bg-[#059669] hover:bg-emerald-700"
                    : "bg-[#993300] hover:bg-[#903000]"
                }`}
              >
                {effectiveOnline ? (
                  <CheckCircle2 className="h-5 w-5" />
                ) : (
                  <CloudOff className="h-5 w-5" />
                )}
                <span>
                  {isSubmitting
                    ? t.submitting
                    : effectiveOnline
                      ? t.submitPlan
                      : t.saveOffline}
                </span>
              </button>

              {feedbackMsg && (
                <div
                  role="status"
                  className={`mt-3 rounded-[8px] border p-3 text-xs font-semibold ${
                    feedbackMsg.type === "success"
                      ? "border-emerald-300 bg-emerald-50 text-emerald-950"
                      : feedbackMsg.type === "offline"
                        ? "border-amber-300 bg-amber-50 text-[#993300]"
                        : "border-red-300 bg-red-50 text-red-900"
                  }`}
                >
                  <p>{feedbackMsg.text}</p>
                  {feedbackMsg.bomLines && feedbackMsg.bomLines.length > 0 && (
                    <div className="mt-2 flex flex-wrap gap-1.5">
                      {feedbackMsg.bomLines.map((line) => (
                        <span
                          key={line.raw_material_id}
                          className={`rounded-md px-2 py-0.5 font-mono text-[11px] font-bold ${
                            line.moq_reached
                              ? "bg-[#059669] text-white"
                              : "bg-amber-200 text-[#1c1d1f]"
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
          )}

          {/* Offline Sync Queue Card */}
          <div className="rounded-[10px] border border-[#e7e2d0] bg-white p-5 shadow-sm">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-2.5">
                <div
                  className={`flex h-10 w-10 items-center justify-center rounded-lg ${
                    pendingPlans.length > 0
                      ? "bg-amber-50 text-[#993300]"
                      : "bg-emerald-50 text-[#059669]"
                  }`}
                >
                  <CloudOff className="h-5 w-5" />
                </div>
                <div>
                  <h3 className="font-serif text-base font-bold text-[#1c1d1f]">
                    {t.offlineQueueTitle}
                  </h3>
                  <p className="text-xs font-medium text-[#444b4d]">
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
                className="inline-flex min-h-[44px] items-center justify-center gap-1.5 rounded-[6px] bg-[#059669] px-4 text-xs font-bold text-white transition hover:bg-emerald-700 disabled:cursor-not-allowed disabled:bg-stone-200 disabled:text-stone-500"
              >
                <RefreshCw className={`h-4 w-4 ${isSyncing ? "animate-spin" : ""}`} />
                <span>{isSyncing ? t.syncing : t.syncNow}</span>
              </button>
            </div>

            {pendingPlans.length > 0 && (
              <div className="mt-3 space-y-2">
                {pendingPlans.map((item) => (
                  <div
                    key={item.client_sync_id}
                    className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-amber-200 bg-[#FFFDEE] px-3 py-2.5"
                  >
                    <div>
                      <div className="text-xs font-bold text-[#1c1d1f]">
                        {item.product_name} — {item.target_qty_kg} kg
                      </div>
                      <div className="text-[11px] text-[#444b4d]">
                        {item.shg_name} • {item.target_week}
                      </div>
                    </div>
                    <span className="rounded-full bg-[#993300] px-2.5 py-0.5 font-mono text-[10px] font-bold text-white">
                      PENDING_SYNC
                    </span>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </form>
    </div>
  );
}
