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
import { SpeakButton } from "@/components/SpeakButton";
import { fetchForecast } from "@/lib/api";
import {
  CANONICAL_RAW_MATERIALS,
  getCanonicalMandiForecast,
  getCanonicalMaterialArt,
  getLocalizedMaterialName,
} from "@/lib/catalog";
import { translateDistrict, UI_TEXT, type Lang } from "@/lib/i18n";
import type { ForecastResponse, LocationsMeta } from "@/lib/types";
import { publishLiveSystemSnapshot } from "@/lib/liveSystemContext";
import { publishVoiceContext } from "@/lib/voiceEngine";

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
  const [commodity, setCommodity] = useState<string>(
    CANONICAL_RAW_MATERIALS[0].mandi_commodity
  );

  const fallbackForecast = useMemo(
    () => getCanonicalMandiForecast(stateName, districtName, commodity),
    [stateName, districtName, commodity]
  );

  const [apiForecast, setApiForecast] = useState<ForecastResponse | null>(null);
  const [loadedKey, setLoadedKey] = useState<string>("");
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const forecast = effectiveOnline && apiForecast ? apiForecast : fallbackForecast;

  const mandiOdiaSpeech = useMemo(() => {
    if (!forecast) return "";
    const matOr = getLocalizedMaterialName(forecast.commodity, "or");
    const actionOr =
      forecast.action_signal === "LOCK BULK POOL NOW"
        ? "ଆପଣ ଏବେ ବଲ୍କ ପୁଲ୍ ଲକ୍ କରିବା ଉଚିତ୍"
        : forecast.action_signal === "WAIT / BUY NORMAL"
          ? "ଏବେ ଅପେକ୍ଷା କରନ୍ତୁ କିମ୍ବା ସାଧାରଣ ପରିମାଣରେ କିଣନ୍ତୁ"
          : "ଦର ସ୍ଥିର ଅଛି, ସାଧାରଣ ଭାବେ ପୁଲ୍ କରିପାରିବେ";
    return `${matOr} ର ବର୍ତ୍ତମାନ ଦର କିଲୋ ପିଛା ${forecast.current_price_per_kg.toFixed(0)} ଟଙ୍କା ଏବଂ ଆନୁମାନିକ ଦର ${forecast.predicted_price_per_kg.toFixed(0)} ଟଙ୍କା। ${actionOr}। ${forecast.explanation_or}`;
  }, [forecast]);

  const mandiHindiSpeech = useMemo(() => {
    if (!forecast) return "";
    const matHi = getLocalizedMaterialName(forecast.commodity, "hi");
    const actionHi =
      forecast.action_signal === "LOCK BULK POOL NOW"
        ? "आपको अभी बल्क पूल लॉक कर लेना चाहिए"
        : forecast.action_signal === "WAIT / BUY NORMAL"
          ? "अभी प्रतीक्षा करें या सामान्य मात्रा में खरीदें"
          : "भाव स्थिर है, सामान्य रूप से पूल कर सकती हैं";
    return `${matHi} का वर्तमान भाव प्रति किलो ${forecast.current_price_per_kg.toFixed(0)} रुपये और अनुमानित भाव ${forecast.predicted_price_per_kg.toFixed(0)} रुपये है। ${actionHi}।`;
  }, [forecast]);

  useEffect(() => {
    if (!mandiOdiaSpeech || !forecast) return;
    publishVoiceContext({
      mandiAdvice: mandiOdiaSpeech,
      mandiAdviceHi: mandiHindiSpeech,
    });
    publishLiveSystemSnapshot({
      activeMandiCommodity: forecast.commodity,
    });
  }, [mandiOdiaSpeech, mandiHindiSpeech, forecast]);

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
    () => CANONICAL_RAW_MATERIALS.map((m) => m.mandi_commodity),
    []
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
          setApiForecast(res);
          setErrorMsg(null);
          setLoadedKey(queryKey);
        }
      })
      .catch(() => {
        if (!cancelled) {
          setApiForecast(null);
          setErrorMsg(null);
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
        cls: "bg-[#993300] text-white border-[#993300]",
        Icon: TrendingUp,
      };
    }
    if (forecast.action_signal === "WAIT / BUY NORMAL") {
      return {
        cls: "bg-[#059669] text-white border-[#059669]",
        Icon: TrendingDown,
      };
    }
    return {
      cls: "bg-[#011039] text-white border-[#011039]",
      Icon: ShieldAlert,
    };
  }, [forecast]);

  return (
    <div className="space-y-6">
      {/* Location & Commodity Selectors */}
      <div className="rounded-[10px] border border-[#e7e2d0] bg-white p-5 shadow-sm sm:p-6">
        <p className="text-[11px] font-bold uppercase tracking-[0.2em] text-[#993300]">
          EXPLAINABLE ODIA AI • LIGHTGBM + TREE SHAP
        </p>
        <h2 className="mt-1 font-serif text-2xl font-bold text-[#1c1d1f] sm:text-3xl">
          {t.mandiHeading}
        </h2>
        <p className="mt-1 text-sm text-[#444b4d]">{t.mandiSubheading}</p>

        <div className="mt-5 grid gap-3 sm:grid-cols-3">
          <div>
            <label
              htmlFor="fc-state"
              className="mb-1.5 block text-xs font-bold uppercase tracking-wider text-[#444b4d]"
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
              className="min-h-[48px] w-full rounded-[6px] border border-[#dcd5c0] bg-[#FFFDEE] px-3 text-sm font-semibold text-[#1c1d1f] focus:border-[#993300] focus:outline-none"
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
              className="mb-1.5 block text-xs font-bold uppercase tracking-wider text-[#444b4d]"
            >
              {t.districtLabel}
            </label>
            <select
              id="fc-district"
              value={districtName}
              onChange={(e) => setDistrictName(e.target.value)}
              className="min-h-[48px] w-full rounded-[6px] border border-[#dcd5c0] bg-[#FFFDEE] px-3 text-sm font-semibold text-[#1c1d1f] focus:border-[#993300] focus:outline-none"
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
              className="mb-1.5 block text-xs font-bold uppercase tracking-wider text-[#444b4d]"
            >
              {t.commodityLabel}
            </label>
            <select
              id="fc-commodity"
              value={commodity}
              onChange={(e) => setCommodity(e.target.value)}
              className="min-h-[48px] w-full rounded-[6px] border border-[#dcd5c0] bg-[#FFFDEE] px-3 text-sm font-semibold text-[#1c1d1f] focus:border-[#993300] focus:outline-none"
            >
              {availableCommodities.map((c) => (
                <option key={c} value={c}>
                  {getLocalizedMaterialName(c, lang)}
                </option>
              ))}
            </select>
          </div>
        </div>
      </div>

      {!effectiveOnline && (
        <div className="rounded-[10px] border border-amber-300 bg-amber-50 p-4 text-sm font-semibold text-[#993300]">
          {lang === "or"
            ? "ଅଫଲାଇନ୍ ମୋଡ୍ ଚାଲୁ ଅଛି। AI ମଣ୍ଡି ଦର ଦେଖିବା ପାଇଁ ଅନଲାଇନ୍ ହୁଅନ୍ତୁ।"
            : "Offline mode active. Reconnect to run live LightGBM + SHAP price forecasts."}
        </div>
      )}

      {errorMsg && (
        <div className="rounded-[10px] border border-[#993300]/30 bg-red-50 p-4 text-sm font-semibold text-[#993300]">
          {errorMsg}
        </div>
      )}

      {loading && (
        <div className="rounded-[10px] border border-[#e7e2d0] bg-white p-8 text-center text-sm font-semibold text-[#444b4d]">
          {t.loadingForecast}
        </div>
      )}

      {forecast && !loading && (
        <>
          {/* Price & Action Signal Card */}
          <div className="rounded-[10px] border border-[#e7e2d0] bg-white p-5 shadow-sm sm:p-6">
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#f0ece0] pb-4">
              <div className="flex items-center gap-3">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={getCanonicalMaterialArt(forecast.commodity)}
                  alt={forecast.commodity}
                  className="h-14 w-14 shrink-0 rounded-[8px] border border-[#e7e2d0] bg-[#FFFDEE] object-contain p-1 mix-blend-multiply"
                />
              <div>
                <div className="text-xs font-bold uppercase tracking-[0.14em] text-[#993300]">
                  {getLocalizedMaterialName(forecast.commodity, lang)} •{" "}
                  {translateDistrict(forecast.district, lang)},{" "}
                  {translateDistrict(forecast.state, lang)}
                </div>
                {forecast.district_fallback_used && (
                  <div className="mt-0.5 text-xs font-medium text-[#444b4d]">
                    Nearest active mandi: {forecast.district} (for{" "}
                    {forecast.requested_district})
                  </div>
                )}
              </div>
              </div>

              {signalBadge && (
                <div
                  className={`inline-flex min-h-[42px] items-center gap-2 rounded-[6px] border px-4 py-2 text-xs font-bold tracking-wide shadow-xs ${signalBadge.cls}`}
                >
                  <signalBadge.Icon className="h-4 w-4" />
                  <span>
                    {lang === "or"
                      ? forecast.action_signal === "LOCK BULK POOL NOW"
                        ? "ଏବେ ବଲ୍କ ପୁଲ୍ ଲକ୍ କରନ୍ତୁ"
                        : forecast.action_signal === "WAIT / BUY NORMAL"
                          ? "ଅପେକ୍ଷା କରନ୍ତୁ / ସାଧାରଣ କିଣନ୍ତୁ"
                          : "ସ୍ଥିର ଦର — ସାଧାରଣ ପୁଲ୍"
                      : forecast.action_signal}
                  </span>
                </div>
              )}
            </div>

            <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-3">
              <div className="rounded-[8px] border border-[#e7e2d0] bg-[#FFFDEE] p-4">
                <div className="text-xs font-bold uppercase tracking-wider text-[#444b4d]">
                  {t.currentPrice}
                </div>
                <div className="mt-1 font-serif text-3xl font-bold text-[#1c1d1f]">
                  ₹{forecast.current_price_per_kg.toFixed(2)}
                </div>
                <div className="font-mono text-xs text-[#444b4d]">/ kg</div>
              </div>

              <div className="rounded-[8px] border border-emerald-200 bg-emerald-50/50 p-4">
                <div className="text-xs font-bold uppercase tracking-wider text-[#059669]">
                  {t.predictedPrice}
                </div>
                <div className="mt-1 font-serif text-3xl font-bold text-[#059669]">
                  ₹{forecast.predicted_price_per_kg.toFixed(2)}
                </div>
                <div className="font-mono text-xs text-[#444b4d]">/ kg</div>
              </div>

              <div className="rounded-[8px] border border-[#e7e2d0] bg-[#FFFDEE] p-4">
                <div className="text-xs font-bold uppercase tracking-wider text-[#444b4d]">
                  {lang === "or" ? "ଆନୁମାନିକ ପରିବର୍ତ୍ତନ" : "Expected Change"}
                </div>
                <div
                  className={`mt-1 font-serif text-3xl font-bold ${
                    forecast.pct_change >= 0 ? "text-[#993300]" : "text-[#059669]"
                  }`}
                >
                  {forecast.pct_change >= 0 ? "+" : ""}
                  {forecast.pct_change.toFixed(2)}%
                </div>
                <div className="text-xs text-[#444b4d]">
                  {lang === "or" ? "ସର୍ବଶେଷ ମଣ୍ଡି ଧାରା" : "Latest mandi trend"}
                </div>
              </div>
            </div>

            {/* Top SHAP Drivers */}
            <div className="mt-6">
              <div className="mb-3 flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-[#1c1d1f]">
                <Brain className="h-4 w-4 text-[#993300]" />
                <span>{t.whyTitle}</span>
              </div>
              <div className="grid gap-3 sm:grid-cols-2">
                {forecast.top_drivers.map((drv) => (
                  <div
                    key={drv.feature}
                    className="flex items-center justify-between rounded-[8px] border border-[#e7e2d0] bg-[#FFFDEE] px-4 py-3"
                  >
                    <div className="flex items-center gap-2.5">
                      {drv.direction === "upward" ? (
                        <ArrowUpRight className="h-5 w-5 shrink-0 text-[#993300]" />
                      ) : (
                        <ArrowDownRight className="h-5 w-5 shrink-0 text-[#059669]" />
                      )}
                      <div>
                        <div className="text-sm font-bold text-[#1c1d1f]">
                          {drv.label}
                        </div>
                        <div className="text-xs text-[#444b4d]">
                          {drv.direction === "upward"
                            ? lang === "or"
                              ? "ଦର ଉପରକୁ ବଢ଼ାଉଛି"
                              : "Pushing price up"
                            : lang === "or"
                              ? "ଦର ତଳକୁ କମାଉଛି"
                              : "Pushing price down"}
                        </div>
                      </div>
                    </div>
                    <span className="font-mono text-xs font-bold text-[#1c1d1f]">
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
            <div className="rounded-[10px] border border-emerald-200 bg-white p-5 shadow-sm">
              <div className="flex items-center justify-between gap-2">
                <div className="text-[11px] font-bold uppercase tracking-[0.16em] text-[#059669]">
                  {t.odiaCardTitle}
                </div>
                <SpeakButton
                  textOr={mandiOdiaSpeech}
                  textHi={mandiHindiSpeech}
                  textEn={forecast.explanation_en}
                  compact
                />
              </div>
              <p className="mt-2 font-serif text-lg font-semibold leading-relaxed text-[#1c1d1f]">
                {forecast.explanation_or}
              </p>
            </div>

            <div className="rounded-[10px] border border-[#e7e2d0] bg-white p-5 shadow-sm">
              <div className="text-[11px] font-bold uppercase tracking-[0.16em] text-[#993300]">
                {t.englishCardTitle}
              </div>
              <p className="mt-2 text-sm font-medium leading-relaxed text-[#444b4d]">
                {forecast.explanation_en}
              </p>
            </div>
          </div>

          {/* Top Odisha Sourcing Hubs */}
          {forecast.sourcing_hubs.length > 0 && (
            <div className="rounded-[10px] border border-[#e7e2d0] bg-white p-5 shadow-sm sm:p-6">
              <div className="flex items-center gap-2">
                <MapPin className="h-5 w-5 text-[#993300]" />
                <h3 className="font-serif text-lg font-bold text-[#1c1d1f]">
                  {t.hubsTitle} ({getLocalizedMaterialName(forecast.commodity, lang)})
                </h3>
              </div>
              <div className="mt-4 grid gap-3 sm:grid-cols-2">
                {forecast.sourcing_hubs.map((hub) => (
                  <div
                    key={`${hub.rank}-${hub.district}`}
                    className="flex items-center justify-between rounded-[8px] border border-[#e7e2d0] bg-[#FFFDEE] px-4 py-3"
                  >
                    <div className="flex items-center gap-3">
                      <span className="flex h-8 w-8 items-center justify-center rounded-full bg-[#011039] font-mono text-xs font-bold text-white">
                        {hub.rank}
                      </span>
                      <div>
                        <div className="font-serif text-base font-bold text-[#1c1d1f]">
                          {hub.district}
                        </div>
                        <div className="text-xs text-[#444b4d]">{hub.basis}</div>
                      </div>
                    </div>
                    {hub.avg_production_1000_tons !== null && (
                      <div className="text-right font-mono text-xs font-bold text-[#059669]">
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
