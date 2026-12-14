"use client";

import { useEffect, useMemo, useState } from "react";
import { CheckCircle2, Clock, IndianRupee, PlusCircle, Users } from "lucide-react";
import { SpeakButton } from "@/components/SpeakButton";
import { fetchPools, fetchPoolsSummary } from "@/lib/api";
import {
  getCanonicalConsolidatedPools,
  getCanonicalMaterialArt,
  getLocalizedMaterialName,
} from "@/lib/catalog";
import {
  translateDistrict,
  translateUnit,
  UI_TEXT,
  type Lang,
} from "@/lib/i18n";
import type { BulkPool, BulkPoolSummary } from "@/lib/types";
import { publishLiveSystemSnapshot } from "@/lib/liveSystemContext";
import { publishVoiceContext } from "@/lib/voiceEngine";

interface BulkPoolViewProps {
  lang: Lang;
  effectiveOnline: boolean;
  refreshTrigger: number;
  highlightedMaterialNames?: string[];
  onPoolRequirement?: () => void;
}

const CLUSTERS = ["All", "Khordha", "Puri", "Pipili", "Cuttack"] as const;

function getMaterialArt(materialName: string): string {
  return getCanonicalMaterialArt(materialName);
}

export function BulkPoolView({
  lang,
  effectiveOnline,
  refreshTrigger,
  highlightedMaterialNames = [],
  onPoolRequirement,
}: BulkPoolViewProps) {
  const t = UI_TEXT[lang];
  const [cluster, setCluster] = useState<string>("All");
  const [targetWeek, setTargetWeek] = useState<string>("2026-11-30");
  const fallback = useMemo(
    () => getCanonicalConsolidatedPools(cluster, targetWeek),
    [cluster, targetWeek]
  );
  const [apiPools, setApiPools] = useState<BulkPool[] | null>(null);
  const [apiSummary, setApiSummary] = useState<BulkPoolSummary | null>(null);
  const [loadedKey, setLoadedKey] = useState<string>("");
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const queryKey = `${cluster}|${targetWeek}|${refreshTrigger}`;
  const loading = effectiveOnline && loadedKey !== queryKey && !errorMsg;

  // Deduplicate/consolidate into max 7 canonical raw-material cards
  const pools = useMemo(() => {
    if (!effectiveOnline || !apiPools || apiPools.length === 0) {
      return fallback.pools;
    }
    const byMaterial = new Map<string, BulkPool>();
    for (const p of apiPools) {
      const key = p.raw_material_name.toLowerCase();
      const existing = byMaterial.get(key);
      if (!existing) {
        byMaterial.set(key, { ...p });
      } else {
        existing.total_qty_kg += p.total_qty_kg;
        existing.contributing_shg_count += p.contributing_shg_count;
        existing.estimated_savings_inr += p.estimated_savings_inr;
        existing.moq_reached = existing.total_qty_kg >= existing.moq_kg;
        existing.moq_progress_pct = Math.min(
          100,
          Math.round((existing.total_qty_kg / Math.max(1, existing.moq_kg)) * 100)
        );
      }
    }
    // Keep only canonical 7 if backend has extras, or fall back to canonical 7
    const consolidated = Array.from(byMaterial.values()).slice(0, 7);
    const baseList = consolidated.length > 0 ? consolidated : fallback.pools;
    if (highlightedMaterialNames.length === 0) return baseList;
    const set = new Set(highlightedMaterialNames.map((n) => n.toLowerCase()));
    return [...baseList].sort((a, b) => {
      const aMatch = set.has(a.raw_material_name.toLowerCase()) ? 0 : 1;
      const bMatch = set.has(b.raw_material_name.toLowerCase()) ? 0 : 1;
      return aMatch - bMatch;
    });
  }, [effectiveOnline, apiPools, fallback.pools, highlightedMaterialNames]);

  const summary = effectiveOnline && apiSummary ? apiSummary : fallback.summary;

  useEffect(() => {
    if (pools.length === 0) return;
    publishVoiceContext({
      activePoolsSummary: pools.slice(0, 4).map((p) => {
        const nameOr = getLocalizedMaterialName(p.raw_material_name, "or");
        const unitSavings = Math.max(
          0,
          Math.round(p.retail_price_per_kg - p.wholesale_price_per_kg)
        );
        const statusOr = p.moq_reached
          ? "MOQ ପୂରଣ ହୋଇଛି"
          : `${p.moq_progress_pct.toFixed(0)} ପ୍ରତିଶତ ପୂରଣ`;
        return `${nameOr} (କିଲୋ ପିଛା ${unitSavings} ଟଙ୍କା ସଞ୍ଚୟ, ${statusOr})`;
      }),
      activePoolsSummaryHi: pools.slice(0, 4).map((p) => {
        const nameHi = getLocalizedMaterialName(p.raw_material_name, "hi");
        const unitSavings = Math.max(
          0,
          Math.round(p.retail_price_per_kg - p.wholesale_price_per_kg)
        );
        const statusHi = p.moq_reached
          ? "MOQ पूरा हो गया है"
          : `${p.moq_progress_pct.toFixed(0)} प्रतिशत पूरा`;
        return `${nameHi} (प्रति किलो ${unitSavings} रुपये बचत, ${statusHi})`;
      }),
    });
    publishLiveSystemSnapshot({
      bulkPools: pools.map((p) => ({
        rawMaterialName: p.raw_material_name,
        nameOr: getLocalizedMaterialName(p.raw_material_name, "or"),
        nameHi: getLocalizedMaterialName(p.raw_material_name, "hi"),
        unit: p.unit,
        clusterBlock: p.cluster_block,
        totalQtyKg: p.total_qty_kg,
        moqKg: p.moq_kg,
        moqProgressPct: p.moq_progress_pct,
        moqReached: p.moq_reached,
        contributingShgCount: p.contributing_shg_count,
        wholesalePrice: p.wholesale_price_per_kg,
        retailPrice: p.retail_price_per_kg,
        savingsPerKg: Math.max(
          0,
          Math.round(p.retail_price_per_kg - p.wholesale_price_per_kg)
        ),
        estimatedSavingsInr: p.estimated_savings_inr,
      })),
    });
  }, [pools]);

  useEffect(() => {
    if (!effectiveOnline) return;
    let cancelled = false;

    Promise.all([
      fetchPools({ cluster_block: cluster, target_week: targetWeek }),
      fetchPoolsSummary({ cluster_block: cluster, target_week: targetWeek }),
    ])
      .then(([poolsRes, summaryRes]) => {
        if (cancelled) return;
        setApiPools(poolsRes);
        setApiSummary(summaryRes);
        setErrorMsg(null);
        setLoadedKey(queryKey);
      })
      .catch(() => {
        if (cancelled) return;
        setApiPools(null);
        setApiSummary(null);
        setErrorMsg(null);
        setLoadedKey(queryKey);
      });

    return () => {
      cancelled = true;
    };
  }, [cluster, targetWeek, effectiveOnline, queryKey]);

  return (
    <div className="space-y-6">
      {/* Header & Cluster Filters */}
      <div className="rounded-[10px] border border-[#e7e2d0] bg-white p-5 shadow-sm sm:p-6">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <p className="text-[11px] font-bold uppercase tracking-[0.2em] text-[#993300]">
              CLF COOPERATIVE BULK POOLING
            </p>
            <h2 className="mt-1 font-serif text-2xl font-bold text-[#1c1d1f] sm:text-3xl">
              {t.poolsHeading}
            </h2>
            <p className="mt-1 text-sm text-[#444b4d]">{t.poolsSubheading}</p>
          </div>
          <div>
            <label
              htmlFor="pool-week"
              className="mb-1 block text-xs font-bold uppercase tracking-wider text-[#444b4d]"
            >
              {t.targetWeek}
            </label>
            <input
              id="pool-week"
              type="date"
              value={targetWeek}
              onChange={(e) => setTargetWeek(e.target.value)}
              className="min-h-[46px] rounded-[6px] border border-[#dcd5c0] bg-[#FFFDEE] px-3 text-sm font-semibold text-[#1c1d1f] focus:border-[#993300] focus:outline-none"
            />
          </div>
        </div>

        {/* Cluster Filter Pills */}
        <div className="mt-4 border-t border-[#f0ece0] pt-4">
          <div className="mb-2 text-[11px] font-bold uppercase tracking-wider text-[#444b4d]">
            {t.filterCluster}
          </div>
          <div className="flex flex-wrap gap-2">
            {CLUSTERS.map((c) => {
              const active = cluster === c;
              return (
                <button
                  key={c}
                  type="button"
                  onClick={() => setCluster(c)}
                  className={`min-h-[44px] rounded-[6px] px-4 text-xs font-bold transition active:scale-[0.98] ${
                    active
                      ? "bg-[#993300] text-white shadow-sm"
                      : "border border-[#e7e2d0] bg-[#FFFDEE] text-[#1c1d1f] hover:border-[#993300]"
                  }`}
                >
                  {c === "All" ? t.allClusters : translateDistrict(c, lang)}
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* Summary Cards */}
      {summary && (
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
          <div className="rounded-[10px] border border-emerald-200 bg-white p-4 shadow-sm">
            <div className="flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-[#059669]">
              <IndianRupee className="h-3.5 w-3.5" />
              <span>{t.totalSavings}</span>
            </div>
            <div className="mt-1 font-serif text-2xl font-bold text-[#059669]">
              ₹{summary.total_estimated_savings_inr.toLocaleString("en-IN")}
            </div>
          </div>

          <div className="rounded-[10px] border border-[#e7e2d0] bg-white p-4 shadow-sm">
            <div className="text-[11px] font-bold uppercase tracking-wider text-[#444b4d]">
              {t.retailVsPool}
            </div>
            <div className="mt-1 font-serif text-2xl font-bold text-[#1c1d1f]">
              ₹{Math.round(summary.total_pooled_cost_inr).toLocaleString("en-IN")}
            </div>
            <div className="font-mono text-xs text-[#444b4d] line-through">
              ₹{Math.round(summary.total_retail_cost_inr).toLocaleString("en-IN")}
            </div>
          </div>

          <div className="rounded-[10px] border border-[#e7e2d0] bg-white p-4 shadow-sm">
            <div className="flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-[#059669]">
              <CheckCircle2 className="h-3.5 w-3.5" />
              <span>{t.unlockedPools}</span>
            </div>
            <div className="mt-1 font-serif text-2xl font-bold text-[#1c1d1f]">
              {summary.moq_unlocked_count}
            </div>
          </div>

          <div className="rounded-[10px] border border-[#e7e2d0] bg-[#011039] p-4 text-white shadow-sm">
            <div className="flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-amber-200">
              <Clock className="h-3.5 w-3.5" />
              <span>{t.nearMoqPools}</span>
            </div>
            <div className="mt-1 font-serif text-2xl font-bold text-white">
              {summary.near_moq_count}
            </div>
          </div>
        </div>
      )}

      {errorMsg && (
        <div className="rounded-[10px] border border-[#993300]/30 bg-red-50 p-4 text-sm font-semibold text-[#993300]">
          {errorMsg}
        </div>
      )}

      {!effectiveOnline && (
        <div className="rounded-[10px] border border-amber-300 bg-amber-50 p-4 text-sm font-semibold text-[#993300]">
          {lang === "or"
            ? "ଆପଣ ଅଫଲାଇନ୍ ଅଛନ୍ତି। ସର୍ଭରରୁ ତାଜା ପୁଲ୍ ଦେଖିବାକୁ ଅନଲାଇନ୍ ହୁଅନ୍ତୁ।"
            : "You are offline. Reconnect to load live cluster bulk pools."}
        </div>
      )}

      {/* Editorial Pool Cards */}
      {loading ? (
        <div className="rounded-[10px] border border-[#e7e2d0] bg-white p-8 text-center text-sm font-semibold text-[#444b4d]">
          {lang === "or"
            ? "କ୍ଲଷ୍ଟର ବଲ୍କ ପୁଲ୍ ଲୋଡ୍ ହେଉଛି..."
            : "Loading cluster bulk pools..."}
        </div>
      ) : pools.length === 0 ? (
        <div className="rounded-[10px] border border-[#e7e2d0] bg-white p-8 text-center text-sm font-semibold text-[#444b4d]">
          {lang === "or"
            ? "ଏହି କ୍ଲଷ୍ଟର ଓ ସପ୍ତାହ ପାଇଁ କୌଣସି ବଲ୍କ ପୁଲ୍ ମିଳିଲା ନାହିଁ।"
            : "No bulk pools found for this cluster and week."}
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          {pools.map((pool) => {
            const isUnlocked = pool.moq_reached;
            const isNear = !isUnlocked && pool.moq_progress_pct >= 75;
            const isHighlighted = highlightedMaterialNames.some(
              (n) => n.toLowerCase() === pool.raw_material_name.toLowerCase()
            );
            const unitSavings = Math.max(
              0,
              Math.round(pool.retail_price_per_kg - pool.wholesale_price_per_kg)
            );
            const matOr = getLocalizedMaterialName(pool.raw_material_name, "or");
            const matHi = getLocalizedMaterialName(pool.raw_material_name, "hi");
            const moqStatusOr = isUnlocked
              ? `MOQ ପୂରଣ ହୋଇଛି ଏବଂ ହୋଲସେଲ୍ ଦର ଖୋଲିଯାଇଛି।`
              : isNear
                ? `MOQ ପୂରଣ ହେବାକୁ ପାଖାପାଖି ${pool.moq_progress_pct.toFixed(0)} ପ୍ରତିଶତ ହୋଇଛି।`
                : `ବର୍ତ୍ତମାନ ${pool.total_qty_kg} କିଲୋ ସଂଗ୍ରହ ହୋଇଛି, ଲକ୍ଷ୍ୟ ${pool.moq_kg} କିଲୋ।`;
            const moqStatusHi = isUnlocked
              ? `MOQ पूरा हो गया है और थोक भाव खुल गया है।`
              : isNear
                ? `MOQ पूरा होने के करीब ${pool.moq_progress_pct.toFixed(0)} प्रतिशत हो गया है।`
                : `अभी ${pool.total_qty_kg} किलो जमा हुआ है, लक्ष्य ${pool.moq_kg} किलो है।`;
            const poolOdiaSpeech = `${matOr} ବଲ୍କ ପୁଲ୍ ରେ କିଲୋ ପିଛା ${unitSavings} ଟଙ୍କା ସଞ୍ଚୟ ମିଳୁଛି। ଏଥିରେ ${pool.contributing_shg_count} ଟି SHG ଯୋଗ ଦେଇଛନ୍ତି। ${moqStatusOr}`;
            const poolHindiSpeech = `${matHi} बल्क पूल में प्रति किलो ${unitSavings} रुपये की बचत मिल रही है। इसमें ${pool.contributing_shg_count} SHG जुड़े हैं। ${moqStatusHi}`;
            const poolEnglishSpeech = `${pool.raw_material_name} bulk pool saves ₹${unitSavings} per kg with ${pool.contributing_shg_count} SHGs joined.`;
            return (
              <article
                key={pool.id}
                className={`flex flex-col justify-between rounded-[10px] border bg-white p-5 shadow-sm transition hover:border-[#d2ccb8] ${
                  isHighlighted
                    ? "border-[#993300]/60 ring-1 ring-[#993300]/25"
                    : "border-[#e7e2d0]"
                }`}
              >
                <div>
                  {isHighlighted && (
                    <div className="mb-2 inline-block rounded-full bg-[#FFFDEE] border border-[#993300]/30 px-2.5 py-0.5 text-[10px] font-bold text-[#993300]">
                      {lang === "or"
                        ? "ଚୟନିତ ଉତ୍ପାଦ ପାଇଁ ଆବଶ୍ୟକ"
                        : "Needed for selected product"}
                    </div>
                  )}
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex items-center gap-3">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        src={getMaterialArt(pool.raw_material_name)}
                        alt={pool.raw_material_name}
                        width={56}
                        height={56}
                        className="h-12 w-12 shrink-0 object-contain mix-blend-multiply"
                      />
                      <div>
                        <span className="text-[10px] font-bold uppercase tracking-[0.16em] text-[#993300]">
                          {translateDistrict(pool.cluster_block, lang)}
                        </span>
                        <h3 className="font-serif text-lg font-bold leading-relaxed text-[#1c1d1f]">
                          {getLocalizedMaterialName(pool.raw_material_name, lang)}
                        </h3>
                      </div>
                    </div>

                    <span
                      className={`shrink-0 rounded-full px-3 py-1 font-mono text-[10px] font-bold ${
                        isUnlocked
                          ? "bg-emerald-50 text-[#059669] border border-emerald-200"
                          : isNear
                            ? "bg-amber-50 text-[#993300] border border-amber-200"
                            : "bg-[#FFFDEE] text-[#444b4d] border border-[#e7e2d0]"
                      }`}
                    >
                      {isUnlocked
                        ? t.moqUnlockedBadge
                        : isNear
                          ? t.nearMoqBadge
                          : t.collectingBadge}
                    </span>
                  </div>

                  <div className="mt-3 flex flex-wrap items-center justify-between gap-2 text-xs text-[#444b4d]">
                    <span className="inline-flex items-center gap-1 font-semibold">
                      <Users className="h-3.5 w-3.5 text-[#993300]" />
                      {pool.contributing_shg_count} {t.shgsJoined}
                    </span>
                    <span className="rounded-md bg-emerald-50 px-2 py-0.5 font-mono font-bold text-[#059669]">
                      {lang === "or" ? "ସଞ୍ଚୟ" : "Save"} ₹{unitSavings}/{translateUnit(pool.unit, lang)}
                    </span>
                  </div>

                  {/* Emerald Progress Bar */}
                  <div className="mt-4">
                    <div className="mb-1.5 flex items-baseline justify-between">
                      <span className="font-mono text-xs font-bold text-[#1c1d1f]">
                        {pool.total_qty_kg} / {pool.moq_kg} {translateUnit(pool.unit, lang)}
                      </span>
                      <span className="font-mono text-xs font-bold text-[#059669]">
                        {pool.moq_progress_pct.toFixed(0)}%
                      </span>
                    </div>
                    <div className="h-2.5 w-full overflow-hidden rounded-full bg-[#f5f0dc]">
                      <div
                        className={`h-full rounded-full transition-all ${
                          isUnlocked ? "bg-[#059669]" : "bg-[#993300]"
                        }`}
                        style={{ width: `${Math.min(100, pool.moq_progress_pct)}%` }}
                      />
                    </div>
                  </div>
                </div>

                {/* Savings Footer + 1-Tap CTA */}
                <div className="mt-4 flex items-center justify-between gap-3 border-t border-[#f0ece0] pt-3.5">
                  <div>
                    <div className="text-[11px] font-semibold text-[#444b4d]">
                      {isUnlocked ? t.savingsLabel : t.potentialSavingsLabel}
                    </div>
                    <div
                      className={`font-serif text-xl font-bold ${
                        isUnlocked ? "text-[#059669]" : "text-[#993300]"
                      }`}
                    >
                      ₹
                      {(isUnlocked
                        ? pool.estimated_savings_inr
                        : pool.potential_savings_inr
                      ).toLocaleString("en-IN")}
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center gap-2">
                    <SpeakButton
                      textOr={poolOdiaSpeech}
                      textHi={poolHindiSpeech}
                      textEn={poolEnglishSpeech}
                      compact
                    />
                    {onPoolRequirement && (
                      <button
                        type="button"
                        onClick={onPoolRequirement}
                        className="inline-flex min-h-[44px] items-center gap-1.5 rounded-[6px] bg-[#059669] px-3.5 py-2 text-xs font-bold text-white transition hover:bg-emerald-700 active:scale-[0.98]"
                      >
                        <PlusCircle className="h-3.5 w-3.5" aria-hidden="true" />
                        <span>
                          {lang === "or" ? "ମୋ ଆବଶ୍ୟକତା ଯୋଡ଼ନ୍ତୁ" : "Pool My Requirement"}
                        </span>
                      </button>
                    )}
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
}
