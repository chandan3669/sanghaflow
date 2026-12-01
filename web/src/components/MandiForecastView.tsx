"use client";

import { useEffect, useMemo, useState } from "react";
import {
  ArrowDownRight,
  ArrowUpRight,
  Brain,
  MapPin,
  ShieldAlert,
  TrendingDown,
  TrendingUp,
} from "lucide-react";
import { fetchForecast } from "@/lib/api";
import { UI_TEXT, type Lang } from "@/lib/i18n";
import type { ForecastResponse, LocationsMeta } from "@/lib/types";

interface MandiForecastViewProps {
  lang: Lang;
  locations: LocationsMeta | null;
  effectiveOnline: boolean;
}

export function MandiForecastView({
  lang,
  locations,
  effectiveOnline,
}: MandiForecastViewProps) {
  const t = UI_TEXT[lang];

  const [stateName, setStateName] = useState<string>("Odisha");
  const [districtName, setDistrictName] = useState<string>("Khordha");
  const [commodity, setCommodity] = useState<string>("Onion");

  const [forecast, setForecast] = useState<ForecastResponse | null>(null);
  const [loadedKey, setLoadedKey] = useState<string>("");
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const queryKey = `${stateName}|${districtName}|${commodity}`;
  const loading = effectiveOnline && loadedKey !== queryKey && !errorMsg;

  const availableStates = useMemo(
    () => locations?.states ?? ["Odisha"],
    [locations]
  );

  const availableDistricts = useMemo(() => {
    const list = locations?.districts_by_state?.[stateName] ?? [];
    if (stateName === "Odisha" && !list.includes("Khordha")) {
      return ["Khordha", ...list];
    }
    return list.length > 0 ? list : ["Khordha"];
  }, [locations, stateName]);

  const availableCommodities = useMemo(
    () => locations?.commodities ?? ["Onion", "Potato", "Rice", "Tomato", "Wheat"],
    [locations]
  );

  useEffect(() => {
    if (!effectiveOnline) return;
    let cancelled = false;

    fetchForecast({
      state: stateName,
      district: districtName,
      commodity,
    })
      .then((res) => {
        if (!cancelled) {
          setForecast(res);
          setErrorMsg(null);
          setLoadedKey(queryKey);
        }
      })
      .catch((err) => {
        if (!cancelled) {
          setErrorMsg(
            err instanceof Error ? err.message : "Failed to load forecast"
          );
          setLoadedKey(queryKey);
        }
      });

    return () => {
      cancelled = true;
    };
  }, [stateName, districtName, commodity, effectiveOnline, queryKey]);

  const signalBadge = useMemo(() => {
    if (!forecast) return null;
    if (forecast.action_signal === "LOCK BULK POOL NOW") {
      return {
        cls: "bg-rose-700 text-white border-rose-800",
        Icon: TrendingUp,
      };
    }
    if (forecast.action_signal === "WAIT / BUY NORMAL") {
      return {
        cls: "bg-emerald-800 text-white border-emerald-900",
        Icon: TrendingDown,
      };
    }
    return {
      cls: "bg-amber-500 text-stone-950 border-amber-600",
      Icon: ShieldAlert,
    };
  }, [forecast]);

  return (
    <div className="space-y-5">
      {/* Location & Commodity Selectors */}
      <div className="rounded-2xl border border-[#E5DFD3] bg-[#FFFDF8] p-4 shadow-sm sm:p-6">
        <h2 className="text-xl font-extrabold text-stone-900 sm:text-2xl">
          {t.mandiHeading}
        </h2>
        <p className="mt-1 text-sm font-medium text-stone-600">
          {t.mandiSubheading}
        </p>

        <div className="mt-4 grid gap-3 sm:grid-cols-3">
          <div>
            <label
              htmlFor="fc-state"
              className="mb-1 block text-xs font-bold text-stone-700"
            >
              {t.stateLabel}
            </label>
            <select
              id="fc-state"
              value={stateName}
              onChange={(e) => {
                const nextState = e.target.value;
                setStateName(nextState);
                const nextDists = locations?.districts_by_state?.[nextState];
                if (nextDists && nextDists.length > 0) {
                  setDistrictName(nextDists[0]);
                }
              }}
              className="min-h-[52px] w-full rounded-xl border-2 border-[#D6CFC2] bg-white px-3 text-base font-bold text-stone-900 focus:border-emerald-700 focus:outline-none"
            >
              {availableStates.map((st) => (
                <option key={st} value={st}>
                  {st}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label
              htmlFor="fc-district"
              className="mb-1 block text-xs font-bold text-stone-700"
            >
              {t.districtLabel}
            </label>
            <select
              id="fc-district"
              value={districtName}
              onChange={(e) => setDistrictName(e.target.value)}
              className="min-h-[52px] w-full rounded-xl border-2 border-[#D6CFC2] bg-white px-3 text-base font-bold text-stone-900 focus:border-emerald-700 focus:outline-none"
            >
              {availableDistricts.map((dist) => (
                <option key={dist} value={dist}>
                  {dist}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label
              htmlFor="fc-commodity"
              className="mb-1 block text-xs font-bold text-stone-700"
            >
              {t.commodityLabel}
            </label>
            <select
              id="fc-commodity"
              value={commodity}
              onChange={(e) => setCommodity(e.target.value)}
              className="min-h-[52px] w-full rounded-xl border-2 border-[#D6CFC2] bg-white px-3 text-base font-bold text-stone-900 focus:border-emerald-700 focus:outline-none"
            >
              {availableCommodities.map((c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
            </select>
          </div>
        </div>
      </div>

      {!effectiveOnline && (
        <div className="rounded-2xl border-2 border-amber-300 bg-amber-50 p-4 text-sm font-bold text-amber-950">
          {lang === "or"
            ? "ଅଫଲାଇନ୍ ମୋଡ୍ ଚାଲୁ ଅଛି। AI ମଣ୍ଡି ଦର ଦେଖିବା ପାଇଁ ଅନଲାଇନ୍ ହୁଅନ୍ତୁ।"
            : "Offline mode active. Reconnect to run live LightGBM + SHAP price forecasts."}
        </div>
      )}

      {errorMsg && (
        <div className="rounded-2xl border-2 border-rose-300 bg-rose-50 p-4 text-sm font-bold text-rose-900">
          {errorMsg}
        </div>
      )}

      {loading && (
        <div className="rounded-2xl border border-[#E5DFD3] bg-[#FFFDF8] p-8 text-center text-base font-bold text-stone-600">
          {t.loadingForecast}
        </div>
      )}

      {forecast && !loading && (
        <>
          {/* Price & Action Signal Card */}
          <div className="rounded-2xl border border-[#E5DFD3] bg-[#FFFDF8] p-4 shadow-sm sm:p-6">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <div className="text-xs font-bold uppercase tracking-wider text-stone-500">
                  {forecast.commodity} • {forecast.district}, {forecast.state}
                </div>
                {forecast.district_fallback_used && (
                  <div className="mt-0.5 text-xs font-semibold text-amber-800">
                    Nearest active mandi: {forecast.district} (for {forecast.requested_district})
                  </div>
                )}
              </div>

              {signalBadge && (
                <div
                  className={`inline-flex min-h-[44px] items-center gap-2 rounded-xl border px-4 py-2 text-sm font-black shadow-sm ${signalBadge.cls}`}
                >
                  <signalBadge.Icon className="h-5 w-5" />
                  <span>{forecast.action_signal}</span>
                </div>
              )}
            </div>

            <div className="mt-4 grid grid-cols-3 gap-3">
              <div className="rounded-xl bg-[#F5F2EB] p-3.5">
                <div className="text-xs font-bold text-stone-600">
                  {t.currentPrice}
                </div>
                <div className="mt-1 text-2xl font-black text-stone-900">
                  ₹{forecast.current_price_per_kg.toFixed(2)}
                </div>
                <div className="text-xs font-semibold text-stone-500">/ kg</div>
              </div>

              <div className="rounded-xl bg-[#F5F2EB] p-3.5">
                <div className="text-xs font-bold text-stone-600">
                  {t.predictedPrice}
                </div>
                <div className="mt-1 text-2xl font-black text-emerald-900">
                  ₹{forecast.predicted_price_per_kg.toFixed(2)}
                </div>
                <div className="text-xs font-semibold text-stone-500">/ kg</div>
              </div>

              <div className="rounded-xl bg-[#F5F2EB] p-3.5">
                <div className="text-xs font-bold text-stone-600">Change</div>
                <div
                  className={`mt-1 text-2xl font-black ${
                    forecast.pct_change >= 0 ? "text-rose-700" : "text-emerald-800"
                  }`}
                >
                  {forecast.pct_change >= 0 ? "+" : ""}
                  {forecast.pct_change.toFixed(2)}%
                </div>
                <div className="text-xs font-semibold text-stone-500">
                  Latest mandi trend
                </div>
              </div>
            </div>

            {/* Top 2 SHAP Drivers */}
            <div className="mt-5">
              <div className="mb-2.5 flex items-center gap-2 text-sm font-extrabold text-stone-900">
                <Brain className="h-5 w-5 text-emerald-800" />
                <span>{t.whyTitle}</span>
              </div>
              <div className="grid gap-2.5 sm:grid-cols-2">
                {forecast.top_drivers.map((drv) => (
                  <div
                    key={drv.feature}
                    className="flex items-center justify-between rounded-xl border border-[#E5DFD3] bg-[#F9F6EE] px-4 py-3"
                  >
                    <div className="flex items-center gap-2.5">
                      {drv.direction === "upward" ? (
                        <ArrowUpRight className="h-5 w-5 shrink-0 text-rose-700" />
                      ) : (
                        <ArrowDownRight className="h-5 w-5 shrink-0 text-emerald-800" />
                      )}
                      <div>
                        <div className="text-sm font-extrabold text-stone-900">
                          {drv.label}
                        </div>
                        <div className="text-xs font-semibold text-stone-600">
                          {drv.direction === "upward"
                            ? "Pushing price up"
                            : "Pushing price down"}
                        </div>
                      </div>
                    </div>
                    <span className="font-mono text-xs font-bold text-stone-700">
                      {drv.shap_value >= 0 ? "+" : ""}
                      {drv.shap_value.toFixed(2)}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Bilingual Plain-Language Explanation Cards */}
          <div className="grid gap-4 sm:grid-cols-2">
            <div className="rounded-2xl border-2 border-emerald-300 bg-emerald-50 p-4 shadow-sm sm:p-5">
              <div className="text-xs font-extrabold uppercase tracking-wider text-emerald-900">
                {t.odiaCardTitle}
              </div>
              <p className="mt-2 text-base font-bold leading-relaxed text-stone-900">
                {forecast.explanation_or}
              </p>
            </div>

            <div className="rounded-2xl border border-[#E5DFD3] bg-[#FFFDF8] p-4 shadow-sm sm:p-5">
              <div className="text-xs font-extrabold uppercase tracking-wider text-stone-600">
                {t.englishCardTitle}
              </div>
              <p className="mt-2 text-base font-semibold leading-relaxed text-stone-800">
                {forecast.explanation_en}
              </p>
            </div>
          </div>

          {/* Top Odisha Sourcing Hubs */}
          {forecast.sourcing_hubs.length > 0 && (
            <div className="rounded-2xl border border-[#E5DFD3] bg-[#FFFDF8] p-4 shadow-sm sm:p-6">
              <div className="flex items-center gap-2">
                <MapPin className="h-5 w-5 text-emerald-800" />
                <h3 className="text-base font-extrabold text-stone-900">
                  {t.hubsTitle} ({forecast.commodity})
                </h3>
              </div>
              <div className="mt-3 grid gap-2.5 sm:grid-cols-2">
                {forecast.sourcing_hubs.map((hub) => (
                  <div
                    key={`${hub.rank}-${hub.district}`}
                    className="flex items-center justify-between rounded-xl border border-[#E5DFD3] bg-[#F9F6EE] px-4 py-3"
                  >
                    <div className="flex items-center gap-3">
                      <span className="flex h-8 w-8 items-center justify-center rounded-full bg-emerald-800 text-sm font-black text-white">
                        {hub.rank}
                      </span>
                      <div>
                        <div className="text-base font-extrabold text-stone-900">
                          {hub.district}
                        </div>
                        <div className="text-xs font-medium text-stone-600">
                          {hub.basis}
                        </div>
                      </div>
                    </div>
                    {hub.avg_production_1000_tons !== null && (
                      <div className="text-right text-xs font-bold text-emerald-900">
                        {hub.avg_production_1000_tons.toFixed(1)}k tons
                      </div>
                    )}
                  </div>
                ))}
              </div>
            </div>
          )}
        </>
      )}
    </div>
  );
}
