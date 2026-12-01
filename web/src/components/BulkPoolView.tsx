"use client";

import { useEffect, useState } from "react";
import { CheckCircle2, Clock, IndianRupee, Layers, Users } from "lucide-react";
import { fetchPools, fetchPoolsSummary } from "@/lib/api";
import { UI_TEXT, type Lang } from "@/lib/i18n";
import type { BulkPool, BulkPoolSummary } from "@/lib/types";

interface BulkPoolViewProps {
  lang: Lang;
  effectiveOnline: boolean;
  refreshTrigger: number;
}

const CLUSTERS = ["All", "Khordha", "Puri", "Pipili", "Cuttack"] as const;

export function BulkPoolView({
  lang,
  effectiveOnline,
  refreshTrigger,
}: BulkPoolViewProps) {
  const t = UI_TEXT[lang];
  const [cluster, setCluster] = useState<string>("All");
  const [targetWeek, setTargetWeek] = useState<string>("2026-11-30");
  const [pools, setPools] = useState<BulkPool[]>([]);
  const [summary, setSummary] = useState<BulkPoolSummary | null>(null);
  const [loadedKey, setLoadedKey] = useState<string>("");
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const queryKey = `${cluster}|${targetWeek}|${refreshTrigger}`;
  const loading = effectiveOnline && loadedKey !== queryKey && !errorMsg;

  useEffect(() => {
    if (!effectiveOnline) return;
    let cancelled = false;

    Promise.all([
      fetchPools({ cluster_block: cluster, target_week: targetWeek }),
      fetchPoolsSummary({ cluster_block: cluster, target_week: targetWeek }),
    ])
      .then(([poolsRes, summaryRes]) => {
        if (cancelled) return;
        setPools(poolsRes);
        setSummary(summaryRes);
        setErrorMsg(null);
        setLoadedKey(queryKey);
      })
      .catch((err) => {
        if (cancelled) return;
        setErrorMsg(err instanceof Error ? err.message : "Failed to load pools");
        setLoadedKey(queryKey);
      });

    return () => {
      cancelled = true;
    };
  }, [cluster, targetWeek, effectiveOnline, queryKey]);

  return (
    <div className="space-y-5">
      {/* Header & Filters */}
      <div className="rounded-2xl border border-[#E5DFD3] bg-[#FFFDF8] p-4 shadow-sm sm:p-6">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <h2 className="text-xl font-extrabold text-stone-900 sm:text-2xl">
              {t.poolsHeading}
            </h2>
            <p className="mt-1 text-sm font-medium text-stone-600">
              {t.poolsSubheading}
            </p>
          </div>
          <div>
            <label
              htmlFor="pool-week"
              className="mb-1 block text-xs font-bold text-stone-600"
            >
              {t.targetWeek}
            </label>
            <input
              id="pool-week"
              type="date"
              value={targetWeek}
              onChange={(e) => setTargetWeek(e.target.value)}
              className="min-h-[48px] rounded-xl border-2 border-[#D6CFC2] bg-white px-3 text-sm font-bold text-stone-900 focus:border-emerald-700 focus:outline-none"
            />
          </div>
        </div>

        {/* Cluster Filter Pills */}
        <div className="mt-4">
          <div className="mb-2 text-xs font-bold uppercase tracking-wider text-stone-500">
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
                  className={`min-h-[48px] rounded-xl px-4 text-sm font-extrabold transition active:scale-[0.98] ${
                    active
                      ? "bg-emerald-800 text-white shadow-sm"
                      : "border border-[#D6CFC2] bg-stone-100 text-stone-800 hover:bg-stone-200"
                  }`}
                >
                  {c === "All" ? t.allClusters : c}
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* Summary Cards */}
      {summary && (
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
          <div className="rounded-2xl border-2 border-emerald-400 bg-emerald-50 p-4 shadow-sm">
            <div className="flex items-center gap-1.5 text-xs font-bold text-emerald-900">
              <IndianRupee className="h-4 w-4" />
              <span>{t.totalSavings}</span>
            </div>
            <div className="mt-1 text-2xl font-black text-emerald-950">
              ₹{summary.total_estimated_savings_inr.toLocaleString("en-IN")}
            </div>
          </div>

          <div className="rounded-2xl border border-[#E5DFD3] bg-[#FFFDF8] p-4 shadow-sm">
            <div className="text-xs font-bold text-stone-600">{t.retailVsPool}</div>
            <div className="mt-1 text-lg font-black text-stone-900">
              ₹{Math.round(summary.total_pooled_cost_inr).toLocaleString("en-IN")}
            </div>
            <div className="text-xs font-semibold text-stone-500 line-through">
              ₹{Math.round(summary.total_retail_cost_inr).toLocaleString("en-IN")}
            </div>
          </div>

          <div className="rounded-2xl border border-emerald-300 bg-[#FFFDF8] p-4 shadow-sm">
            <div className="flex items-center gap-1.5 text-xs font-bold text-emerald-800">
              <CheckCircle2 className="h-4 w-4" />
              <span>{t.unlockedPools}</span>
            </div>
            <div className="mt-1 text-2xl font-black text-stone-900">
              {summary.moq_unlocked_count}
            </div>
          </div>

          <div className="rounded-2xl border border-amber-300 bg-amber-50 p-4 shadow-sm">
            <div className="flex items-center gap-1.5 text-xs font-bold text-amber-900">
              <Clock className="h-4 w-4" />
              <span>{t.nearMoqPools}</span>
            </div>
            <div className="mt-1 text-2xl font-black text-amber-950">
              {summary.near_moq_count}
            </div>
          </div>
        </div>
      )}

      {errorMsg && (
        <div className="rounded-2xl border-2 border-rose-300 bg-rose-50 p-4 text-sm font-bold text-rose-900">
          {errorMsg}
        </div>
      )}

      {!effectiveOnline && (
        <div className="rounded-2xl border-2 border-amber-300 bg-amber-50 p-4 text-sm font-bold text-amber-950">
          {lang === "or"
            ? "ଆପଣ ଅଫଲାଇନ୍ ଅଛନ୍ତି। ସର୍ଭରରୁ ତାଜା ପୁଲ୍ ଦେଖିବାକୁ ଅନଲାଇନ୍ ହୁଅନ୍ତୁ।"
            : "You are offline. Reconnect to load live cluster bulk pools."}
        </div>
      )}

      {/* Pool List */}
      {loading ? (
        <div className="rounded-2xl border border-[#E5DFD3] bg-[#FFFDF8] p-8 text-center text-base font-bold text-stone-600">
          Loading cluster bulk pools...
        </div>
      ) : pools.length === 0 ? (
        <div className="rounded-2xl border border-[#E5DFD3] bg-[#FFFDF8] p-8 text-center text-base font-bold text-stone-600">
          No bulk pools found for this cluster and week.
        </div>
      ) : (
        <div className="space-y-3">
          {pools.map((pool) => {
            const isUnlocked = pool.moq_reached;
            const isNear = !isUnlocked && pool.moq_progress_pct >= 75;
            return (
              <div
                key={pool.id}
                className={`rounded-2xl border-2 bg-[#FFFDF8] p-4 shadow-sm sm:p-5 ${
                  isUnlocked
                    ? "border-emerald-400"
                    : isNear
                    ? "border-amber-400"
                    : "border-[#E5DFD3]"
                }`}
              >
                <div className="flex flex-wrap items-start justify-between gap-2">
                  <div>
                    <div className="flex items-center gap-2">
                      <Layers className="h-5 w-5 text-emerald-800" />
                      <h3 className="text-lg font-extrabold text-stone-900">
                        {pool.raw_material_name}
                      </h3>
                    </div>
                    <div className="mt-1 flex flex-wrap items-center gap-3 text-xs font-bold text-stone-600">
                      <span className="rounded-md bg-stone-200 px-2 py-0.5 text-stone-900">
                        {pool.cluster_block}
                      </span>
                      <span className="inline-flex items-center gap-1">
                        <Users className="h-3.5 w-3.5" />
                        {pool.contributing_shg_count} {t.shgsJoined}
                      </span>
                      <span>
                        ₹{pool.retail_price_per_kg} → ₹{pool.wholesale_price_per_kg}/
                        {pool.unit}
                      </span>
                    </div>
                  </div>

                  <span
                    className={`rounded-full px-3.5 py-1.5 text-xs font-extrabold ${
                      isUnlocked
                        ? "bg-emerald-800 text-white"
                        : isNear
                        ? "bg-amber-500 text-stone-950"
                        : "bg-stone-200 text-stone-800"
                    }`}
                  >
                    {isUnlocked
                      ? t.moqUnlockedBadge
                      : isNear
                      ? t.nearMoqBadge
                      : t.collectingBadge}
                  </span>
                </div>

                {/* Progress Bar */}
                <div className="mt-4">
                  <div className="mb-1.5 flex items-baseline justify-between">
                    <span className="text-base font-black text-stone-900">
                      {pool.total_qty_kg} / {pool.moq_kg} {pool.unit}
                    </span>
                    <span className="text-base font-black text-emerald-900">
                      {pool.moq_progress_pct.toFixed(0)}%
                    </span>
                  </div>
                  <div className="h-4 w-full overflow-hidden rounded-full bg-stone-200">
                    <div
                      className={`h-full rounded-full transition-all ${
                        isUnlocked
                          ? "bg-emerald-700"
                          : isNear
                          ? "bg-amber-500"
                          : "bg-stone-500"
                      }`}
                      style={{ width: `${Math.min(100, pool.moq_progress_pct)}%` }}
                    />
                  </div>
                </div>

                {/* Savings Footer */}
                <div className="mt-3 flex flex-wrap items-center justify-between gap-2 border-t border-[#EAE4D7] pt-3 text-sm font-bold">
                  <span className="text-stone-600">
                    {isUnlocked ? t.savingsLabel : t.potentialSavingsLabel}
                  </span>
                  <span
                    className={`text-lg font-black ${
                      isUnlocked ? "text-emerald-800" : "text-amber-800"
                    }`}
                  >
                    ₹
                    {(isUnlocked
                      ? pool.estimated_savings_inr
                      : pool.potential_savings_inr
                    ).toLocaleString("en-IN")}
                  </span>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
